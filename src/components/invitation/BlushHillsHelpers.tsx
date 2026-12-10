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
 * Gentle falling rose petals drifting slowly from top of the viewport.
 */
export function FallingPetals({ isPreview = false }: { isPreview?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={
        isPreview
          ? 'pointer-events-none sticky top-0 left-0 w-full h-[640px] -mb-[640px] z-30 overflow-hidden'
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
 * Clickable Royal Invitation Message Box:
 * Shows a sealed pastel-gold box that expands smoothly on click to reveal the invite message.
 */
export function InviteMessageBox({
  message,
  waxSealInitial = 'S&J',
}: {
  message: string;
  waxSealInitial?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full max-w-[300px] mx-auto">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full rounded-2xl border border-[#DFBEB9] bg-[#FFFDF9]/90 hover:bg-white shadow-[0_10px_28px_rgba(92,58,64,0.12)] px-5 py-4 text-center transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D8A2A6]/60"
      >
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E7BDC2] via-[#C98F96] to-[#A66B73] border border-[#FFF8F6] shadow-sm flex items-center justify-center mb-2">
            <span className="font-serif text-[11px] font-bold tracking-wider text-white">
              {waxSealInitial}
            </span>
          </div>
          <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B5A60]">
            {open ? 'Invitation Message' : 'Tap to Open Invitation Message'}
          </span>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="invite-msg-content"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="pt-3 mt-3 border-t border-[#EEDBD7]">
                <p className="font-serif italic text-[14.5px] leading-relaxed text-[#4E352D]">
                  “{message}”
                </p>
                <span className="mt-2.5 inline-block font-sans text-[9.5px] uppercase tracking-[0.18em] text-[#9E6B72]">
                  Tap to Close
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}
