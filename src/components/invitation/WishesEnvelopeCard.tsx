'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface WishesEnvelopeCardProps {
  wishesText: string;
  waxSealInitial?: string;
  coupleLabel?: string;
}

/**
 * Interactive 3D Wax-Sealed Wishes Envelope:
 * Clicking the envelope flips the gold-trimmed top flap open and smoothly
 * slides the wedding wishes letter upward out of the envelope pocket.
 */
export default function WishesEnvelopeCard({
  wishesText,
  waxSealInitial = 'E&V',
  coupleLabel,
}: WishesEnvelopeCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full max-w-[270px] mx-auto flex flex-col items-center select-none">
      {/* Interactive Letter that slides out when envelope is opened */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="wishes-letter"
            initial={{ opacity: 0, y: 46, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.92 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full mb-[-22px] relative z-20 rounded-2xl bg-[#FFFDF8] border border-[#C9A84C]/65 shadow-[0_14px_34px_rgba(41,20,24,0.14)] px-5 py-5 text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-2 text-[#B68E48]">
              <span className="h-[1px] w-7 bg-[#C9A84C]/60" />
              <span className="text-[10px]">✦</span>
              <span className="h-[1px] w-7 bg-[#C9A84C]/60" />
            </div>
            <p className="font-great-vibes text-[28px] leading-tight text-[#2B1B15] mb-2">
              With Warm Wishes
            </p>
            <p className="font-serif italic text-[13.5px] leading-relaxed text-[#3B241A]">
              “{wishesText}”
            </p>
            {coupleLabel && (
              <p className="mt-3 font-serif text-[11px] uppercase tracking-[0.2em] text-[#8C5B32] font-semibold">
                — {coupleLabel} —
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wax-Sealed Envelope Body */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="group relative w-full h-[142px] rounded-2xl border border-[#C9A84C]/70 bg-gradient-to-b from-[#FAF5EB] via-[#F4ECDC] to-[#EBE0CC] shadow-[0_12px_28px_rgba(41,20,24,0.12)] overflow-visible cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C9A84C]/60 transition-transform active:scale-[0.98]"
      >
        {/* Inner lining */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
        >
          {/* Left & Right envelope side folds */}
          <svg
            viewBox="0 0 280 150"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            <polygon points="0,0 140,86 0,150" fill="#F2E8D6" stroke="#D5BC8A" strokeWidth="1" />
            <polygon points="280,0 140,86 280,150" fill="#EFE4CF" stroke="#D5BC8A" strokeWidth="1" />
            <polygon points="0,150 140,74 280,150" fill="#FAF5EB" stroke="#C9A84C" strokeWidth="1.2" />
          </svg>
        </div>

        {/* Animated Top Triangular Flap */}
        <motion.div
          animate={{ rotateX: isOpen ? 180 : 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
          className={`absolute inset-x-0 top-0 h-[82px] pointer-events-none ${
            isOpen ? 'z-10' : 'z-30'
          }`}
        >
          <svg
            viewBox="0 0 280 86"
            preserveAspectRatio="none"
            className="w-full h-full drop-shadow-[0_3px_5px_rgba(41,20,24,0.08)]"
          >
            <polygon
              points="2,0 278,0 140,82"
              fill={isOpen ? '#EFE4CF' : '#FFFDF8'}
              stroke="#C9A84C"
              strokeWidth="1.4"
            />
          </svg>
        </motion.div>

        {/* Gold Wax Seal Button */}
        <motion.div
          animate={{ scale: isOpen ? 0.86 : 1, y: isOpen ? 18 : 0 }}
          transition={{ duration: 0.35 }}
          className="relative z-40 flex flex-col items-center justify-center h-full"
        >
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#E6C775] via-[#C9A84C] to-[#9E7828] border-2 border-[#FFF8E6]/80 shadow-[0_4px_14px_rgba(140,100,32,0.45)] flex items-center justify-center group-hover:scale-105 transition-transform">
            <span className="font-serif text-[12px] font-bold tracking-wider text-[#FFFDF8]">
              {waxSealInitial}
            </span>
          </div>
          <span className="mt-2 px-3 py-0.5 rounded-full bg-[#FFFDF8]/90 border border-[#C9A84C]/50 font-sans text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#6E4B22]">
            {isOpen ? 'Tap to Close Note' : 'Tap to Open Wishes'}
          </span>
        </motion.div>
      </button>
    </div>
  );
}
