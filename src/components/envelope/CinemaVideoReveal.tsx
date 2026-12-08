'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Pointer } from 'lucide-react';
import FloatingParticles from './FloatingParticles';

interface CinemaVideoRevealProps {
  videoSrc: string;
  posterSrc: string;
  heroImageSrc?: string;
  guestName?: string;
  waxSealInitial?: string;
  coupleNames?: { partner1: string; partner2: string };
  eventDateFormatted?: string;
  stage: 'closed' | 'opening';
  isPreview?: boolean;
  onStartPlay: () => void;
  onVideoComplete: () => void;
}

/**
 * Full-bleed seamless 3D cinema intro that feels 100% like an interactive animation,
 * NOT a video player:
 * - Zero controls, zero text clutter — ONLY a clean "Tap Anywhere to Enter" pill at bottom
 * - Tapping ANYWHERE dissolves the pill immediately & glides smoothly through the animation
 * - Crossfades directly into the ALREADY-MOUNTED Hero image underneath with ZERO black flash
 */
export default function CinemaVideoReveal({
  videoSrc,
  posterSrc,
  heroImageSrc,
  stage,
  isPreview = false,
  onStartPlay,
  onVideoComplete,
}: CinemaVideoRevealProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartPosRef = useRef<{ x: number; y: number } | null>(null);
  const touchMovedRef = useRef(false);
  const videoWarmRef = useRef(false);

  const warmPreviewVideo = () => {
    if (!isPreview || videoWarmRef.current) return;
    const v = videoRef.current;
    if (v) {
      videoWarmRef.current = true;
      v.preload = 'auto';
      try {
        v.load();
      } catch {
        // Ignore load error
      }
    }
  };

  const isPlaying = stage === 'opening';

  const clearFallbackTimer = () => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  const finishSequence = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearFallbackTimer();
    // Keep the bright final frame frozen (never fade to black) while parent crossfades straight into the Hero card
    const v = videoRef.current;
    if (v && !v.paused) {
      try {
        v.pause();
      } catch {
        // Ignore pause error
      }
    }
    onVideoComplete();
  };

  // Reset cleanly when replayed or remounted
  useEffect(() => {
    if (stage === 'closed') {
      completedRef.current = false;
      clearFallbackTimer();
      const v = videoRef.current;
      if (v) {
        try {
          v.pause();
          v.currentTime = 0;
        } catch {
          // Ignore seek error before metadata loads
        }
      }
    }
    return () => {
      clearFallbackTimer();
    };
  }, [stage]);

  const handleTapAnywhere = () => {
    if (touchMovedRef.current) {
      touchMovedRef.current = false;
      return;
    }
    if (stage !== 'closed') return;
    completedRef.current = false;
    onStartPlay();

    const v = videoRef.current;
    if (v) {
      try {
        v.muted = true;
        v.currentTime = 0;
        const playPromise = v.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            finishSequence();
          });
        }
      } catch {
        finishSequence();
      }
    }

    // Safety fallback timer in case onEnded is ever delayed by a mobile browser
    clearFallbackTimer();
    const fallbackMs =
      v && v.duration && Number.isFinite(v.duration) && v.duration > 1
        ? Math.ceil((v.duration + 2.5) * 1000)
        : 17500;
    fallbackTimerRef.current = setTimeout(() => {
      finishSequence();
    }, fallbackMs);
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !isPlaying || completedRef.current) return;
    // Trigger crossfade right before the end so any trailing black video frame is never shown
    if (v.duration && v.duration > 1 && v.currentTime >= v.duration - 0.35) {
      finishSequence();
    }
  };

  return (
    <div
      onClick={handleTapAnywhere}
      onMouseEnter={warmPreviewVideo}
      onTouchStart={(e) => {
        if (!isPreview) return;
        warmPreviewVideo();
        const t = e.touches[0];
        if (t) {
          touchStartPosRef.current = { x: t.clientX, y: t.clientY };
          touchMovedRef.current = false;
        }
      }}
      onTouchMove={(e) => {
        if (!isPreview || !touchStartPosRef.current) return;
        const t = e.touches[0];
        if (
          t &&
          (Math.abs(t.clientY - touchStartPosRef.current.y) > 10 ||
            Math.abs(t.clientX - touchStartPosRef.current.x) > 10)
        ) {
          touchMovedRef.current = true;
        }
      }}
      onContextMenu={(e) => e.preventDefault()}
      style={isPreview ? { touchAction: 'pan-y' } : undefined}
      className={`relative w-full ${
        isPreview ? 'h-full touch-pan-y' : 'h-[100dvh]'
      } overflow-hidden cursor-pointer select-none`}
    >
      {/* Warm preloaded Hero/Poster safety backdrop underneath video so zero black ever flashes */}
      <img
        src={isPlaying && heroImageSrc ? heroImageSrc : posterSrc}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="sync"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
      />

      {/* Seamless Full-Bleed Animated Scene Layer (zero controls, pointer-events-none) */}
      <div className="absolute inset-0 z-[1]">
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc}
          muted
          playsInline
          preload={isPreview ? 'none' : 'metadata'}
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          onTimeUpdate={handleTimeUpdate}
          onEnded={finishSequence}
          className="w-full h-full object-cover pointer-events-none"
        />
      </div>

      {/* Subtle Ambient Golden Motes while waiting for tap */}
      {!isPlaying && (
        <div className="absolute inset-0 z-10 pointer-events-none">
          <FloatingParticles count={isPreview ? 8 : 14} color="#F3D58D" />
          <div
            className="absolute inset-x-0 bottom-0 h-32"
            style={{
              background:
                'linear-gradient(180deg, rgba(18,12,8,0) 0%, rgba(18,12,8,0.55) 100%)',
            }}
          />
        </div>
      )}

      {/* Prominent Center Pulsing Gold Seal + Tapping Hand for Home Preview so zero users miss it */}
      {isPreview && (
        <motion.div
          animate={
            isPlaying
              ? {
                  opacity: 0,
                  scale: 1.15,
                  filter: 'blur(6px)',
                  transition: { duration: 0.32, ease: 'easeIn' },
                }
              : { opacity: 1, scale: 1, filter: 'blur(0px)' }
          }
          className="absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pointer-events-none"
        >
          <div className="relative flex items-center justify-center">
            {/* Outer Expanding Ripple Rings */}
            <motion.span
              animate={{ scale: [1, 1.65], opacity: [0.65, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              className="absolute w-20 h-20 rounded-full border-2 border-[#F5D78E] bg-[#C9A84C]/25"
            />
            <motion.span
              animate={{ scale: [1, 1.38], opacity: [0.55, 0] }}
              transition={{ duration: 1.8, delay: 0.45, repeat: Infinity, ease: 'easeOut' }}
              className="absolute w-20 h-20 rounded-full border border-[#FFF3D1]"
            />

            {/* Central Champagne Gold Tap Medallion */}
            <motion.div
              animate={{ scale: [1, 1.07, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-16 h-16 rounded-full bg-gradient-to-br from-[#F6E2A6] via-[#C9A84C] to-[#9B7826] border-2 border-[#FFF8E6] shadow-[0_12px_32px_rgba(0,0,0,0.65)] flex items-center justify-center"
            >
              <motion.div
                animate={{ y: [3, -3, 3], scale: [0.94, 1.08, 0.94] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Pointer className="w-7 h-7 text-[#291418] stroke-[2.2] drop-shadow-xs" />
              </motion.div>
            </motion.div>
          </div>

          {/* High-Contrast Unmistakable Action Pill Directly Under Finger */}
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="mt-3.5 px-4 py-2 rounded-full bg-[#18100C]/92 text-[#FFF8E7] border border-[#E5C17B] shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-md text-center"
          >
            <span className="block text-[11px] uppercase tracking-[0.18em] font-bold text-[#F6DE9C]">
              Tap Here to Open Card
            </span>
          </motion.div>
        </motion.div>
      )}

      {/* Minimal Bottom Prompt ONLY on Live Standalone Cards — "Tap Anywhere to Enter" */}
      {!isPreview && (
        <motion.div
          animate={
            isPlaying
              ? {
                  opacity: 0,
                  scale: 1.06,
                  filter: 'blur(6px)',
                  transition: { duration: 0.4, ease: 'easeIn' },
                }
              : { opacity: 1, scale: 1, filter: 'blur(0px)' }
          }
          className="absolute inset-x-0 bottom-10 z-20 flex justify-center px-6 pointer-events-none"
        >
          <motion.div
            animate={{ opacity: [0.85, 1, 0.85], y: [0, -3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="px-6 py-2.5 rounded-full bg-[#1C140E]/85 text-[#FFF6E0] border border-[#E5C17B]/60 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md"
          >
            <span className="text-[10px] uppercase tracking-[0.24em] font-semibold">
              Tap Anywhere to Enter
            </span>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
