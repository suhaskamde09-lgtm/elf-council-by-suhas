'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  OliverCharacter,
  HollyCharacter,
  JinglesCharacter,
  SantaCharacter,
} from '@/components/characters/CouncilCharacters';
import { useCharacterInteraction } from '@/components/characters/CharacterInteractionContext';
import { ElfId } from '@/types/council';

export type CutInSpeaker = ElfId | 'santa';

interface CharacterCutInProps {
  speaker: CutInSpeaker;
  dialogue: string;
  label: string;
  onClose: () => void;
}

const CUT_IN_THEMES: Record<
  CutInSpeaker,
  {
    name: string;
    role: string;
    bg: string;
    border: string;
    stripe: string;
    badge: string;
    shake: boolean;
  }
> = {
  oliver: {
    name: 'OLIVER',
    role: 'PRACTICAL ELF',
    bg: 'from-emerald-950 via-[#12382B] to-[#0A1F18]',
    border: 'border-emerald-400',
    stripe: 'rgba(52, 211, 153, 0.22)',
    badge: 'bg-emerald-400 text-[#0A1F18]',
    shake: false,
  },
  holly: {
    name: 'HOLLY',
    role: 'SENTIMENTAL ELF',
    bg: 'from-[#5A1822] via-[#8E2934] to-[#2B0C12]',
    border: 'border-rose-300',
    stripe: 'rgba(251, 113, 133, 0.25)',
    badge: 'bg-rose-300 text-[#2B0C12]',
    shake: false,
  },
  jingles: {
    name: 'JINGLES',
    role: 'CHAOTIC ELF',
    bg: 'from-[#8C2D19] via-[#D97706] to-[#451A03]',
    border: 'border-amber-300',
    stripe: 'rgba(251, 191, 36, 0.28)',
    badge: 'bg-amber-300 text-[#451A03]',
    shake: true,
  },
  santa: {
    name: 'SANTA CLAUS',
    role: 'THE FINAL AUTHORITY',
    bg: 'from-[#6B1D1B] via-[#9E2A26] to-[#2C0B0A]',
    border: 'border-[#D8AC60]',
    stripe: 'rgba(216, 172, 96, 0.28)',
    badge: 'bg-[#D8AC60] text-[#102D25]',
    shake: true,
  },
};

export function CharacterCutIn({
  speaker,
  dialogue,
  label,
  onClose,
}: CharacterCutInProps) {
  const { playSound, reducedMotion } = useCharacterInteraction();
  const theme = CUT_IN_THEMES[speaker];

  useEffect(() => {
    playSound(speaker === 'santa' ? 'bell' : 'impact');
    const t = setTimeout(onClose, 2200);
    return () => clearTimeout(t);
  }, [onClose, playSound, speaker]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06120E]/65 px-4 backdrop-blur-[2px] cursor-pointer"
    >
      <motion.div
        initial={{ x: '-110%', skewX: -10, scale: 0.9 }}
        animate={
          theme.shake && !reducedMotion
            ? { x: [0, -6, 6, -4, 4, 0], skewX: -6, scale: 1 }
            : { x: 0, skewX: -6, scale: 1 }
        }
        exit={{ x: '110%', opacity: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className={`relative w-full max-w-3xl overflow-hidden rounded-3xl border-4 ${theme.border} bg-gradient-to-r ${theme.bg} p-5 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.75)]`}
        style={{
          backgroundImage: `repeating-linear-gradient(-22deg, transparent, transparent 18px, ${theme.stripe} 18px, ${theme.stripe} 26px)`,
        }}
      >
        <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-7 skew-x-[6deg]">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1.06 }}
            transition={{ duration: 0.45 }}
            className="relative shrink-0 flex items-center justify-center rounded-2xl border-2 border-[#FFF7E9]/40 bg-[#0B201A]/75 p-2 shadow-2xl"
          >
            {speaker === 'oliver' && (
              <OliverCharacter mood="disagree" className="w-36 h-48 sm:w-44 sm:h-56" />
            )}
            {speaker === 'holly' && (
              <HollyCharacter mood="touched" className="w-36 h-48 sm:w-44 sm:h-56" />
            )}
            {speaker === 'jingles' && (
              <JinglesCharacter mood="excited" className="w-36 h-48 sm:w-44 sm:h-56" />
            )}
            {speaker === 'santa' && (
              <SantaCharacter mood="speaking" className="w-40 h-52 sm:w-48 sm:h-60" />
            )}
          </motion.div>

          <div className="flex-1 text-center sm:text-left space-y-2.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-black uppercase tracking-widest ${theme.badge}`}
              >
                {theme.name} • {theme.role}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFF7E9]/80">
                {label}
              </span>
            </div>

            <p
              className="text-xl sm:text-2xl font-bold italic leading-snug text-[#FFF7E9] drop-shadow-md"
              style={{ fontFamily: 'var(--font-cormorant)' }}
            >
              &ldquo;{dialogue}&rdquo;
            </p>

            <span className="block text-[10px] uppercase tracking-[0.2em] text-[#FFF7E9]/60">
              Click anywhere to continue
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
