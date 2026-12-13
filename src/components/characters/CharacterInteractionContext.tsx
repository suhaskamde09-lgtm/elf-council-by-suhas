'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

export type SoundEffectType = 'pop' | 'boing' | 'impact' | 'sparkle' | 'bell' | 'angry';

export interface CrossInteractionEvent {
  id: number;
  actor: 'oliver' | 'holly' | 'jingles' | 'santa';
  target?: 'oliver' | 'holly' | 'jingles' | 'santa';
  mood: 'disagree' | 'touched' | 'excited' | 'skeptical' | 'shocked';
  bubble: string;
}

interface PointerPos {
  x: number;
  y: number;
  active: boolean;
}

interface CharacterInteractionContextValue {
  pointerRef: React.MutableRefObject<PointerPos>;
  subscribePointer: (cb: (pos: PointerPos) => void) => () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  playSound: (type: SoundEffectType) => void;
  crossEvent: CrossInteractionEvent | null;
  reducedMotion: boolean;
}

const CharacterInteractionContext =
  createContext<CharacterInteractionContextValue | null>(null);

const CROSS_INTERACTIONS: Omit<CrossInteractionEvent, 'id'>[] = [
  {
    actor: 'jingles',
    target: 'oliver',
    mood: 'excited',
    bubble: 'Psst... Oliver, look! 😜',
  },
  {
    actor: 'oliver',
    target: 'jingles',
    mood: 'disagree',
    bubble: 'Jingles, get back to work!',
  },
  {
    actor: 'holly',
    target: 'oliver',
    mood: 'touched',
    bubble: 'Take a deep breath, Oliver~',
  },
  {
    actor: 'santa',
    mood: 'skeptical',
    bubble: 'Behave, you three...',
  },
  {
    actor: 'holly',
    target: 'jingles',
    mood: 'touched',
    bubble: 'Haha, Jingles, honestly!',
  },
];

export function CharacterInteractionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pointerRef = useRef<PointerPos>({ x: 0, y: 0, active: false });
  const listenersRef = useRef<Set<(pos: PointerPos) => void>>(new Set());
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [crossEvent, setCrossEvent] = useState<CrossInteractionEvent | null>(
    null
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Single global throttled pointer listener
  useEffect(() => {
    let rafId = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const pos = pointerRef.current;
        listenersRef.current.forEach((cb) => cb(pos));
      });
    };

    const handlePointerLeave = () => {
      pointerRef.current = { ...pointerRef.current, active: false };
      listenersRef.current.forEach((cb) => cb(pointerRef.current));
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Occasional cross-character idle interactions
  useEffect(() => {
    if (reducedMotion) return;
    let idx = 0;
    const interval = setInterval(() => {
      const next = CROSS_INTERACTIONS[idx % CROSS_INTERACTIONS.length];
      idx++;
      setCrossEvent({ ...next, id: Date.now() });
      setTimeout(() => {
        setCrossEvent(null);
      }, 2800);
    }, 11000);
    return () => clearInterval(interval);
  }, [reducedMotion]);

  const subscribePointer = useCallback((cb: (pos: PointerPos) => void) => {
    listenersRef.current.add(cb);
    return () => {
      listenersRef.current.delete(cb);
    };
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const playSound = useCallback(
    (type: SoundEffectType) => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'pop') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(420, now);
          osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          osc.start(now);
          osc.stop(now + 0.11);
        } else if (type === 'boing') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(240, now);
          osc.frequency.exponentialRampToValueAtTime(620, now + 0.14);
          osc.frequency.exponentialRampToValueAtTime(360, now + 0.25);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
          osc.start(now);
          osc.stop(now + 0.27);
        } else if (type === 'sparkle') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.exponentialRampToValueAtTime(1320, now + 0.18);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          osc.start(now);
          osc.stop(now + 0.21);
        } else if (type === 'bell') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(1046, now);
          gain.gain.setValueAtTime(0.07, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
          osc.start(now);
          osc.stop(now + 0.4);
        } else if (type === 'impact') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(190, now);
          osc.frequency.exponentialRampToValueAtTime(55, now + 0.2);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.start(now);
          osc.stop(now + 0.23);
        } else if (type === 'angry') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.setValueAtTime(180, now + 0.08);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.start(now);
          osc.stop(now + 0.19);
        }
      } catch {
        // Ignore audio failures
      }
    },
    [soundEnabled]
  );

  return (
    <CharacterInteractionContext.Provider
      value={{
        pointerRef,
        subscribePointer,
        soundEnabled,
        toggleSound,
        playSound,
        crossEvent,
        reducedMotion,
      }}
    >
      {children}
    </CharacterInteractionContext.Provider>
  );
}

export function useCharacterInteraction() {
  const ctx = useContext(CharacterInteractionContext);
  if (!ctx) {
    throw new Error(
      'useCharacterInteraction must be used within CharacterInteractionProvider'
    );
  }
  return ctx;
}
