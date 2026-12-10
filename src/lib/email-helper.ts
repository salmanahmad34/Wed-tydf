import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { SupabaseClient } from '@supabase/supabase-js';

const COUPON_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const REWARD_DISCOUNT_PERCENT = 10;
const REWARD_VALIDITY_DAYS = 30;
const REWARD_FINAL_INR = 99 - Math.round((99 * REWARD_DISCOUNT_PERCENT) / 100);
const GENERIC_EMAIL_PREFIXES = new Set([
  'admin',
  'info',
  'hello',
  'support',
  'contact',
  'user',
  'test',
  'mail',
  'noreply',
  'sales',
  'team',
]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function randomCodePart(length: number): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += COUPON_ALPHABET[bytes[i] % COUPON_ALPHABET.length];
  }
  return out;
}

function extractCleanPrefix(raw?: string | null): string | null {
  if (!raw) return null;
  const firstWord = raw.trim().split(/[\s._-]+/)[0] || '';
  const cleaned = firstWord.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (cleaned.length < 2) return null;
  if (GENERIC_EMAIL_PREFIXES.has(cleaned.toLowerCase())) return null;
  return cleaned.slice(0, 6);
}

function resolveCouponPrefix(params: {
  profileName?: string | null;
  partner1?: string | null;
  email?: string | null;
}): string {
  // 1. User's profile name (preferred)
  const fromProfile = extractCleanPrefix(params.profileName);
  if (fromProfile) return fromProfile;

  // 2. Fallback when profile has no name: couple's first partner name on the card
  const fromCard = extractCleanPrefix(params.partner1);
  if (fromCard) return fromCard;

  // 3. Fallback: non-generic email username
  const emailLocal = params.email ? params.email.split('@')[0] : null;
  const fromEmail = extractCleanPrefix(emailLocal);
  if (fromEmail) return fromEmail;

  // 4. Guaranteed clean brand fallback
  return 'EV';
}

function resolveGreetingName(params: {
  profileName?: string | null;
  partner1?: string | null;
  partner2?: string | null;
}): string {
  const cleanProfile = params.profileName?.trim();
  if (cleanProfile) {
    return cleanProfile.split(/\s+/)[0];
  }
  const p1 = params.partner1?.trim();
  const p2 = params.partner2?.trim();
  if (p1 && p2) return `${p1} & ${p2}`;
  if (p1) return p1;
  return 'Valued Host';
}

