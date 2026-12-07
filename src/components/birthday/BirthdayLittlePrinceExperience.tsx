'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Invitation, GuestWithRsvp } from '@/types/database';
import { luxuryAudio } from '@/lib/audio';
import { safeExternalUrl } from '@/lib/security';
import RsvpSection from '@/components/invitation/RsvpSection';
import {
  Crown,
  Gift,
  Calendar,
  MapPin,
  Clock,
  Volume2,
  VolumeX,
  RotateCcw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MailOpen,
  X,
  Camera,
  Star,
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

function FestiveBunting() {
  const flags = ['#1B365D', '#E5B84B', '#5EA9E6', '#F4D17A', '#2B538C', '#E5B84B', '#5EA9E6', '#1B365D'];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 inset-x-0 z-20 flex justify-between px-2 overflow-hidden"
    >
      <svg viewBox="0 0 390 42" className="w-full h-10 drop-shadow-xs" preserveAspectRatio="none">
        <path
          d="M0,4 Q195,24 390,4"
          fill="none"
          stroke="#C9A84C"
          strokeWidth="1.5"
        />
        {flags.map((color, idx) => {
          const x = 14 + idx * 46;
          const sag = Math.sin(((idx + 0.5) / flags.length) * Math.PI) * 10;
          return (
            <polygon
              key={idx}
              points={`${x},${5 + sag} ${x + 34},${5 + sag} ${x + 17},${27 + sag}`}
              fill={color}
              opacity="0.92"
            />
          );
        })}
      </svg>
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
  const [opened, setOpened] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showWishModal, setShowWishModal] = useState(false);
  const [typedWish, setTypedWish] = useState('');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const cfg = invitation.design_config;
  const boyName =
    cfg.birthday_boy_name?.trim() ||
    cfg.couple_names?.partner1?.trim() ||
    'Little Prince';
  const ageLabel = cfg.birthday_age_label?.trim() || '1st Birthday';
  const hostParents = cfg.birthday_host_parents?.trim() || 'Hosted with love by Mom & Dad';
  const wishNote =
    cfg.birthday_wish_note?.trim() ||
    cfg.story?.trim() ||
    `Our little prince ${boyName} is celebrating his ${ageLabel}! Come bless him with your warm wishes, smiles, cake, and joyful memories.`;

  const photos = (cfg.birthday_photos || []).filter(
    (u) => typeof u === 'string' && (u.startsWith('data:image/') || u.startsWith('https://') || u.startsWith('/'))
  );
  const heroPhoto = photos[0] || null;

  const customMusicUrl = cfg.custom_music_url?.trim() || '';
  const hasCustomMusic = Boolean(
    customMusicUrl &&
      (customMusicUrl.startsWith('http://') ||
        customMusicUrl.startsWith('https://') ||
        customMusicUrl.startsWith('data:') ||
        customMusicUrl.startsWith('blob:'))
  );

  // Sync replay trigger
  useEffect(() => {
    if (replayTrigger > 0) {
      setOpened(false);
      setShowWishModal(false);
      luxuryAudio.stop();
    }
  }, [replayTrigger]);

  useEffect(() => {
    return () => {
      luxuryAudio.stop();
    };
  }, []);

  // Lock outer document scroll on standalone invite pages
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

  // Live countdown ticker
  useEffect(() => {
    const tick = () => {
      const target = new Date(invitation.event_date).getTime();
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [invitation.event_date]);

  // Typewriter animation inside the interactive Birthday Wish Letter popup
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

  const fireCelebrationConfetti = () => {
    try {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const myConfetti = confetti.create(canvas, { resize: true, useWorker: false });
      myConfetti({
        particleCount: 55,
        spread: 75,
        origin: { y: 0.62 },
        colors: ['#1B365D', '#5EA9E6', '#E5B84B', '#FFF8DC', '#93C5FD'],
      });
    } catch {
      // Ignore confetti errors in headless browsers
    }
  };

  const handleOpenCard = () => {
    if (opened) return;
    setOpened(true);
    fireCelebrationConfetti();
    if (autoPlayAudio && hasCustomMusic) {
      luxuryAudio.startAmbientMusic(customMusicUrl);
    } else {
      luxuryAudio.stop();
    }
    if (onAnimationComplete) onAnimationComplete();
  };

  const handleReplay = () => {
    setOpened(false);
    setShowWishModal(false);
    luxuryAudio.stop();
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
      <div className="min-h-screen bg-[#F0F7FF] flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full rounded-3xl bg-white border border-[#C7DCF5] p-8 shadow-lg">
          <div className="w-14 h-14 rounded-full bg-[#1B365D] text-[#F5C451] font-serif font-bold text-sm flex items-center justify-center mx-auto mb-4 border border-[#E5B84B]">
            1st
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#1B365D] mb-2">
            Birthday Card Not Published Yet
          </h1>
          <p className="text-xs text-[#4B6584] leading-relaxed mb-6">
            This 1st Birthday invitation is currently an unpaid draft. Complete the <strong>₹29</strong> payment in your Host Dashboard to publish and share it on WhatsApp for 30 days.
          </p>
          <a
            href="/dashboard"
            rel="noreferrer"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#1B365D] text-white text-xs font-medium hover:bg-[#244778] transition-colors"
          >
            Host Dashboard &bull; Pay ₹29 &amp; Publish
          </a>
        </div>
      </div>
    );
  }

  if (isCardExpired) {
    return (
      <div className="min-h-screen bg-[#F0F7FF] flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full rounded-3xl bg-white border border-[#C7DCF5] p-8 shadow-lg">
          <div className="w-14 h-14 rounded-full bg-[#1B365D] text-[#F5C451] font-serif font-bold text-sm flex items-center justify-center mx-auto mb-4 border border-[#E5B84B]">
            E&amp;V
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#1B365D] mb-2">
            Birthday Invitation Expired
          </h1>
          <p className="text-xs text-[#4B6584] leading-relaxed mb-6">
            Each Eternal Vowz digital birthday card stays active for <strong>30 Days</strong>. You can reactivate it anytime from your dashboard.
          </p>
          <a
            href="/dashboard"
            rel="noreferrer"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#1B365D] text-white text-xs font-medium hover:bg-[#244778] transition-colors"
          >
            Host Dashboard &bull; Renew @ ₹29
          </a>
        </div>
      </div>
    );
  }

  const eventDateObj = new Date(invitation.event_date);
  const formattedDate = !isNaN(eventDateObj.getTime())
    ? eventDateObj.toLocaleDateString('en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '18 August 2027';
  const formattedTime = !isNaN(eventDateObj.getTime())
    ? eventDateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    : '5:30 PM';

  const safeMapsUrl = safeExternalUrl(invitation.venue_details?.maps_url);
  const scheduleItems = (cfg.timeline || []).filter((t) => t.title?.trim() || t.time?.trim());
  const showTimeline = cfg.show_timeline !== false && scheduleItems.length > 0;
  const showRsvp = cfg.show_rsvp !== false;

  const previewOverscrollClass = allowPageScroll ? 'overscroll-y-auto' : 'overscroll-none';

  return (
    <div
      className={`notranslate ${
        isPreview
          ? `w-full h-full overflow-hidden ${previewOverscrollClass} bg-[#DCEEFF]`
          : 'fixed inset-0 w-full h-[100dvh] overflow-hidden overscroll-none bg-[#D4E8FF] flex justify-center'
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

      {/* Top-Right Replay & Audio Controls when opened */}
      {opened && (
        <>
          <div className={`${isPreview ? 'absolute top-3 right-3' : 'fixed top-4 right-4'} z-[60]`}>
            <button
              type="button"
              onClick={handleReplay}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-[#C7DCF5] text-[#1B365D] shadow-sm text-[11px] font-semibold cursor-pointer hover:bg-white"
            >
              <RotateCcw className="w-3 h-3 text-[#C9A84C]" />
              <span>Replay</span>
            </button>
          </div>
          {hasCustomMusic && (
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute music' : 'Mute music'}
              className={`${
                isPreview ? 'absolute bottom-3 right-3 w-10 h-10' : 'fixed bottom-6 right-6 w-12 h-12'
              } z-[60] rounded-full bg-[#1B365D]/90 text-[#F5C451] border border-[#E5B84B]/60 shadow-xl flex items-center justify-center cursor-pointer`}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 animate-pulse" />}
            </button>
          )}
        </>
      )}

      {/* Centered Mobile Card Frame */}
      <div
        data-invitation-phone-frame="true"
        className={`relative w-full ${
          isPreview
            ? opened
              ? `h-full overflow-y-auto overflow-x-hidden ${previewOverscrollClass} scroll-smooth`
              : `h-full overflow-hidden ${previewOverscrollClass}`
            : opened
            ? 'md:max-w-[390px] mx-auto md:shadow-2xl h-[100dvh] overflow-y-auto overflow-x-hidden overscroll-none scroll-smooth'
            : 'md:max-w-[390px] mx-auto md:shadow-2xl h-[100dvh] overflow-hidden overscroll-none'
        } z-10 bg-[#EEF6FF] text-[#1B365D]`}
        style={{
          overscrollBehavior: isPreview && allowPageScroll ? 'auto' : 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {/* =====================================================================
            STAGE 1: ANIMATED LITTLE PRINCE ENTRY COVER
        ===================================================================== */}
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="birthday-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.05, transition: { duration: 0.4 } }}
              className="relative w-full h-full flex flex-col items-center justify-between px-5 pt-10 pb-8 text-center overflow-hidden"
            >
              {/* Storybook Sky Backdrop */}
              <img
                src="/assets/birthday-little-prince/hero-sky-prince.jpg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 z-[1] pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle at 50% 48%, rgba(255,253,248,0.72) 0%, rgba(220,238,255,0.22) 65%, rgba(27,54,93,0.14) 100%)',
                }}
              />
              <FestiveBunting />

              {/* Top Greeting */}
              <div className="relative z-10 mt-3 space-y-1">
                {guest?.guest_name && (
                  <span className="inline-block px-3 py-0.5 rounded-full bg-white/85 border border-[#E5B84B]/60 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1B365D] mb-1">
                    For {guest.guest_name}
                  </span>
                )}
                <motion.div
                  animate={{ y: [0, -5, 0], rotate: [-3, 3, -3] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex justify-center"
                >
                  <Crown className="w-8 h-8 text-[#D99B1E] drop-shadow-xs" />
                </motion.div>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2B538C]"
                >
                  Happy {ageLabel}
                </motion.p>
                <motion.h1
                  initial={{ opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.25, type: 'spring', stiffness: 180 }}
                  className="font-serif text-4xl sm:text-[42px] font-bold text-[#1B365D] leading-none drop-shadow-xs"
                >
                  {boyName}
                </motion.h1>
              </div>

              {/* Center Photo Medallion */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.35, type: 'spring', stiffness: 150 }}
                className="relative z-10 my-2"
              >
                <div className="relative w-36 h-36 rounded-full p-1.5 bg-gradient-to-br from-[#F7DC88] via-[#E5B84B] to-[#B8861A] shadow-[0_14px_34px_rgba(27,54,93,0.22)]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#FFFDF8] flex flex-col items-center justify-center border-2 border-white">
                    {heroPhoto ? (
                      <img
                        src={heroPhoto}
                        alt={boyName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center px-3 space-y-1">
                        <span className="font-serif text-4xl font-bold text-[#1B365D] block leading-none">
                          1
                        </span>
                        <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-[#C99118] block">
                          Little Prince
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <motion.span
                  animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-[#1B365D] text-[#F5C451] border-2 border-white flex items-center justify-center shadow-md"
                >
                  <Star className="w-4 h-4 fill-[#F5C451]" />
                </motion.span>
              </motion.div>

              {/* Bottom Date Pill & Pulsing Open Button */}
              <div className="relative z-10 w-full space-y-3">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 border border-[#C7DCF5] text-xs font-semibold text-[#1B365D] shadow-xs">
                  <Calendar className="w-3.5 h-3.5 text-[#D99B1E]" />
                  <span>{formattedDate}</span>
                </div>

                <div>
                  <motion.button
                    type="button"
                    onClick={handleOpenCard}
                    whileTap={{ scale: 0.96 }}
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
                    className="button-shine px-7 py-3.5 rounded-full bg-gradient-to-r from-[#1B365D] via-[#274B80] to-[#1B365D] text-[#FFF8E7] border-2 border-[#E5B84B] text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-2 shadow-[0_12px_28px_rgba(27,54,93,0.35)] cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-[#F5C451]" />
                    <span>Tap to Open Invite</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ) : (
            /* =====================================================================
                STAGE 2: OPENED INTERACTIVE 1ST BIRTHDAY SUITE
            ===================================================================== */
            <motion.div
              key="birthday-opened"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="relative w-full pb-12"
              style={{
                background:
                  'linear-gradient(180deg, #E8F3FF 0%, #F7FBFF 35%, #FFFDF8 70%, #EEF6FF 100%)',
              }}
            >
              {/* BLOCK 1: HERO BANNER + POPUP WISH LETTER TRIGGER */}
              <section className="relative px-5 pt-12 pb-8 text-center overflow-hidden">
                <img
                  src="/assets/birthday-little-prince/hero-sky-prince.jpg"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none"
                />
                <FestiveBunting />

                <div className="relative z-10 space-y-3">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 border border-[#E5B84B]/60 text-[10px] font-bold uppercase tracking-[0.18em] text-[#1B365D]">
                    <Crown className="w-3.5 h-3.5 text-[#D99B1E]" />
                    <span>{cfg.subtitle || 'Our Little Prince Is Turning One'}</span>
                  </span>

                  <h1 className="font-serif text-4xl font-bold text-[#1B365D] leading-tight">
                    {boyName}&apos;s
                    <span className="block italic text-[#C99118] text-3xl mt-0.5">
                      {ageLabel}
                    </span>
                  </h1>

                  <p className="text-xs font-medium text-[#3B5980]">{hostParents}</p>

                  {heroPhoto && (
                    <div className="pt-2 flex justify-center">
                      <div className="w-40 h-40 rounded-3xl p-1.5 bg-gradient-to-br from-[#F7DC88] to-[#C99118] shadow-lg rotate-[-2deg]">
                        <img
                          src={heroPhoto}
                          alt={boyName}
                          className="w-full h-full object-cover rounded-[20px] border-2 border-white"
                        />
                      </div>
                    </div>
                  )}

                  {/* Interactive Pop-up Birthday Wish Card Button */}
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => setShowWishModal(true)}
                      className="px-5 py-2.5 rounded-full bg-white hover:bg-[#FFF9EA] text-[#1B365D] border-2 border-[#E5B84B] text-xs font-bold inline-flex items-center gap-2 shadow-md cursor-pointer transition-transform active:scale-95"
                    >
                      <MailOpen className="w-4 h-4 text-[#D99B1E]" />
                      <span>Read Special Birthday Note</span>
                    </button>
                  </div>

                  <div className="pt-3 flex justify-center">
                    <ChevronDown className="w-4 h-4 text-[#5EA9E6] animate-bounce" />
                  </div>
                </div>
              </section>

              {/* BLOCK 2: BIRTHDAY BOY PHOTO GALLERY (Auto-hides if no photos uploaded) */}
              {photos.length > 0 && (
                <section className="px-5 py-6">
                  <div className="rounded-3xl bg-white border border-[#D4E6FA] p-4 shadow-sm space-y-3 text-center">
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#5EA9E6]">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Little Prince Moments</span>
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-[#1B365D]">
                      Sweet Memories of {boyName}
                    </h2>

                    <div className="relative rounded-2xl overflow-hidden bg-[#F0F7FF] aspect-[4/3] border border-[#E2EEFC]">
                      <img
                        src={photos[activePhotoIdx % photos.length]}
                        alt={`${boyName} photo ${activePhotoIdx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      {photos.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setActivePhotoIdx((p) => (p - 1 + photos.length) % photos.length)
                            }
                            aria-label="Previous photo"
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-[#1B365D] flex items-center justify-center shadow cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActivePhotoIdx((p) => (p + 1) % photos.length)}
                            aria-label="Next photo"
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 text-[#1B365D] flex items-center justify-center shadow cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>

                    {photos.length > 1 && (
                      <div className="flex items-center justify-center gap-1.5 pt-1">
                        {photos.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActivePhotoIdx(idx)}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              idx === activePhotoIdx
                                ? 'w-6 bg-[#1B365D]'
                                : 'w-2 bg-[#C7DCF5]'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* BLOCK 3: LIVE CAKE-CUTTING COUNTDOWN */}
              <section className="px-5 py-4">
                <div className="rounded-3xl bg-[#1B365D] text-white p-5 text-center space-y-3 shadow-md border border-[#E5B84B]/50">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#F5C451] font-bold block">
                    Counting Down to Cake Cutting
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: 'Days', val: timeLeft.days },
                      { label: 'Hours', val: timeLeft.hours },
                      { label: 'Mins', val: timeLeft.minutes },
                      { label: 'Secs', val: timeLeft.seconds },
                    ].map((box) => (
                      <div
                        key={box.label}
                        className="rounded-2xl bg-white/10 border border-white/15 py-2.5 px-1"
                      >
                        <span className="font-serif text-2xl font-bold text-[#F5C451] block leading-none">
                          {String(box.val).padStart(2, '0')}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider text-blue-100 mt-1 block">
                          {box.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* BLOCK 4: PARTY VENUE & DIRECTIONS */}
              <section className="px-5 py-4">
                <div className="rounded-3xl bg-white border border-[#D4E6FA] p-5 text-center space-y-3 shadow-sm">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5EA9E6] block">
                    Party Details
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#1B365D]">
                    When &amp; Where
                  </h2>

                  <div className="space-y-1.5 text-xs text-[#3B5980]">
                    <p className="inline-flex items-center justify-center gap-1.5 font-semibold text-[#1B365D]">
                      <Calendar className="w-3.5 h-3.5 text-[#D99B1E]" />
                      <span>
                        {formattedDate} &bull; {formattedTime}
                      </span>
                    </p>
                    {invitation.venue_details?.venue_name && (
                      <p className="font-semibold text-sm text-[#1B365D] pt-1">
                        {invitation.venue_details.venue_name}
                      </p>
                    )}
                    {invitation.venue_details?.address && (
                      <p className="leading-relaxed">{invitation.venue_details.address}</p>
                    )}
                  </div>

                  {safeMapsUrl && (
                    <div className="pt-1">
                      <a
                        href={safeMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1B365D] hover:bg-[#244778] text-white text-xs font-semibold shadow-xs transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#F5C451]" />
                        <span>Open Google Maps</span>
                      </a>
                    </div>
                  )}
                </div>
              </section>

              {/* BLOCK 5: OPTIONAL PARTY SCHEDULE */}
              {showTimeline && (
                <section className="px-5 py-4">
                  <div className="rounded-3xl bg-white border border-[#D4E6FA] p-5 space-y-3.5 shadow-sm">
                    <div className="text-center">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5EA9E6] block">
                        Celebration Plan
                      </span>
                      <h2 className="font-serif text-2xl font-bold text-[#1B365D]">
                        Party Schedule
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {scheduleItems.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="flex items-start gap-3 p-3 rounded-2xl bg-[#F5FAFF] border border-[#E2EEFC]"
                        >
                          <div className="px-2.5 py-1 rounded-lg bg-[#1B365D] text-[#F5C451] text-[10px] font-bold shrink-0 inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{item.time}</span>
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-xs font-bold text-[#1B365D]">{item.title}</h3>
                            {item.description && (
                              <p className="text-[11px] text-[#4B6584] mt-0.5 leading-snug">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* BLOCK 6: LIVE RSVP & BIRTHDAY WISHES */}
              {showRsvp && (
                <section className="px-4 py-4">
                  <RsvpSection
                    invitationId={invitation.id}
                    guest={guest}
                    isPreview={isPreview}
                    rsvpConfig={cfg.rsvp_config}
                  />
                </section>
              )}

              {/* Footer Mark */}
              <div className="pt-4 pb-4 text-center text-[11px] text-[#5B7596]">
                Crafted with Love &bull; Eternal Vowz
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* INTERACTIVE POP-UP BIRTHDAY WISH LETTER MODAL */}
        <AnimatePresence>
          {showWishModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowWishModal(false)}
              className="absolute inset-0 z-[70] bg-[#1B365D]/60 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.88, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 12 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm rounded-3xl bg-[#FFFDF8] border-2 border-[#E5B84B] p-5 shadow-2xl space-y-3 text-center relative"
              >
                <button
                  type="button"
                  onClick={() => setShowWishModal(false)}
                  aria-label="Close wish card"
                  className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#EEF6FF] text-[#1B365D] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex justify-center">
                  <Crown className="w-6 h-6 text-[#D99B1E]" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-[#1B365D]">
                  Dear Family &amp; Friends
                </h3>

                {heroPhoto && (
                  <div className="w-24 h-24 rounded-2xl overflow-hidden mx-auto border-2 border-[#E5B84B] shadow-sm">
                    <img src={heroPhoto} alt={boyName} className="w-full h-full object-cover" />
                  </div>
                )}

                <p className="text-xs text-[#334E68] leading-relaxed min-h-[84px] text-left bg-[#F5FAFF] p-3.5 rounded-2xl border border-[#DCEEFF]">
                  {typedWish}
                  {typedWish.length < wishNote.length && (
                    <span className="inline-block w-1.5 h-3.5 bg-[#D99B1E] ml-0.5 animate-pulse align-middle" />
                  )}
                </p>

                <p className="text-[11px] font-semibold text-[#C99118]">{hostParents}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
