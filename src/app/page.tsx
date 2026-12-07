'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import EnvelopeExperience from '@/components/envelope/EnvelopeExperience';
import {
  INITIAL_DEMO_INVITATION,
  SECOND_DEMO_INVITATION,
  THIRD_DEMO_INVITATION,
  FOURTH_DEMO_INVITATION,
  FIFTH_DEMO_INVITATION,
  SIXTH_DEMO_INVITATION,
  SEVENTH_DEMO_INVITATION,
  EIGHTH_DEMO_INVITATION,
  NINTH_DEMO_INVITATION,
  BIRTHDAY_DEMO_INVITATION,
} from '@/lib/data-service';
import { trackMetaViewContent } from '@/lib/meta-pixel';
import { Invitation } from '@/types/database';
import { WeddingNavbar, WeddingFooter } from '@/components/layout/WeddingSiteChrome';
import { SITE_CONFIG } from '@/config/site';
import { SHARED_FAQS } from '@/data/faqs';
import {
  Check,
  X,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Pointer,
  ExternalLink,
  Sliders,
  Crown,
  ShieldCheck,
  Clock,
  Lock,
  MessageCircle,
  ChevronDown,
  Mail,
  FileText,
  Eye,
  Zap,
  Users,
  MapPin,
  HelpCircle,
  Share2,
} from 'lucide-react';

const DYNAMIC_HERO_PHRASES = [
  'be remembered',
  'Digital Wedding Card',
  '3D Royal Lifafa',
  'Palace Gate Reveal',
  'Frosted Veil Suite',
];

const MARQUEE_ROW_ONE = [
  'Digital Wedding Card',
  '3D Embossed Royal Lifafa',
  '3D Shahi Palace Double-Gates',
  'Cinematic Frosted-Blur Veil',
  'Personalized Guest Links',
  'Instant WhatsApp Delivery',
  'Live Read Receipts',
  'Modest & Halal Suites',
];

const MARQUEE_ROW_TWO = [
  'Wedding Invitation',
  'Flat ₹99 Per Card',
  'Smart Optional Card Builder',
  'Real-Time RSVP Headcount',
  'Halal Catering Summary',
  'One-Tap Google Maps',
  'Card Active for 30 Days',
  'Post-Purchase WhatsApp Support',
];

const SIGNATURE_CARD_DESIGNS = [
  {
    id: 'pearl-veil',
    category: '3D Cinema Reveal',
    badge: '✨ 3D Cinema Reveal',
    name: 'Pearl Botanical Veil',
    couple: 'Layla & Omar',
    slug: 'layla-omar-veil',
    query: '',
    price: '₹99',
    heroImg: '/assets/thumbs/pearl-veil.webp',
    shortDesc: 'Tap anywhere to glide through a floral marble lattice into a candlelit palace hall.',
  },
  {
    id: 'blush-floral',
    category: '3D Gold Dust Reveal',
    badge: '✨ 3D Gold Dust',
    name: 'Shahi Palace Gates',
    couple: 'Amira & Rayyan',
    slug: 'amira-rayyan-palace',
    query: '',
    price: '₹99',
    heroImg: '/assets/thumbs/blush-floral.webp',
    shortDesc: 'Tap anywhere as gold dust & rose petals reveal a sunlit mountain pavilion.',
  },
  {
    id: 'tuscan-sunset',
    category: '3D Haveli Courtyard',
    badge: '✨ Most Popular',
    name: 'Tuscan Sunset Rose',
    couple: 'Sophia & Alexander',
    slug: 'sophia-alexander',
    query: '?guest=vip-tariq-family',
    price: '₹99',
    heroImg: '/assets/thumbs/tuscan-sunset.webp',
    shortDesc: 'Tap anywhere as grand royal haveli doors swing open into a chandelier courtyard.',
  },
  {
    id: 'royal-emerald',
    category: '3D Silk Veil Reveal',
    badge: '✨ Royal Nikah',
    name: 'Royal Mughal Arch',
    couple: 'Zoya & Ayaan',
    slug: 'zoya-ayaan-nikah',
    query: '?guest=guest-zaid-khan',
    price: '₹99',
    heroImg: '/assets/thumbs/royal-emerald.webp',
    shortDesc: 'Tap anywhere as gold-embroidered silk veils part to reveal a candlelit Mughal palace.',
  },
  {
    id: 'midnight-minimalist',
    category: '3D Wax Box Reveal',
    badge: '✨ Trend 2027',
    name: 'Celestial Starlight',
    couple: 'Fatima & Hamza',
    slug: 'fatima-hamza-starlight',
    query: '',
    price: '₹99',
    heroImg: '/assets/thumbs/midnight-minimalist.webp',
    shortDesc: 'Tap anywhere as a wax-sealed emerald silk box opens into a mountaintop floral arch.',
  },
  {
    id: 'kashmir-lotus',
    category: '3D Frosted Mist',
    badge: '✨ Kashmiri Romance',
    name: 'Kashmir Chinar Lotus',
    couple: 'Mir weds Falak',
    slug: 'mir-weds-falak',
    query: '',
    price: '₹99',
    heroImg: '/assets/thumbs/kashmir-lotus.webp',
    shortDesc: 'Misty lavender silk veil opening into Dal Lake lotus blossoms and golden Chinar leaf filigree.',
  },
  {
    id: 'shahi-crimson',
    category: '3D Crimson Velvet',
    badge: '✨ 24K Gold Zari',
    name: 'Shahi Crimson & Zari',
    couple: 'Kabir weds Roshni',
    slug: 'kabir-weds-roshni',
    query: '',
    price: '₹99',
    heroImg: '/assets/thumbs/shahi-crimson.webp',
    shortDesc: 'Heritage deep crimson velvet Lifafa with 24K gold zari borders, rose petals & sitar melodies.',
  },
  {
    id: 'jodhpur-sapphire',
    category: '3D Royal Darbar',
    badge: '✨ Royal Sapphire',
    name: 'Jodhpur Sapphire Darbar',
    couple: 'Zayn weds Anaya',
    slug: 'zayn-weds-anaya',
    query: '',
    price: '₹99',
    heroImg: '/assets/thumbs/jodhpur-sapphire.webp',
    shortDesc: 'Royal sapphire velvet envelope opening into a 24K gold Jharokha archway with marigold garlands.',
  },
  {
    id: 'nawabi-zardozi',
    category: '3D Palace Formation',
    badge: '✨ 3D Palace Formation',
    name: 'Nawabi Ivory & Zardozi',
    couple: 'Rayaan weds Meher',
    slug: 'rayaan-weds-meher',
    query: '',
    price: '₹99',
    heroImg: '/assets/thumbs/nawabi-zardozi.webp',
    shortDesc: 'Tap anywhere as a 24K gold zardozi blueprint materializes into a candlelit Lucknowi marble Baradari.',
  },
];

