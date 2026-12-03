'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ThemeId } from '@/types/database';
import { Sparkles } from 'lucide-react';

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
 * 3D Brass & Pearl Cylindrical Scroll Roller Bar (with left/right Nawabi finials)
 */
function BrassScrollRoller({ position }: { position: 'top' | 'bottom' }) {
  return (
    <div className="relative w-[306px] sm:w-[324px] h-7 flex items-center justify-center select-none pointer-events-none z-30">
      {/* Left Turned Brass & Pearl Finial Knob */}
      <div className="flex items-center shrink-0">
        <div
          className="w-3 h-3 rounded-full border border-[#FFF6D6]/70 shadow-md"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #FFFFFF 0%, #F5EACF 55%, #C6A664 100%)',
          }}
        />
        <div
          className="w-3.5 h-5 rounded-l-md border-y border-l border-[#FFE8A3]/60 shadow-md"
          style={{
            background:
              'linear-gradient(180deg, #5A3D14 0%, #D4AF37 28%, #FFF2BE 50%, #B38728 76%, #462E0D 100%)',
          }}
        />
      </div>

      {/* Main Cylindrical Rolled Silk + Antique Brass Rod */}
      <div
        className="flex-1 h-6 relative overflow-hidden border-y border-[#F7E29C]/70"
        style={{
          background:
            position === 'top'
              ? 'linear-gradient(180deg, #4E3410 0%, #B88A2D 20%, #F7DF94 46%, #FFF8DC 56%, #C89B3C 80%, #5A3C12 100%)'
              : 'linear-gradient(180deg, #5A3C12 0%, #C89B3C 20%, #FFF8DC 44%, #F7DF94 54%, #B88A2D 80%, #4E3410 100%)',
          boxShadow:
            position === 'top'
              ? '0 10px 22px rgba(20, 12, 4, 0.55), inset 0 1px 2px rgba(255,255,255,0.65)'
              : '0 -6px 18px rgba(20, 12, 4, 0.4), 0 12px 24px rgba(20, 12, 4, 0.6), inset 0 1px 2px rgba(255,255,255,0.65)',
        }}
      >
        {/* Zardozi Engraved Center Band on Roller */}
        <div
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-20 opacity-55"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(78,52,16,0.55) 0px, rgba(78,52,16,0.55) 2px, transparent 2px, transparent 6px)',
          }}
        />
      </div>

      {/* Right Turned Brass & Pearl Finial Knob */}
      <div className="flex items-center shrink-0">
        <div
          className="w-3.5 h-5 rounded-r-md border-y border-r border-[#FFE8A3]/60 shadow-md"
          style={{
            background:
              'linear-gradient(180deg, #5A3D14 0%, #D4AF37 28%, #FFF2BE 50%, #B38728 76%, #462E0D 100%)',
          }}
        />
        <div
          className="w-3 h-3 rounded-full border border-[#FFF6D6]/70 shadow-md"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #FFFFFF 0%, #F5EACF 55%, #C6A664 100%)',
          }}
        />
      </div>
    </div>
  );
}

/**
 * 3D Shahi Farmaan Royal Scroll Reveal
 * Unique Nawabi / Mughal invitation entry (neither Lifafa envelope nor Frosted Blur):
 * - Starts as a tightly rolled Ivory-Silk & Brass Shahi Farmaan tied with a 24K Gold Zardozi dori & royal crest
 * - On tap, the golden cord unties, top & bottom brass rollers unfurl vertically in 3D, revealing the chikankari parchment decree
 * - Smoothly dissolves into the candlelit Nawabi Baradari Hero scene underneath
 */
