'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

interface OvalScratchDateCardProps {
  eventDate: string;
  readableDate: string;
  timeLeft: { days: number; hours: number; minutes: number; seconds: number };
  resetTrigger?: number;
  onRevealed?: () => void;
}

/**
 * Ornate Mughal Oval Rose-Gold Scratch-to-Reveal Date Card (Blush Mountain Dawn):
 * Guests scratch the shimmering rose-gold oval to unveil the wedding date,
 * after which the full formatted date & live countdown appear cleanly underneath.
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
  const [revealed, setRevealed] = useState(false);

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

    // Subtle silk-brushed shimmer texture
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
    strokeCountRef.current = 0;
    paintFoil();
  }, [resetTrigger]);

  useEffect(() => {
    paintFoil();
  }, []);

  const triggerReveal = () => {
    if (revealed) return;
    setRevealed(true);
    if (onRevealed) onRevealed();
    try {
      confetti({
        particleCount: 38,
        spread: 60,
        origin: { y: 0.58 },
        colors: ['#E5BFC2', '#C9A84C', '#FAF7F2', '#D4969E'],
      });
    } catch {}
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
    if (totalSamples > 0 && cleared / totalSamples >= 0.3) {
      triggerReveal();
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 4 === 0) {
      checkProgress();
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Ornate Ivory & Gold Mughal Oval Frame */}
      <div className="relative p-3.5 rounded-[999px] bg-gradient-to-b from-[#FFFDF9] via-[#F7EFE3] to-[#EDE2D0] border-2 border-[#C9A84C]/65 shadow-[0_14px_34px_rgba(92,58,64,0.14)]">
        {/* Top Mughal Finial Ornament */}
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
        </div>
      </div>

      {/* Prompt Before Scratch OR Full Revealed Date & Countdown Below */}
      {!revealed ? (
        <div className="mt-4 flex flex-col items-center gap-1.5">
          <p className="font-serif italic text-[13.5px] text-[#7A4950]">
            Gently scratch the rose-gold oval above to reveal the date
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
          transition={{ duration: 0.55 }}
          className="mt-5 w-full max-w-[300px] flex flex-col items-center"
        >
          <p className="font-serif text-[16px] font-semibold text-[#3B241A]">
            Save The Date &bull; {readableDate}
          </p>
          <div className="mt-3 w-full grid grid-cols-4 gap-2 py-2.5 px-2 rounded-xl bg-[#FFFDF9]/85 border border-[#E5C5C8]">
            {[
              { label: 'Days', value: timeLeft.days },
              { label: 'Hours', value: timeLeft.hours },
              { label: 'Mins', value: timeLeft.minutes },
              { label: 'Secs', value: timeLeft.seconds },
            ].map((u) => (
              <div key={u.label} className="flex flex-col items-center">
                <span className="font-serif text-[22px] font-semibold text-[#3B241A] tabular-nums leading-none">
                  {String(u.value).padStart(2, '0')}
                </span>
                <span className="font-sans text-[9px] uppercase tracking-[0.16em] text-[#8B5A60] mt-1">
                  {u.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
