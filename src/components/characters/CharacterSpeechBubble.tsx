'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export type BubbleTone = 'neutral' | 'curious' | 'panic' | 'angry' | 'sweet' | 'santa';

interface CharacterSpeechBubbleProps {
  text: string | null;
  tone?: BubbleTone;
}

const TONE_CLASSES: Record<BubbleTone, string> = {
  neutral: 'bg-[#FFF7E9] text-[#102D25] border-[#D8AC60]',
  curious: 'bg-[#102D25]/95 text-[#D8AC60] border-[#D8AC60]',
  panic: 'bg-sky-950/95 text-sky-100 border-sky-400',
  angry: 'bg-[#B83A36] text-[#FDFCF8] border-[#D8AC60]',
  sweet: 'bg-[#FFF7E9] text-[#7C1F1D] border-[#E37D78]',
  santa: 'bg-[#FFF7E9] text-[#7C1F1D] border-[#D8AC60]',
};

export function CharacterSpeechBubble({
  text,
  tone = 'neutral',
}: CharacterSpeechBubbleProps) {
  return (
    <AnimatePresence>
      {text && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.85 }}
          animate={{ opacity: 1, y: -4, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.85 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className={`pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 z-30 max-w-[210px] whitespace-nowrap rounded-2xl border-2 px-3 py-1 text-[11px] font-bold shadow-xl ${TONE_CLASSES[tone]}`}
        >
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
