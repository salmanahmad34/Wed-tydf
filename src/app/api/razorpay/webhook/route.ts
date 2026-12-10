import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { incrementCouponUsage } from '@/lib/coupon-helper';
import { sendPostPaymentThankYouEmail } from '@/lib/email-helper';
import { checkRateLimit, getClientIp } from '@/lib/security';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CARD_VALIDITY_DAYS = 30;
const MAX_WEBHOOK_BYTES = 512 * 1024; // 512 KB cap prior to HMAC computation

function isPlaceholder(val: string): boolean {
  const lower = val.trim().toLowerCase();
  return (
    !lower ||
    lower.includes('your_') ||
    lower.includes('your-') ||
    lower.includes('placeholder') ||
    lower.includes('xxxx')
  );
}

function verifyRazorpaySignature(
  rawBody: string,
  signature: string,
  secret: string
): boolean {
  if (!rawBody || !signature || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature.trim(), 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount?: number;
        amount_paid?: number;
        status?: string;
      };
    };
  };
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get('content-length') || '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_WEBHOOK_BYTES) {
      return NextResponse.json({ error: 'Webhook payload too large' }, { status: 413 });
    }

    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(clientIp, 'razorpay-webhook', 120, 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Too many webhook requests' },
        { status: 429, headers: { 'Retry-After': String(Math.ceil(rateCheck.resetInMs / 1000)) } }
      );
    }

    const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
    if (isPlaceholder(webhookSecret)) {
      console.error('[Razorpay webhook] RAZORPAY_WEBHOOK_SECRET is not configured');
      return NextResponse.json(
        { error: 'Webhook secret not configured on server' },
        { status: 500 }
      );
    }

    // Read raw body verbatim and enforce size limit before HMAC verification
    const rawBody = await req.text();
    if (Buffer.byteLength(rawBody, 'utf8') > MAX_WEBHOOK_BYTES) {
      return NextResponse.json({ error: 'Webhook payload too large' }, { status: 413 });
    }

    const signature = req.headers.get('x-razorpay-signature') || '';
    if (!verifyRazorpaySignature(rawBody, signature, webhookSecret)) {
      return NextResponse.json(
        { error: 'Invalid x-razorpay-signature' },
        { status: 401 }
      );
    }

    let body: RazorpayWebhookPayload;
    try {
      body = JSON.parse(rawBody) as RazorpayWebhookPayload;
    } catch {
      return NextResponse.json(
        { error: 'Malformed webhook JSON payload' },
        { status: 400 }
      );
    }

    const event = body.event || '';
    const paymentEntity = body.payload?.payment?.entity;
    const orderEntity = body.payload?.order?.entity;

    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id || '';
    const razorpayPaymentId = paymentEntity?.id || null;

    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      console.error('[Razorpay webhook] Supabase admin client unavailable');
      return NextResponse.json(
        { error: 'Database client not configured' },
        { status: 500 }
      );
    }

    if (event === 'payment.captured' || event === 'order.paid') {
      if (!razorpayOrderId) {
        return NextResponse.json(
          { error: 'Missing razorpay order_id in webhook payload' },
          { status: 400 }
        );
      }

      // 1. Require a matching server-created ev_orders record (never trust unverified notes.card_id)
      const { data: existingOrder, error: orderFetchError } = await supabaseAdmin
        .from('ev_orders')
        .select('id, card_id, coupon_code, amount, status')
        .eq('razorpay_order_id', razorpayOrderId)
        .maybeSingle();

      if (orderFetchError) {
        console.error('[Razorpay webhook] Failed to query ev_orders:', orderFetchError.message);
        return NextResponse.json({ error: 'Database error' }, { status: 500 });
      }
      if (!existingOrder) {
        return NextResponse.json({
          received: true,
          ignored: true,
          reason: 'order_not_found',
        });
      }
      if (existingOrder.status === 'refunded') {
        return NextResponse.json({
          received: true,
          ignored: true,
          reason: 'order_refunded',
        });
      }
      if (existingOrder.status === 'paid') {
        // Already settled: idempotent 200 without extending expires_at or double-counting coupons
        return NextResponse.json({
          received: true,
          duplicate: true,
          event,
          razorpay_order_id: razorpayOrderId,
          status: 'paid',
        });
      }

      // In create_new mode (card_id is null), ev_orders does not hold card_payload.
      // Defer status transition so verify-payment or check-order atomically settles & creates the card once.
      if (!existingOrder.card_id) {
        return NextResponse.json({
          received: true,
          deferred: true,
          reason: 'awaiting_card_payload',
          razorpay_order_id: razorpayOrderId,
        });
      }

      // Verify payment amount matches order amount
      const paidAmount =
        typeof paymentEntity?.amount === 'number'
          ? paymentEntity.amount
          : typeof orderEntity?.amount_paid === 'number'
          ? orderEntity.amount_paid
          : null;
      if (paidAmount !== null && paidAmount < existingOrder.amount) {
        return NextResponse.json({
          received: true,
          ignored: true,
          reason: 'amount_mismatch',
        });
      }

      // 2. Atomically transition ev_orders from pending/failed -> paid
      const orderUpdatePayload: Record<string, unknown> = { status: 'paid' };
      if (razorpayPaymentId) {
        orderUpdatePayload.razorpay_payment_id = razorpayPaymentId;
      }

      const { data: claimedOrder, error: orderUpdateError } = await supabaseAdmin
        .from('ev_orders')
        .update(orderUpdatePayload)
        .eq('id', existingOrder.id)
        .in('status', ['pending', 'failed'])
        .select('id, user_id, card_id, customer_email, coupon_code, amount, status')
        .maybeSingle();

      if (orderUpdateError) {
        console.error(
          '[Razorpay webhook] Failed to update ev_orders:',
          orderUpdateError.message
        );
        return NextResponse.json(
          { error: 'Failed to update order status' },
          { status: 500 }
        );
      }

      if (!claimedOrder) {
        return NextResponse.json({
          received: true,
          duplicate: true,
          event,
          razorpay_order_id: razorpayOrderId,
          status: 'paid',
        });
      }

      if (claimedOrder.coupon_code) {
        await incrementCouponUsage(supabaseAdmin, claimedOrder.coupon_code);
      }

      const targetCardId = claimedOrder.card_id || null;
      let activatedCard = null;
      if (targetCardId) {
        const freshExpiresAt = new Date(
          Date.now() + CARD_VALIDITY_DAYS * 24 * 60 * 60 * 1000
        ).toISOString();

        const { data: cardRow, error: cardUpdateError } = await supabaseAdmin
          .from('ev_cards')
          .update({
            is_paid: true,
            is_published: true,
            expires_at: freshExpiresAt,
          })
          .eq('id', targetCardId)
          .select('id, slug, title, expires_at, design_config')
          .maybeSingle();

        if (cardUpdateError) {
          console.error(
            '[Razorpay webhook] Failed to update ev_cards.is_paid:',
            cardUpdateError.message
          );
          return NextResponse.json(
            { error: 'Order updated, but failed to activate invitation card' },
            { status: 500 }
          );
        }
        activatedCard = cardRow || null;
      }

      await sendPostPaymentThankYouEmail(supabaseAdmin, {
        userId: claimedOrder.user_id,
        customerEmail: claimedOrder.customer_email,
        amountPaise: claimedOrder.amount,
        razorpayOrderId,
        razorpayPaymentId,
        card: activatedCard,
      });

      return NextResponse.json({
        received: true,
        event,
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        card_id: targetCardId,
        status: 'paid',
        is_paid: Boolean(targetCardId),
      });
    }

    if (event === 'payment.failed' && razorpayOrderId) {
      const failPayload: Record<string, unknown> = { status: 'failed' };
      if (razorpayPaymentId) {
        failPayload.razorpay_payment_id = razorpayPaymentId;
      }
      const { error: failUpdateError } = await supabaseAdmin
        .from('ev_orders')
        .update(failPayload)
        .eq('razorpay_order_id', razorpayOrderId)
        .eq('status', 'pending');

      if (failUpdateError) {
        console.error('[Razorpay webhook] Failed marking order failed:', failUpdateError.message);
      }

      return NextResponse.json({
        received: true,
        event,
        razorpay_order_id: razorpayOrderId,
        status: 'failed',
      });
    }

    return NextResponse.json({
      received: true,
      event,
      ignored: true,
    });
  } catch (err) {
    console.error('[Razorpay webhook] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Unexpected error processing webhook' },
      { status: 500 }
    );
  }
}
