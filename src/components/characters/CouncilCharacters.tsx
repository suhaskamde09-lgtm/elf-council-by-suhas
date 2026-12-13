'use client';

import React from 'react';
import { motion } from 'framer-motion';

export type CharacterEmotion =
  | 'idle'
  | 'thinking'
  | 'speaking'
  | 'excited'
  | 'skeptical'
  | 'disagree'
  | 'shocked'
  | 'touched'
  | 'celebrate'
  | 'amazed'
  | 'fear'
  | 'angry'
  | 'pout'
  | 'laugh'
  | 'faint';

export type CharacterMood = CharacterEmotion;

export type WeirdPose =
  | 'none'
  | 'upside_down'
  | 'cool_shades'
  | 'dramatic_lean'
  | 'step_back'
  | 'turn_away'
  | 'faint'
  | 'spin_jump';

export type SpecialAction =
  | 'none'
  | 'drop_notebook'
  | 'adjust_glasses'
  | 'wave'
  | 'hearts'
  | 'throw_present'
  | 'thumbs_up'
  | 'close_book'
  | 'point_angry';

export interface LookOffset {
  x: number;
  y: number;
}

export interface CharacterProps {
  mood?: CharacterEmotion;
  lookOffset?: LookOffset;
  weirdPose?: WeirdPose;
  specialAction?: SpecialAction;
  isBlinking?: boolean;
  className?: string;
}

function getBodyAnimation(e: CharacterEmotion, weirdPose: WeirdPose) {
  if (weirdPose === 'upside_down') return { rotate: 180, y: [0, -8, 0] };
  if (weirdPose === 'spin_jump') return { rotate: [0, 360], y: [0, -22, 0] };
  if (weirdPose === 'faint' || e === 'faint') return { rotate: -72, y: 20, x: -10 };
  if (weirdPose === 'turn_away') return { rotate: -10, x: -8, scale: 0.96 };
  if (weirdPose === 'step_back') return { x: -6, scale: 0.94 };
  if (weirdPose === 'dramatic_lean') return { rotate: -14, x: -5, y: [0, -4, 0] };
  if (e === 'angry') return { x: [-4, 4, -4, 4, 0], rotate: [-2, 2, -2, 2, 0] };
  if (e === 'fear') return { x: [-2.5, 2.5, -2.5, 2.5, 0], y: [0, -4, 0] };
  if (e === 'amazed') return { scale: 1.05, y: [0, -5, 0] };
  if (e === 'speaking' || e === 'excited' || e === 'laugh') return { y: [0, -6, 0] };
  if (e === 'disagree') return { x: [0, -3, 3, -2, 0] };
  if (e === 'shocked') return { y: [0, -8, 0], scale: [1, 1.04, 1] };
  if (e === 'celebrate') return { y: [0, -8, 0] };
  return { y: [0, -3, 0] };
}

interface StorybookPortraitProps extends CharacterProps {
  src: string;
  alt: string;
  shadesTop?: string;
}

