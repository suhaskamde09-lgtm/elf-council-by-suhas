'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  FastForward,
  ArrowRight,
  AlertTriangle,
  RefreshCw,
  Check,
  Star,
} from 'lucide-react';
import {
  CouncilDebateResponse,
  ElfId,
  RecipientInput,
} from '@/types/council';
import { formatMoney } from '@/lib/demo-council';
import { CharacterMood } from '@/components/characters/CouncilCharacters';
import { InteractiveCharacter } from '@/components/characters/InteractiveCharacter';
import { CharacterCutIn, CutInSpeaker } from '@/components/AnimeCutIn';
import { ProductCard } from '@/components/ProductCard';

interface DebateRoomProps {
  input: RecipientInput;
  data: CouncilDebateResponse | null;
  isLoading: boolean;
  error: string | null;
  onRetry: (forceDemo?: boolean) => void;
  onEditForm: () => void;
  onProceedToDecision: () => void;
}

type DebateStage = 'thinking' | 'opening' | 'rebuttal' | 'santa_arrives';

interface TimelineEntry {
  id: string;
  speaker: ElfId;
  name: string;
  label: string;
  text: string;
  stage: 'opening' | 'rebuttal' | 'closing';
}

const ELF_META: Record<
  ElfId,
  {
    name: string;
    title: string;
    cardBg: string;
    border: string;
    badge: string;
  }
> = {
  oliver: {
    name: 'Oliver',
    title: 'The Practical Elf',
    cardBg: 'from-[#1D5440]/95 via-[#133B2D]/95 to-[#0C261D]/95',
    border: 'border-emerald-400/60',
    badge: 'bg-emerald-950/90 text-emerald-300 border-emerald-400/40',
  },
  holly: {
    name: 'Holly',
    title: 'The Sentimental Elf',
    cardBg: 'from-[#6B2125]/95 via-[#4B1518]/95 to-[#2D0B0E]/95',
    border: 'border-[#D8AC60]/65',
    badge: 'bg-[#B83A36]/35 text-[#FFF7E9] border-[#D8AC60]/50',
  },
  jingles: {
    name: 'Jingles',
    title: 'The Chaotic Elf',
    cardBg: 'from-[#7A4B1B]/95 via-[#553210]/95 to-[#331D08]/95',
    border: 'border-[#D8AC60]/75',
    badge: 'bg-[#D8AC60]/25 text-[#FFD98E] border-[#D8AC60]/60',
  },
};

