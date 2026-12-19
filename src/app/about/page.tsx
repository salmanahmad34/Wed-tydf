import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { WeddingNavbar, WeddingFooter } from '@/components/layout/WeddingSiteChrome';
import { SITE_CONFIG } from '@/config/site';
import { ORDERED_THEME_IDS, THEMES } from '@/lib/themes';
import {
  Heart,
  Crown,
  ArrowRight,
  Mail,
  Clock,
  ShieldCheck,
  MapPin,
  GraduationCap,
  Layers,
  EyeOff,
  FileText,
  Sparkles,
  Globe,
  Check,
} from 'lucide-react';

export const metadata: Metadata = {
  title: `About ${SITE_CONFIG.name} — Built by ${SITE_CONFIG.founder.name} | 3D Digital Wedding Invitations`,
  description: `${SITE_CONFIG.name} (${SITE_CONFIG.url.replace(/^https?:\/\//, '')}) is an independent Indian platform created by ${SITE_CONFIG.founder.name} from ${SITE_CONFIG.jurisdiction}, offering ${SITE_CONFIG.suiteCount} bespoke 3D digital wedding invitation suites at flat ${SITE_CONFIG.pricing.display} per card.`,
  alternates: {
    canonical: `${SITE_CONFIG.url}/about`,
  },
  openGraph: {
    title: `About ${SITE_CONFIG.name} — Built by ${SITE_CONFIG.founder.name}`,
    description: `Meet the founder, explore all ${SITE_CONFIG.suiteCount} royal 3D digital wedding suites, and learn about our privacy-first platform at flat ${SITE_CONFIG.pricing.display} per card.`,
    url: `${SITE_CONFIG.url}/about`,
    siteName: SITE_CONFIG.name,
    images: [
      {
        url: `${SITE_CONFIG.url}/assets/logo-circle.png`,
        width: 1024,
        height: 1024,
        alt: `${SITE_CONFIG.name} Monogram Emblem`,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
};

const aboutJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  mainEntity: {
    '@type': 'Organization',
    name: SITE_CONFIG.name,
    alternateName: SITE_CONFIG.shortName,
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}/assets/logo-circle.png`,
    email: SITE_CONFIG.contactEmail,
    founder: {
      '@type': 'Person',
      '@id': SITE_CONFIG.founder.id,
      name: SITE_CONFIG.founder.name,
      jobTitle: SITE_CONFIG.founder.role,
      alumniOf: SITE_CONFIG.founder.education,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Azamgarh',
        addressRegion: 'Uttar Pradesh',
        addressCountry: 'India',
      },
      email: SITE_CONFIG.contactEmail,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      email: SITE_CONFIG.contactEmail,
      contactType: 'customer support',
    },
    description: `Independent Indian platform turning traditional royal wedding invitations into 3D digital cards with live RSVP tracking at flat ${SITE_CONFIG.pricing.display}.`,
  },
};

const COMPANY_FACTS = [
  { label: 'Brand Name', value: `${SITE_CONFIG.name} (${SITE_CONFIG.shortName})` },
  { label: 'Entity Type', value: 'Independent Brand / Sole Proprietorship' },
  { label: 'Founder & Lead Developer', value: SITE_CONFIG.founder.name },
  { label: 'Operating Location', value: SITE_CONFIG.jurisdiction },
  { label: 'Official Website', value: SITE_CONFIG.url, isLink: true, href: SITE_CONFIG.url },
  {
    label: 'Official Support & Grievance Email',
    value: SITE_CONFIG.contactEmail,
    isLink: true,
    href: `mailto:${SITE_CONFIG.contactEmail}`,
  },
  { label: 'Product Type', value: '100% Digital 3D Wedding Invitations & RSVP Platform' },
  { label: 'Signature Design Suites', value: `${SITE_CONFIG.suiteCount} Curated Themes` },
  { label: 'Pricing', value: `Flat ${SITE_CONFIG.pricing.display} INR per card (one-time, no subscription)` },
  { label: 'Card Validity', value: `${SITE_CONFIG.cardValidityDays} Days from activation (auto-expiry)` },
  { label: 'Delivery Mode', value: 'Instant Web Delivery (0–5 mins, ₹0 shipping)' },
  { label: 'Payment Partner', value: 'Razorpay Software Private Limited (UPI, Cards, NetBanking)' },
  { label: 'Support Hours', value: SITE_CONFIG.supportHours },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#291418] font-sans flex flex-col justify-between">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <WeddingNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-20 w-full space-y-10 sm:space-y-12">
        {/* Hero Header */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F6EEDB] border border-[#E2D7BD] text-xs font-semibold text-[#8B7355]">
            <Crown className="w-3.5 h-3.5 text-[#C9A84C]" />
            <span>Our Story &bull; Independent Platform &bull; Made in India</span>
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-[#291418] tracking-tight">
            About {SITE_CONFIG.name}
          </h1>
          <p className="text-sm sm:text-base text-[#6E5D4B] leading-relaxed">
            Bringing the warmth, dignity, and royal majesty of traditional Indian wedding invitations into the modern WhatsApp era.
          </p>
        </div>

        {/* Core Value Proposition Card */}
        <div className="rounded-3xl bg-white border border-[#E2D7BD] p-6 sm:p-10 editorial-card-shadow space-y-6">
          <div className="border-l-4 border-[#C9A84C] pl-4 sm:pl-6 space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#291418]">
              Royal Invitations Reimagined for {SITE_CONFIG.pricing.display}
            </h2>
            <p className="text-sm sm:text-base text-[#4A3D34] leading-relaxed">
              <strong>{SITE_CONFIG.name} ({SITE_CONFIG.shortName})</strong> is an independent Indian platform that transforms traditional royal wedding stationery — such as the <strong>3D Lifafa envelope</strong>, the <strong>Shahi Palace double gates</strong>, and the <strong>Shahi Farmaan scroll</strong> — into cinematic, interactive web invitations. For a flat <strong>{SITE_CONFIG.pricing.display} per card</strong>, hosts receive a fully customizable invitation, unlimited personalized WhatsApp guest links, and a live RSVP dashboard active for {SITE_CONFIG.cardValidityDays} days.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4 border-t border-[#F2ECE1]">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center shrink-0 mt-0.5">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#291418] block">{SITE_CONFIG.suiteCount} Suites</span>
                <span className="text-[11px] text-[#7A6A5E]">3D reveals &amp; cinema intros</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center shrink-0 mt-0.5">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#291418] block">{SITE_CONFIG.cardValidityDays} Days Active</span>
                <span className="text-[11px] text-[#7A6A5E]">Auto-expiry protects privacy</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#291418] block">Flat {SITE_CONFIG.pricing.display}</span>
                <span className="text-[11px] text-[#7A6A5E]">No hidden fees or subscriptions</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center shrink-0 mt-0.5">
                <EyeOff className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#291418] block">Private Links</span>
                <span className="text-[11px] text-[#7A6A5E]">Noindex &amp; never sold</span>
              </div>
            </div>
          </div>
        </div>

        {/* Company & Merchant Fact Sheet */}
        <div className="rounded-3xl bg-white border border-[#E2D7BD] p-6 sm:p-10 editorial-card-shadow space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C9A84C] inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>Official Company Details</span>
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#291418]">
              Platform &amp; Merchant Overview
            </h2>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E8DFD1]">
            <dl className="divide-y divide-[#F2ECE1] text-xs sm:text-sm">
              {COMPANY_FACTS.map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 px-4 sm:px-5 py-3 bg-white odd:bg-[#FAF8F5]"
                >
                  <dt className="sm:col-span-4 font-semibold text-[#5A4636]">{item.label}</dt>
                  <dd className="sm:col-span-8 text-[#291418] break-words">
                    {item.isLink && item.href ? (
                      <a
                        href={item.href}
                        className="text-[#9F7E28] font-medium underline hover:text-[#291418]"
                      >
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Why I Built This */}
        <div className="rounded-3xl bg-[#FAF8F5] border border-[#E8DFD1] p-6 sm:p-10 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C9A84C]">
            <Heart className="w-4 h-4 text-[#C9A84C]" />
            <span>The Heart Behind The Project</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#291418]">
            Why I built this
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-[#4A3D34] leading-relaxed">
            <p>
              In an Indian wedding, the invitation is never just information. It is the moment a family says, <em>&ldquo;you are a part of our celebration.&rdquo;</em> The heavy card, the lifafa you slowly open, the palace motifs, the gold lettering: that feeling is a tradition in itself.
            </p>
            <p>
              When invitations moved to WhatsApp, most of that warmth turned into a flat image or a forwarded PDF. I missed it. So I decided to bring the royal look back, in a form that fits how families invite each other today — without charging thousands of rupees or forcing guests to download an app.
            </p>
          </div>
        </div>

        {/* Founder Bio Card */}
        <div id="salman" className="rounded-3xl bg-white border border-[#E2D7BD] p-6 sm:p-10 editorial-card-shadow space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#F2ECE1]">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#C9A84C]/15 border-2 border-[#C9A84C] flex items-center justify-center text-[#9F7E28] shrink-0 font-serif text-xl font-bold">
                SA
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#C9A84C] block">
                  Solo Builder &amp; Founder
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#291418]">
                  {SITE_CONFIG.founder.name}
                </h3>
                <span className="text-xs text-[#7A6A5E] flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C9A84C]" />
                  {SITE_CONFIG.jurisdiction}
                </span>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF7F2] border border-[#E2D7BD] text-xs text-[#5A4636]">
              <GraduationCap className="w-4 h-4 text-[#C9A84C]" />
              <span>B.Tech Student &bull; Full-Stack Developer</span>
            </div>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-[#4A3D34] leading-relaxed">
            <h4 className="font-serif text-xl font-semibold text-[#291418]">
              Who I am
            </h4>
            <p>
              Hi, I&apos;m <strong>{SITE_CONFIG.founder.name}</strong>, a B.Tech student from <strong>{SITE_CONFIG.jurisdiction}</strong>. I built {SITE_CONFIG.name} independently, with no team behind it — designing, coding, and supporting every feature personally. Every design, from the Royal Lifafa to the Mughal Arch and Golden Palace suites, is crafted with one idea: <em>your guests should feel invited, not just informed</em>.
            </p>
          </div>
        </div>

        {/* All 13 Signature Suites */}
        <div className="rounded-3xl bg-white border border-[#E2D7BD] p-6 sm:p-10 editorial-card-shadow space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C9A84C] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Curated Collection</span>
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#291418]">
                Our {SITE_CONFIG.suiteCount} Signature Suites
              </h2>
            </div>
            <Link
              href="/#designs"
              className="text-xs font-semibold text-[#9F7E28] hover:text-[#291418] inline-flex items-center gap-1 underline"
            >
              <span>Preview all live samples</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ORDERED_THEME_IDS.map((id, index) => {
              const theme = THEMES[id];
              return (
                <div
                  key={id}
                  className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD1] flex items-start gap-3"
                >
                  <span
                    className="w-7 h-7 rounded-full border border-white shadow-xs text-[10px] font-bold text-white flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: theme.previewColor }}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-base font-semibold text-[#291418] leading-snug">
                      {theme.name}
                    </h3>
                    <p className="text-[11px] text-[#6E5D4B] leading-relaxed mt-0.5">
                      {theme.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Privacy, Trust & Craftsmanship Commitments */}
        <div className="rounded-3xl bg-[#FAF8F5] border border-[#E8DFD1] p-6 sm:p-10 space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C9A84C] block">
              Our Principles
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#291418]">
              Privacy, Modesty &amp; Honest Pricing
            </h2>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#4A3D34]">
            {[
              'Flat ₹99 one-time fee per card — zero subscriptions or hidden charges.',
              'Interactive, unwatermarked demo previews for every suite before you pay.',
              'Every private invitation card is noindex and blocked from search & AI scrapers.',
              '30-day automatic expiry keeps personal family celebrations off the open web.',
              'We never sell, rent, or monetize guest lists or family phone numbers.',
              'Custom audio only — you stay in control of the music on your card.',
              'Payments processed securely by Razorpay; zero banking or card data stored.',
              'Smart optional sections hide automatically whenever left blank.',
            ].map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#E8DFD1]"
              >
                <Check className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* How It Works - 5 Steps */}
        <div className="rounded-3xl bg-white border border-[#E2D7BD] p-6 sm:p-10 editorial-card-shadow space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C9A84C] block">
              Simple &bull; Transparent &bull; Elegant
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#291418]">
              How it works
            </h2>
          </div>

          <ol className="space-y-4 text-sm sm:text-base text-[#4A3D34]">
            <li className="flex items-start gap-3.5">
              <span className="w-7 h-7 rounded-full bg-[#F6EEDB] text-[#9F7E28] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-[#E2D7BD]">
                1
              </span>
              <div>
                <strong className="text-[#291418]">Pick a design:</strong> Choose from our {SITE_CONFIG.suiteCount} signature animated themes (Lifafa, Shahi Palace Gate, Frosted Veil, Shahi Farmaan, and Golden Palace cinema intros).
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <span className="w-7 h-7 rounded-full bg-[#F6EEDB] text-[#9F7E28] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-[#E2D7BD]">
                2
              </span>
              <div>
                <strong className="text-[#291418]">Add your details:</strong> Enter couple names, dates, venues, and your family&apos;s personal message. Optional modules (Timeline, Photos, Menu, Contacts, Attire) only appear if you fill them.
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <span className="w-7 h-7 rounded-full bg-[#F6EEDB] text-[#9F7E28] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-[#E2D7BD]">
                3
              </span>
              <div>
                <strong className="text-[#291418]">Pay a flat {SITE_CONFIG.pricing.display}:</strong> One-time activation via Razorpay (UPI, Cards, NetBanking). Zero subscriptions, zero hidden charges.
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <span className="w-7 h-7 rounded-full bg-[#F6EEDB] text-[#9F7E28] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-[#E2D7BD]">
                4
              </span>
              <div>
                <strong className="text-[#291418]">Share personalized WhatsApp links:</strong> Generate custom greetings for as many guest families as you like with 1-click WhatsApp sending.
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <span className="w-7 h-7 rounded-full bg-[#F6EEDB] text-[#9F7E28] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-[#E2D7BD]">
                5
              </span>
              <div>
                <strong className="text-[#291418]">Track RSVPs live on your dashboard:</strong> Monitor attendance confirmations, meal counts, and wishes live for {SITE_CONFIG.cardValidityDays} days, with priority WhatsApp support unlocked inside your dashboard.
              </div>
            </li>
          </ol>
        </div>

        {/* Policies & Transparency Links */}
        <div className="rounded-3xl bg-white border border-[#E2D7BD] p-6 sm:p-8 editorial-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#C9A84C] inline-flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              <span>Policies &amp; Transparency</span>
            </span>
            <p className="text-xs sm:text-sm text-[#5A4636]">
              Review our official legal, privacy, refund, and delivery policies anytime.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <Link href="/privacy" className="px-3.5 py-2 rounded-lg bg-[#FAF7F2] border border-[#E2D7BD] text-[#291418] hover:border-[#C9A84C] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="px-3.5 py-2 rounded-lg bg-[#FAF7F2] border border-[#E2D7BD] text-[#291418] hover:border-[#C9A84C] transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/refund" className="px-3.5 py-2 rounded-lg bg-[#FAF7F2] border border-[#E2D7BD] text-[#291418] hover:border-[#C9A84C] transition-colors">
              Refund Policy
            </Link>
            <Link href="/shipping" className="px-3.5 py-2 rounded-lg bg-[#FAF7F2] border border-[#E2D7BD] text-[#291418] hover:border-[#C9A84C] transition-colors">
              Delivery Policy
            </Link>
          </div>
        </div>

        {/* Questions or Feedback Direct Contact */}
        <div className="rounded-3xl cta-gold-banner p-8 sm:p-12 text-center text-white space-y-4 shadow-xl">
          <div className="w-12 h-12 mx-auto rounded-full bg-white/20 border border-white/30 flex items-center justify-center">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold">
            Questions or feedback?
          </h3>
          <p className="text-sm sm:text-base text-white/90 max-w-xl mx-auto leading-relaxed">
            You are talking directly to the person who built {SITE_CONFIG.name}, so I read every message. Write to me at{' '}
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="underline font-bold text-white hover:text-[#FFF4DD] transition-colors"
            >
              {SITE_CONFIG.contactEmail}
            </a>
            .
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="px-6 py-3 rounded-md bg-white text-[#291418] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#FAF7F2] transition-colors shadow-sm"
            >
              <Mail className="w-4 h-4 text-[#C9A84C]" />
              <span>Email Salman Directly</span>
            </a>
            <Link
              href="/login"
              className="px-6 py-3 rounded-md bg-[#291418] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-black transition-colors shadow-sm"
            >
              <span>Create Your Card @ {SITE_CONFIG.pricing.display}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <WeddingFooter />
    </div>
  );
}
