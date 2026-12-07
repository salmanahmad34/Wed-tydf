'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Invitation, GuestWithRsvp } from '@/types/database';
import { luxuryAudio } from '@/lib/audio';
import {
  Mail,
  Heart,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  X,
  Wind,
  Flame,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface BirthdayLittlePrinceExperienceProps {
  invitation: Invitation;
  guest?: GuestWithRsvp | null;
  autoPlayAudio?: boolean;
  isPreview?: boolean;
  allowPageScroll?: boolean;
  replayTrigger?: number;
  onAnimationComplete?: () => void;
}

const CANDLE_COUNT = 5;
const CANDLE_COLORS = [
  { body: '#7BDFF2', stripe: '#38B6FF' },
  { body: '#FFD166', stripe: '#F4A261' },
  { body: '#FF7882', stripe: '#E63946' },
  { body: '#B2F7EF', stripe: '#2EC4B6' },
  { body: '#DEC0F1', stripe: '#9B5DE5' },
];

const FRAME_DECOR_STYLES = [
  {
    tilt: '-rotate-2',
    frameBg: '#FFF8E4',
    accentBg: '#FFE0E6',
    tapeColor: '#FF7882',
    ribbon: 'Sweetest Smile ♥',
    balloon: '/assets/birthday-gift/balloon1.png',
    balloonSide: 'left' as const,
  },
  {
    tilt: 'rotate-2',
    frameBg: '#FFFDF7',
    accentBg: '#E2F5FF',
    tapeColor: '#5CC8FF',
    ribbon: 'Precious Moment ★',
    balloon: '/assets/birthday-gift/balloon2.png',
    balloonSide: 'right' as const,
  },
  {
    tilt: '-rotate-1',
    frameBg: '#FFF8F9',
    accentBg: '#FFF0C2',
    tapeColor: '#FFB703',
    ribbon: 'Little Sunshine ☀',
    balloon: '/assets/birthday-gift/balloon1.png',
    balloonSide: 'left' as const,
  },
  {
    tilt: 'rotate-2',
    frameBg: '#F9FFF8',
    accentBg: '#DCFCE7',
    tapeColor: '#52B788',
    ribbon: 'Pure Joy & Giggles ♪',
    balloon: '/assets/birthday-gift/balloon2.png',
    balloonSide: 'right' as const,
  },
  {
    tilt: '-rotate-2',
    frameBg: '#FCF8FF',
    accentBg: '#F3E8FF',
    tapeColor: '#A855F7',
    ribbon: 'Happy Birthday Star ✨',
    balloon: '/assets/birthday-gift/balloon1.png',
    balloonSide: 'left' as const,
  },
];

function FourPointStar({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block bg-[#2A262B] ${className}`}
      style={{
        clipPath:
          'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)',
      }}
    />
  );
}

function RotatingBirthdayStamp() {
  return (
    <div
      aria-hidden="true"
      className="relative w-16 h-16 flex items-center justify-center pointer-events-none select-none"
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
      >
        <defs>
          <path
            id="bday-circle-text-path"
            d="M 50, 50 m -35, 0 a 35,35 0 1,1 70,0 a 35,35 0 1,1 -70,0"
          />
        </defs>
        <circle cx="50" cy="50" r="46" fill="#FFF8E4" stroke="#2A262B" strokeWidth="4" />
        <text
          fill="#2A262B"
          fontSize="10.2"
          fontWeight="800"
          letterSpacing="1.9"
        >
          <textPath href="#bday-circle-text-path" startOffset="0%">
            HAPPY • BIRTHDAY • WISHES •
          </textPath>
        </text>
      </motion.svg>
      <motion.div
        animate={{ scale: [1, 1.25, 1] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <Heart className="w-5 h-5 text-[#FF7882] fill-[#FF7882]" />
      </motion.div>
    </div>
  );
}

export default function BirthdayLittlePrinceExperience({
  invitation,
  guest = null,
  autoPlayAudio = true,
  isPreview = false,
  allowPageScroll = false,
  replayTrigger = 0,
  onAnimationComplete,
}: BirthdayLittlePrinceExperienceProps) {
  const [candlesLit, setCandlesLit] = useState<boolean[]>(() =>
    Array(CANDLE_COUNT).fill(true)
  );
  const [recentlyBlownIdx, setRecentlyBlownIdx] = useState<number | null>(null);
  const [showWishModal, setShowWishModal] = useState(false);
  const [typedWish, setTypedWish] = useState('');
  const [typedDate, setTypedDate] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [musicStarted, setMusicStarted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollFrameRef = useRef<HTMLDivElement | null>(null);
  const gallerySectionRef = useRef<HTMLDivElement | null>(null);

  const cfg = invitation.design_config;
  const boyName =
    cfg.birthday_boy_name?.trim() ||
    cfg.couple_names?.partner1?.trim() ||
    'Birthday Boy';

  const eventDateObj = new Date(invitation.event_date);
  const fallbackDateText = !isNaN(eventDateObj.getTime())
    ? eventDateObj.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
      })
    : '18 August';
  const dateBadgeText = cfg.birthday_age_label?.trim() || fallbackDateText;
  const senderSignOff =
    cfg.birthday_host_parents?.trim() || 'With endless love & warm wishes ♥';
  const wishNote =
    cfg.birthday_wish_note?.trim() ||
    cfg.story?.trim() ||
    `Happy Birthday ${boyName}! May your life always shine with smiles, laughter, good health, and wonderful memories. Sending you lots of love and heartfelt blessings on your special day! 🎂🎈✨`;

  const uploadedPhotos = (cfg.birthday_photos || []).filter(
    (u) =>
      typeof u === 'string' &&
      (u.startsWith('data:image/') || u.startsWith('https://') || u.startsWith('/'))
  );

  // Main circular cover photo uses the 1st uploaded photo (if any)
  const heroPhoto = uploadedPhotos[0] || null;

  // Post-candle decorated gallery frames:
  // - If 6 photos uploaded -> cover uses photo #1 and gallery shows photos #2..#6 (5 framed photos)
  // - If 1..5 photos uploaded -> cover uses photo #1 AND gallery shows all uploaded photos (up to 5 framed photos)
  // - If 0 photos uploaded -> gallery shows 4 cute festive default illustration cards so preview never looks empty
  const framedGalleryPhotos: string[] =
    uploadedPhotos.length >= 6
      ? uploadedPhotos.slice(1, 6)
      : uploadedPhotos.length > 0
      ? uploadedPhotos.slice(0, 5)
      : [
          '/assets/birthday-gift/sample-1.webp',
          '/assets/birthday-gift/sample-2.webp',
          '/assets/birthday-gift/sample-3.webp',
          '/assets/birthday-gift/sample-4.webp',
        ];

  const allCandlesBlown = candlesLit.every((lit) => !lit);
  const blownCount = candlesLit.filter((lit) => !lit).length;

  const customMusicUrl = cfg.custom_music_url?.trim() || '';
  const hasCustomMusic = Boolean(
    customMusicUrl &&
      (customMusicUrl.startsWith('http://') ||
        customMusicUrl.startsWith('https://') ||
        customMusicUrl.startsWith('data:') ||
        customMusicUrl.startsWith('blob:'))
  );

  const ensureMusicPlaying = () => {
    if (!musicStarted && autoPlayAudio && hasCustomMusic) {
      luxuryAudio.startAmbientMusic(customMusicUrl);
      setMusicStarted(true);
    }
  };

  // Sync replay trigger
  useEffect(() => {
    if (replayTrigger > 0) {
      setCandlesLit(Array(CANDLE_COUNT).fill(true));
      setRecentlyBlownIdx(null);
      setShowWishModal(false);
      setLightboxIdx(null);
      setMusicStarted(false);
      luxuryAudio.stop();
      if (scrollFrameRef.current) {
        scrollFrameRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [replayTrigger]);

  useEffect(() => {
    return () => {
      luxuryAudio.stop();
    };
  }, []);

  // Lock outer document scroll on standalone live pages
  useEffect(() => {
    if (isPreview || typeof document === 'undefined') return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };
  }, [isPreview]);

  // Date pill typewriter effect (matching Birthday_Gift_Animation.7z)
  useEffect(() => {
    let idx = 0;
    setTypedDate('');
    const startDelay = setTimeout(() => {
      const t = setInterval(() => {
        idx += 1;
        if (idx >= dateBadgeText.length) {
          setTypedDate(dateBadgeText);
          clearInterval(t);
        } else {
          setTypedDate(dateBadgeText.slice(0, idx));
        }
      }, 65);
    }, 950);
    return () => clearTimeout(startDelay);
  }, [dateBadgeText, replayTrigger]);

  // Wish letter modal typewriter effect (matching Birthday_Gift_Animation.7z .box__letter)
  useEffect(() => {
    if (!showWishModal) {
      setTypedWish('');
      return;
    }
    let idx = 0;
    setTypedWish('');
    const interval = setInterval(() => {
      idx += 2;
      if (idx >= wishNote.length) {
        setTypedWish(wishNote);
        clearInterval(interval);
      } else {
        setTypedWish(wishNote.slice(0, idx));
      }
    }, 22);
    return () => clearInterval(interval);
  }, [showWishModal, wishNote]);

  const fireConfettiBurst = (big = true) => {
    try {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const myConfetti = confetti.create(canvas, { resize: true, useWorker: false });
      myConfetti({
        particleCount: big ? 80 : 24,
        spread: big ? 85 : 48,
        origin: { y: 0.58 },
        colors: ['#FF7882', '#FFD166', '#7BDFF2', '#B2F7EF', '#9B5DE5', '#FFFFFF'],
      });
      if (big) {
        setTimeout(() => {
          myConfetti({
            particleCount: 55,
            spread: 95,
            origin: { y: 0.45 },
            colors: ['#FF7882', '#FFD166', '#7BDFF2', '#FF99C8'],
          });
        }, 320);
      }
    } catch {
      // Ignore confetti errors in headless browsers
    }
  };

  const triggerAllCandlesComplete = () => {
    fireConfettiBurst(true);
    if (onAnimationComplete) onAnimationComplete();
    setTimeout(() => {
      gallerySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 420);
  };

  const handleBlowSingleCandle = (idx: number) => {
    ensureMusicPlaying();
    setCandlesLit((prev) => {
      if (!prev[idx]) return prev;
      const next = [...prev];
      next[idx] = false;
      setRecentlyBlownIdx(idx);
      const nowAllOut = next.every((lit) => !lit);
      if (nowAllOut) {
        setTimeout(triggerAllCandlesComplete, 80);
      } else {
        fireConfettiBurst(false);
      }
      return next;
    });
  };

  const handleBlowAllCandles = () => {
    ensureMusicPlaying();
    if (allCandlesBlown) return;
    // Blow remaining candles sequentially with cute 140ms stagger
    const remainingIndices = candlesLit
      .map((lit, i) => (lit ? i : -1))
      .filter((i) => i !== -1);

    remainingIndices.forEach((candleIdx, stepIdx) => {
      setTimeout(() => {
        setCandlesLit((prev) => {
          const next = [...prev];
          next[candleIdx] = false;
          return next;
        });
        setRecentlyBlownIdx(candleIdx);
        if (stepIdx === remainingIndices.length - 1) {
          setTimeout(triggerAllCandlesComplete, 120);
        }
      }, stepIdx * 150);
    });
  };

  const handleReplay = () => {
    setCandlesLit(Array(CANDLE_COUNT).fill(true));
    setRecentlyBlownIdx(null);
    setShowWishModal(false);
    setLightboxIdx(null);
    if (scrollFrameRef.current) {
      scrollFrameRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleMute = () => {
    const muted = luxuryAudio.toggleMute();
    setIsMuted(muted);
  };

  // Payment & 30-day expiry gate
  const createdMs = invitation.created_at ? new Date(invitation.created_at).getTime() : Date.now();
  const expiresMs = invitation.expires_at
    ? new Date(invitation.expires_at).getTime()
    : createdMs + 30 * 24 * 60 * 60 * 1000;
  const isCardUnpaid = !isPreview && invitation.is_paid === false;
  const isCardExpired =
    !isPreview && !isCardUnpaid && (expiresMs < Date.now() || invitation.is_published === false);

  if (isCardUnpaid) {
    return (
      <div className="min-h-screen bg-[#FEECEA] flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full rounded-3xl bg-[#FFF8E4] border-[3px] border-[#2A262B] p-8 shadow-[6px_6px_0_#2A262B]">
          <div className="w-14 h-14 rounded-full bg-[#FF7882] text-white font-bold text-xl flex items-center justify-center mx-auto mb-4 border-[3px] border-[#2A262B]">
            🎂
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#2A262B] mb-2">
            Birthday Wishes Card Not Published Yet
          </h1>
          <p className="text-xs text-[#574B4F] leading-relaxed mb-6">
            This Birthday Wishes card is currently an unpaid draft. Complete the <strong>₹29</strong> payment in your Host Dashboard to unlock and share it on WhatsApp for 30 days.
          </p>
          <a
            href="/dashboard"
            rel="noreferrer"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#FF7882] text-white border-2 border-[#2A262B] shadow-[3px_3px_0_#2A262B] text-xs font-bold hover:bg-[#f26671] transition-colors"
          >
            Host Dashboard &bull; Pay ₹29 &amp; Publish
          </a>
        </div>
      </div>
    );
  }

  if (isCardExpired) {
    return (
      <div className="min-h-screen bg-[#FEECEA] flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full rounded-3xl bg-[#FFF8E4] border-[3px] border-[#2A262B] p-8 shadow-[6px_6px_0_#2A262B]">
          <div className="w-14 h-14 rounded-full bg-[#FF7882] text-white font-bold text-sm flex items-center justify-center mx-auto mb-4 border-[3px] border-[#2A262B]">
            E&amp;V
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#2A262B] mb-2">
            Birthday Wishes Card Expired
          </h1>
          <p className="text-xs text-[#574B4F] leading-relaxed mb-6">
            Each Eternal Vowz digital birthday card stays active for <strong>30 Days</strong>. You can reactivate it anytime from your dashboard.
          </p>
          <a
            href="/dashboard"
            rel="noreferrer"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#FF7882] text-white border-2 border-[#2A262B] shadow-[3px_3px_0_#2A262B] text-xs font-bold hover:bg-[#f26671] transition-colors"
          >
            Host Dashboard &bull; Renew @ ₹29
          </a>
        </div>
      </div>
    );
  }

  const previewOverscrollClass = allowPageScroll ? 'overscroll-y-auto' : 'overscroll-none';
  const happyLetters = ['H', 'a', 'p', 'p', 'y'];
  const birthdayLetters = ['B', 'i', 'r', 't', 'h', 'd', 'a', 'y'];

  return (
    <div
      className={`notranslate ${
        isPreview
          ? `w-full h-full overflow-hidden ${previewOverscrollClass} bg-[#FEECEA]`
          : 'fixed inset-0 w-full h-[100dvh] overflow-hidden overscroll-none bg-[#FADCD9] flex justify-center'
      } relative select-none`}
    >
      {/* Localized Confetti Canvas */}
      <canvas
        ref={canvasRef}
        className={
          isPreview
            ? 'pointer-events-none absolute inset-0 w-full h-full z-50 overflow-hidden'
            : 'pointer-events-none fixed inset-y-0 left-1/2 -translate-x-1/2 w-full md:max-w-[390px] h-[100dvh] z-50 overflow-hidden'
        }
      />

      {/* Top-Right Relight / Replay & Floating Audio Controls */}
      {blownCount > 0 && (
        <div className={`${isPreview ? 'absolute top-3 right-3' : 'fixed top-4 right-4'} z-[60]`}>
          <button
            type="button"
            onClick={handleReplay}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF8E4] border-2 border-[#2A262B] text-[#2A262B] shadow-[2px_2px_0_#2A262B] text-[11px] font-bold cursor-pointer hover:bg-white"
          >
            <RotateCcw className="w-3 h-3 text-[#FF7882]" />
            <span>Relight</span>
          </button>
        </div>
      )}

      {hasCustomMusic && (
        <button
          type="button"
          onClick={() => {
            if (!musicStarted) {
              ensureMusicPlaying();
            } else {
              handleToggleMute();
            }
          }}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          className={`${
            isPreview ? 'absolute bottom-3 right-3 w-10 h-10' : 'fixed bottom-6 right-6 w-11 h-11'
          } z-[60] rounded-full bg-[#FF7882] text-white border-2 border-[#2A262B] shadow-[3px_3px_0_#2A262B] flex items-center justify-center cursor-pointer`}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4 animate-pulse" />
          )}
        </button>
      )}

      {/* Centered Mobile Card Frame with Pastel Graph-Grid Backdrop (exact Birthday_Gift_Animation.7z style) */}
      <div
        ref={scrollFrameRef}
        data-invitation-phone-frame="true"
        className={`relative w-full ${
          isPreview
            ? `h-full overflow-y-auto overflow-x-hidden ${previewOverscrollClass} scroll-smooth`
            : 'md:max-w-[390px] mx-auto md:shadow-2xl h-[100dvh] overflow-y-auto overflow-x-hidden overscroll-none scroll-smooth'
        } z-10 text-[#2A262B]`}
        style={{
          backgroundColor: '#FEECEA',
          backgroundImage:
            'linear-gradient(0deg, transparent 24%, rgba(255,255,255,0.88) 25%, rgba(255,255,255,0.88) 26%, transparent 27%, transparent 74%, rgba(255,255,255,0.88) 75%, rgba(255,255,255,0.88) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255,255,255,0.88) 25%, rgba(255,255,255,0.88) 26%, transparent 27%, transparent 74%, rgba(255,255,255,0.88) 75%, rgba(255,255,255,0.88) 76%, transparent 77%, transparent)',
          backgroundSize: '64px 64px',
          overscrollBehavior: isPreview && allowPageScroll ? 'auto' : 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {/* =====================================================================
            HERO GIFT ANIMATION SECTION (Matches Birthday_Gift_Animation.7z)
        ===================================================================== */}
        <section className="relative px-4 pt-9 pb-6 overflow-hidden">
          {/* Top-Left & Top-Right Swinging Bunting Flags (1.png) */}
          <motion.img
            src="/assets/birthday-gift/1.png"
            alt=""
            aria-hidden="true"
            initial={{ y: -90, rotate: -14, opacity: 0 }}
            animate={{ y: 0, rotate: -10, opacity: 1 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="pointer-events-none absolute -top-2 -left-5 w-44 z-10"
          />
          <motion.img
            src="/assets/birthday-gift/1.png"
            alt=""
            aria-hidden="true"
            initial={{ y: -90, rotate: 14, opacity: 0 }}
            animate={{ y: 0, rotate: 10, opacity: 1 }}
            transition={{ duration: 0.85, ease: 'easeOut', delay: 0.08 }}
            className="pointer-events-none absolute -top-2 -right-5 w-44 z-10"
          />

          {/* Spinning Decorative Flowers & Twinkling 4-Point Stars */}
          <motion.img
            src="/assets/birthday-gift/decorate_flower.png"
            alt=""
            aria-hidden="true"
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute top-14 left-4 w-5 h-5 opacity-85"
          />
          <motion.img
            src="/assets/birthday-gift/decorate_flower.png"
            alt=""
            aria-hidden="true"
            animate={{ rotate: -360 }}
            transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute top-20 right-4 w-5 h-5 opacity-85"
          />
          <motion.div
            animate={{ scale: [0.85, 1.25, 0.85] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            className="pointer-events-none absolute top-32 left-6"
          >
            <FourPointStar className="w-3.5 h-3.5" />
          </motion.div>
          <motion.div
            animate={{ scale: [1.15, 0.8, 1.15] }}
            transition={{ duration: 2.1, repeat: Infinity }}
            className="pointer-events-none absolute top-44 right-6"
          >
            <FourPointStar className="w-4 h-4" />
          </motion.div>

          {/* Personal Recipient Pill if opened via guest link */}
          {guest?.guest_name && (
            <div className="relative z-20 text-center mb-1">
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#FFF8E4] border-2 border-[#2A262B] text-[10px] font-extrabold uppercase tracking-wider text-[#2A262B]">
                Special Wish For {guest.guest_name}
              </span>
            </div>
          )}

          {/* 3D Comic-Outlined Staggered "Happy Birthday" Letters + Dropping Party Hat */}
          <div className="relative z-20 text-center mt-2">
            <div
              aria-label="Happy"
              className="flex items-center justify-center gap-0.5 leading-none"
            >
              {happyLetters.map((ch, idx) => (
                <motion.span
                  key={`h-${idx}`}
                  initial={{ y: 36, opacity: 0, scale: 0.7 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{
                    delay: 0.18 + idx * 0.08,
                    type: 'spring',
                    stiffness: 260,
                    damping: 14,
                  }}
                  className="font-sans font-black text-[44px] tracking-tight text-white inline-block"
                  style={{
                    WebkitTextStroke: '2.5px #2A262B',
                    textShadow: '3px 4px 0 #2A262B',
                  }}
                >
                  {ch}
                </motion.span>
              ))}
            </div>

            <div className="relative inline-flex items-center justify-center gap-0.5 leading-none -mt-1">
              {birthdayLetters.map((ch, idx) => (
                <motion.span
                  key={`b-${idx}`}
                  initial={{ y: 38, opacity: 0, scale: 0.7 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{
                    delay: 0.55 + idx * 0.07,
                    type: 'spring',
                    stiffness: 250,
                    damping: 14,
                  }}
                  className="font-sans font-black text-[42px] tracking-tight text-[#FF7882] inline-block"
                  style={{
                    WebkitTextStroke: '2.5px #2A262B',
                    textShadow: '3px 4px 0 #2A262B',
                  }}
                >
                  {ch}
                </motion.span>
              ))}

              {/* Party Hat dropping onto "Birthday" (hat.png) */}
              <motion.img
                src="/assets/birthday-gift/hat.png"
                alt=""
                aria-hidden="true"
                initial={{ y: -110, rotate: -35, opacity: 0 }}
                animate={{ y: 0, rotate: 12, opacity: 1 }}
                transition={{
                  delay: 1.15,
                  type: 'spring',
                  stiffness: 180,
                  damping: 13,
                }}
                className="pointer-events-none absolute -top-11 -right-6 w-16 h-16 object-contain"
              />
            </div>

            {/* Star-Framed Date / Age Pill */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.4, ease: 'easeOut' }}
              className="mt-3 flex justify-center"
            >
              <div className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full bg-[#FF7882] text-white border-[3px] border-[#2A262B] shadow-[3px_3px_0_#2A262B] text-xs font-extrabold tracking-wide min-w-[180px] justify-center">
                <FourPointStar className="w-2.5 h-2.5 !bg-white shrink-0" />
                <span>{typedDate || '\u00A0'}</span>
                <FourPointStar className="w-2.5 h-2.5 !bg-white shrink-0" />
              </div>
            </motion.div>
          </div>

          {/* Circular Birthday Boy Main Photo + Swaying Balloons + Rotating Circle Stamp */}
          <div className="relative z-20 mt-5 flex flex-col items-center">
            <div className="relative flex items-center justify-center w-full">
              {/* Left Swaying Balloon */}
              <motion.img
                src="/assets/birthday-gift/balloon1.png"
                alt=""
                aria-hidden="true"
                animate={{ y: [0, -8, 0], rotate: [-5, 5, -5] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute left-2 top-3 w-14 object-contain"
              />

              {/* Right Swaying Balloon */}
              <motion.img
                src="/assets/birthday-gift/balloon2.png"
                alt=""
                aria-hidden="true"
                animate={{ y: [0, 8, 0], rotate: [5, -5, 5] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute right-2 top-3 w-14 object-contain"
              />

              {/* Circular Main Photo Frame */}
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.45, type: 'spring', stiffness: 190, damping: 15 }}
                className="relative"
              >
                <div className="w-44 h-44 rounded-full bg-[#FFF8E4] p-2 border-[5px] border-[#2A262B] shadow-[4px_5px_0_#2A262B] overflow-hidden">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#FFE8EC] border-2 border-[#FF7882] flex flex-col items-center justify-center">
                    {heroPhoto ? (
                      <img
                        src={heroPhoto}
                        alt={boyName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center px-3">
                        <span className="text-4xl block mb-1">🎂</span>
                        <span className="font-sans font-black text-base text-[#2A262B] block leading-tight">
                          {boyName}
                        </span>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#E05263] block mt-0.5">
                          Birthday Star
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Smiley Sticker Top-Left */}
                <motion.img
                  src="/assets/birthday-gift/smiley_icon.png"
                  alt=""
                  aria-hidden="true"
                  animate={{ rotate: [-8, 8, -8] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute -top-2 -left-3 w-10 h-10 bg-[#FFF8E4] rounded-full p-0.5"
                />

                {/* Rotating "HAPPY BIRTHDAY" Circle Stamp Bottom-Right */}
                <div className="absolute -bottom-3 -right-6">
                  <RotatingBirthdayStamp />
                </div>
              </motion.div>
            </div>

            {/* Name Pill Underneath Photo Circle (♥ Name ♥) */}
            <motion.div
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="-mt-3 relative z-30 inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-[#FF7882] text-white border-[3px] border-[#2A262B] shadow-[3px_3px_0_#2A262B]"
            >
              <Heart className="w-3.5 h-3.5 fill-white text-white shrink-0" />
              <span className="font-sans font-black text-sm tracking-wide">
                {boyName}
              </span>
              <Heart className="w-3.5 h-3.5 fill-white text-white shrink-0" />
            </motion.div>

            {/* "Click Here ✉️" Wish Letter Button (Exact .btn__letter from Birthday_Gift_Animation.7z) */}
            <div className="mt-4">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  ensureMusicPlaying();
                  setShowWishModal(true);
                }}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-[#FF7882] hover:bg-[#f36570] text-white border-[3px] border-[#2A262B] shadow-[3px_3px_0_#2A262B] text-xs font-extrabold tracking-wide cursor-pointer transition-colors"
              >
                <span>Read Birthday Wish</span>
                <Mail className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </section>

        {/* =====================================================================
            INTERACTIVE BIRTHDAY CAKE & CANDLE BLOW-OUT STAGE
            ("cake ki sari candle bujhane ke baad birsthday boy ki 4 5 photo dikhe")
        ===================================================================== */}
        <section className="px-4 pb-6 relative z-20">
          <div className="rounded-[28px] bg-[#FFF8E4] border-[4px] border-[#2A262B] shadow-[5px_6px_0_#2A262B] p-4 text-center relative overflow-hidden">
            {/* Top Mini Header */}
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#FFE4E8] border-2 border-[#2A262B] text-[10px] font-extrabold uppercase tracking-wider text-[#2A262B] mb-2">
              <Flame className="w-3 h-3 text-[#FF7882] fill-[#FF7882]" />
              <span>
                {allCandlesBlown
                  ? 'All Candles Blown! Wish Unlocked ✨'
                  : `Blow Out All ${CANDLE_COUNT} Candles (${blownCount}/${CANDLE_COUNT})`}
              </span>
            </div>

            <h2 className="font-sans font-black text-lg text-[#2A262B] leading-snug">
              {allCandlesBlown
                ? `Yay! Happy Birthday ${boyName}! 🎉`
                : `Tap Every Candle to Blow It Out!`}
            </h2>
            <p className="text-[11px] font-semibold text-[#6E5D62] mt-0.5">
              {allCandlesBlown
                ? `Scroll down to enjoy ${boyName}'s decorated photo memories!`
                : `Blow out all candles on the cake to reveal ${boyName}'s special framed photos!`}
            </p>

            {/* Illustrated 2-Tier Interactive Birthday Cake with 5 Tap-to-Blow Candles */}
            <div className="relative mx-auto mt-4 mb-3 w-64 pt-8 pb-2 flex flex-col items-center">
              {/* Row of 5 Interactive Candles */}
              <div className="relative z-20 flex items-end justify-center gap-4 -mb-1.5">
                {candlesLit.map((isLit, idx) => {
                  const palette = CANDLE_COLORS[idx % CANDLE_COLORS.length];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleBlowSingleCandle(idx)}
                      aria-label={
                        isLit ? `Blow candle ${idx + 1}` : `Candle ${idx + 1} blown out`
                      }
                      className="group relative flex flex-col items-center cursor-pointer focus:outline-none px-1 pt-5 -mt-5"
                    >
                      {/* Animated Flickering Flame OR Puff of Smoke */}
                      <div className="h-7 flex items-end justify-center mb-0.5 relative">
                        <AnimatePresence mode="wait">
                          {isLit ? (
                            <motion.div
                              key="flame"
                              initial={{ scale: 0 }}
                              animate={{
                                scale: [1, 1.16, 0.94, 1.1, 1],
                                rotate: [-4, 4, -3, 3, 0],
                              }}
                              exit={{
                                scale: 0,
                                opacity: 0,
                                y: -10,
                                transition: { duration: 0.2 },
                              }}
                              transition={{
                                duration: 0.9,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                              className="relative flex items-center justify-center"
                            >
                              {/* Outer Warm Halo */}
                              <span className="absolute -inset-2 rounded-full bg-amber-300/45 blur-[4px]" />
                              {/* Teardrop Flame SVG */}
                              <svg viewBox="0 0 24 32" className="w-5 h-6 relative z-10">
                                <path
                                  d="M12 2 C12 2 21 12 21 20 C21 25.5 17 30 12 30 C7 30 3 25.5 3 20 C3 12 12 2 12 2 Z"
                                  fill="#FF9F1C"
                                  stroke="#2A262B"
                                  strokeWidth="2"
                                />
                                <path
                                  d="M12 11 C12 11 16.5 16.5 16.5 21 C16.5 24 14.5 26.5 12 26.5 C9.5 26.5 7.5 24 7.5 21 C7.5 16.5 12 11 12 11 Z"
                                  fill="#FFF3B0"
                                />
                              </svg>
                            </motion.div>
                          ) : (
                            <motion.div
                              key="smoke"
                              initial={{ opacity: 0.95, y: 4, scale: 0.6 }}
                              animate={{ opacity: 0, y: -18, scale: 1.35 }}
                              transition={{ duration: 0.9, ease: 'easeOut' }}
                              className="flex flex-col items-center pointer-events-none"
                            >
                              {recentlyBlownIdx === idx && (
                                <span className="text-[10px] font-bold text-[#8D8286]">
                                  💨
                                </span>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Wick */}
                      <span className="w-[2px] h-1.5 bg-[#2A262B] block" />

                      {/* Striped Candle Body */}
                      <span
                        className="w-3.5 h-9 rounded-t-sm border-2 border-[#2A262B] block relative overflow-hidden transition-transform group-hover:scale-105"
                        style={{ backgroundColor: palette.body }}
                      >
                        <span
                          className="absolute inset-x-0 top-2 h-1.5 -rotate-12"
                          style={{ backgroundColor: palette.stripe }}
                        />
                        <span
                          className="absolute inset-x-0 top-5 h-1.5 -rotate-12"
                          style={{ backgroundColor: palette.stripe }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Cake Top Tier */}
              <div className="relative z-10 w-40 h-11 rounded-t-2xl bg-[#FFF0F3] border-[3px] border-[#2A262B] overflow-hidden flex items-start justify-around px-1">
                {[0, 1, 2, 3, 4].map((drip) => (
                  <span
                    key={drip}
                    className="w-6 h-4 rounded-b-full bg-[#FF7882] border-x-2 border-b-2 border-[#2A262B] -mt-0.5"
                  />
                ))}
                <span className="absolute bottom-1.5 inset-x-3 border-b-2 border-dashed border-[#FF7882]/70" />
              </div>

              {/* Cake Bottom Tier */}
              <div className="relative z-10 -mt-1 w-52 h-14 rounded-t-2xl rounded-b-xl bg-[#FFB3C1] border-[3px] border-[#2A262B] flex items-center justify-center overflow-hidden">
                <div className="absolute top-0 inset-x-0 flex justify-around px-2">
                  {[0, 1, 2, 3, 4, 5].map((drip) => (
                    <span
                      key={drip}
                      className="w-6 h-3.5 rounded-b-full bg-[#FFF8E4] border-x-2 border-b-2 border-[#2A262B] -mt-0.5"
                    />
                  ))}
                </div>
                <span className="mt-2 px-3 py-0.5 rounded-full bg-[#FFF8E4] border-2 border-[#2A262B] text-[10px] font-black text-[#2A262B] tracking-wide">
                  ♥ {boyName} ♥
                </span>
              </div>

              {/* Cake Stand Plate */}
              <div className="w-60 h-3.5 -mt-0.5 rounded-full bg-[#FFE5EC] border-[3px] border-[#2A262B] shadow-[0_3px_0_#2A262B]" />
            </div>

            {/* Action Button: Blow All Candles OR Celebrate/Relight */}
            {!allCandlesBlown ? (
              <motion.button
                type="button"
                onClick={handleBlowAllCandles}
                whileTap={{ scale: 0.95 }}
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="mt-1 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FF7882] hover:bg-[#f2636f] text-white border-[3px] border-[#2A262B] shadow-[3px_4px_0_#2A262B] text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                <Wind className="w-4 h-4" />
                <span>Blow Out All Candles!</span>
              </motion.button>
            ) : (
              <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#DCFCE7] border-2 border-[#2A262B] text-[11px] font-extrabold text-[#166534]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Photo Surprise Unlocked Below!</span>
                </span>
              </div>
            )}
          </div>
        </section>

        {/* =====================================================================
            POST-CANDLE REVEAL: 4–5 FRAMED & DECORATED PHOTOS OF BIRTHDAY BOY
            (Appears only AFTER all candles on the cake are blown out!)
        ===================================================================== */}
        <AnimatePresence>
          {allCandlesBlown && (
            <motion.section
              ref={gallerySectionRef}
              key="framed-photo-surprise"
              initial={{ opacity: 0, y: 34 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="relative px-4 pt-2 pb-12 space-y-6"
            >
              {/* Section Banner with Hanging Bunting Garland */}
              <div className="relative rounded-[26px] bg-[#FF7882] text-white border-[4px] border-[#2A262B] shadow-[4px_5px_0_#2A262B] px-4 py-4 text-center overflow-hidden">
                <img
                  src="/assets/birthday-gift/1.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 -left-4 w-32 opacity-90 -rotate-6"
                />
                <img
                  src="/assets/birthday-gift/1.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 -right-4 w-32 opacity-90 rotate-6"
                />
                <span className="inline-block px-3 py-0.5 rounded-full bg-[#FFF8E4] text-[#2A262B] border-2 border-[#2A262B] text-[10px] font-black uppercase tracking-wider mb-1">
                  ✨ Birthday Memories ✨
                </span>
                <h2
                  className="font-sans font-black text-2xl text-white leading-tight"
                  style={{
                    WebkitTextStroke: '1.5px #2A262B',
                    textShadow: '2px 3px 0 #2A262B',
                  }}
                >
                  {boyName}&apos;s Framed Moments
                </h2>
                <p className="text-[11px] font-bold text-[#FFF8E4] mt-0.5">
                  Tap any decorated frame to view full photo ♥
                </p>
              </div>

              {/* 4–5 Festively Framed & Decorated Birthday Boy Photos */}
              <div className="space-y-7 pt-1">
                {framedGalleryPhotos.map((photoUrl, idx) => {
                  const decor = FRAME_DECOR_STYLES[idx % FRAME_DECOR_STYLES.length];
                  return (
                    <motion.div
                      key={`${photoUrl}-${idx}`}
                      initial={{ opacity: 0, y: 28, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: 0.12 + idx * 0.12,
                        type: 'spring',
                        stiffness: 190,
                        damping: 16,
                      }}
                      className="relative flex justify-center px-2"
                    >
                      {/* Hanging String & Cute Clothespin Clip at Top */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center"
                      >
                        <span
                          className="w-8 h-3.5 rounded-sm border-2 border-[#2A262B] shadow-[1px_2px_0_#2A262B] block"
                          style={{ backgroundColor: decor.tapeColor }}
                        />
                      </div>

                      {/* Mini Swaying Balloon Sticker on Left or Right */}
                      <motion.img
                        src={decor.balloon}
                        alt=""
                        aria-hidden="true"
                        animate={{ y: [0, -6, 0], rotate: [-4, 4, -4] }}
                        transition={{
                          duration: 3 + (idx % 2) * 0.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className={`pointer-events-none absolute top-2 ${
                          decor.balloonSide === 'left' ? '-left-1' : '-right-1'
                        } w-11 z-30 drop-shadow-xs`}
                      />

                      {/* Spinning Flower Sticker on Opposite Corner */}
                      <motion.img
                        src="/assets/birthday-gift/decorate_flower.png"
                        alt=""
                        aria-hidden="true"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                        className={`pointer-events-none absolute -bottom-2 ${
                          decor.balloonSide === 'left' ? 'right-2' : 'left-2'
                        } w-6 h-6 z-30`}
                      />

                      {/* Decorated Polaroid Frame */}
                      <div
                        onClick={() => setLightboxIdx(idx)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setLightboxIdx(idx);
                        }}
                        className={`w-full max-w-[305px] rounded-[24px] border-[4px] border-[#2A262B] shadow-[5px_6px_0_#2A262B] p-3 cursor-pointer transition-transform hover:scale-[1.015] ${decor.tilt}`}
                        style={{ backgroundColor: decor.frameBg }}
                      >
                        {/* Inner Patterned Matting */}
                        <div
                          className="rounded-2xl p-2 border-2 border-[#2A262B]"
                          style={{ backgroundColor: decor.accentBg }}
                        >
                          <div className="relative rounded-xl overflow-hidden aspect-[4/4] bg-white border-2 border-[#2A262B]">
                            <img
                              src={photoUrl}
                              alt={`${boyName} memory ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            {/* Numbered Corner Heart Tag */}
                            <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-[#FFF8E4]/95 border-2 border-[#2A262B] text-[10px] font-black text-[#2A262B] shadow-xs">
                              #{idx + 1}
                            </span>
                          </div>
                        </div>

                        {/* Polaroid Caption Strip */}
                        <div className="pt-2.5 pb-0.5 px-1 flex items-center justify-between">
                          <span className="font-sans font-extrabold text-xs text-[#2A262B]">
                            {decor.ribbon}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E05263]">
                            <Heart className="w-3.5 h-3.5 fill-[#FF7882] text-[#FF7882]" />
                            <span>{boyName}</span>
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Final Heartfelt Birthday Wish Card Trigger + Cute Cat GIF */}
              <div className="rounded-[26px] bg-[#FFF8E4] border-[4px] border-[#2A262B] shadow-[5px_6px_0_#2A262B] p-5 text-center space-y-3 relative overflow-hidden">
                <img
                  src="/assets/birthday-gift/mewmew.gif"
                  alt=""
                  aria-hidden="true"
                  className="w-16 h-16 mx-auto object-contain"
                />
                <h3 className="font-sans font-black text-lg text-[#2A262B]">
                  Special Birthday Wish For {boyName}
                </h3>
                <p className="text-xs text-[#4F4347] leading-relaxed px-1">
                  {wishNote}
                </p>
                <p className="text-[11px] font-extrabold text-[#E05263] pt-1">
                  {senderSignOff}
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowWishModal(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#FF7882] text-white border-2 border-[#2A262B] shadow-[2px_3px_0_#2A262B] text-xs font-extrabold cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Open Letter Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#2A262B] border-2 border-[#2A262B] shadow-[2px_3px_0_#2A262B] text-xs font-extrabold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#FF7882]" />
                    <span>Blow Candles Again</span>
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Bottom Corner Pink Wave Decoration + Subtle Brand Mark */}
        <div className="relative pt-2 pb-6 text-center overflow-hidden">
          <img
            src="/assets/birthday-gift/decorate.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-20 opacity-85 -scale-x-100"
          />
          <img
            src="/assets/birthday-gift/decorate.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 w-20 opacity-85"
          />
          <span className="relative z-10 text-[10px] font-bold text-[#7D6B70]">
            Crafted with Love &bull; Eternal Vowz
          </span>
        </div>

        {/* =====================================================================
            BIRTHDAY WISH LETTER MODAL (Exact .box__letter from Birthday_Gift_Animation.7z)
        ===================================================================== */}
        <AnimatePresence>
          {showWishModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowWishModal(false)}
              className={`${isPreview ? 'absolute' : 'fixed'} inset-0 z-[80] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4`}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.86, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 12 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[350px] rounded-[26px] bg-[#FEECEA] border-[4px] border-[#2A262B] p-3.5 shadow-[6px_7px_0_#2A262B] relative"
              >
                <button
                  type="button"
                  onClick={() => setShowWishModal(false)}
                  aria-label="Close birthday letter"
                  className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-[#2A262B] border-[3px] border-[#2A262B] shadow-[2px_2px_0_#2A262B] flex items-center justify-center cursor-pointer z-20"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="rounded-[18px] bg-[#FFF8E4] border-2 border-[#2A262B] p-4 relative overflow-hidden">
                  {/* Stamp & Double-Heart Artwork from .7z */}
                  <img
                    src="/assets/birthday-gift/love.png"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 right-2.5 w-16 opacity-85"
                  />

                  <div className="flex items-center gap-2 mb-2">
                    <img
                      src="/assets/birthday-gift/heart_letter.png"
                      alt=""
                      aria-hidden="true"
                      className="w-10 h-10 object-contain"
                    />
                    <div className="text-left">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#E05263] block">
                        Birthday Wishes
                      </span>
                      <h3 className="font-serif text-xl font-bold text-[#2A262B] flex items-center gap-1">
                        <span>To {boyName}</span>
                        <Heart className="w-4 h-4 text-[#FF7882] fill-[#FF7882] inline" />
                      </h3>
                    </div>
                  </div>

                  {heroPhoto && (
                    <div className="my-2.5 flex justify-center">
                      <div className="w-20 h-20 rounded-full overflow-hidden border-[3px] border-[#2A262B] shadow-[2px_3px_0_#2A262B] bg-white">
                        <img
                          src={heroPhoto}
                          alt={boyName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-[#352E31] font-medium leading-relaxed min-h-[86px] text-left bg-white/80 rounded-xl p-3 border border-[#EED9C4]">
                    {typedWish}
                    {typedWish.length < wishNote.length && (
                      <span className="inline-block w-1.5 h-3.5 bg-[#FF7882] ml-0.5 animate-pulse align-middle" />
                    )}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    <img
                      src="/assets/birthday-gift/mewmew.gif"
                      alt=""
                      aria-hidden="true"
                      className="w-11 h-11 object-contain"
                    />
                    <p className="text-[11px] font-extrabold text-[#E05263] text-right">
                      {senderSignOff}
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* =====================================================================
            FULL-SIZE PHOTO LIGHTBOX WHEN TAPPING ANY DECORATED FRAME
        ===================================================================== */}
        <AnimatePresence>
          {lightboxIdx !== null && framedGalleryPhotos[lightboxIdx] && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLightboxIdx(null)}
              className={`${isPreview ? 'absolute' : 'fixed'} inset-0 z-[85] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4`}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[345px] rounded-[24px] bg-[#FFF8E4] border-[4px] border-[#2A262B] p-3 shadow-[6px_7px_0_#2A262B]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close photo"
                  className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-[#2A262B] border-[3px] border-[#2A262B] flex items-center justify-center cursor-pointer z-20"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="relative rounded-2xl overflow-hidden aspect-square bg-white border-2 border-[#2A262B]">
                  <img
                    src={framedGalleryPhotos[lightboxIdx]}
                    alt={`${boyName} photo ${lightboxIdx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {framedGalleryPhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxIdx(
                            (lightboxIdx - 1 + framedGalleryPhotos.length) %
                              framedGalleryPhotos.length
                          )
                        }
                        aria-label="Previous photo"
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FFF8E4] border-2 border-[#2A262B] flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4 text-[#2A262B]" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxIdx((lightboxIdx + 1) % framedGalleryPhotos.length)
                        }
                        aria-label="Next photo"
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#FFF8E4] border-2 border-[#2A262B] flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4 text-[#2A262B]" />
                      </button>
                    </>
                  )}
                </div>

                <div className="pt-2.5 text-center">
                  <span className="font-sans font-extrabold text-xs text-[#2A262B]">
                    {boyName} &bull; Memory {lightboxIdx + 1} of {framedGalleryPhotos.length}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