export function DebateRoom({
  input,
  data,
  isLoading,
  error,
  onRetry,
  onEditForm,
  onProceedToDecision,
}: DebateRoomProps) {
  const [stage, setStage] = useState<DebateStage>('thinking');
  const [activeSpeaker, setActiveSpeaker] = useState<ElfId | 'santa' | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [activeCutIn, setActiveCutIn] = useState<{
    speaker: CutInSpeaker;
    dialogue: string;
    label: string;
  } | null>(null);

  const timeline: TimelineEntry[] = data
    ? [
        {
          id: 'oliver-open',
          speaker: 'oliver',
          name: 'Oliver',
          label: 'Opening Pitch',
          text: data.elves.oliver.opening_statement,
          stage: 'opening',
        },
        {
          id: 'holly-open',
          speaker: 'holly',
          name: 'Holly',
          label: 'Opening Pitch',
          text: data.elves.holly.opening_statement,
          stage: 'opening',
        },
        {
          id: 'jingles-open',
          speaker: 'jingles',
          name: 'Jingles',
          label: 'Opening Pitch',
          text: data.elves.jingles.opening_statement,
          stage: 'opening',
        },
        {
          id: 'oliver-rebut',
          speaker: 'oliver',
          name: 'Oliver',
          label: 'Counter-Argument',
          text: data.elves.oliver.rebuttal,
          stage: 'rebuttal',
        },
        {
          id: 'holly-rebut',
          speaker: 'holly',
          name: 'Holly',
          label: 'Counter-Argument',
          text: data.elves.holly.rebuttal,
          stage: 'rebuttal',
        },
        {
          id: 'jingles-rebut',
          speaker: 'jingles',
          name: 'Jingles',
          label: 'Counter-Argument',
          text: data.elves.jingles.rebuttal,
          stage: 'rebuttal',
        },
      ]
    : [];

  useEffect(() => {
    if (isLoading || !data) {
      setStage('thinking');
      setRevealedCount(0);
      setActiveSpeaker(null);
      setActiveCutIn(null);
      return;
    }

    setStage('opening');
    setRevealedCount(1);
    setActiveSpeaker('oliver');
    setActiveCutIn({
      speaker: 'oliver',
      dialogue: data.elves.oliver.opening_statement,
      label: 'Opening Pitch',
    });

    const timers: ReturnType<typeof setTimeout>[] = [];
    const sequence: {
      delay: number;
      count: number;
      speaker: ElfId | 'santa';
      nextStage: DebateStage;
      dialogue: string;
      label: string;
    }[] = [
      {
        delay: 2600,
        count: 2,
        speaker: 'holly',
        nextStage: 'opening',
        dialogue: data.elves.holly.opening_statement,
        label: 'Opening Pitch',
      },
      {
        delay: 5200,
        count: 3,
        speaker: 'jingles',
        nextStage: 'opening',
        dialogue: data.elves.jingles.opening_statement,
        label: 'Opening Pitch',
      },
      {
        delay: 7900,
        count: 4,
        speaker: 'oliver',
        nextStage: 'rebuttal',
        dialogue: data.elves.oliver.rebuttal,
        label: 'Counter-Argument',
      },
      {
        delay: 10500,
        count: 5,
        speaker: 'holly',
        nextStage: 'rebuttal',
        dialogue: data.elves.holly.rebuttal,
        label: 'Counter-Argument',
      },
      {
        delay: 13100,
        count: 6,
        speaker: 'jingles',
        nextStage: 'rebuttal',
        dialogue: data.elves.jingles.rebuttal,
        label: 'Counter-Argument',
      },
      {
        delay: 15700,
        count: 6,
        speaker: 'santa',
        nextStage: 'santa_arrives',
        dialogue: 'ENOUGH, MY LITTLE HELPERS. LET ME SEE WHAT WE HAVE.',
        label: 'Final Authority',
      },
    ];

    for (const step of sequence) {
      timers.push(
        setTimeout(() => {
          setRevealedCount(step.count);
          setActiveSpeaker(step.speaker);
          setStage(step.nextStage);
          setActiveCutIn({
            speaker: step.speaker,
            dialogue: step.dialogue,
            label: step.label,
          });
        }, step.delay)
      );
    }

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [data, isLoading]);

  const handleSkipToEnd = () => {
    setRevealedCount(6);
    setActiveSpeaker('santa');
    setStage('santa_arrives');
    setActiveCutIn(null);
  };

  if (error) {
    return (
      <div className="relative z-10 mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-3xl border-2 border-[#B83A36] bg-[#173E32]/90 p-8 text-center shadow-2xl space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#B83A36]/25 text-[#ff9c97]">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#FFF7E9]">
            The Workshop Hit a Snowstorm
          </h2>
          <p className="text-sm text-[#FFF7E9]/85">{error}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onRetry(false)}
              className="inline-flex items-center gap-2 rounded-full bg-[#B83A36] px-6 py-2.5 text-sm font-semibold text-[#FDFCF8] hover:bg-[#c9433f] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry Live AI</span>
            </button>
            <button
              type="button"
              onClick={() => onRetry(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#D8AC60]/60 bg-[#102D25] px-6 py-2.5 text-sm font-semibold text-[#D8AC60] hover:bg-[#102D25]/80 cursor-pointer"
            >
              <span>Run Sample / Demo Mode</span>
            </button>
            <button
              type="button"
              onClick={onEditForm}
              className="rounded-full border border-[#A7BBA8]/40 px-5 py-2.5 text-sm text-[#A7BBA8] hover:text-[#FFF7E9] cursor-pointer"
            >
              Edit Details
            </button>
          </div>
        </div>
      </div>
    );
  }

  const getElfMood = (elf: ElfId): CharacterMood => {
    if (isLoading || stage === 'thinking') return 'thinking';
    if (stage === 'santa_arrives') return elf === 'holly' ? 'touched' : 'shocked';
    if (stage === 'opening') {
      if (activeSpeaker === 'oliver') {
        return elf === 'oliver' ? 'speaking' : elf === 'jingles' ? 'skeptical' : 'thinking';
      }
      if (activeSpeaker === 'holly') {
        return elf === 'holly' ? 'touched' : elf === 'oliver' ? 'thinking' : 'idle';
      }
      if (activeSpeaker === 'jingles') {
        return elf === 'jingles' ? 'excited' : elf === 'oliver' ? 'shocked' : 'touched';
      }
    }
    if (stage === 'rebuttal') {
      if (activeSpeaker === 'oliver') {
        return elf === 'oliver' ? 'disagree' : elf === 'holly' ? 'skeptical' : 'shocked';
      }
      if (activeSpeaker === 'holly') {
        return elf === 'holly' ? 'touched' : elf === 'oliver' ? 'skeptical' : 'thinking';
      }
      if (activeSpeaker === 'jingles') {
        return elf === 'jingles' ? 'excited' : elf === 'oliver' ? 'disagree' : 'shocked';
      }
    }
    return 'idle';
  };

  const stepIndex =
    isLoading || stage === 'thinking'
      ? 0
      : stage === 'opening'
        ? 1
        : stage === 'rebuttal'
          ? 2
          : 3;

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      {/* Top Parchment Summary Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border-2 border-[#D8AC60]/70 bg-gradient-to-r from-[#FAF0D7] via-[#F4E3C0] to-[#EAD2A5] px-5 py-3 text-[#2C180C] shadow-lg">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
          <span>
            For:{' '}
            <strong className="text-[#8F2724]">
              {input.name || `${input.ageGroup} ${input.relationship}`}
            </strong>
          </span>
          <span className="hidden sm:inline text-[#8C6239]">|</span>
          <span>
            Interests: <strong>{input.interests.slice(0, 3).join(', ')}</strong>
          </span>
          <span className="hidden sm:inline text-[#8C6239]">|</span>
          <span>
            Budget: <strong className="text-[#1B5E43]">{formatMoney(input.maxBudget, input.currency)}</strong>
          </span>
          {data && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                data.commerceMode === 'live_amazon'
                  ? 'bg-[#1B5E43] text-[#FFF7E9] border-[#1B5E43]'
                  : 'bg-[#8C6239]/15 text-[#6B462B] border-[#8C6239]/40'
              }`}
            >
              {data.commerceMode === 'live_amazon'
                ? 'Live Amazon.in Products'
                : 'Demo Catalog (Sample Data)'}
            </span>
          )}
        </div>

        {!isLoading && data && stage !== 'santa_arrives' && (
          <button
            type="button"
            onClick={handleSkipToEnd}
            className="inline-flex items-center gap-1.5 self-start md:self-auto rounded-full bg-[#2C180C] px-3.5 py-1.5 text-xs font-semibold text-[#FFF7E9] hover:bg-[#4A2A17] transition-colors cursor-pointer"
          >
            <FastForward className="h-3.5 w-3.5 text-[#D8AC60]" />
            <span>Skip Debate</span>
          </button>
        )}
      </div>

      {data && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#D8AC60]/30 bg-[#0B201A]/80 px-4 py-2 text-[11px] text-[#A7BBA8]">
          <span>{data.commerceNotice}</span>
          <span className="shrink-0 text-[#D8AC60]">
            Checked: {new Date(data.retrievedAt).toLocaleTimeString()}
          </span>
        </div>
      )}

      {/* Stage 1: Thinking banner */}
      {isLoading && (
        <div className="rounded-2xl border border-[#D8AC60]/50 bg-[#0B201A]/90 px-6 py-4 text-center shadow-lg">
          <p className="font-serif text-lg sm:text-xl font-bold tracking-wide text-[#D8AC60] animate-pulse">
            THE COUNCIL IS REVIEWING THE RECIPIENT...
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[#A7BBA8]">
            Oliver is checking the budget, Holly is searching for heart, and Jingles is already wrapping something weird.
          </p>
        </div>
      )}

      {/* Main Workshop Stage: 3 Ornate Elf Cards + Santa on the Right */}
      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        {/* 3 Elf Cards */}
        <div className="lg:col-span-9 grid gap-4 md:grid-cols-3">
          {(['oliver', 'holly', 'jingles'] as ElfId[]).map((elfId) => {
            const meta = ELF_META[elfId];
            const proposal = data?.elves[elfId];
            const isActive = activeSpeaker === elfId;
            const visibleLines = timeline.filter(
              (t, idx) => idx < revealedCount && t.speaker === elfId
            );
            const latestLine = visibleLines[visibleLines.length - 1];
            const dimmed =
              !isLoading &&
              activeSpeaker !== null &&
              activeSpeaker !== 'santa' &&
              activeSpeaker !== elfId;

            return (
              <motion.div
                key={elfId}
                animate={{
                  scale: isActive ? 1.03 : 1,
                  y: isActive ? -5 : 0,
                }}
                transition={{ duration: 0.3 }}
                className={`relative flex flex-col justify-between rounded-3xl border-2 bg-gradient-to-b ${meta.cardBg} p-4 shadow-2xl transition-all ${
                  isActive
                    ? `z-20 ${meta.border} ring-2 ring-[#D8AC60]/60`
                    : dimmed
                      ? 'border-[#D8AC60]/25 opacity-60 blur-[0.7px]'
                      : 'border-[#D8AC60]/40'
                }`}
              >
                {/* Header */}
                <div className="text-center border-b border-[#D8AC60]/25 pb-2">
                  <h3 className="font-serif text-2xl font-bold text-[#FFF7E9]">
                    {meta.name}
                  </h3>
                  <p className="text-xs font-medium text-[#D8AC60]">{meta.title}</p>
                </div>

                {/* Big Interactive Character */}
                <div className="flex justify-center my-1">
                  <InteractiveCharacter
                    character={elfId}
                    baseMood={getElfMood(elfId)}
                    className="w-40 h-52 sm:w-44 sm:h-56"
                  />
                </div>

                {/* Warm Cream Speech Bubble */}
                <div className="min-h-[82px]">
                  <AnimatePresence mode="wait">
                    {latestLine ? (
                      <motion.div
                        key={latestLine.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="rounded-2xl border-2 border-[#D8AC60]/70 bg-[#FFF7E9] p-3 text-[#2C180C] shadow-md"
                      >
                        <p className="text-xs sm:text-sm font-medium leading-snug">
                          &ldquo;{latestLine.text}&rdquo;
                        </p>
                      </motion.div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-[#D8AC60]/30 bg-[#0B201A]/40 p-3 text-center text-xs text-[#FFF7E9]/70 italic">
                        Preparing argument...
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Proposed Product Card */}
                {proposal ? (
                  <div className="mt-3">
                    <ProductCard
                      product={proposal.product}
                      elf={elfId}
                      maxBudget={input.maxBudget}
                      currency={input.currency}
                      rationale={proposal.reason}
                      compact
                    />
                  </div>
                ) : (
                  <div className="mt-3 h-24 rounded-2xl border border-[#D8AC60]/15 bg-[#0B201A]/40 animate-pulse" />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Right Column: Santa Watching from His Workshop Desk */}
        <div className="lg:col-span-3 flex flex-col items-center justify-between rounded-3xl border-2 border-[#D8AC60]/55 bg-gradient-to-b from-[#591F1D]/85 via-[#3B1312]/90 to-[#220908]/95 p-5 text-center shadow-2xl">
          <span className="text-[11px] uppercase tracking-[0.22em] text-[#D8AC60] font-bold">
            Santa&apos;s Bench
          </span>

          <div className="my-2">
            <InteractiveCharacter
              character="santa"
              baseMood={stage === 'santa_arrives' ? 'speaking' : 'thinking'}
              className="w-44 h-56"
            />
          </div>

          <div className="w-full space-y-3">
            <div className="rounded-2xl border-2 border-[#D8AC60]/70 bg-[#FFF7E9] p-3.5 text-[#2C180C] shadow-md">
              <p
                className="text-base font-bold italic leading-snug"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                {stage === 'santa_arrives'
                  ? '"ENOUGH, MY LITTLE HELPERS. Let me see what we have."'
                  : '"Well, well... let me hear all three arguments."'}
              </p>
            </div>

            {data && stage === 'santa_arrives' && (
              <button
                type="button"
                onClick={onProceedToDecision}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#D8AC60] px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-[#102D25] shadow-lg hover:bg-[#e5bc73] transition-all hover:scale-[1.02] cursor-pointer"
              >
                <span>Reveal Decision</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4-Step Progress Stepper (Thinking -> Sharing Ideas -> Debating -> Santa's Decision) */}
      <div className="rounded-2xl border border-[#D8AC60]/30 bg-[#0B201A]/85 px-4 py-3.5 backdrop-blur-md">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            'Thinking...',
            'Sharing Ideas...',
            'Debating...',
            "Santa's Decision",
          ].map((label, idx) => {
            const done = stepIndex > idx;
            const current = stepIndex === idx;
            return (
              <div key={label} className="flex items-center justify-center gap-2">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold ${
                    done
                      ? 'bg-[#1B5E43] border-emerald-400 text-[#FDFCF8]'
                      : current
                        ? 'bg-[#B83A36] border-[#D8AC60] text-[#FDFCF8]'
                        : 'bg-[#173E32]/60 border-[#D8AC60]/30 text-[#A7BBA8]'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : idx === 3 ? <Star className="h-3 w-3" /> : idx + 1}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    current || done ? 'text-[#FFF7E9]' : 'text-[#A7BBA8]/70'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scrollable Debate Transcript */}
      {data && revealedCount > 0 && (
        <div className="rounded-3xl border border-[#D8AC60]/25 bg-[#0B201A]/85 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif text-base font-bold text-[#FFF7E9]">
              Council Debate Transcript
            </h3>
            <span className="text-xs text-[#A7BBA8]">
              {revealedCount} / {timeline.length} exchanges
            </span>
          </div>

          <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
            {timeline.slice(0, revealedCount).map((entry) => {
              const meta = ELF_META[entry.speaker];
              return (
                <div
                  key={entry.id}
                  className="flex items-start gap-3 rounded-xl border border-[#D8AC60]/15 bg-[#173E32]/50 px-3.5 py-2.5"
                >
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badge}`}
                  >
                    {entry.name}
                  </span>
                  <div className="text-xs sm:text-sm text-[#FFF7E9]/90 leading-relaxed">
                    <span className="mr-2 text-[10px] uppercase tracking-wider text-[#D8AC60]">
                      [{entry.label}]
                    </span>
                    {entry.text}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dramatic Anime-Style Character Cut-In */}
      <AnimatePresence>
        {activeCutIn && (
          <CharacterCutIn
            speaker={activeCutIn.speaker}
            dialogue={activeCutIn.dialogue}
            label={activeCutIn.label}
            onClose={() => setActiveCutIn(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
