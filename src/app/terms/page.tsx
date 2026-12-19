import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { WeddingNavbar, WeddingFooter } from '@/components/layout/WeddingSiteChrome';
import { FileText, ShieldCheck, CreditCard, Clock, Scale } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: `Terms & Conditions — ${SITE_CONFIG.name} (${SITE_CONFIG.shortName})`,
  description: `Official terms and conditions governing accounts, flat ₹99 payments, coupons, 30-day card validity, acceptable use, intellectual property, and dispute resolution on ${SITE_CONFIG.name}.`,
  alternates: {
    canonical: `${SITE_CONFIG.url}/terms`,
  },
  openGraph: {
    title: `Terms & Conditions — ${SITE_CONFIG.name}`,
    description: `Official terms of service for ${SITE_CONFIG.name} (${SITE_CONFIG.url}).`,
    url: `${SITE_CONFIG.url}/terms`,
    siteName: SITE_CONFIG.name,
    type: 'website',
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#291418] font-sans flex flex-col justify-between">
      <WeddingNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full">
        <div className="rounded-3xl bg-white border border-[#E2D7BD] p-6 sm:p-10 editorial-card-shadow space-y-8">
          {/* Header */}
          <div className="space-y-3 border-b border-[#F2ECE1] pb-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F6EEDB] border border-[#E2D7BD] text-xs font-semibold text-[#8B7355]">
              <FileText className="w-3.5 h-3.5 text-[#C9A84C]" />
              <span>Legal Agreement &amp; Service Terms</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#291418]">
              Terms &amp; Conditions
            </h1>
            <p className="text-xs sm:text-sm text-[#7A6A5E]">
              Effective Date: December 2026 &bull; {SITE_CONFIG.name} ({SITE_CONFIG.shortName}) &bull;{' '}
              <a
                href={SITE_CONFIG.url}
                className="text-[#8B7355] underline hover:text-[#291418]"
              >
                {SITE_CONFIG.url.replace(/^https?:\/\//, '')}
              </a>
            </p>
          </div>

          {/* Quick Key Terms */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1]">
            <div className="flex items-start gap-2.5">
              <CreditCard className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-xs text-[#291418] block">Flat {SITE_CONFIG.pricing.display} / Card</span>
                <span className="text-[11px] text-[#7A6A5E]">One-time payment via Razorpay</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-xs text-[#291418] block">{SITE_CONFIG.cardValidityDays}-Day Validity</span>
                <span className="text-[11px] text-[#7A6A5E]">Unlimited edits &amp; live RSVPs</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Scale className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-xs text-[#291418] block">Jurisdiction</span>
                <span className="text-[11px] text-[#7A6A5E]">{SITE_CONFIG.jurisdiction}</span>
              </div>
            </div>
          </div>

          <div className="space-y-7 text-sm text-[#4A3D34] leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing, browsing, creating an account on, or purchasing digital wedding invitation cards from <strong>{SITE_CONFIG.name} ({SITE_CONFIG.shortName})</strong> at{' '}
                <code className="px-1.5 py-0.5 rounded bg-[#FAF7F2] border border-[#E8DFD1] text-xs">
                  {SITE_CONFIG.url}
                </code>
                , operated by <strong>{SITE_CONFIG.founder.name}</strong> ({SITE_CONFIG.jurisdiction}), you agree to be bound by these Terms &amp; Conditions, our{' '}
                <Link href="/privacy" className="text-[#9F7E28] font-semibold underline">
                  Privacy Policy
                </Link>
                ,{' '}
                <Link href="/refund" className="text-[#9F7E28] font-semibold underline">
                  Cancellation &amp; Refund Policy
                </Link>
                , and{' '}
                <Link href="/shipping" className="text-[#9F7E28] font-semibold underline">
                  Shipping &amp; Delivery Policy
                </Link>
                . If you do not agree, please do not use the platform.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                2. Eligibility &amp; Host Accounts
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>You must be at least 18 years old (or acting with parental/guardian authorization) to create an account or make a purchase.</li>
                <li>Authentication is supported via Email OTP or Google OAuth. You are responsible for keeping access to your email/Google account secure and for all actions performed inside your Host Dashboard.</li>
                <li>You agree to provide accurate contact and billing information when purchasing or requesting support.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                3. Platform Services &amp; Digital Deliverables
              </h2>
              <p>
                Eternal Vowz is a <strong>100% digital web platform</strong> (no physical paper cards or postal shipping) that enables hosts to design, publish, and manage interactive 3D wedding invitations:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Access to our collection of <strong>{SITE_CONFIG.suiteCount} signature animated suites</strong> (including 3D Lifafa envelopes, Shahi Palace double gates, Frosted-Blur veils, Shahi Farmaan gold blueprint reveal, cinema video intros, and interactive scratch-to-reveal dates).</li>
                <li>Smart Conditional Card Builder: optional sections (schedule, gallery, dress code, menu, story, wishes, contacts, accommodation, FAQ) automatically hide when left blank or disabled.</li>
                <li>Unlimited unique personalized guest links for sharing via WhatsApp, SMS, or email.</li>
                <li>Customizable RSVP form, live attendance dashboard, headcount summary, and CSV export.</li>
                <li>Custom audio support only: Eternal Vowz does not supply pre-bundled copyrighted music tracks; hosts may optionally upload or link their own authorized audio file.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                4. Pricing, Coupons &amp; Payment Terms
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Flat One-Time Fee:</strong> Each wedding card license is priced at a flat <strong>{SITE_CONFIG.pricing.display} (Ninety-Nine Indian Rupees)</strong> per card, inclusive of applicable taxes, with no recurring subscription.
                </li>
                <li>
                  <strong>Authoritative Server Pricing:</strong> All payable totals and coupon discounts are calculated and verified strictly on our servers. Client-side modifications are invalid.
                </li>
                <li>
                  <strong>Payment Gateway:</strong> Payments (UPI, Credit/Debit Cards, NetBanking, supported wallets) are processed securely through <strong>Razorpay Software Private Limited</strong>. Eternal Vowz does not store card numbers, CVV, or UPI MPINs.
                </li>
                <li>
                  <strong>Promotional &amp; Reward Coupons:</strong> Coupons may carry expiry dates, global usage caps, and a one-time-per-user redemption limit. Coupons have no cash value, cannot be exchanged for money, and may be revoked if misused or obtained through fraudulent activity.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                5. {SITE_CONFIG.cardValidityDays}-Day Card Validity &amp; Renewal
              </h2>
              <p>
                Each paid card license remains active for <strong>{SITE_CONFIG.cardValidityDays} calendar days</strong> from activation, during which you receive unlimited live edits and unlimited guest RSVPs. After {SITE_CONFIG.cardValidityDays} days, the public invitation link expires automatically to protect your family&apos;s privacy. Hosts may reactivate an expired card for another {SITE_CONFIG.cardValidityDays}-day cycle from the Host Dashboard at the applicable card fee.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                6. Digital Delivery, Cancellations &amp; Refunds
              </h2>
              <p>
                Published cards activate instantaneously online (typically 0–5 minutes, maximum 2 hours) with ₹0 shipping charges. Full details are set out in our{' '}
                <Link href="/shipping" className="text-[#9F7E28] font-semibold underline">
                  Shipping &amp; Delivery Policy
                </Link>
                . Cancellation and refund eligibility (including duplicate payments or technical non-delivery, replied within 24 hours, approved refunds credited in 5–7 working days) are governed by our{' '}
                <Link href="/refund" className="text-[#9F7E28] font-semibold underline">
                  Cancellation &amp; Refund Policy
                </Link>
                .
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                7. User Content, Custom Uploads &amp; Acceptable Use
              </h2>
              <p>
                You retain ownership of the text, couple photos, family details, and audio you upload (&ldquo;User Content&rdquo;), and grant Eternal Vowz a limited license solely to host, format, and display it as part of your invitation card. You represent that you have full permission/rights to share all uploaded photos, music, and guest contact information.
              </p>
              <p>You agree <strong>NOT</strong> to:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Upload unlawful, defamatory, abusive, hateful, harassing, fraudulent, copyright-infringing, or sexually explicit content.</li>
                <li>Create cards impersonating any couple, individual, or family without their explicit consent.</li>
                <li>Attempt to scrape, reverse-engineer, bypass rate limits, tamper with Razorpay payment verification signatures, or probe protected APIs.</li>
              </ul>
              <p>
                We reserve the right to suspend or remove any card or account that violates these terms or poses a legal/security risk.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                8. Intellectual Property Rights
              </h2>
              <p>
                All platform source code, 3D envelope/gate reveal engines, UI layouts, branding, monogram emblems, typography pairings, copy, and Eternal Vowz illustration assets are the exclusive intellectual property of {SITE_CONFIG.name}. Purchasing a card grants a personal, non-exclusive, non-transferable license for one wedding celebration and does not permit reselling, redistributing, or cloning our templates or assets.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                9. Third-Party Services &amp; External Links
              </h2>
              <p>
                Invitations and checkout flows integrate with third-party services such as Razorpay (payments), Supabase (database/auth), Google Maps (directions links), WhatsApp (link sharing), and any external audio URLs provided by hosts. Eternal Vowz is not responsible for the uptime, content, or privacy practices of external websites or third-party networks.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                10. Disclaimers &amp; Limitation of Liability
              </h2>
              <p>
                The service is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without warranties of uninterrupted availability. While we strive for high uptime, we are not liable for delays or outages caused by telecom carriers, WhatsApp link previews, cloud host maintenance, banking networks, or force majeure events. To the maximum extent permitted by law, Eternal Vowz&apos;s aggregate liability for any claim arising from a card shall not exceed the actual amount paid by you for that specific card license (up to {SITE_CONFIG.pricing.display}).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                11. Indemnification &amp; Changes to Terms
              </h2>
              <p>
                You agree to indemnify and hold harmless {SITE_CONFIG.name} and {SITE_CONFIG.founder.name} from claims, losses, or legal costs arising from your breach of these Terms or unauthorized use of third-party photos, audio, or personal data inside your card. We may revise these Terms from time to time by updating the effective date on this page; continued use constitutes acceptance of the revised Terms.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                12. Governing Law &amp; Dispute Resolution
              </h2>
              <p>
                These Terms are governed by and construed in accordance with the laws of the <strong>Republic of India</strong>. Before initiating formal legal action, both parties agree to attempt good-faith resolution by writing to our Grievance Officer. Any unresolved dispute shall be subject to the exclusive jurisdiction of the competent courts in <strong>{SITE_CONFIG.jurisdiction}</strong>.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#291418]">
                13. Contact &amp; Grievance Redressal
              </h2>
              <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] text-xs sm:text-sm space-y-1.5">
                <p><strong>Merchant / Legal Entity:</strong> {SITE_CONFIG.legalEntity}</p>
                <p><strong>Founder &amp; Grievance Officer:</strong> {SITE_CONFIG.founder.name}</p>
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
                <p><strong>Operating Location:</strong> {SITE_CONFIG.jurisdiction}</p>
                <p><strong>Support Hours:</strong> {SITE_CONFIG.supportHours}</p>
                <p><strong>Response SLA:</strong> Within 48 hours (24 hours for billing/refund queries)</p>
              </div>
            </section>

            {/* Related Policy Links */}
            <div className="pt-4 border-t border-[#F2ECE1] flex flex-wrap items-center gap-3 text-xs">
              <span className="text-[#8B7355] font-medium inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C9A84C]" />
                Related Pages:
              </span>
              <Link href="/privacy" className="text-[#9F7E28] font-semibold underline hover:text-[#291418]">
                Privacy Policy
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
