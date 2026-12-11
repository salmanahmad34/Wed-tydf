'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BlushRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  direction?: 'up' | 'scale';
}

/**
 * 0.9-second luxury reveal that replays EVERY time the user scrolls onto a screen
 * (viewport.once = false) so every page feels alive on arrival.
 */
export function BlushReveal({
  children,
  delay = 0,
  className = '',
  direction = 'up',
}: BlushRevealProps) {
  return (
    <motion.div
      initial={direction === 'scale' ? { opacity: 0, scale: 0.92 } : { opacity: 0, y: 24 }}
      whileInView={direction === 'scale' ? { opacity: 1, scale: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const PETALS = [
  { left: '6%', size: 13, delay: 0, duration: 9.5, drift: 22, rotate: 160, color: '#F2B8C1' },
  { left: '16%', size: 10, delay: 2.1, duration: 11, drift: -18, rotate: -140, color: '#F7CFD4' },
  { left: '27%', size: 15, delay: 4.3, duration: 10.2, drift: 28, rotate: 200, color: '#EAA6B2' },
  { left: '38%', size: 11, delay: 1.2, duration: 12, drift: -24, rotate: 180, color: '#F6C6CE' },
  { left: '51%', size: 14, delay: 3.4, duration: 9.8, drift: 20, rotate: -175, color: '#F2B8C1' },
  { left: '63%', size: 10, delay: 5.5, duration: 11.4, drift: -22, rotate: 150, color: '#FAD7DC' },
  { left: '74%', size: 15, delay: 0.7, duration: 10.6, drift: 26, rotate: -190, color: '#EAA6B2' },
  { left: '84%', size: 12, delay: 2.9, duration: 11.8, drift: -18, rotate: 170, color: '#F6C6CE' },
  { left: '92%', size: 11, delay: 4.9, duration: 10.1, drift: -24, rotate: -160, color: '#F2B8C1' },
  { left: '44%', size: 9, delay: 6.4, duration: 12.2, drift: 16, rotate: 130, color: '#FAD7DC' },
];

/**
 * Gentle falling rose petals drifting slowly from top across Hero & all screens.
 */
export function FallingPetals({ isPreview = false }: { isPreview?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={
        isPreview
          ? 'pointer-events-none absolute inset-0 w-full h-full z-30 overflow-hidden'
          : 'pointer-events-none fixed inset-y-0 left-1/2 -translate-x-1/2 w-full md:max-w-[390px] h-[100dvh] z-30 overflow-hidden'
      }
    >
      {PETALS.map((p, idx) => (
        <motion.div
          key={idx}
          initial={{ y: -30, x: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: ['0vh', '108vh'],
            x: [0, p.drift, -p.drift * 0.6, p.drift * 0.4],
            opacity: [0, 0.85, 0.85, 0],
            rotate: [0, p.rotate],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ left: p.left, top: '-24px' }}
          className="absolute"
        >
          <svg
            width={p.size}
            height={p.size * 1.3}
            viewBox="0 0 20 26"
            fill="none"
          >
            <path
              d="M10 1C15.5 4.5 19 11 16.5 18.5C14.8 23.2 11.5 25 10 25C8.5 25 5.2 23.2 3.5 18.5C1 11 4.5 4.5 10 1Z"
              fill={p.color}
              fillOpacity="0.88"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

/**
 * Interactive 3D Luxury Gift/Invitation Box:
 * Tap the ribbon-sealed rose-gold box -> lid flips open & the full invitation message card
 * rises smoothly out of the box!
 */
export function InviteMessageBox({
  message,
  waxSealInitial = 'S&J',
  brideName,
  groomName,
  brideFamily,
  groomFamily,
}: {
  message: string;
  waxSealInitial?: string;
  brideName?: string;
  groomName?: string;
  brideFamily?: string;
  groomFamily?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full max-w-[300px] mx-auto flex flex-col items-center select-none">
      {/* Invitation Message Card that rises UP out of the box on tap */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="invite-box-card"
            initial={{ opacity: 0, y: 70, scale: 0.86 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.86 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="w-full mb-[-18px] relative z-20 rounded-2xl bg-[#FFFDF9] border border-[#E2C2BC] shadow-[0_18px_40px_rgba(92,58,64,0.16)] px-5 py-5 text-center space-y-2.5"
          >
            <div className="flex items-center justify-center gap-2 text-[#C98F96]">
              <span className="h-[1px] w-7 bg-[#DFB6BA]" />
              <span className="text-[10px]">✦</span>
              <span className="h-[1px] w-7 bg-[#DFB6BA]" />
            </div>

            {brideFamily?.trim() && (
              <p className="font-serif text-[12.5px] font-semibold text-[#5C3A2E]">
                {brideFamily}
              </p>
            )}

            <p className="font-serif italic text-[14px] leading-relaxed text-[#4E352D]">
              “{message}”
            </p>

            {(brideName || groomName) && (
              <p className="font-great-vibes text-[32px] leading-tight text-[#3B241A] pt-1">
                {brideName || 'Sania'} &amp; {groomName || 'Md Junaid'}
              </p>
            )}

            {groomFamily?.trim() && (
              <p className="font-serif text-[12.5px] font-semibold text-[#5C3A2E]">
                {groomFamily}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Rose-Gold Ribbon Gift Box */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="group relative w-[250px] flex flex-col items-center cursor-pointer focus:outline-none"
      >
        {/* Animated Box Lid */}
        <motion.div
          animate={
            open
              ? { y: -14, rotate: -6, opacity: 0.85 }
              : { y: 0, rotate: 0, opacity: 1 }
          }
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-30 w-[264px] h-[38px] rounded-t-xl rounded-b-md bg-gradient-to-b from-[#FFFDF9] via-[#F7E9E6] to-[#EED7D2] border border-[#D8A9A4] shadow-[0_6px_16px_rgba(92,58,64,0.14)] flex items-center justify-center"
        >
          {/* Horizontal ribbon accent */}
          <div className="absolute inset-y-0 w-7 bg-gradient-to-r from-[#D59AA2] via-[#E8BEC4] to-[#C98F96] opacity-90" />
          {/* Bow emblem */}
          <div className="relative z-10 px-3 py-0.5 rounded-full bg-[#FFFDF9] border border-[#D8A2A6] text-[10px] font-serif font-bold text-[#8B5A60] shadow-xs">
            {waxSealInitial}
          </div>
        </motion.div>

        {/* Box Base */}
        <div className="relative z-10 w-[244px] h-[116px] -mt-1 rounded-b-2xl bg-gradient-to-b from-[#FAF0EC] via-[#F4E3DE] to-[#EAD3CD] border-x border-b border-[#D8A9A4] shadow-[0_14px_30px_rgba(92,58,64,0.16)] flex flex-col items-center justify-center overflow-hidden">
          {/* Vertical Satin Ribbon */}
          <div className="absolute inset-y-0 w-7 bg-gradient-to-r from-[#D59AA2] via-[#E8BEC4] to-[#C98F96] opacity-85" />
          {/* Tap Prompt Pill */}
          <span className="relative z-10 px-4 py-1.5 rounded-full bg-[#FFFDF9]/95 border border-[#D8A2A6] shadow-sm font-sans text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A4950] group-hover:scale-105 transition-transform">
            {open ? 'Tap to Close Box' : 'Tap to Open Box'}
          </span>
        </div>
      </button>
    </div>
  );
}