function StorybookPortrait({
  src,
  alt,
  shadesTop = '25%',
  mood = 'idle',
  lookOffset = { x: 0, y: 0 },
  weirdPose = 'none',
  specialAction = 'none',
  className = 'w-40 h-48',
}: StorybookPortraitProps) {
  const e = mood;
  const repeatInf =
    weirdPose === 'step_back' ||
    weirdPose === 'turn_away' ||
    weirdPose === 'faint' ||
    weirdPose === 'spin_jump'
      ? 0
      : Infinity;

  return (
    <motion.div
      className={`relative flex items-center justify-center ${className}`}
      style={{ perspective: 700 }}
      animate={getBodyAnimation(e, weirdPose)}
      transition={{
        duration:
          e === 'angry' || e === 'fear'
            ? 0.3
            : weirdPose === 'spin_jump'
              ? 0.65
              : 3.1,
        repeat: repeatInf,
        ease: 'easeInOut',
      }}
    >
      {/* Subtle 3D head/body follow toward cursor */}
      <motion.div
        className="relative h-full w-full flex items-end justify-center"
        animate={{
          rotateY: lookOffset.x * 11,
          rotateX: -lookOffset.y * 6,
          x: lookOffset.x * 4,
          y: lookOffset.y * 2,
        }}
        transition={{ type: 'spring', stiffness: 170, damping: 18 }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="h-full w-full object-contain select-none transition-all duration-200"
          style={{
            filter:
              e === 'angry'
                ? 'drop-shadow(0 12px 22px rgba(184,58,54,0.85)) sepia(0.25) saturate(1.45)'
                : e === 'fear'
                  ? 'drop-shadow(0 12px 22px rgba(56,189,248,0.55)) saturate(0.9)'
                  : 'drop-shadow(0 14px 24px rgba(0,0,0,0.68))',
          }}
        />

        {/* Cool Shades overlay when triggered */}
        {weirdPose === 'cool_shades' && (
          <svg
            viewBox="0 0 120 40"
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-[54%]"
            style={{ top: shadesTop }}
          >
            <rect x="8" y="6" width="44" height="24" rx="6" fill="#0F172A" stroke="#D8AC60" strokeWidth="2.5" />
            <rect x="68" y="6" width="44" height="24" rx="6" fill="#0F172A" stroke="#D8AC60" strokeWidth="2.5" />
            <line x1="52" y1="15" x2="68" y2="15" stroke="#D8AC60" strokeWidth="3" />
            <line x1="16" y1="12" x2="26" y2="24" stroke="#FDFCF8" strokeWidth="2.2" opacity="0.6" strokeLinecap="round" />
            <line x1="76" y1="12" x2="86" y2="24" stroke="#FDFCF8" strokeWidth="2.2" opacity="0.6" strokeLinecap="round" />
          </svg>
        )}

        {/* Anime Anger Vein */}
        {e === 'angry' && (
          <motion.div
            animate={{ scale: [0.9, 1.2, 0.9] }}
            transition={{ duration: 0.4, repeat: Infinity }}
            className="pointer-events-none absolute top-3 right-3 text-xl font-black text-red-500 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
          >
            💢
          </motion.div>
        )}

        {/* Anime Fear Sweat Drop */}
        {e === 'fear' && (
          <motion.div
            animate={{ y: [0, 6, 0], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: 0.65, repeat: Infinity }}
            className="pointer-events-none absolute top-4 right-4 text-lg drop-shadow"
          >
            💧
          </motion.div>
        )}

        {/* Sparkles for amazed / celebrate / excited */}
        {(e === 'amazed' || e === 'celebrate' || e === 'excited' || e === 'laugh') && (
          <motion.div
            animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.1, repeat: Infinity }}
            className="pointer-events-none absolute top-2 right-3 text-lg drop-shadow"
          >
            ✨
          </motion.div>
        )}

        {/* Floating Hearts for Holly */}
        {specialAction === 'hearts' && (
          <motion.div
            animate={{ y: [6, -18], opacity: [0, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="pointer-events-none absolute top-2 left-4 text-lg"
          >
            💖
          </motion.div>
        )}

        {/* Present Toss for Jingles */}
        {specialAction === 'throw_present' && (
          <motion.div
            animate={{ y: [0, -44, 0], rotate: [0, 360] }}
            transition={{ duration: 0.85 }}
            className="pointer-events-none absolute top-0 right-2 text-2xl"
          >
            🎁
          </motion.div>
        )}

        {/* Notebook Drop for Oliver */}
        {specialAction === 'drop_notebook' && (
          <motion.div
            animate={{ y: [0, 28, 0], rotate: [0, -25, 0] }}
            transition={{ duration: 0.75 }}
            className="pointer-events-none absolute bottom-6 left-3 text-xl"
          >
            📒
          </motion.div>
        )}

        {/* Thumbs up for Santa */}
        {specialAction === 'thumbs_up' && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.15, opacity: 1 }}
            className="pointer-events-none absolute top-6 right-2 text-2xl drop-shadow"
          >
            👍
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}

export function OliverCharacter(props: CharacterProps) {
  return (
    <StorybookPortrait
      src="/characters/oliver.png"
      alt="Oliver, the Practical Elf"
      shadesTop="22%"
      {...props}
    />
  );
}

export function HollyCharacter(props: CharacterProps) {
  return (
    <StorybookPortrait
      src="/characters/holly.png"
      alt="Holly, the Sentimental Elf"
      shadesTop="25%"
      {...props}
    />
  );
}

export function JinglesCharacter(props: CharacterProps) {
  return (
    <StorybookPortrait
      src="/characters/jingles.png"
      alt="Jingles, the Chaotic Elf"
      shadesTop="31%"
      {...props}
    />
  );
}

export function SantaCharacter(props: CharacterProps) {
  return (
    <StorybookPortrait
      src="/characters/santa.png"
      alt="Santa Claus, Elder of the Elf Council"
      shadesTop="20%"
      {...props}
    />
  );
}
