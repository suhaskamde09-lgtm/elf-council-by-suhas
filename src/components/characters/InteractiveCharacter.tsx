'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CharacterEmotion,
  LookOffset,
  WeirdPose,
  SpecialAction,
  OliverCharacter,
  HollyCharacter,
  JinglesCharacter,
  SantaCharacter,
} from '@/components/characters/CouncilCharacters';
import { useCharacterInteraction } from '@/components/characters/CharacterInteractionContext';
import {
  CharacterSpeechBubble,
  BubbleTone,
} from '@/components/characters/CharacterSpeechBubble';

export type CharacterId = 'oliver' | 'holly' | 'jingles' | 'santa';

interface InteractiveCharacterProps {
  character: CharacterId;
  baseMood?: CharacterEmotion;
  className?: string;
}

const CLOSE_MESSAGES: Record<CharacterId, string[]> = {
  oliver: ['Excuse me? Personal space.', 'Back up, please!'],
  holly: ['Oh! Hello there!', 'Careful of the ribbon~'],
  jingles: ["AAAAH! IT'S HUGE!", 'WHOA—PERSONAL BUBBLE!!'],
  santa: ['Ho ho... easy there!', 'Watch the spectacles!'],
};

const LEFT_CLICK_JINGLES_QUIPS = [
  'WHEEE!! 🎁',
  'TA-DA!! DID YOU SEE THAT?!',
  'I MEANT TO DO THAT!',
  'CHAOS MODE ACTIVATED!',
];