async function generateAndSaveRewardCoupon(
  supabaseAdmin: SupabaseClient,
  params: {
    profileName?: string | null;
    partner1?: string | null;
    email?: string | null;
  }
): Promise<{ code: string; expiresAt: string } | null> {
  const prefix = resolveCouponPrefix(params);
  const suffixLen = prefix === 'EV' ? 6 : 4;
  const expiresAt = new Date(
    Date.now() + REWARD_VALIDITY_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  for (let attempt = 0; attempt < 4; attempt++) {
    const code = `${prefix}-${randomCodePart(suffixLen)}`;
    const { error } = await supabaseAdmin.from('ev_coupons').insert({
      code,
      discount_type: 'percent',
      discount_value: REWARD_DISCOUNT_PERCENT,
      max_uses: 1,
      used_count: 0,
      is_active: true,
      expires_at: expiresAt,
    });

    if (!error) {
      return { code, expiresAt };
    }

    // Retry only on unique code collision (Postgres error code 23505)
    if (error.code !== '23505') {
      console.error('[Email Reward Coupon] Failed inserting coupon:', error.message);
      return null;
    }
  }

  console.error('[Email Reward Coupon] Exhausted retries generating unique coupon');
  return null;
}

export interface PostPaymentEmailParams {
  userId?: string | null;
  customerEmail?: string | null;
  amountPaise?: number | null;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  card?: {
    slug?: string | null;
    title?: string | null;
    expires_at?: string | null;
    design_config?: {
      couple_names?: {
        partner1?: string;
        partner2?: string;
      };
    } | null;
  } | null;
}

/**
 * Generates a unique 1-time 25% OFF reward coupon in public.ev_coupons and emails
 * a luxury Eternal Vowz Thank-You receipt + coupon code via Gmail SMTP (Nodemailer).
 * Non-blocking and safe: never throws to callers or disrupts payment settlement.
 */
export async function sendPostPaymentThankYouEmail(
  supabaseAdmin: SupabaseClient,
  params: PostPaymentEmailParams
): Promise<void> {
  try {
    // Only reward real paid orders (never mint infinite coupons on ₹0 free unlocks)
    if (typeof params.amountPaise === 'number' && params.amountPaise <= 0) {
      return;
    }

    const smtpEmail = process.env.SMTP_EMAIL?.trim();
    const smtpAppPassword = process.env.SMTP_APP_PASSWORD?.replace(/\s+/g, '').trim();
    const smtpFromName = process.env.SMTP_FROM_NAME?.trim() || 'Eternal Vowz';

    // Resolve recipient email & profile name from Supabase Auth when userId is available
    let recipientEmail = params.customerEmail?.trim() || '';
    let profileName: string | null = null;

    if (params.userId) {
      try {
        const { data: authData } = await supabaseAdmin.auth.admin.getUserById(params.userId);
        const user = authData?.user;
        if (user) {
          if (!recipientEmail && user.email) {
            recipientEmail = user.email.trim();
          }
          const meta = user.user_metadata || {};
          profileName =
            (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
            (typeof meta.name === 'string' && meta.name.trim()) ||
            (typeof meta.display_name === 'string' && meta.display_name.trim()) ||
            null;
        }
      } catch (lookupErr) {
        console.warn('[Post-Payment Email] Could not look up auth user metadata:', lookupErr);
      }
    }

    if (!recipientEmail || !recipientEmail.includes('@')) {
      console.warn('[Post-Payment Email] Skipping email: no valid recipient email found.');
      return;
    }

    if (!smtpEmail || !smtpAppPassword) {
      console.warn(
        '[Post-Payment Email] SMTP_EMAIL or SMTP_APP_PASSWORD not configured; skipping thank-you email.'
      );
      return;
    }

    const partner1 = params.card?.design_config?.couple_names?.partner1?.trim() || '';
    const partner2 = params.card?.design_config?.couple_names?.partner2?.trim() || '';

    // 1. Mint unique 1-time 25% OFF coupon (valid 30 days)
    const rewardCoupon = await generateAndSaveRewardCoupon(supabaseAdmin, {
      profileName,
      partner1,
      email: recipientEmail,
    });

    const greetingName = resolveGreetingName({ profileName, partner1, partner2 });
    const cardTitle =
      params.card?.title?.trim() ||
      (partner1 && partner2 ? `${partner1} & ${partner2}` : 'Your 3D Wedding Invitation');

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || 'https://eternal-vowz.onrender.com'
    ).replace(/\/$/, '');
    const liveCardUrl = params.card?.slug
      ? `${siteUrl}/invite/${encodeURIComponent(params.card.slug)}`
      : `${siteUrl}/dashboard`;
    const dashboardUrl = `${siteUrl}/dashboard`;

    const amountInr =
      typeof params.amountPaise === 'number'
        ? Math.round(params.amountPaise / 100)
        : 99;

    const expiryDateFormatted = rewardCoupon
      ? new Date(rewardCoupon.expiresAt).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : '';

    const safeGreeting = escapeHtml(greetingName);
    const safeCardTitle = escapeHtml(cardTitle);
    const safeOrderId = escapeHtml(params.razorpayOrderId || 'Confirmed');
    const safePaymentId = params.razorpayPaymentId ? escapeHtml(params.razorpayPaymentId) : '';
    const safeCouponCode = rewardCoupon ? escapeHtml(rewardCoupon.code) : '';
    const safeExpiry = escapeHtml(expiryDateFormatted);

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thank You from Eternal Vowz</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF7F2;font-family:Georgia,'Times New Roman',serif;color:#291418;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF7F2;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #E2D7BD;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px rgba(41,20,24,0.06);">
          <!-- Royal Header -->
          <tr>
            <td align="center" style="background-color:#291418;padding:30px 24px 26px 24px;border-bottom:2px solid #C9A84C;">
              <div style="display:inline-block;padding:6px 16px;border:1px solid rgba(201,168,76,0.55);border-radius:999px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#E5C97B;margin-bottom:12px;">
                E&amp;V &bull; ETERNAL VOWZ
              </div>
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:normal;color:#FAF7F2;letter-spacing:0.5px;">
                Thank You for Celebrating With Us
              </h1>
              <p style="margin:8px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#C9A84C;">
                Payment Confirmed &bull; Invitation Now Live
              </p>
            </td>
          </tr>

          <!-- Greeting & Message -->
          <tr>
            <td style="padding:32px 28px 18px 28px;">
              <p style="margin:0 0 14px 0;font-size:18px;color:#291418;">
                Dear ${safeGreeting},
              </p>
              <p style="margin:0 0 16px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.7;color:#5A4B44;">
                Thank you for choosing <strong>Eternal Vowz</strong>. Your payment of <strong>&#8377;${amountInr}</strong> has been received and your 3D wedding invitation <strong>${safeCardTitle}</strong> is now live and ready to share with your loved ones for the next 30 days.
              </p>

              <!-- Order Summary Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF7F2;border:1px solid #E8DEC8;border-radius:12px;margin:18px 0 22px 0;">
                <tr>
                  <td style="padding:16px 18px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#5A4B44;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="padding:4px 0;color:#8B7355;">Invitation</td>
                        <td align="right" style="padding:4px 0;font-weight:bold;color:#291418;">${safeCardTitle}</td>
                      </tr>
                      <tr>
                        <td style="padding:4px 0;color:#8B7355;">Amount Paid</td>
                        <td align="right" style="padding:4px 0;font-weight:bold;color:#291418;">&#8377;${amountInr}</td>
                      </tr>
                      <tr>
                        <td style="padding:4px 0;color:#8B7355;">Order ID</td>
                        <td align="right" style="padding:4px 0;font-family:monospace;font-size:12px;color:#291418;">${safeOrderId}</td>
                      </tr>
                      ${
                        safePaymentId
                          ? `<tr>
                        <td style="padding:4px 0;color:#8B7355;">Payment ID</td>
                        <td align="right" style="padding:4px 0;font-family:monospace;font-size:12px;color:#291418;">${safePaymentId}</td>
                      </tr>`
                          : ''
                      }
                      <tr>
                        <td style="padding:4px 0;color:#8B7355;">Validity</td>
                        <td align="right" style="padding:4px 0;font-weight:bold;color:#1E6B48;">Active for 30 Days</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Primary CTA -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:6px 0 24px 0;">
                <tr>
                  <td align="center">
                    <a href="${liveCardUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#C9A84C;color:#FFFFFF;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;text-decoration:none;padding:14px 28px;border-radius:8px;">
                      View Your Live Invitation
                    </a>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-top:10px;">
                    <a href="${dashboardUrl}" target="_blank" rel="noopener noreferrer" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#8B7355;text-decoration:underline;">
                      Manage RSVPs &amp; Edit Card in Dashboard
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${
            rewardCoupon
              ? `<!-- Exclusive 1-Time 25% OFF Reward Coupon -->
          <tr>
            <td style="padding:0 28px 28px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FFFDF8;border:2px dashed #C9A84C;border-radius:14px;">
                <tr>
                  <td align="center" style="padding:22px 20px;">
                    <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#8C6A24;margin-bottom:8px;">
                      &#10022; A Special Thank-You Gift For You &#10022;
                    </div>
                    <h2 style="margin:0 0 8px 0;font-family:Georgia,'Times New Roman',serif;font-size:21px;font-weight:normal;color:#291418;">
                      Enjoy ${REWARD_DISCOUNT_PERCENT}% OFF Your Next Invitation
                    </h2>
                    <p style="margin:0 0 16px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#5A4B44;">
                      Use this exclusive one-time coupon on your next wedding card &mdash; or gift it to a friend or family member celebrating soon!
                    </p>
                    <div style="display:inline-block;background-color:#291418;color:#F5DF9B;font-family:monospace;font-size:22px;font-weight:bold;letter-spacing:3px;padding:12px 26px;border-radius:10px;border:1px solid #C9A84C;">
                      ${safeCouponCode}
                    </div>
                    <p style="margin:14px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;color:#8B7355;">
                      Single-use code &bull; Flat ${REWARD_DISCOUNT_PERCENT}% OFF (&#8377;99 &rarr; &#8377;${REWARD_FINAL_INR}) &bull; Valid until ${safeExpiry}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`
              : ''
          }

          <!-- Footer -->
          <tr>
            <td align="center" style="background-color:#FAF7F2;padding:20px 24px;border-top:1px solid #E8DEC8;">
              <p style="margin:0 0 6px 0;font-family:Georgia,'Times New Roman',serif;font-size:13px;color:#291418;">
                Wishing you a lifetime of love, barakah, and happiness.
              </p>
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;color:#8B7355;">
                Crafted with Love &bull; Eternal Vowz &bull; Need help? Reply to this email or write to mrsalman7307@gmail.com
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    const text = [
      `Dear ${greetingName},`,
      '',
      `Thank you for choosing Eternal Vowz! Your payment of ₹${amountInr} is confirmed and your 3D wedding invitation "${cardTitle}" is now live for 30 days.`,
      '',
      `View your live invitation: ${liveCardUrl}`,
      `Manage RSVPs & Dashboard: ${dashboardUrl}`,
      `Order ID: ${params.razorpayOrderId || 'Confirmed'}`,
      ...(params.razorpayPaymentId ? [`Payment ID: ${params.razorpayPaymentId}`] : []),
      ...(rewardCoupon
        ? [
            '',
            `--- YOUR EXCLUSIVE THANK-YOU GIFT ---`,
            `Coupon Code: ${rewardCoupon.code}`,
            `Discount: ${REWARD_DISCOUNT_PERCENT}% OFF (₹99 -> ₹${REWARD_FINAL_INR})`,
            `Validity: Single-use, valid until ${expiryDateFormatted}`,
            `Use it on your next card or gift it to a friend/family member!`,
          ]
        : []),
      '',
      'Crafted with Love • Eternal Vowz',
    ].join('\n');

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: smtpEmail,
        pass: smtpAppPassword,
      },
    });

    await transporter.sendMail({
      from: `"${smtpFromName}" <${smtpEmail}>`,
      to: recipientEmail,
      replyTo: smtpEmail,
      subject: rewardCoupon
        ? `Thank You from Eternal Vowz! Your Card is Live + Exclusive ${REWARD_DISCOUNT_PERCENT}% OFF Code (${rewardCoupon.code})`
        : `Thank You from Eternal Vowz! Your 3D Wedding Invitation is Live`,
      text,
      html,
    });
  } catch (err) {
    console.error('[Post-Payment Email] Failed sending thank-you email:', err);
  }
}
