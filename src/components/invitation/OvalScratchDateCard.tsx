'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface OvalScratchDateCardProps {
  eventDate: string;
  readableDate: string;
  timeLeft: { days: number; hours: number; minutes: number; seconds: number };
  resetTrigger?: number;
  onRevealed?: () => void;
}

const BURST_PETALS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${4 + ((i * 37) % 92)}%`,
  size: 10 + (i % 4) * 3,
  delay: (i % 7) * 0.14,
  duration: 3.6 + (i % 5) * 0.45,
  drift: (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10),
  rotate: (i % 2 === 0 ? 1 : -1) * (150 + (i % 5) * 35),
  color: ['#F2B8C1', '#EAA6B2', '#F7CFD4', '#E498A6', '#FAD7DC'][i % 5],
}));

/**
 * Ornate Mughal Oval Rose-Gold Scratch-to-Reveal Date Card (Blush Mountain Dawn):
 * - Animated gliding hand cue before scratching so guests immediately know to scratch.
 * - Scratching unveils the wedding date and triggers a lush shower of falling rose petals.
 */
export default function OvalScratchDateCard({
  eventDate,
  readableDate,
  timeLeft,
  resetTrigger = 0,
  onRevealed,
}: OvalScratchDateCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [showPetalShower, setShowPetalShower] = useState(false);

  const dateObj = new Date(eventDate);
  const isValidDate = !isNaN(dateObj.getTime());
  const dayNum = isValidDate ? String(dateObj.getDate()).padStart(2, '0') : '24';
  const monthName = isValidDate
    ? dateObj.toLocaleDateString('en-US', { month: 'long' })
    : 'October';
  const yearNum = isValidDate ? String(dateObj.getFullYear()) : '2027';
  const weekday = isValidDate
    ? dateObj.toLocaleDateString('en-US', { weekday: 'long' })
    : 'Sunday';

  const paintFoil = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    // Rich shimmering rose-gold foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#E8C2C4');
    grad.addColorStop(0.28, '#D7A3A8');
    grad.addColorStop(0.55, '#F2D8D9');
    grad.addColorStop(0.8, '#C98F96');
    grad.addColorStop(1, '#E5BFC2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(138,76,84,0.08)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const y = (h / 90) * i;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + 18);
      ctx.stroke();
    }
  };

  useEffect(() => {
    setRevealed(false);
    setHasInteracted(false);
    setShowPetalShower(false);
    strokeCountRef.current = 0;
    paintFoil();
  }, [resetTrigger]);

  useEffect(() => {
    paintFoil();
  }, []);

  const triggerReveal = () => {
    if (revealed) return;
    setRevealed(true);
    setHasInteracted(true);
    setShowPetalShower(true);
    if (onRevealed) onRevealed();
    setTimeout(() => setShowPetalShower(false), 6200);
  };

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 16;
    const totalSamples = Math.floor(data.length / (4 * step));
    for (let i = 3; i < data.length; i += 4 * step) {
      if (data[i] < 40) cleared++;
    }
    if (totalSamples > 0 && cleared / totalSamples >= 0.28) {
      triggerReveal();
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    if (!hasInteracted) setHasInteracted(true);
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 4 === 0) {
      checkProgress();
    }
  };

  return (
    <div className="relative w-full flex flex-col items-center">
      {/* Lush Rose-Petal Shower Burst on Scratch Reveal */}
      <AnimatePresence>
        {showPetalShower && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
          >
            {BURST_PETALS.map((p) => (
              <motion.div
                key={p.id}
                initial={{ y: '-8vh', x: 0, opacity: 0, rotate: 0, scale: 0.85 }}
                animate={{
                  y: '112vh',
                  x: [0, p.drift, -p.drift * 0.7, p.drift * 0.5],
                  opacity: [0, 0.95, 0.92, 0],
                  rotate: p.rotate,
                  scale: [0.85, 1.05, 0.95],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: 'easeOut',
                }}
                style={{ left: p.left, top: 0 }}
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
                    fillOpacity="0.92"
                  />
                </svg>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Ornate Ivory & Gold Mughal Oval Frame */}
      <div className="relative p-3.5 rounded-[999px] bg-gradient-to-b from-[#FFFDF9] via-[#F7EFE3] to-[#EDE2D0] border-2 border-[#C9A84C]/65 shadow-[0_14px_34px_rgba(92,58,64,0.14)]">
        <div
          aria-hidden="true"
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-[#FFFDF9] border border-[#C9A84C]/70 flex items-center justify-center shadow-xs text-[#C9A84C] text-[11px]"
        >
          ✦
        </div>

        <div className="relative w-[178px] h-[236px] rounded-[999px] overflow-hidden border border-[#C9A84C]/75 bg-[#FFFDF9] flex flex-col items-center justify-center text-center select-none">
          {/* Revealed Wedding Date Underneath */}
          <div className="px-4 flex flex-col items-center justify-center">
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9E6B72]">
              {weekday}
            </span>
            <span className="font-serif text-[52px] font-semibold leading-none text-[#3B241A] my-1">
              {dayNum}
            </span>
            <span className="font-serif italic text-[20px] text-[#7A4950] leading-tight">
              {monthName}
            </span>
            <span className="font-serif text-[15px] tracking-[0.26em] text-[#5C3A21] mt-1">
              {yearNum}
            </span>
          </div>

          {/* Interactive Rose-Gold Scratch Foil Canvas */}
          {!revealed && (
            <canvas
              ref={canvasRef}
              width={220}
              height={290}
              onPointerDown={(e) => {
                isDrawingRef.current = true;
                (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!isDrawingRef.current) return;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
                checkProgress();
              }}
              onPointerCancel={() => {
                isDrawingRef.current = false;
              }}
              className="absolute inset-0 w-full h-full cursor-pointer touch-none"
            />
          )}

          {/* Animated Gliding Scratch Hint Hand (disappears as soon as guest touches foil) */}
          {!revealed && !hasInteracted && (
            <motion.div
              aria-hidden="true"
              animate={{
                x: [-24, 24, -18, 22, -24],
                y: [-14, 10, 18, -10, -14],
              }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-20"
            >
              <div className="w-11 h-11 rounded-full bg-white/85 shadow-md border border-[#C9A84C]/60 flex items-center justify-center">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#7A4950"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2" />
                  <path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" />
                  <path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" />
                  <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.8-5.9-2.2L3.3 17a2 2 0 0 1 2.8-2.8L8 16" />
                </svg>
              </div>
              <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-[#FFFDF9]/90 text-[9px] font-sans font-bold uppercase tracking-[0.16em] text-[#7A4950] shadow-xs">
                Scratch Here
              </span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Prompt Before Scratch OR Full Revealed Date Below */}
      {!revealed ? (
        <div className="mt-4 flex flex-col items-center gap-1.5">
          <p className="font-serif italic text-[13.5px] text-[#7A4950]">
            Rub the rose-gold oval above to reveal the wedding date
          </p>
          <button
            type="button"
            onClick={triggerReveal}
            className="text-[10.5px] font-sans uppercase tracking-[0.18em] text-[#9E6B72] underline underline-offset-2 hover:text-[#5C3A21] cursor-pointer"
          >
            Tap to Reveal
          </button>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 w-full max-w-[300px] flex flex-col items-center"
        >
          <p className="font-serif text-[16.5px] font-semibold text-[#3B241A]">
            {readableDate}
          </p>
          <p className="font-sans text-[10.5px] uppercase tracking-[0.2em] text-[#9E6B72] mt-1">
            {timeLeft.days} Days To Go &bull; Scroll For Countdown ↓
          </p>
        </motion.div>
      )}
    </div>
  );
}