const BIRTHDAY_CARD_DESIGNS = [
  {
    id: 'birthday-little-prince',
    badge: '🎂 Cake Candle Reveal',
    name: 'Birthday Gift & Cake Surprise',
    person: 'Happy Birthday Little Ayaan',
    slug: 'ayaan-1st-birthday',
    price: '₹29',
    heroImg: '/assets/thumbs/birthday-little-prince.webp',
    shortDesc:
      'Animated party bunting & birthday cake where blowing out all 5 candles unlocks 4–5 framed & decorated photos, wish letter & custom song.',
  },
];

const FILTER_CATEGORIES = [
  'All Designs',
  '3D Cinema Reveal',
  '3D Gold Dust Reveal',
  '3D Haveli Courtyard',
  '3D Silk Veil Reveal',
  '3D Wax Box Reveal',
  '3D Palace Formation',
  '3D Royal Darbar',
  '3D Crimson Velvet',
  '3D Frosted Mist',
];

const COMPARISON_ROWS = [
  {
    icon: 'zap' as const,
    feature: 'Total Cost (300+ Guests Example)',
    sub: 'Printing, envelopes & delivery',
    physical: '₹6,900 for 300 cards (₹23/card tier 2 benchmark) + extra courier & sweet box costs',
    digital: 'Flat ₹99 per wedding card — save ₹6,801 (~98% less in this real example)',
  },
  {
    icon: 'clock' as const,
    feature: 'Time to Create & Deliver',
    sub: 'From draft to every family',
    physical: '2 – 4 weeks printing & postal delivery delays',
    digital: 'Ready in 3 minutes · instant 1-click WhatsApp delivery',
  },
  {
    icon: 'sparkles' as const,
    feature: 'Guest Opening Experience',
    sub: 'First impression & wow factor',
    physical: 'Static paper envelope discarded after the event',
    digital: '3D Lifafa, 3D Palace Gates, or Frosted-Blur Veil + ambient music',
  },
  {
    icon: 'users' as const,
    feature: 'RSVP & Catering Count',
    sub: 'Attendance & meal preferences',
    physical: 'Manual phone calls to confirm every family',
    digital: 'Built-in live RSVP form, headcount & meal preferences summary',
  },
  {
    icon: 'sliders' as const,
    feature: 'Smart Optional Builder',
    sub: 'Edits & custom sections',
    physical: 'Fixed printed text — typos or date changes require reprinting',
    digital: 'Fill only Main Details (Names, Date, Venue) — rest hides automatically',
  },
  {
    icon: 'map' as const,
    feature: 'Directions & Live Updates',
    sub: 'Navigation & schedule changes',
    physical: 'Printed text address or confusing sketch map',
    digital: 'One-tap Google Maps navigation & instant live edits anytime',
  },
  {
    icon: 'shield' as const,
    feature: 'Privacy & Active Validity',
    sub: 'Control over family links',
    physical: 'Printed cards circulate indefinitely',
    digital: 'Card Active for 30 Days, then expires automatically',
  },
];

const FAQ_ITEMS = SHARED_FAQS;

const DEMO_INVITATIONS_BY_THEME: Record<string, Invitation> = {
  'pearl-veil': FIFTH_DEMO_INVITATION,
  'blush-floral': FOURTH_DEMO_INVITATION,
  'tuscan-sunset': INITIAL_DEMO_INVITATION,
  'royal-emerald': SECOND_DEMO_INVITATION,
  'midnight-minimalist': THIRD_DEMO_INVITATION,
  'kashmir-lotus': EIGHTH_DEMO_INVITATION,
  'shahi-crimson': SEVENTH_DEMO_INVITATION,
  'jodhpur-sapphire': SIXTH_DEMO_INVITATION,
  'nawabi-zardozi': NINTH_DEMO_INVITATION,
  'birthday-little-prince': BIRTHDAY_DEMO_INVITATION,
};

