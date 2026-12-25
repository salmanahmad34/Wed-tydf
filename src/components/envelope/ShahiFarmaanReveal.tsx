'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ThemeId } from '@/types/database';
import FloatingParticles from './FloatingParticles';
import { Crown } from 'lucide-react';

interface ShahiFarmaanRevealProps {
  themeId: ThemeId;
  heroImageSrc?: string;
  guestName: string;
  waxSealInitial: string;
  coupleNames: { partner1: string; partner2: string };
  eventDateFormatted: string;
  stage: 'closed' | 'opening';
  isPreview?: boolean;
  onOpen: () => void;
}

/**
 * Sample 1 — 24K Gold Zardozi Architectural Blueprint -> Real Candlelit Marble Palace Formation
 * - Idle ('closed'): Displays the 100% pixel-aligned 24K metallic gold architectural wireframe of the
 *   Lucknowi Baradari corridor on deep espresso-bronze, with the bottom ~30% marble floor softly
 *   materializing beneath a breathing golden candlelight horizon wave.
 * - Tap ('opening'): A luminous 24K golden creation wave sweeps smoothly at 60fps from the marble floor
 *   all the way up past the scalloped arches and brass Fanoos chandeliers, crystallizing the golden
 *   blueprint pixel-for-pixel into the real candlelit white-marble Baradari Hero with zero seam.
 */
