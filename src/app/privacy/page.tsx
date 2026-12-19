import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { WeddingNavbar, WeddingFooter } from '@/components/layout/WeddingSiteChrome';
import { ShieldCheck, Lock, EyeOff, Mail, Database, CreditCard, FileText } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: `Privacy Policy — ${SITE_CONFIG.name} (${SITE_CONFIG.shortName})`,
  description: `How ${SITE_CONFIG.name} (${SITE_CONFIG.url}) collects, uses, retains, and protects host accounts, wedding card content, custom uploads, and guest RSVP data under India's IT Act 2000 & DPDPA 2023.`,
  alternates: {
    canonical: `${SITE_CONFIG.url}/privacy`,
  },
  openGraph: {
    title: `Privacy Policy — ${SITE_CONFIG.name}`,
    description: `Privacy, security, cookie, analytics, and guest-card protection practices for ${SITE_CONFIG.name}.`,
    url: `${SITE_CONFIG.url}/privacy`,
    siteName: SITE_CONFIG.name,
    type: 'website',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#291418] font-sans flex flex-col justify-between">
      <WeddingNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full space-y-6">
        <div className="rounded-3xl bg-white border border-[#E2D7BD] p-6 sm:p-10 editorial-card-shadow space-y-8">
          {/* Header */}
          <div className="space-y-3 border-b border-[#F2ECE1] pb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F6EEDB] border border-[#E2D7BD] text-xs font-semibold text-[#8B7355]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A84C]" />
              <span>Data Protection &amp; Guest Privacy</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#291418]">
              Privacy Policy
            </h1>
            <p className="text-xs sm:text-sm text-[#7A6A5E]">
              Last Updated: December 2026 &bull; Effective for{' '}
              <a
                href={SITE_CONFIG.url}
                className="text-[#8B7355] underline hover:text-[#291418]"
              >
                {SITE_CONFIG.url.replace(/^https?:\/\//, '')}
              </a>
            </p>
          </div>

          {/* At-a-glance Trust Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1]">
            <div className="flex items-start gap-2.5">
              <EyeOff className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-xs text-[#291418] block">Private Guest Cards</span>
                <span className="text-[11px] text-[#7A6A5E]">
                  Noindex, excluded from Google &amp; AI scrapers
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-xs text-[#291418] block">Zero Data Selling</span>
                <span className="text-[11px] text-[#7A6A5E]">
                  We never sell or rent guest lists to third parties
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <CreditCard className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-xs text-[#291418] block">PCI-DSS Payments</span>
                <span className="text-[11px] text-[#7A6A5E]">
                  Processed securely via Razorpay; zero card storage
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-7 text-sm text-[#4A3D34] leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                1. Introduction &amp; Who We Are
              </h2>
              <p>
                <strong>{SITE_CONFIG.name} ({SITE_CONFIG.shortName})</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) is an independent Indian digital wedding invitation platform operated by <strong>{SITE_CONFIG.founder.name}</strong> from {SITE_CONFIG.jurisdiction}. This Privacy Policy explains how we collect, use, store, share, and protect personal information when you visit{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#FAF7F2] border border-[#E8DFD1] text-xs">
                  {SITE_CONFIG.url}
                </code>
                , create a host account, publish a 3D digital wedding card, or submit a guest RSVP.
              </p>
              <p>
                This policy is prepared in alignment with India&apos;s <strong>Information Technology Act, 2000</strong> (and SPDI Rules) and the <strong>Digital Personal Data Protection Act, 2023 (DPDPA)</strong>. By using our platform, you acknowledge the practices described here.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                2. Information We Collect
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Host Account &amp; Authentication Data:</strong> When you sign in using Email OTP or Google OAuth (powered by Supabase Auth), we collect your email address, display name (if provided by your profile or Google account), and authentication identifiers. We do not store plaintext passwords.
                </li>
                <li>
                  <strong>Wedding Card Details &amp; Uploads:</strong> Information you voluntarily enter into the Design Studio, such as couple names, family details, wedding dates, venue names, addresses, Google Maps links, event schedules, menus, dress codes, wishes/blessings, contact phone numbers, and any custom photos or custom audio files/URLs you choose to attach.
                </li>
                <li>
                  <strong>Guest List &amp; RSVP Data:</strong> Guest names, optional phone numbers or emails, maximum allowed headcount, group tags, attendance status (Attending / Can&apos;t Attend / Pending), meal preferences, event selections, custom RSVP answers, and personal wishes submitted through your invitation links.
                </li>
                <li>
                  <strong>Order &amp; Transaction Metadata:</strong> Order IDs, Razorpay Payment IDs, coupon codes redeemed, payment amounts, timestamps, and customer receipt email addresses.
                </li>
                <li>
                  <strong>Technical, Security &amp; Usage Data:</strong> IP addresses (used transiently for rate limiting, abuse prevention, and security logging), browser user-agent strings, and card-open timestamps (read receipts) for the host dashboard.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                3. Cookies, Local Storage &amp; Essential State
              </h2>
              <p>
                We use cookies and browser <code>localStorage</code> / <code>sessionStorage</code> to keep the platform reliable:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Authentication Cookies:</strong> Managed by Supabase Auth to keep hosts securely signed in.
                </li>
                <li>
                  <strong>Draft Auto-Save:</strong> Unfinished card edits may be saved locally in your browser so you do not lose progress if you refresh or return later.
                </li>
                <li>
                  <strong>Interactive Card State:</strong> On live cards, we store scratch-off reveal status in the guest&apos;s browser <code>localStorage</code> so guests do not have to re-scratch the date every time they reopen the card.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                4. Analytics &amp; Advertising Tools (Strictly Excluding Guest Cards)
              </h2>
              <p>
                To understand public site traffic and measure our own marketing campaigns, we use:
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Google Analytics 4 (GA4):</strong> Loaded <strong>only on public marketing and informational pages</strong> (such as Homepage, About, Guide, Demo, Contact, Login, and policy pages). We disable GA4 on private guest invitation URLs and authentication callbacks, and strip sensitive path referrers.
                </li>
                <li>
                  <strong>Meta Pixel (with automatic config disabled):</strong> Loaded on public marketing pages and host checkout flows (<code>/dashboard</code>, <code>/editor/*</code>) to attribute events such as <em>PageView</em>, <em>ViewContent</em>, <em>CompleteRegistration</em>, <em>InitiateCheckout</em>, and <em>Purchase</em>.
                </li>
              </ul>
              <p className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DFD1] text-xs text-[#5A4636]">
                <strong>Private Invitation Protection:</strong> Neither Google Analytics 4 nor Meta Pixel is loaded on private guest invitation cards. Your wedding guests&apos; browsing inside a private invite card is not tracked for advertising.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                5. Payment Processing via Razorpay
              </h2>
              <p>
                All online payments (UPI, Credit/Debit Cards, NetBanking, and supported wallets) are processed through <strong>Razorpay Software Private Limited (&ldquo;Razorpay&rdquo;)</strong>, our authorized payment gateway partner.
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Zero Sensitive Banking Storage:</strong> Eternal Vowz never sees, collects, or stores full card numbers, CVV codes, banking passwords, or UPI MPINs.
                </li>
                <li>
                  <strong>Cryptographic Verification:</strong> Payment confirmations are validated server-side using HMAC-SHA256 signature verification against Razorpay webhooks and APIs.
                </li>
                <li>
                  Review{' '}
                  <a
                    href="https://razorpay.com/privacy/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#9F7E28] font-semibold underline hover:text-[#291418]"
                  >
                    Razorpay&apos;s Privacy Policy
                  </a>{' '}
                  for how Razorpay handles financial data under PCI-DSS Level 1 standards.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                6. Transactional Emails &amp; Reward Coupons
              </h2>
              <p>
                When you sign in via OTP or complete a card purchase, we send transactional emails (such as login codes, payment receipts, live card links, and an optional single-use thank-you discount coupon for a future order). We send these via secure SMTP email delivery. You may reply to any message or contact{' '}
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="text-[#9F7E28] font-semibold underline"
                >
                  {SITE_CONFIG.contactEmail}
                </a>{' '}
                for email or coupon support.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                7. How We Use &amp; Share Information
              </h2>
              <p>We use your information strictly to:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Create, host, customize, and deliver your 3D digital wedding invitation suite.</li>
                <li>Organize live RSVP submissions, headcounts, dietary preferences, and CSV exports for the host.</li>
                <li>Verify payments, apply coupon eligibility (including per-user redemption checks), and issue receipts.</li>
                <li>Send essential service messages, respond to support requests, and prevent fraud or spam.</li>
              </ul>
              <p>
                <strong>Third-Party Infrastructure Providers:</strong> We share data only with vetted service providers necessary to operate the platform — including <strong>Supabase</strong> (database, authentication &amp; storage), <strong>Razorpay</strong> (payment processing), our cloud web host, our transactional email service, and (on public/checkout pages only) Google Analytics / Meta Pixel.
              </p>
              <p className="font-semibold text-[#291418]">
                We NEVER sell, rent, trade, or monetize your wedding guest lists, family phone numbers, or private celebration data to marketers, brokers, or advertisers.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                8. Search Engine &amp; AI Crawler Privacy
              </h2>
              <p>
                Every customer wedding invitation page is configured with strict{' '}
                <code>noindex, nofollow, nocache, noarchive, noimageindex</code> directives and is disallowed in our <code>robots.txt</code> so private family celebrations stay out of Google Search results, image indexes, sitemaps, and AI documentation files. Aggressive scrapers (including Bytespider, ByteDance, and CCBot) are blocked site-wide.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                9. Data Retention &amp; 30-Day Card Lifecycle
              </h2>
              <p>
                Each paid invitation remains publicly accessible for <strong>{SITE_CONFIG.cardValidityDays} days</strong> from publication, after which public guest access automatically closes to prevent personal wedding details from remaining online indefinitely. Hosts may delete their cards or request full deletion of their account, uploaded media, and guest RSVP records from our active database at any time by emailing{' '}
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="text-[#9F7E28] font-semibold underline"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
                . Basic payment/order records may be retained only as required for tax, accounting, or dispute resolution under Indian law.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                10. Your Rights (DPDPA 2023)
              </h2>
              <p>As a host or guest residing in India, you have the right to:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>Access:</strong> Request a summary of personal data associated with your email or card.</li>
                <li><strong>Correction:</strong> Update inaccurate wedding or contact details anytime via your Host Dashboard or by writing to us.</li>
                <li><strong>Erasure &amp; Consent Withdrawal:</strong> Request deletion of your account, card, or guest RSVP submission, and withdraw consent for optional data uses.</li>
                <li><strong>Grievance Redressal:</strong> Lodge a complaint directly with our Grievance Officer listed below.</li>
              </ul>
              <p className="text-xs text-[#6E5D4B]">
                Note for Guests: If you submitted an RSVP on a couple&apos;s card, the host controls the guest list for their event. You may contact the host directly or write to us to request removal of your RSVP entry.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                11. Security Measures &amp; Children&apos;s Privacy
              </h2>
              <p>
                We protect data using HTTPS/TLS encryption in transit, strict HTTP security headers (HSTS, CSP, <code>X-Frame-Options</code>, <code>X-Content-Type-Options</code>, and <code>no-referrer</code> policies on private card and auth paths), per-IP rate limiting, server-side authorization checks, HMAC-SHA256 webhook verification, and PostgreSQL Row-Level Security (RLS) isolation.
              </p>
              <p>
                Our platform is intended for adults (18+) planning and managing wedding events. We do not knowingly collect personal information directly from children under 18.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                12. Changes to This Policy &amp; Grievance Officer
              </h2>
              <p>
                We may update this Privacy Policy periodically as our platform evolves. Material updates will be reflected by the &ldquo;Last Updated&rdquo; date above. For any privacy questions, deletion requests, or grievances under the IT Act 2000 / DPDPA 2023, contact:
              </p>
              <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-xs sm:text-sm space-y-1.5">
                <p><strong>Grievance Officer:</strong> {SITE_CONFIG.founder.name}</p>
                <p><strong>Brand / Entity:</strong> {SITE_CONFIG.legalEntity}</p>
                <p>
                  <strong>Official Email:</strong>{' '}
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}`}
                    className="text-[#9F7E28] font-semibold underline"
                  >
                    {SITE_CONFIG.contactEmail}
                  </a>
                </p>
                <p><strong>Website:</strong> {SITE_CONFIG.url}</p>
                <p><strong>Location:</strong> {SITE_CONFIG.jurisdiction}</p>
                <p><strong>Support Hours:</strong> {SITE_CONFIG.supportHours}</p>
                <p><strong>Response SLA:</strong> Within 48 hours (24 hours for billing/refund queries)</p>
              </div>
            </section>

            {/* Related Policy Links */}
            <div className="pt-4 border-t border-[#F2ECE1] flex flex-wrap items-center gap-3 text-xs">
              <span className="text-[#8B7355] font-medium inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#C9A84C]" />
                Related Policies:
              </span>
              <Link href="/terms" className="text-[#9F7E28] font-semibold underline hover:text-[#291418]">
                Terms &amp; Conditions
              </Link>
              <Link href="/refund" className="text-[#9F7E28] font-semibold underline hover:text-[#291418]">
                Refund Policy
              </Link>
              <Link href="/shipping" className="text-[#9F7E28] font-semibold underline hover:text-[#291418]">
                Delivery Policy
              </Link>
              <Link href="/about" className="text-[#9F7E28] font-semibold underline hover:text-[#291418]">
                About Us
              </Link>
              <Link href="/contact" className="text-[#9F7E28] font-semibold underline hover:text-[#291418]">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </main>

      <WeddingFooter />
    </div>
  );
}