export default function LandingPage() {
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(null);
  const [sampleThemeId, setSampleThemeId] = useState<string | null>(null);
  const [showStickyMobileBar, setShowStickyMobileBar] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState('All Designs');

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % DYNAMIC_HERO_PHRASES.length);
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowStickyMobileBar(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openSamplePreview = (themeId: string, label: string) => {
    trackMetaViewContent(label, themeId);
    setSampleThemeId(themeId);
  };

  const previewGuest = {
    id: 'demo-preview',
    invitation_id: INITIAL_DEMO_INVITATION.id,
    guest_name: 'Honored Guest & Family',
    unique_token: 'demo',
    max_allowed_guests: 4,
    rsvp: null,
  };

  const filteredDesigns = SIGNATURE_CARD_DESIGNS.filter(
    (d) => activeCategory === 'All Designs' || d.category === activeCategory
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#291418] font-sans selection:bg-[#C9A84C]/25 selection:text-[#291418] overflow-x-hidden">
      <WeddingNavbar />

      {/* =========================================================================
          1. WOOOWINVITES EDITORIAL HERO (WARM IVORY + CHAMPAGNE GOLD + SINGLE PHONE)
      ========================================================================= */}
      <section className="relative pt-5 pb-9 sm:pt-16 sm:pb-24 hero-radial-glow border-b border-[#E2D7BD]/60 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-16 items-center">
            {/* Left Editorial Column */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-7">
              {/* Tall Poetic Cormorant Garamond H1 with Dynamic Italic Champagne Gold Phrase */}
              <h1 className="font-serif text-[2rem] sm:text-5xl lg:text-6xl xl:text-[66px] leading-[1.12] sm:leading-[1.05] font-normal text-[#291418]">
                <span className="sm:hidden">Invitations designed to</span>
                <span className="hidden sm:inline">
                  Invitations as special as the moment itself &mdash; designed to{' '}
                </span>
                <span className="block mt-0.5 sm:mt-1 h-[1.22em] overflow-hidden relative">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={DYNAMIC_HERO_PHRASES[phraseIndex]}
                      initial={{ opacity: 0, y: 14, filter: 'blur(3px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: -14, filter: 'blur(3px)' }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="inline-block italic text-[#C9A84C] whitespace-nowrap text-[1.9rem] sm:text-[1em]"
                    >
                      {DYNAMIC_HERO_PHRASES[phraseIndex]}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </h1>

              {/* Uppercase Tracked Champagne Eyebrow + Concise Mobile Copy */}
              <div className="space-y-2 sm:space-y-2.5">
                <p className="hidden sm:block text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A84C]">
                  RSVP BUILT-IN &mdash; Effortless guest tracking
                </p>
                <p className="sm:hidden text-[14px] text-[#8B7355] leading-snug max-w-md">
                  Pick from <strong className="text-[#291418] font-medium">9 animated 3D suites</strong> &amp; share instantly on WhatsApp with live RSVP.
                </p>
                <p className="hidden sm:block text-base text-[#8B7355] leading-relaxed max-w-lg">
                  Create cinematic 3D wedding invitations in minutes &mdash; pick from <strong className="text-[#291418] font-medium">9 animated designs</strong>, add your details, and share instantly on WhatsApp.
                </p>
              </div>

              {/* Rectangular Champagne Gold Primary CTA + Anchor Pricing Micro-Copy */}
              <div className="space-y-2.5 sm:space-y-3 pt-0.5 sm:pt-1">
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-4">
                  <Link
                    href="/login?mode=signup&next=%2Fdashboard%3Fnew%3Dtrue"
                    className="button-shine px-3.5 py-3 sm:px-7 sm:py-4 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.18em] inline-flex items-center justify-center gap-1.5 sm:gap-2.5 transition-all shadow-[0_12px_28px_-8px_rgba(201,168,76,0.55)]"
                  >
                    <span className="sm:hidden">Create &bull; ₹99</span>
                    <span className="hidden sm:inline">Create Your Card &bull; ₹99</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => openSamplePreview('tuscan-sunset', 'Tuscan Sunset Rose')}
                    className="px-3 py-3 sm:px-6 sm:py-4 rounded-md bg-white hover:bg-[#F6EEDB] text-[#291418] border border-[#C9A84C]/60 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.16em] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors shadow-2xs cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C9A84C] shrink-0" />
                    <span className="sm:hidden">Live Sample</span>
                    <span className="hidden sm:inline">View Live Sample</span>
                  </button>
                </div>

                <p className="sm:hidden text-[11px] text-[#8B7355] flex items-center gap-1.5 whitespace-nowrap">
                  <span className="font-semibold text-[#291418]">Flat ₹99/card</span>
                  <span>&bull;</span>
                  <span>30 Days Active</span>
                  <span>&bull;</span>
                  <span>Unlimited Guests</span>
                </p>

                <p className="hidden sm:flex text-xs text-[#8B7355] flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold text-[#291418]">Flat ₹99 per card</span>
                  <span>&bull;</span>
                  <span>Unlimited WhatsApp guests</span>
                  <span>&bull;</span>
                  <span>Card 30 Days tak active rahega</span>
                  <span>&bull;</span>
                  <span>256-Bit SSL secure</span>
                </p>
              </div>
            </div>

            {/* Right Column: Clean Tall Smartphone Mockup (Scroll-Friendly on Mobile + Flush 1:1 Fit) */}
            <div className="lg:col-span-6 flex flex-col items-center">
              <div className="w-full max-w-[288px] sm:max-w-[368px] flex items-center justify-between px-3.5 sm:px-4 py-1.5 sm:py-2 mb-2.5 sm:mb-3 rounded-full bg-[#FFFDF8] border border-[#C9A84C]/65 shadow-2xs text-[11px] sm:text-xs text-[#8B7355]">
                <span className="flex items-center gap-1.5 sm:gap-2 font-semibold text-[#291418]">
                  <Pointer className="w-3.5 h-3.5 text-[#C9A84C] animate-bounce shrink-0" />
                  <span className="sm:hidden">Tap Doors Below to Open Card</span>
                  <span className="hidden sm:inline">Live Demo &mdash; Tap Doors Below to Open</span>
                </span>
                <button
                  type="button"
                  onClick={() => setReplayTrigger((prev) => prev + 1)}
                  className="inline-flex items-center gap-1 text-[#C9A84C] hover:text-[#9F7E28] font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Realistic Dark-Bezel Smartphone Mockup */}
              <div className="w-full max-w-[288px] sm:max-w-[368px] rounded-[38px] sm:rounded-[44px] bg-[#1C1415] p-[8px] sm:p-[10px] shadow-[0_32px_70px_-15px_rgba(41,20,24,0.28)] border border-[#C9A84C]/35">
                <div className="w-20 sm:w-24 h-1.5 rounded-full bg-[#3A2D2F] mx-auto mb-1.5 sm:mb-2" />
                <div className="w-full h-[500px] sm:h-[640px] rounded-[30px] sm:rounded-[34px] overflow-hidden overscroll-y-auto touch-pan-y bg-[#f4e2c1] relative">
                  <EnvelopeExperience
                    key={`hero-fixed-card-${replayTrigger}`}
                    invitation={INITIAL_DEMO_INVITATION}
                    guest={previewGuest}
                    autoPlayAudio={true}
                    isPreview={true}
                    allowPageScroll={true}
                    replayTrigger={replayTrigger}
                    onAnimationComplete={() =>
                      trackMetaViewContent('Hero Interactive Demo', 'tuscan-sunset')
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. DUAL COUNTER-SCROLLING CHAMPAGNE KINETIC MARQUEE RIBBONS
      ========================================================================= */}
      <section className="py-3.5 sm:py-6 bg-[#F2ECE1]/60 border-b border-[#E2D7BD]/70 overflow-hidden space-y-2 sm:space-y-2.5 select-none">
        <div className="relative flex overflow-hidden">
          <div className="animate-marquee flex items-center gap-2.5 sm:gap-3 pr-2.5 sm:pr-3">
            {[...MARQUEE_ROW_ONE, ...MARQUEE_ROW_ONE].map((label, idx) => (
              <span
                key={`r1-${idx}`}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white border border-[#E2D7BD] text-[11px] sm:text-xs font-medium text-[#291418] whitespace-nowrap"
              >
                <Crown className="w-3 h-3 text-[#C9A84C]" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="relative flex overflow-hidden">
          <div className="animate-marquee-rev flex items-center gap-2.5 sm:gap-3 pr-2.5 sm:pr-3">
            {[...MARQUEE_ROW_TWO, ...MARQUEE_ROW_TWO].map((label, idx) => (
              <span
                key={`r2-${idx}`}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#FAF7F2] border border-[#E2D7BD]/80 text-[11px] sm:text-xs font-medium text-[#8B7355] whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A84C]" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. CURATED COLLECTION SHOWCASE (#designs — WOOOWINVITES PORTRAIT GRID)
      ========================================================================= */}
      <section id="designs" className="py-10 sm:py-24 border-b border-[#E2D7BD]/60 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Centered Header + Concise Mobile Subtitle / Desktop 3 Gold Checkmarks */}
          <div className="max-w-2xl mx-auto text-center mb-6 sm:mb-10 space-y-2.5 sm:space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1 rounded-full bg-[#F6EEDB] border border-[#E2D7BD] text-[11px] sm:text-xs font-medium text-[#8B7355]">
              <Crown className="w-3.5 h-3.5 text-[#C9A84C]" />
              <span>9 Signature Suites &bull; Flat ₹99</span>
            </span>

            <h2 className="font-serif text-[1.75rem] sm:text-4xl md:text-5xl font-normal text-[#291418] leading-tight">
              Choose from our curated collection
            </h2>

            <p className="sm:hidden text-xs text-[#8B7355]">
              Tap any card to open its live sample &bull; Active 30 days
            </p>

            <ul className="hidden sm:inline-flex space-y-1.5 text-sm text-[#8B7355] flex-col items-start mx-auto pt-1">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#C9A84C] shrink-0" />
                <span>3D Embossed Lifafa, 3D Shahi Palace Gates &amp; Frosted-Blur Veil reveals.</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#C9A84C] shrink-0" />
                <span>Personalize names, optional sections, music &amp; modest Halal artwork.</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#C9A84C] shrink-0" />
                <span>Flat ₹99 per card &bull; Card 30 Days tak active rahega with live RSVPs.</span>
              </li>
            </ul>
          </div>

          {/* Swipeable Horizontal Pill Filter Tabs on Mobile / Wrapped Centered on Desktop */}
          <div className="flex sm:flex-wrap items-center sm:justify-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 mb-6 sm:mb-10">
            {FILTER_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#C9A84C] text-white shadow-sm'
                      : 'bg-white text-[#5A4636] border border-[#E2D7BD] hover:bg-[#F6EEDB]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* 2-Column Mobile / 4-Column Desktop Portrait Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredDesigns.map((design) => (
              <div
                key={design.id}
                className="rounded-xl sm:rounded-2xl bg-white border border-[#E2D7BD]/90 overflow-hidden flex flex-col justify-between editorial-card-shadow hover:-translate-y-1 hover:border-[#C9A84C] transition-all duration-300 group w-full"
              >
                {/* 9:16 Portrait Artwork — Opens Instant Live Sample Modal */}
                <button
                  type="button"
                  onClick={() => openSamplePreview(design.id, design.name)}
                  className="relative aspect-[9/16] w-full overflow-hidden bg-[#291418] block text-left cursor-pointer"
                >
                  <img
                    src={design.heroImg}
                    alt={design.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15 pointer-events-none" />

                  {/* Top-Left Champagne Badge + Top-Right ₹99 Tag */}
                  <div className="absolute top-2 sm:top-3 inset-x-2 sm:inset-x-3 flex items-center justify-between gap-1">
                    <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-[#C9A84C] text-white text-[9px] sm:text-[10px] font-semibold shadow-sm truncate">
                      {design.badge}
                    </span>
                    <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-white/95 text-[#291418] text-[10px] sm:text-[11px] font-bold border border-[#E2D7BD] shadow-xs shrink-0">
                      {design.price}
                    </span>
                  </div>

                  {/* Bottom Couple Label + Crisp Preview Pill */}
                  <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 right-2 sm:right-3 flex items-end justify-between gap-1.5 sm:gap-2 text-white">
                    <span className="font-serif text-sm sm:text-lg font-medium drop-shadow-sm block leading-tight truncate">
                      {design.couple}
                    </span>
                    <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-black/55 backdrop-blur-sm border border-white/25 text-[9px] sm:text-[10px] font-semibold text-white inline-flex items-center gap-1 shrink-0 group-hover:bg-[#C9A84C] group-hover:border-[#C9A84C] transition-colors">
                      <Eye className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      <span className="hidden sm:inline">Preview</span>
                    </span>
                  </div>
                </button>

                {/* Clean White Footer Strip with Clear "Sample" & "Create @ ₹99" Buttons */}
                <div className="p-2.5 sm:p-4 bg-white flex flex-col justify-between flex-1 space-y-2 sm:space-y-3.5">
                  <div>
                    <h3 className="font-serif text-sm sm:text-lg font-semibold text-[#291418] leading-snug truncate">
                      {design.name}
                    </h3>
                    <p className="hidden sm:block text-xs text-[#8B7355] mt-1 leading-relaxed">
                      {design.shortDesc}
                    </p>
                  </div>

                  <div className="pt-1.5 sm:pt-2.5 border-t border-[#F2ECE1] space-y-1.5 sm:space-y-2">
                    <button
                      type="button"
                      onClick={() => openSamplePreview(design.id, design.name)}
                      className="w-full py-2 sm:py-2.5 px-2 sm:px-3 rounded-md bg-[#F6EEDB] hover:bg-[#EDE0C4] text-[#291418] border border-[#C9A84C]/60 text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 sm:gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#9F7E28] shrink-0" />
                      <span className="sm:hidden">Sample</span>
                      <span className="hidden sm:inline">View Live Sample</span>
                    </button>

                    <Link
                      href={`/login?mode=signup&next=${encodeURIComponent('/dashboard?new=true&theme=' + design.id)}`}
                      className="w-full py-2 sm:py-2.5 px-2 sm:px-3 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 sm:gap-1.5 transition-colors shadow-2xs"
                    >
                      <span>Create @ {design.price}</span>
                      <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          3B. DEDICATED DIGITAL BIRTHDAY WISHES SECTION (#birthday — FLAT ₹29)
      ========================================================================= */}
      <section id="birthday" className="py-10 sm:py-20 border-b border-[#E2D7BD]/60 bg-[#FFFDF9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-7 sm:mb-12 space-y-2.5 sm:space-y-3.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1 rounded-full bg-[#FFF0F2] border border-[#F5C2C7] text-[11px] sm:text-xs font-semibold text-[#C83E50]">
              <span>🎂 Digital Birthday Wishes &bull; Flat ₹29</span>
            </span>

            <h2 className="font-serif text-[1.75rem] sm:text-4xl md:text-5xl font-normal text-[#291418] leading-tight">
              Interactive Birthday Wishes Cards
            </h2>

            <p className="text-xs sm:text-base text-[#8B7355] max-w-xl mx-auto leading-relaxed">
              Send a joyful animated birthday surprise on WhatsApp &mdash; blow out every candle on the cake to reveal 4&ndash;5 framed &amp; decorated photos, a heartfelt wish letter, and your custom song.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            {BIRTHDAY_CARD_DESIGNS.map((bday) => (
              <div
                key={bday.id}
                className="rounded-2xl sm:rounded-3xl bg-white border border-[#E2D7BD] p-4 sm:p-7 editorial-card-shadow grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-8 items-center"
              >
                {/* Left 9:16 Birthday Card Preview Thumbnail */}
                <div className="md:col-span-5 flex justify-center">
                  <button
                    type="button"
                    onClick={() => openSamplePreview(bday.id, bday.name)}
                    className="relative w-full max-w-[240px] sm:max-w-[265px] aspect-[9/16] rounded-2xl overflow-hidden border-2 border-[#2A262B]/15 shadow-lg group cursor-pointer block text-left bg-[#FEECEA]"
                  >
                    <img
                      src={bday.heroImg}
                      alt={bday.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    />
                    <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1">
                      <span className="px-2.5 py-1 rounded-full bg-[#FF7882] text-white text-[10px] font-bold shadow-xs">
                        {bday.badge}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#291418] text-[11px] font-bold border border-[#E2D7BD] shadow-xs">
                        {bday.price}
                      </span>
                    </div>
                  </button>
                </div>

                {/* Right Birthday Wishes Highlights & Actions */}
                <div className="md:col-span-7 space-y-4 text-left">
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C9A84C] block">
                      Birthday Wishes Special (No RSVP Needed)
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#291418]">
                      {bday.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#8B7355] leading-relaxed">
                      {bday.shortDesc}
                    </p>
                  </div>

                  <ul className="space-y-2 text-xs sm:text-sm text-[#5A4636]">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#291418]">Blow Out Cake Candles:</strong> Interactive birthday cake where blowing out all 5 candles triggers confetti.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#291418]">4&ndash;5 Framed &amp; Decorated Photos:</strong> Birthday boy&apos;s photos unlock in festive polaroid frames with balloons &amp; garlands.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#C9A84C] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-[#291418]">Animated Wish Letter &amp; Custom Music:</strong> Add a typewriter birthday message &amp; favourite MP3 song &bull; Active 30 days for just <strong>₹29</strong>.
                      </span>
                    </li>
                  </ul>

                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => openSamplePreview(bday.id, bday.name)}
                      className="px-5 py-3 rounded-md bg-[#F6EEDB] hover:bg-[#EDE0C4] text-[#291418] border border-[#C9A84C]/60 text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4 text-[#9F7E28]" />
                      <span>Try Live Birthday Sample</span>
                    </button>

                    <Link
                      href={`/login?mode=signup&next=${encodeURIComponent('/dashboard?new=true&theme=' + bday.id)}`}
                      className="button-shine px-6 py-3 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
                    >
                      <span>Create Birthday Card @ ₹29</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. HOW IT WORKS ("Four steps. That's it." — Alternating Sand Background)
      ========================================================================= */}
      <section id="how-it-works" className="py-10 sm:py-24 border-b border-[#E2D7BD]/60 bg-[#F2ECE1]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-7 sm:mb-14">
            <span className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1 rounded-full bg-white border border-[#E2D7BD] text-[11px] sm:text-xs font-medium text-[#8B7355] mb-2 sm:mb-3">
              <span>Simple Process</span>
            </span>
            <h2 className="font-serif text-[1.75rem] sm:text-4xl md:text-5xl font-normal text-[#291418]">
              Four steps. That&apos;s it.
            </h2>
            <p className="text-xs sm:text-base text-[#8B7355] mt-1.5 sm:mt-3">
              Publish your animated 3D invitation in under 3 minutes.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {[
              {
                step: '01',
                title: 'Pick Reveal Style',
                shortDesc: 'Choose 3D Lifafa, Palace Gates, or Frosted Veil.',
                desc: 'Select a 3D Embossed Lifafa, 3D Shahi Palace Double-Door Gate, or our Frosted-Blur Veil design.',
              },
              {
                step: '02',
                title: 'Add Main Details',
                shortDesc: 'Names, Date & Venue — optional blocks auto-hide.',
                desc: 'Enter Couple Names, Date, and Venue. Optional modules like Menu, Dress Code, and Timeline stay hidden unless turned on.',
              },
              {
                step: '03',
                title: 'Publish @ ₹99',
                shortDesc: 'Active for 30 days with WhatsApp support.',
                desc: 'Activate your card for 1 full month (30 days) and immediately unlock Priority WhatsApp Support inside your dashboard.',
              },
              {
                step: '04',
                title: 'Share & Track',
                shortDesc: 'Send on WhatsApp & track live guest RSVPs.',
                desc: 'Send personalized links ("For Honored Guest & Family") via WhatsApp and monitor real-time read receipts & headcount.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl sm:rounded-3xl bg-white border border-[#E2D7BD] p-4 sm:p-7 editorial-card-shadow flex flex-col justify-between"
              >
                <div>
                  <span className="font-serif text-2xl sm:text-4xl font-light text-[#C9A84C] block mb-2 sm:mb-4 leading-none">
                    {item.step}
                  </span>
                  <h3 className="font-serif text-lg sm:text-2xl font-semibold text-[#291418] mb-1 sm:mb-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="sm:hidden text-xs text-[#8B7355] leading-snug">
                    {item.shortDesc}
                  </p>
                  <p className="hidden sm:block text-sm text-[#8B7355] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. SMART CONDITIONAL STUDIO & TRUST ARCHITECTURE
      ========================================================================= */}
      <section className="py-10 sm:py-24 border-b border-[#E2D7BD]/60 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
          {/* Smart Optional Builder Panel */}
          <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E2D7BD] p-5 sm:p-10 editorial-card-shadow">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
              <div className="lg:col-span-5 space-y-3 sm:space-y-4">
                <div className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1 rounded-full bg-[#F6EEDB] border border-[#E2D7BD] text-[11px] sm:text-xs font-medium text-[#8B7355]">
                  <Sliders className="w-3.5 h-3.5 text-[#C9A84C]" />
                  <span>Personal Design Studio</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#291418] leading-tight">
                  Only Fill What You Need. Nothing Extra.
                </h2>
                <p className="sm:hidden text-xs text-[#8B7355] leading-relaxed">
                  Fill only <strong className="text-[#291418] font-medium">Main Essentials</strong> to publish — any blank optional block hides automatically.
                </p>
                <p className="hidden sm:block text-sm text-[#8B7355] leading-relaxed">
                  You never have to wrestle with long forms. Fill only your <strong className="text-[#291418] font-medium">Main Essentials</strong> to publish right away — any optional section you leave blank or toggled off automatically hides from your guest card with zero empty gaps.
                </p>
                <div className="pt-0.5 sm:pt-1">
                  <Link
                    href="/login?mode=signup&next=%2Fdashboard%3Fnew%3Dtrue"
                    className="button-shine inline-flex items-center gap-2 px-5 sm:px-6 py-3 sm:py-3.5 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] transition-colors"
                  >
                    <span>Open Design Studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-[#FAF7F2] border border-[#E2D7BD]">
                  <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#C9A84C] block mb-2.5 sm:mb-3.5">
                    Step 1 &bull; Main Details (Required)
                  </span>
                  <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-[#291418]">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C9A84C] shrink-0" />
                      <span>Bride &amp; Groom Names</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C9A84C] shrink-0" />
                      <span>Ceremony Date &amp; Time</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C9A84C] shrink-0" />
                      <span>Venue Name &amp; Google Maps</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C9A84C] shrink-0" />
                      <span>3D Lifafa, Gates, or Frosted Veil</span>
                    </li>
                  </ul>
                </div>

                <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-[#F2ECE1]/45 border border-[#E2D7BD]">
                  <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#8B7355] block mb-2.5 sm:mb-3.5">
                    Step 2 &bull; Optional Blocks (Auto-Hide)
                  </span>
                  <ul className="space-y-2 sm:space-y-2.5 text-xs sm:text-sm text-[#5A4636]">
                    {[
                      'Wedding Schedule (Nikah / Walima)',
                      'Modest Dress Code & Swatches',
                      'Royal Halal Banquet Menu',
                      'Couple Blessings & Portrait',
                      'Gift Registry, Stay & FAQs',
                    ].map((opt) => (
                      <li key={opt} className="flex items-center justify-between gap-2">
                        <span>{opt}</span>
                        <span className="text-[9px] sm:text-[10px] px-2 sm:px-2.5 py-0.5 rounded-full bg-white border border-[#E2D7BD] text-[#8B7355] font-medium shrink-0">
                          Optional
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Clean Editorial Trust Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-6">
            <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E2D7BD] p-5 sm:p-7 space-y-2 sm:space-y-3 editorial-card-shadow">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center">
                <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#291418]">
                Enterprise Payment Security
              </h3>
              <p className="sm:hidden text-xs text-[#8B7355] leading-relaxed">
                256-bit SSL &amp; server-side Razorpay verification keep every ₹99 checkout and guest RSVP safe.
              </p>
              <p className="hidden sm:block text-sm text-[#8B7355] leading-relaxed">
                Hardened with 256-bit SSL encryption, strict HTTP security headers, and server-side HMAC-SHA256 payment verification so every ₹99 checkout and guest RSVP stays protected.
              </p>
            </div>

            <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E2D7BD] p-5 sm:p-7 space-y-2 sm:space-y-3 editorial-card-shadow">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#291418]">
                30 Days Active &amp; Auto-Expiry
              </h3>
              <p className="sm:hidden text-xs text-[#8B7355] leading-relaxed">
                Active for <strong className="text-[#291418] font-medium">30 days</strong>, then auto-expires so family links stay private.
              </p>
              <p className="hidden sm:block text-sm text-[#8B7355] leading-relaxed">
                Every wedding card stays active for <strong className="text-[#291418] font-medium">30 days</strong> from activation and expires automatically afterward so your private family celebration never lingers online indefinitely.
              </p>
            </div>

            <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E2D7BD] p-5 sm:p-7 space-y-2 sm:space-y-3 editorial-card-shadow">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#F6EEDB] text-[#C9A84C] flex items-center justify-center">
                <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#291418]">
                Priority WhatsApp Support
              </h3>
              <p className="sm:hidden text-xs text-[#8B7355] leading-relaxed">
                Email <strong className="text-[#291418] font-medium">mrsalman7307@gmail.com</strong> or unlock direct WhatsApp support in Dashboard.
              </p>
              <p className="hidden sm:block text-sm text-[#8B7355] leading-relaxed">
                Email us anytime at <strong className="text-[#291418] font-medium">mrsalman7307@gmail.com</strong>. As soon as you create or purchase your ₹99 card, direct <strong className="text-[#291418] font-medium">Priority WhatsApp Support</strong> unlocks inside your Host Dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. PAPER VS DIGITAL (UPGRADED LUXURY EDITORIAL COMPARISON TABLE)
      ========================================================================= */}
      <section id="comparison" className="py-10 sm:py-24 border-b border-[#E2D7BD]/60 bg-[#F2ECE1]/45">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-6 sm:mb-12 space-y-2 sm:space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-[#F6EEDB] border border-[#E2D7BD] text-[11px] sm:text-xs font-medium text-[#C9A84C]">
              <Crown className="w-3.5 h-3.5" />
              <span>Paper vs Digital</span>
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#291418]">
              Why go digital?
            </h2>
            <p className="text-xs sm:text-base text-[#8B7355]">
              Save money &amp; weeks of printing — swipe table to compare.
            </p>
          </div>

          <div className="rounded-3xl bg-white border border-[#E2D7BD] overflow-hidden shadow-[0_24px_55px_-20px_rgba(41,20,24,0.12)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#E2D7BD]">
                    <th className="py-6 px-6 bg-[#FAF7F2] w-[30%]">
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#8B7355] font-semibold block">
                        Comparison Point
                      </span>
                      <span className="font-serif text-xl font-semibold text-[#291418] mt-0.5 block">
                        Feature
                      </span>
                    </th>
                    <th className="py-6 px-6 bg-[#FAF7F2] w-[32%] border-l border-[#F2ECE1]">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-[#8B7355] font-medium block">
                        Traditional Printing
                      </span>
                      <span className="font-serif text-xl font-semibold text-[#5A4636] mt-0.5 inline-flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#8B7355]" />
                        <span>Paper Invitation</span>
                      </span>
                    </th>
                    <th className="py-6 px-6 bg-[#FAF4E6] w-[38%] border-l-2 border-[#C9A84C]/55">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#C9A84C] text-white text-[10px] font-bold uppercase tracking-wider mb-1">
                        <Crown className="w-3 h-3" />
                        <span>Recommended &bull; ₹99 / Card</span>
                      </span>
                      <span className="font-serif text-xl font-semibold text-[#291418] block">
                        Eternal Vowz Digital
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE1] text-sm">
                  {COMPARISON_ROWS.map((row, i) => {
                    const RowIcon =
                      row.icon === 'zap'
                        ? Zap
                        : row.icon === 'clock'
                        ? Clock
                        : row.icon === 'sparkles'
                        ? Crown
                        : row.icon === 'users'
                        ? Users
                        : row.icon === 'sliders'
                        ? Sliders
                        : row.icon === 'map'
                        ? MapPin
                        : ShieldCheck;

                    return (
                      <tr key={i} className="group transition-colors hover:bg-[#FAF7F2]/60">
                        <td className="py-5 px-6">
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#F6EEDB] border border-[#E2D7BD]/80 text-[#C9A84C] flex items-center justify-center shrink-0 mt-0.5">
                              <RowIcon className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="font-semibold text-[#291418] block leading-snug">
                                {row.feature}
                              </span>
                              <span className="text-xs text-[#8B7355] block mt-0.5">
                                {row.sub}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-5 px-6 text-[#6E5B47] border-l border-[#F2ECE1]">
                          <div className="flex items-start gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-rose-50 border border-rose-200/80 text-rose-500 flex items-center justify-center shrink-0 mt-0.5">
                              <X className="w-3 h-3" />
                            </span>
                            <span className="leading-relaxed">{row.physical}</span>
                          </div>
                        </td>
                        <td className="py-5 px-6 bg-[#FAF4E6]/65 group-hover:bg-[#FAF4E6] border-l-2 border-[#C9A84C]/55 text-[#291418] font-medium transition-colors">
                          <div className="flex items-start gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                              <Check className="w-3 h-3" />
                            </span>
                            <span className="leading-relaxed">{row.digital}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bottom Summary & Instant Sample / Create Action Bar */}
            <div className="bg-[#FAF7F2] border-t border-[#E2D7BD] px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#C9A84C] text-white flex items-center justify-center shrink-0">
                  <Crown className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-serif text-lg font-semibold text-[#291418] block leading-tight">
                    Save ₹6,800+ on Card Costs &amp; 3 Weeks of Printing Stress
                  </span>
                  <span className="text-xs text-[#8B7355]">
                    Based on 300 cards @ ₹23 tier 2 rate vs flat ₹99 &bull; Card 30 Days tak active rahega
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openSamplePreview('tuscan-sunset', 'Tuscan Sunset Rose')}
                  className="px-4 py-2.5 rounded-md bg-white hover:bg-[#F6EEDB] text-[#291418] border border-[#C9A84C]/60 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#C9A84C]" />
                  <span>View Live Sample</span>
                </button>
                <Link
                  href="/login?mode=signup&next=%2Fdashboard%3Fnew%3Dtrue"
                  className="button-shine px-5 py-2.5 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>Create Card @ ₹99</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. WOOOWINVITES PASTEL 3-COLUMN FAQ GRID & CHAMPAGNE-GOLD CTA BANNER
      ========================================================================= */}
      <section id="faq" className="py-10 sm:py-24 bg-[#FAF7F2]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* WooowInvites Signature Centered FAQ Header */}
          <div className="text-center mb-7 sm:mb-12 space-y-1.5 sm:space-y-2.5">
            <div className="inline-flex items-center justify-center gap-2.5 sm:gap-3">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#6E2E3A]/40 text-[#6E2E3A] flex items-center justify-center shrink-0">
                <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </span>
              <h2 className="font-serif text-2xl sm:text-5xl font-bold tracking-tight text-[#4A252C]">
                Frequently Asked Questions
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#8B7355]">
              Tap a question to learn more
            </p>
          </div>

          {/* 3-Column Soft Pastel Rounded Cards (Compact on Mobile, Full Pastel Card on Desktop) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {FAQ_ITEMS.map((item, idx) => {
              const FaqIcon =
                item.icon === 'clock'
                  ? Clock
                  : item.icon === 'sparkles'
                  ? Crown
                  : item.icon === 'share'
                  ? Share2
                  : item.icon === 'sliders'
                  ? Sliders
                  : item.icon === 'message'
                  ? MessageCircle
                  : ShieldCheck;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveFaqIndex(idx)}
                  className={`${item.bg} ${item.border} border rounded-xl sm:rounded-2xl p-4 sm:p-6 text-left flex sm:flex-col items-center sm:items-stretch justify-between gap-3 sm:gap-0 sm:min-h-[196px] hover:-translate-y-1 hover:shadow-md transition-all duration-200 cursor-pointer group`}
                >
                  <div className="flex sm:block items-center gap-3 sm:space-y-3 min-w-0">
                    <div className="text-[#6E2E3A] shrink-0">
                      <FaqIcon className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.75]" />
                    </div>
                    <h3 className="font-serif text-base sm:text-xl font-bold text-[#3D1D24] leading-snug">
                      {item.q}
                    </h3>
                    <p className="hidden sm:block text-[13px] text-[#7A6A5E] leading-relaxed line-clamp-2">
                      {item.a}
                    </p>
                  </div>

                  <div className="sm:pt-4 flex justify-end shrink-0">
                    <ArrowRight className="w-4 h-4 text-[#8B7355] group-hover:text-[#3D1D24] group-hover:translate-x-1 transition-all" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive Frosted Modal when a Pastel FAQ Card is Tapped */}
          <AnimatePresence>
            {activeFaqIndex !== null && FAQ_ITEMS[activeFaqIndex] && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveFaqIndex(null)}
                className="fixed inset-0 z-[90] bg-[#291418]/45 backdrop-blur-xs flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 12 }}
                  transition={{ duration: 0.2 }}
                  onClick={(e) => e.stopPropagation()}
                  className={`w-full max-w-lg rounded-3xl ${FAQ_ITEMS[activeFaqIndex].bg} border-2 ${FAQ_ITEMS[activeFaqIndex].border} p-6 sm:p-8 shadow-2xl space-y-4`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-[#E2D7BD] text-[11px] font-semibold text-[#6E2E3A]">
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Eternal Vowz FAQ</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveFaqIndex(null)}
                      aria-label="Close FAQ dialog"
                      className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#291418] flex items-center justify-center border border-[#E2D7BD] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#3D1D24] leading-snug">
                    {FAQ_ITEMS[activeFaqIndex].q}
                  </h3>

                  <p className="text-sm sm:text-base text-[#5A4636] leading-relaxed">
                    {FAQ_ITEMS[activeFaqIndex].a}
                  </p>

                  {FAQ_ITEMS[activeFaqIndex].aHinglish && (
                    <div className="pt-3 border-t border-black/10 text-xs text-[#6e5d4b] space-y-1">
                      <span className="font-semibold text-[#8C6430] uppercase tracking-wider text-[10px] block">
                        हिंदी / Hinglish:
                      </span>
                      <p className="leading-relaxed italic">
                        {FAQ_ITEMS[activeFaqIndex].aHinglish}
                      </p>
                    </div>
                  )}

                  <div className="pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveFaqIndex(null)}
                      className="px-4 py-2 rounded-md bg-white hover:bg-[#FAF7F2] text-[#291418] border border-[#E2D7BD] text-xs font-semibold cursor-pointer"
                    >
                      Close
                    </button>
                    <Link
                      href="/login"
                      className="px-5 py-2.5 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>Create Your Card @ ₹99</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Exact WooowInvites Signature Champagne-Gold Gradient CTA Banner */}
          <div className="mt-10 sm:mt-16 max-w-4xl mx-auto rounded-2xl sm:rounded-3xl cta-gold-banner p-6 sm:p-14 text-center space-y-3.5 sm:space-y-5 shadow-[0_24px_60px_-20px_rgba(201,168,76,0.55)] relative overflow-hidden">
            <span className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white/25 backdrop-blur-sm border border-white/35 text-[11px] sm:text-xs text-white font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Flat ₹99 Per Card &bull; Active for 30 Days</span>
            </span>

            <h3 className="font-serif text-2xl sm:text-4xl md:text-5xl font-normal text-white leading-tight">
              Ready to Create Something Beautiful?
            </h3>

            <p className="text-xs sm:text-base text-white/90 max-w-xl mx-auto leading-relaxed">
              Craft your 3D Lifafa, Shahi Palace Gate, or Frosted Veil wedding card in minutes.
            </p>

            <div className="pt-1.5 sm:pt-3 flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
              <Link
                href="/login?mode=signup&next=%2Fdashboard%3Fnew%3Dtrue"
                className="px-6 sm:px-7 py-3 sm:py-3.5 rounded-md bg-[#FAF7F2] hover:bg-white text-[#291418] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all shadow-md"
              >
                <span>Create Your Card &mdash; ₹99</span>
                <ArrowRight className="w-4 h-4 text-[#C9A84C]" />
              </Link>
              <a
                href="mailto:mrsalman7307@gmail.com"
                className="px-4 sm:px-5 py-2.5 sm:py-3.5 rounded-md text-white hover:bg-white/15 text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>mrsalman7307@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Instant Full-Screen Interactive Live Sample Modal (Zero Dead-End Tab Loss on Instagram/FB Ads) */}
      <AnimatePresence>
        {sampleThemeId && DEMO_INVITATIONS_BY_THEME[sampleThemeId] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] bg-[#160D0A]/92 backdrop-blur-xs flex flex-col overflow-hidden"
          >
            {/* Top Sticky Conversion Header */}
            <div className="h-13 px-3 sm:px-6 py-2.5 bg-[#291418] border-b border-[#C9A84C]/40 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSampleThemeId(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F2] text-xs font-medium transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#C9A84C]" />
                <span>Back</span>
              </button>

              <Link
                href={`/login?mode=signup&next=${encodeURIComponent('/dashboard?new=true&theme=' + sampleThemeId)}`}
                className="button-shine px-4 py-1.5 rounded-full bg-[#C9A84C] hover:bg-[#B8963B] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-md transition-colors"
              >
                <span>
                  Use This Card &bull; {sampleThemeId.startsWith('birthday-') ? '₹29' : '₹99'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Centered Live 3D Card Viewport */}
            <div className="flex-1 min-h-0 w-full flex justify-center overflow-hidden">
              <div className="w-full max-w-[420px] h-full overflow-hidden relative shadow-2xl">
                <EnvelopeExperience
                  key={`sample-modal-${sampleThemeId}`}
                  invitation={DEMO_INVITATIONS_BY_THEME[sampleThemeId]}
                  guest={sampleThemeId.startsWith('birthday-') ? null : previewGuest}
                  autoPlayAudio={true}
                  isPreview={true}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Sticky Bottom Conversion Bar (Appears after scrolling past Hero) */}
      {showStickyMobileBar && !sampleThemeId && activeFaqIndex === null && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E2D7BD] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-8px_24px_rgba(41,20,24,0.1)]">
          <div className="min-w-0">
            <span className="text-xs font-bold text-[#291418] block leading-tight">
              Flat ₹99 &bull; 9 Royal 3D Suites
            </span>
            <span className="text-[10px] text-[#8B7355] block truncate">
              1-Tap Google Login &bull; Live WhatsApp RSVP
            </span>
          </div>
          <Link
            href="/login?mode=signup&next=%2Fdashboard%3Fnew%3Dtrue"
            className="button-shine shrink-0 px-4 py-2.5 rounded-md bg-[#C9A84C] hover:bg-[#B8963B] text-white text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm"
          >
            <span>Create Card</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      <WeddingFooter />
    </div>
  );
}