export default function ShahiFarmaanReveal({
  heroImageSrc = 'https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/nawabi-zardozi/hero-nawabi-zardozi.jpg',
  guestName,
  stage,
  isPreview = false,
  onOpen,
}: ShahiFarmaanRevealProps) {
  const isOpening = stage === 'opening';
  const realLayerRef = useRef<HTMLDivElement | null>(null);
  const waveCrestRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const applyWavePosition = (wavePct: number, crestOpacity: number) => {
      const topFade = wavePct - 9;
      const midFade = wavePct;
      const solidStart = wavePct + 9;
      const mask = `linear-gradient(180deg, rgba(0,0,0,0) ${topFade}%, rgba(0,0,0,0.48) ${midFade}%, rgba(0,0,0,1) ${solidStart}%)`;

      if (realLayerRef.current) {
        realLayerRef.current.style.webkitMaskImage = mask;
        realLayerRef.current.style.maskImage = mask;
      }
      if (waveCrestRef.current) {
        waveCrestRef.current.style.top = `${wavePct}%`;
        waveCrestRef.current.style.opacity = String(crestOpacity);
      }
    };

    if (!isOpening) {
      // Gentle breathing golden horizon wave at ~68% (bottom 32% marble floor materialized)
      const startIdle = performance.now();
      const tickIdle = (now: number) => {
        const elapsed = (now - startIdle) / 1000;
        const wavePct = 68 + Math.sin(elapsed * 1.7) * 2.2;
        const crestOpacity = 0.78 + Math.sin(elapsed * 2.3) * 0.14;
        applyWavePosition(wavePct, crestOpacity);
        rafRef.current = requestAnimationFrame(tickIdle);
      };
      rafRef.current = requestAnimationFrame(tickIdle);
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      };
    }

    // Smooth 60fps upward architectural formation sweep from 68% -> -18% over 2100ms
    const durationMs = 2100;
    const startOpen = performance.now();

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const tickOpen = (now: number) => {
      const rawT = Math.min(1, (now - startOpen) / durationMs);
      const eased = easeInOutCubic(rawT);
      const wavePct = 68 - eased * 86; // 68% -> -18%
      const crestOpacity =
        rawT < 0.82 ? 0.95 : Math.max(0, ((1 - rawT) / 0.18) * 0.95);
      applyWavePosition(wavePct, crestOpacity);

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(tickOpen);
      }
    };

    rafRef.current = requestAnimationFrame(tickOpen);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isOpening]);

  return (
    <div
      onClick={onOpen}
      onContextMenu={(e) => e.preventDefault()}
      className={`relative w-full ${
        isPreview ? 'h-full' : 'h-[100dvh]'
      } overflow-hidden cursor-pointer select-none bg-[#160E07]`}
    >
      {/* =====================================================================
          1. BASE LAYER: 24K GOLD ZARDOZI ARCHITECTURAL BLUEPRINT WIREFRAME
      ===================================================================== */}
      <img
        src="https://yaqzxbwkocgthkocisgd.supabase.co/storage/v1/object/public/ev-assets/nawabi-zardozi/intro-blueprint-nawabi.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none z-0"
      />

      {/* Subtle Metallic Gold Sheen Gliding Across the Zardozi Wireframe */}
      {!isOpening && (
        <motion.div
          animate={{ x: ['-110%', '130%'] }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.8 }}
          className="absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              'linear-gradient(112deg, transparent 36%, rgba(255, 232, 148, 0.18) 50%, transparent 64%)',
          }}
        />
      )}

      {/* =====================================================================
          2. FORMING REAL MARBLE PALACE LAYER (100% Pixel-Registered to Hero)
      ===================================================================== */}
      <div
        ref={realLayerRef}
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          WebkitMaskImage:
            'linear-gradient(180deg, rgba(0,0,0,0) 59%, rgba(0,0,0,0.48) 68%, rgba(0,0,0,1) 77%)',
          maskImage:
            'linear-gradient(180deg, rgba(0,0,0,0) 59%, rgba(0,0,0,0.48) 68%, rgba(0,0,0,1) 77%)',
          willChange: 'mask-image, -webkit-mask-image',
        }}
      >
        <img
          src={heroImageSrc}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* =====================================================================
          3. RISING 24K GOLDEN LIGHT WAVE CREST & SPARKLES
      ===================================================================== */}
      <div
        ref={waveCrestRef}
        aria-hidden="true"
        className="absolute inset-x-0 z-20 h-28 -translate-y-1/2 pointer-events-none"
        style={{
          top: '68%',
          opacity: 0.85,
          background:
            'radial-gradient(ellipse 92% 52% at 50% 50%, rgba(255, 230, 142, 0.68) 0%, rgba(218, 168, 72, 0.30) 48%, transparent 100%)',
          willChange: 'top, opacity',
        }}
      >
        <div
          className="absolute inset-x-6 top-1/2 -translate-y-1/2 h-[2px] opacity-80"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,244,196,0.95) 50%, transparent 100%)',
            boxShadow: '0 0 18px rgba(255, 224, 130, 0.9)',
          }}
        />
      </div>

      {/* Ambient Rising Golden Stardust Motes */}
      <div className="absolute inset-0 z-[22] pointer-events-none">
        <FloatingParticles count={isPreview ? 12 : 20} color="#F7DC88" />
      </div>

      {/* Warm Chandelier Flash as Formation Reaches the Ceiling */}
      {isOpening && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 0.38, 0] }}
          transition={{ duration: 2.25, times: [0, 0.66, 0.84, 1], ease: 'easeInOut' }}
          className="absolute inset-0 z-[25] pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 24%, rgba(255, 236, 168, 0.85) 0%, rgba(212, 168, 72, 0.25) 55%, transparent 100%)',
          }}
        />
      )}

      {/* =====================================================================
          4. TOP GUEST HONORIFIC BADGE & BOTTOM "TAP ANYWHERE TO ENTER" PILL
      ===================================================================== */}
      <motion.div
        animate={
          isOpening
            ? { opacity: 0, y: -18, transition: { duration: 0.4, ease: 'easeOut' } }
            : { opacity: 1, y: 0 }
        }
        className="absolute top-6 inset-x-0 z-30 px-6 text-center pointer-events-none"
      >
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#E5C17B]/50 bg-[#1A1109]/80 backdrop-blur-md mb-1.5 shadow-md">
          <Crown className="w-3 h-3 text-[#F5DC8B]" />
          <span className="text-[9px] uppercase tracking-[0.24em] text-[#F9E8B8] font-semibold">
            Nawabi Palace Formation
          </span>
        </div>
        <p className="font-great-vibes text-[24px] sm:text-[26px] text-[#FFF8EA] leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          For {guestName}
        </p>
      </motion.div>

      <motion.div
        animate={
          isOpening
            ? {
                opacity: 0,
                scale: 1.06,
                filter: 'blur(6px)',
                transition: { duration: 0.38, ease: 'easeIn' },
              }
            : { opacity: 1, scale: 1, filter: 'blur(0px)' }
        }
        className="absolute inset-x-0 bottom-10 z-30 flex justify-center px-6 pointer-events-none"
      >
        <motion.div
          animate={{ opacity: [0.88, 1, 0.88], y: [0, -3, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="px-6 py-2.5 rounded-full bg-[#1C140E]/88 text-[#FFF6E0] border border-[#E5C17B]/65 shadow-[0_10px_30px_rgba(0,0,0,0.55)] backdrop-blur-md"
        >
          <span className="text-[10px] uppercase tracking-[0.24em] font-semibold">
            Tap Anywhere to Enter
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}