export function InteractiveCharacter({
  character,
  baseMood = 'idle',
  className = 'w-40 h-44',
}: InteractiveCharacterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    subscribePointer,
    playSound,
    crossEvent,
    reducedMotion,
  } = useCharacterInteraction();

  const [lookOffset, setLookOffset] = useState<LookOffset>({ x: 0, y: 0 });
  const [zone, setZone] = useState<'normal' | 'approaching' | 'close'>('normal');
  const [isBlinking, setIsBlinking] = useState(false);

  const [idleMood, setIdleMood] = useState<CharacterEmotion | null>(null);
  const [idleAction, setIdleAction] = useState<SpecialAction>('none');

  const [reaction, setReaction] = useState<{
    active: boolean;
    mood: CharacterEmotion;
    pose: WeirdPose;
    action: SpecialAction;
    bubble: string;
    tone: BubbleTone;
  }>({
    active: false,
    mood: 'idle',
    pose: 'none',
    action: 'none',
    bubble: '',
    tone: 'neutral',
  });

  const [zoneBubble, setZoneBubble] = useState<{
    text: string;
    tone: BubbleTone;
  } | null>(null);

  const cooldownRef = useRef(0);
  const reactionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickCountRef = useRef(0);

  // Subscribe to single global pointer tracker
  useEffect(() => {
    return subscribePointer((pos) => {
      const el = containerRef.current;
      if (!el || !pos.active) {
        setZone('normal');
        setLookOffset({ x: 0, y: 0 });
        return;
      }

      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.38; // face center
      const dx = pos.x - cx;
      const dy = pos.y - cy;
      const dist = Math.hypot(dx, dy);

      const nx = Math.max(-1, Math.min(1, dx / 220));
      const ny = Math.max(-1, Math.min(1, dy / 220));
      setLookOffset({ x: nx, y: ny });

      if (dist < 76) {
        setZone((prev) => {
          if (prev !== 'close') {
            const now = Date.now();
            if (now > cooldownRef.current) {
              cooldownRef.current = now + 2600;
              const msgs = CLOSE_MESSAGES[character];
              setZoneBubble({
                text: msgs[Math.floor(Math.random() * msgs.length)],
                tone: character === 'jingles' ? 'panic' : character === 'holly' ? 'sweet' : 'curious',
              });
              setTimeout(() => setZoneBubble(null), 1800);
            }
          }
          return 'close';
        });
      } else if (dist < 185) {
        setZone('approaching');
      } else {
        setZone('normal');
      }
    });
  }, [character, subscribePointer]);

  // Natural blinking
  useEffect(() => {
    if (reducedMotion) return;
    const interval = setInterval(() => {
      if (Math.random() < 0.45) {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 150);
      }
    }, 2800);
    return () => clearInterval(interval);
  }, [reducedMotion]);

  // Character-specific randomized idle animations
  useEffect(() => {
    if (reducedMotion) return;
    const interval = setInterval(() => {
      if (baseMood !== 'idle' || reaction.active || zone !== 'normal') return;
      if (Math.random() > 0.55) return;

      if (character === 'oliver') {
        const opts: [CharacterEmotion, SpecialAction][] = [
          ['thinking', 'none'],
          ['skeptical', 'adjust_glasses'],
          ['disagree', 'none'],
        ];
        const [m, a] = opts[Math.floor(Math.random() * opts.length)];
        setIdleMood(m);
        setIdleAction(a);
      } else if (character === 'holly') {
        const opts: [CharacterEmotion, SpecialAction][] = [
          ['touched', 'none'],
          ['idle', 'wave'],
          ['amazed', 'hearts'],
        ];
        const [m, a] = opts[Math.floor(Math.random() * opts.length)];
        setIdleMood(m);
        setIdleAction(a);
      } else if (character === 'jingles') {
        const opts: [CharacterEmotion, SpecialAction][] = [
          ['excited', 'none'],
          ['thinking', 'none'],
          ['celebrate', 'throw_present'],
        ];
        const [m, a] = opts[Math.floor(Math.random() * opts.length)];
        setIdleMood(m);
        setIdleAction(a);
      } else {
        const opts: [CharacterEmotion, SpecialAction][] = [
          ['laugh', 'none'],
          ['thinking', 'none'],
          ['celebrate', 'none'],
        ];
        const [m, a] = opts[Math.floor(Math.random() * opts.length)];
        setIdleMood(m);
        setIdleAction(a);
      }

      setTimeout(() => {
        setIdleMood(null);
        setIdleAction('none');
      }, 1700);
    }, 4500);
    return () => clearInterval(interval);
  }, [character, baseMood, reaction.active, zone, reducedMotion]);

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    };
  }, []);

  const setTimedReaction = (next: Omit<typeof reaction, 'active'>, durationMs = 2300) => {
    setReaction({ ...next, active: true });
    if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = setTimeout(() => {
      setReaction((prev) => ({ ...prev, active: false, pose: 'none', action: 'none', bubble: '' }));
    }, durationMs);
  };

  const handleLeftClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const idx = clickCountRef.current++;

    if (character === 'oliver') {
      playSound('pop');
      setTimedReaction({
        mood: 'shocked',
        pose: 'step_back',
        action: 'drop_notebook',
        bubble: 'Whoa! My notebook!!',
        tone: 'curious',
      });
    } else if (character === 'holly') {
      playSound('sparkle');
      setTimedReaction({
        mood: 'touched',
        pose: 'none',
        action: 'hearts',
        bubble: 'Aww, hi friend! ✨',
        tone: 'sweet',
      });
    } else if (character === 'jingles') {
      playSound('boing');
      const poses: WeirdPose[] = ['spin_jump', 'upside_down', 'cool_shades', 'faint'];
      const pose = poses[idx % poses.length];
      setTimedReaction({
        mood: pose === 'faint' ? 'faint' : 'excited',
        pose,
        action: pose === 'faint' ? 'none' : 'throw_present',
        bubble:
          pose === 'faint'
            ? 'BLEH—I fainted! ...Okay I’m good!'
            : LEFT_CLICK_JINGLES_QUIPS[idx % LEFT_CLICK_JINGLES_QUIPS.length],
        tone: 'curious',
      });
    } else {
      playSound('bell');
      setTimedReaction({
        mood: 'laugh',
        pose: 'none',
        action: 'thumbs_up',
        bubble: 'HO HO HO! WHAT CAN I DO FOR YOU?',
        tone: 'santa',
      });
    }
  };

  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (character === 'oliver') {
      playSound('angry');
      setTimedReaction({
        mood: 'angry',
        pose: 'none',
        action: 'point_angry',
        bubble: 'STOP DISTURBING MY WORK!',
        tone: 'angry',
      });
    } else if (character === 'holly') {
      playSound('pop');
      setTimedReaction({
        mood: 'pout',
        pose: 'turn_away',
        action: 'none',
        bubble: "THAT WASN'T VERY NICE!",
        tone: 'angry',
      });
    } else if (character === 'jingles') {
      playSound('angry');
      setTimedReaction({
        mood: 'angry',
        pose: 'dramatic_lean',
        action: 'point_angry',
        bubble: 'YOU HAVE OFFICIALLY ANNOYED ME!',
        tone: 'angry',
      });
    } else {
      playSound('impact');
      setTimedReaction({
        mood: 'disagree',
        pose: 'none',
        action: 'close_book',
        bubble: "NOW, NOW. LET'S BEHAVE.",
        tone: 'angry',
      });
    }
  };

  // Cross-character idle event
  const crossApplies =
    !reaction.active && crossEvent && crossEvent.actor === character;

  const zoneMood: CharacterEmotion | null =
    zone === 'close'
      ? character === 'jingles'
        ? 'fear'
        : character === 'holly'
          ? 'shocked'
          : 'skeptical'
      : zone === 'approaching'
        ? character === 'oliver'
          ? 'skeptical'
          : 'amazed'
        : null;

  const zonePose: WeirdPose = zone === 'close' ? 'step_back' : 'none';

  const effectiveMood: CharacterEmotion = reaction.active
    ? reaction.mood
    : crossApplies
      ? crossEvent.mood
      : zoneMood && baseMood === 'idle'
        ? zoneMood
        : idleMood ?? baseMood;

  const effectivePose: WeirdPose = reaction.active
    ? reaction.pose
    : zonePose !== 'none' && baseMood === 'idle'
      ? zonePose
      : 'none';

  const effectiveAction: SpecialAction = reaction.active
    ? reaction.action
    : idleAction;

  const activeBubble = reaction.active
    ? { text: reaction.bubble, tone: reaction.tone }
    : crossApplies
      ? { text: crossEvent.bubble, tone: 'neutral' as BubbleTone }
      : zoneBubble;

  const props = {
    mood: effectiveMood,
    lookOffset,
    weirdPose: effectivePose,
    specialAction: effectiveAction,
    isBlinking,
    className,
  };

  return (
    <div
      ref={containerRef}
      onClick={handleLeftClick}
      onContextMenu={handleRightClick}
      title="Move cursor close, left-click, or right-click!"
      className="relative inline-flex items-center justify-center select-none cursor-pointer"
    >
      <CharacterSpeechBubble
        text={activeBubble?.text ?? null}
        tone={activeBubble?.tone ?? 'neutral'}
      />

      {character === 'oliver' && <OliverCharacter {...props} />}
      {character === 'holly' && <HollyCharacter {...props} />}
      {character === 'jingles' && <JinglesCharacter {...props} />}
      {character === 'santa' && <SantaCharacter {...props} />}
    </div>
  );
}
