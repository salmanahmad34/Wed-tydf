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

/**
 * Word-by-word animated text: every word floats up & fades in with a gentle stagger
 * (replays each time the screen is visited).
 */
export function BlushWords({
  text,
  className = '',
  delay = 0,
  stagger = 0.07,
  as: Tag = 'span',
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
}) {
  const words = text.split(/\s+/).filter(Boolean);
  const MotionTag = motion[Tag] as typeof motion.span;
  return (
    <MotionTag
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.25 }}
      className={`${className} inline-block`}
    >
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          variants={{
            hidden: { opacity: 0, y: 16, filter: 'blur(4px)' },
            visible: {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              transition: {
                duration: 0.7,
                delay: delay + i * stagger,
                ease: [0.22, 1, 0.36, 1],
              },
            },
          }}
          className="inline-block mr-[0.28em]"
        >
          {word}
        </motion.span>
      ))}
    </MotionTag>
  );
}

/**
 * Animated ornamental divider (line grows from the center, star pulses).
 */
export function BlushDivider({ className = '' }: { className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: false, amount: 0.3 }}
      className={`flex items-center justify-center gap-2.5 ${className}`}
    >
      <motion.span
        variants={undefined}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: false }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: 1 }}
        className="h-[1px] w-12 bg-[#C98F96]"
      />
      <motion.span
        animate={{ scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        className="text-[11px] text-[#C98F96]"
      >
        ✦
      </motion.span>
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: false }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: 0 }}
        className="h-[1px] w-12 bg-[#C98F96]"
      />
    </motion.div>
  );
}

/**
 * Small bouncing "scroll" cue at the bottom of each screen.
 */
export function ScrollHint({ label = 'Scroll' }: { label?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: false }}
      transition={{ delay: 1.4, duration: 0.8 }}
      className="absolute bottom-3 inset-x-0 flex flex-col items-center pointer-events-none z-20"
    >
      <span className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.28em] text-[#8B5A60]/80">
        {label}
      </span>
      <motion.svg
        animate={{ y: [0, 5, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#8B5A60"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 9 6 6 6-6" />
      </motion.svg>
    </motion.div>
  );
}

const PETALS = [
  { left: '4%', size: 13, delay: 0, duration: 10.5, drift: 22, rotate: 160, color: '#F2B8C1' },
  { left: '11%', size: 10, delay: 3.6, duration: 12, drift: -18, rotate: -140, color: '#F7CFD4' },
  { left: '18%', size: 15, delay: 1.2, duration: 11.2, drift: 28, rotate: 200, color: '#EAA6B2' },
  { left: '26%', size: 11, delay: 5.4, duration: 12.8, drift: -24, rotate: 180, color: '#F6C6CE' },
  { left: '34%', size: 14, delay: 2.4, duration: 10.8, drift: 20, rotate: -175, color: '#F2B8C1' },
  { left: '42%', size: 10, delay: 6.8, duration: 12.4, drift: -22, rotate: 150, color: '#FAD7DC' },
  { left: '50%', size: 15, delay: 0.6, duration: 11.6, drift: 26, rotate: -190, color: '#EAA6B2' },
  { left: '58%', size: 12, delay: 4.1, duration: 12.6, drift: -18, rotate: 170, color: '#F6C6CE' },
  { left: '66%', size: 11, delay: 7.4, duration: 11.1, drift: -24, rotate: -160, color: '#F2B8C1' },
  { left: '74%', size: 14, delay: 1.9, duration: 12.2, drift: 24, rotate: 190, color: '#EAA6B2' },
  { left: '82%', size: 10, delay: 5.1, duration: 10.9, drift: -20, rotate: -150, color: '#FAD7DC' },
  { left: '90%', size: 13, delay: 3.0, duration: 11.9, drift: 18, rotate: 165, color: '#F7CFD4' },
  { left: '96%', size: 9, delay: 8.2, duration: 12.9, drift: -16, rotate: 130, color: '#F2B8C1' },
  { left: '47%', size: 9, delay: 9.0, duration: 13, drift: 14, rotate: -120, color: '#F6C6CE' },
];

/**
 * Gentle falling rose petals drifting slowly across the ENTIRE viewport on every screen.
 * In preview mode it sticks to the scrolling viewport so it stays visible while scrolling.
 */
export function FallingPetals({ isPreview = false }: { isPreview?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={
        isPreview
          ? 'pointer-events-none sticky top-0 left-0 w-full h-[calc(100dvh-56px)] -mb-[calc(100dvh-56px)] lg:h-[640px] lg:-mb-[640px] z-30 overflow-hidden'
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
          <svg width={p.size} height={p.size * 1.3} viewBox="0 0 20 26" fill="none">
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

      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        animate={open ? {} : { y: [0, -5, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="group relative w-[250px] flex flex-col items-center cursor-pointer focus:outline-none"
      >
        <motion.div
          animate={
            open
              ? { y: -14, rotate: -6, opacity: 0.85 }
              : { y: 0, rotate: 0, opacity: 1 }
          }
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-30 w-[264px] h-[38px] rounded-t-xl rounded-b-md bg-gradient-to-b from-[#FFFDF9] via-[#F7E9E6] to-[#EED7D2] border border-[#D8A9A4] shadow-[0_6px_16px_rgba(92,58,64,0.14)] flex items-center justify-center"
        >
          <div className="absolute inset-y-0 w-7 bg-gradient-to-r from-[#D59AA2] via-[#E8BEC4] to-[#C98F96] opacity-90" />
          <div className="relative z-10 px-3 py-0.5 rounded-full bg-[#FFFDF9] border border-[#D8A2A6] text-[10px] font-serif font-bold text-[#8B5A60] shadow-xs">
            {waxSealInitial}
          </div>
        </motion.div>

        <div className="relative z-10 w-[244px] h-[116px] -mt-1 rounded-b-2xl bg-gradient-to-b from-[#FAF0EC] via-[#F4E3DE] to-[#EAD3CD] border-x border-b border-[#D8A9A4] shadow-[0_14px_30px_rgba(92,58,64,0.16)] flex flex-col items-center justify-center overflow-hidden">
          <div className="absolute inset-y-0 w-7 bg-gradient-to-r from-[#D59AA2] via-[#E8BEC4] to-[#C98F96] opacity-85" />
          <span className="relative z-10 px-4 py-1.5 rounded-full bg-[#FFFDF9]/95 border border-[#D8A2A6] shadow-sm font-sans text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A4950] group-hover:scale-105 transition-transform">
            {open ? 'Tap to Close Box' : 'Tap to Open Box'}
          </span>
        </div>
      </motion.button>
    </div>
  );
}