export default function ShahiFarmaanReveal({
  heroImageSrc,
  guestName,
  waxSealInitial,
  coupleNames,
  eventDateFormatted,
  stage,
  isPreview = false,
  onOpen,
}: ShahiFarmaanRevealProps) {
  const isOpening = stage === 'opening';

  return (
    <div
      onClick={onOpen}
      className={`relative w-full ${
        isPreview ? 'h-full' : 'h-[100dvh]'
      } overflow-hidden cursor-pointer select-none flex flex-col items-center justify-center`}
      style={{
        perspective: '1600px',
        background:
          'radial-gradient(circle at 50% 38%, #2E2115 0%, #1E150D 58%, #120C07 100%)',
      }}
    >
      {/* Subtle Warm Hero Glow Behind Sanctuary */}
      {heroImageSrc && (
        <img
          src={heroImageSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105 blur-[3px] pointer-events-none"
        />
      )}

      {/* Intricate Chikankari & Zardozi Jaali Lattice Watermark Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.12] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at center, #E5C17B 1.2px, transparent 1.2px), radial-gradient(circle at center, #E5C17B 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
          backgroundPosition: '0 0, 14px 14px',
        }}
      />

      {/* Ornamental Outer Nawabi Scalloped Frame Border */}
      <div className="absolute inset-3.5 sm:inset-5 border border-[#E5C17B]/30 rounded-[28px] pointer-events-none z-10">
        <div className="absolute inset-1.5 border border-[#E5C17B]/15 rounded-[22px]" />
      </div>

      {/* Top Guest Honorific Header */}
      <motion.div
        animate={
          isOpening
            ? { y: -24, opacity: 0, transition: { delay: 1.15, duration: 0.5 } }
            : { y: 0, opacity: 1 }
        }
        className="absolute top-7 inset-x-0 z-30 px-6 text-center pointer-events-none"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#E5C17B]/45 bg-[#24180E]/85 backdrop-blur-xs mb-2 shadow-sm">
          <Sparkles className="w-3 h-3 text-[#E5C17B]" />
          <span className="text-[9px] uppercase tracking-[0.26em] text-[#F7E6BE] font-semibold">
            Shahi Farmaan &bull; Royal Decree
          </span>
        </div>
        <p className="font-great-vibes text-[24px] sm:text-[27px] text-[#FFF8EA] leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
          For {guestName}
        </p>
      </motion.div>

      {/* =====================================================================
          CENTER 3D UNROLLING SHAHI FARMAAN SCROLL ASSEMBLY
      ===================================================================== */}
      <motion.div
        animate={
          isOpening
            ? {
                scale: [1, 1.02, 1.06],
                opacity: [1, 1, 0],
                transition: { duration: 1.8, times: [0, 0.76, 1], ease: 'easeInOut' },
              }
            : { scale: 1, opacity: 1 }
        }
        className="relative z-20 flex flex-col items-center justify-center my-auto"
      >
        {/* TOP BRASS ROLLER — Glides Upward as Scroll Unrolls */}
        <motion.div
          initial={false}
          animate={
            isOpening
              ? {
                  y: 0,
                  transition: { delay: 0.16, duration: 1.1, ease: [0.22, 1, 0.36, 1] },
                }
              : { y: 0 }
          }
        >
          <BrassScrollRoller position="top" />
        </motion.div>

        {/* EXPANDING IVORY-SILK & 24K GOLD ZARDOZI PARCHMENT BODY */}
        <motion.div
          initial={false}
          animate={
            isOpening
              ? {
                  height: isPreview ? 320 : 360,
                  transition: { delay: 0.16, duration: 1.12, ease: [0.22, 1, 0.36, 1] },
                }
              : { height: 54 }
          }
          className="relative w-[268px] sm:w-[284px] overflow-hidden shadow-[0_25px_65px_rgba(0,0,0,0.75)] flex flex-col items-center justify-center"
          style={{
            background:
              'linear-gradient(90deg, #DFD3BC 0%, #FBF8F1 12%, #FFFDF9 50%, #FBF8F1 88%, #DFD3BC 100%)',
            borderLeft: '2px solid #C9A84C',
            borderRight: '2px solid #C9A84C',
          }}
        >
          {/* Zardozi Gold Filigree Side Borders inside Parchment */}
          <div
            className="absolute inset-y-0 left-2 w-2 opacity-45 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, #C9A84C 0px, #C9A84C 4px, transparent 4px, transparent 9px)',
            }}
          />
          <div
            className="absolute inset-y-0 right-2 w-2 opacity-45 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(180deg, #C9A84C 0px, #C9A84C 4px, transparent 4px, transparent 9px)',
            }}
          />

          {/* Top & Bottom Cylindrical Paper Curl Shadows */}
          <div
            className="absolute top-0 inset-x-0 h-5 pointer-events-none z-10"
            style={{
              background: 'linear-gradient(180deg, rgba(64,42,12,0.28) 0%, transparent 100%)',
            }}
          />
          <div
            className="absolute bottom-0 inset-x-0 h-5 pointer-events-none z-10"
            style={{
              background: 'linear-gradient(0deg, rgba(64,42,12,0.28) 0%, transparent 100%)',
            }}
          />

          {/* UNFOLDED ROYAL FARMAAN CALLIGRAPHY & COUPLE NAMES (Revealed as scroll opens) */}
          <motion.div
            initial={false}
            animate={
              isOpening
                ? { opacity: 1, scale: 1, transition: { delay: 0.42, duration: 0.65 } }
                : { opacity: 0, scale: 0.94 }
            }
            className="px-6 py-5 text-center flex flex-col items-center justify-center"
          >
            {/* Scalloped Nawabi Arch Crest */}
            <div className="w-10 h-10 rounded-full border border-[#C9A84C]/60 bg-[#FAF4E6] flex items-center justify-center mb-2.5 shadow-2xs">
              <Sparkles className="w-4 h-4 text-[#9E7A2F]" />
            </div>

            <span className="text-[8.5px] font-sans uppercase tracking-[0.28em] text-[#8B6F3D] font-semibold">
              Bismillahir Rahmanir Rahim
            </span>
            <span className="text-[8px] font-sans uppercase tracking-[0.22em] text-[#A38856] mt-1 mb-3">
              Daawat-e-Nikah
            </span>

            <h3 className="font-serif text-[23px] tracking-[0.12em] text-[#291418] uppercase leading-tight">
              {coupleNames.partner1}
            </h3>
            <span className="font-great-vibes text-[24px] text-[#9E7A2F] -my-0.5">
              weds
            </span>
            <h3 className="font-serif text-[23px] tracking-[0.12em] text-[#291418] uppercase leading-tight">
              {coupleNames.partner2}
            </h3>

            <div className="flex items-center justify-center gap-2 mt-3">
              <span className="w-8 h-[1px] bg-[#C9A84C]" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#C9A84C]" />
              <span className="w-8 h-[1px] bg-[#C9A84C]" />
            </div>

            {eventDateFormatted && (
              <span className="font-serif text-[11px] tracking-[0.22em] text-[#5A4636] mt-2.5">
                {eventDateFormatted}
              </span>
            )}
          </motion.div>
        </motion.div>

        {/* BOTTOM BRASS ROLLER — Unfurls Downward as Scroll Unrolls */}
        <BrassScrollRoller position="bottom" />

        {/* ===================================================================
            TIED 24K GOLD ZARDOZI SILK DORI, TASSELS & ROYAL MEDALLION SEAL
            (Visible when closed; unties & dissolves smoothly on tap)
        =================================================================== */}
        <motion.div
          initial={false}
          animate={
            isOpening
              ? {
                  scale: 1.24,
                  opacity: 0,
                  filter: 'blur(4px)',
                  transition: { duration: 0.36, ease: 'easeOut' },
                }
              : { scale: 1, opacity: 1, filter: 'blur(0px)' }
          }
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-40"
        >
          {/* Braided Horizontal Gold Silk Dori Ribbon */}
          <div
            className="absolute w-[268px] sm:w-[284px] h-3 shadow-md"
            style={{
              background:
                'repeating-linear-gradient(45deg, #8F681E 0px, #8F681E 4px, #F5DC8B 4px, #F5DC8B 8px, #C99A3B 8px, #C99A3B 12px)',
              borderTop: '1px solid rgba(255,248,214,0.8)',
              borderBottom: '1px solid rgba(72,46,10,0.8)',
            }}
          />

          {/* Hanging Silk & Zari Tassels Below Seal */}
          <motion.div
            animate={{ rotate: [-2.5, 2.5, -2.5] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: 'top center' }}
            className="absolute top-[56%] flex gap-3 pt-5"
          >
            <div className="flex flex-col items-center">
              <div className="w-[2px] h-5 bg-[#D4AF37]" />
              <div className="w-2.5 h-2 rounded-full bg-[#B88B2E] border border-[#FCE79C]" />
              <div
                className="w-3.5 h-6 rounded-b-md"
                style={{
                  background:
                    'linear-gradient(180deg, #F5DC8B 0%, #C99A3B 60%, #7A5414 100%)',
                }}
              />
            </div>
            <div className="flex flex-col items-center mt-1.5">
              <div className="w-[2px] h-6 bg-[#D4AF37]" />
              <div className="w-2.5 h-2 rounded-full bg-[#B88B2E] border border-[#FCE79C]" />
              <div
                className="w-3.5 h-6 rounded-b-md"
                style={{
                  background:
                    'linear-gradient(180deg, #F5DC8B 0%, #C99A3B 60%, #7A5414 100%)',
                }}
              />
            </div>
          </motion.div>

          {/* Nawabi Ivory & 24K Gold Royal Medallion Crest */}
          <motion.div
            animate={{
              boxShadow: [
                '0 0 0 0px rgba(229,193,123,0.45), 0 12px 28px rgba(0,0,0,0.65)',
                '0 0 0 12px rgba(229,193,123,0), 0 12px 28px rgba(0,0,0,0.65)',
              ],
            }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
            className="relative w-[74px] h-[74px] rounded-full flex items-center justify-center border-2 border-[#FCE8A6]"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #FFFDF7 0%, #F5E8C7 48%, #C9A34E 88%, #8B651B 100%)',
            }}
          >
            <div className="w-[60px] h-[60px] rounded-full border border-dashed border-[#8B651B]/65 flex flex-col items-center justify-center">
              <span className="font-serif font-bold text-[15px] tracking-wider text-[#3B260B] leading-none">
                {waxSealInitial}
              </span>
              <span className="text-[6.5px] font-sans uppercase tracking-[0.22em] text-[#7A571C] font-bold mt-1">
                FARMAAN
              </span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom Floating Call-To-Action Pill */}
      <motion.div
        animate={
          isOpening
            ? { opacity: 0, y: 16, transition: { duration: 0.3 } }
            : { opacity: 1, y: 0 }
        }
        className="absolute bottom-9 inset-x-0 z-30 flex flex-col items-center px-6 pointer-events-none"
      >
        <motion.div
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="px-6 py-2.5 rounded-full bg-[#FFFDF8]/95 text-[#291418] border border-[#D4AF37] shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
        >
          <span className="text-[10px] uppercase tracking-[0.24em] font-semibold">
            Tap to Unroll Shahi Farmaan
          </span>
        </motion.div>
        <span className="text-[10.5px] font-serif italic text-[#E8D5B0]/85 mt-2">
          Untie the golden zardozi cord to reveal your royal invitation
        </span>
      </motion.div>
    </div>
  );
}
