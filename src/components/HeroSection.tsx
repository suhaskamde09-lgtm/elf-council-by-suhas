'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MessageSquareText, Gift, Sparkles } from 'lucide-react';
import { InteractiveCharacter } from '@/components/characters/InteractiveCharacter';

interface HeroSectionProps {
  onStart: () => void;
  onMeetCouncil: () => void;
}

export function HeroSection({ onStart, onMeetCouncil }: HeroSectionProps) {
  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 pt-4 pb-16 sm:px-6 sm:pt-8">
      {/* Full-Workshop Open Hero Scene (no flat box hiding the workshop!) */}
      <section className="relative overflow-visible">
        <div className="grid items-center gap-6 py-4 sm:py-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D8AC60]/50 bg-[#0B201A]/80 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[#D8AC60] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Three Elves. Three Opinions. One Santa.</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-[1.06] tracking-tight text-[#FFF7E9] drop-shadow-[0_4px_16px_rgba(0,0,0,0.75)]">
              THE PERFECT GIFT IS{' '}
              <span className="text-[#E7C27B]">HIDING SOMEWHERE.</span>
            </h1>

            <p className="max-w-xl mx-auto lg:mx-0 text-base sm:text-lg leading-relaxed text-[#FFF7E9]/90 drop-shadow">
              Tell us who you&apos;re shopping for. Three elves will argue over the
              possibilities. Santa will make the final call.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                type="button"
                onClick={onStart}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B83A36] to-[#8F2724] px-8 py-3.5 text-sm font-bold tracking-wide text-[#FDFCF8] shadow-[0_8px_24px_rgba(0,0,0,0.5)] border border-[#D8AC60]/70 hover:brightness-110 transition-all hover:scale-[1.02] cursor-pointer"
              >
                <span>LET THE ELVES DECIDE</span>
                <Sparkles className="h-4 w-4 text-[#D8AC60]" />
              </button>

              <button
                type="button"
                onClick={onMeetCouncil}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#D8AC60]/55 bg-[#0B201A]/80 px-6 py-3.5 text-sm font-semibold text-[#FFF7E9] backdrop-blur-sm hover:border-[#D8AC60] hover:text-[#D8AC60] transition-colors cursor-pointer"
              >
                <span>Meet the Council</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Four-character BIG overlapping 3D storybook group standing in the workshop */}
          <div className="lg:col-span-7">
            <div className="relative mx-auto max-w-2xl pt-2">
              {/* Big Santa standing behind */}
              <div className="flex justify-center -mb-24 sm:-mb-28">
                <InteractiveCharacter
                  character="santa"
                  baseMood="idle"
                  className="w-56 h-72 sm:w-72 sm:h-88"
                />
              </div>

              {/* Three big elves in front */}
              <div className="relative z-10 grid grid-cols-3 items-end gap-0">
                <div className="flex flex-col items-center">
                  <InteractiveCharacter
                    character="oliver"
                    baseMood="idle"
                    className="w-36 h-52 sm:w-48 sm:h-68"
                  />
                  <span className="-mt-2 rounded-full bg-[#102D25]/90 border border-emerald-400/50 px-3 py-0.5 text-xs font-semibold text-emerald-300 shadow">
                    Oliver
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <InteractiveCharacter
                    character="holly"
                    baseMood="idle"
                    className="w-36 h-52 sm:w-48 sm:h-68"
                  />
                  <span className="-mt-2 rounded-full bg-[#5A1822]/90 border border-[#D8AC60]/60 px-3 py-0.5 text-xs font-semibold text-[#FFF7E9] shadow">
                    Holly
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <InteractiveCharacter
                    character="jingles"
                    baseMood="idle"
                    className="w-36 h-52 sm:w-48 sm:h-68"
                  />
                  <span className="-mt-2 rounded-full bg-[#451A03]/90 border border-[#D8AC60]/70 px-3 py-0.5 text-xs font-semibold text-[#D8AC60] shadow">
                    Jingles
                  </span>
                </div>
              </div>

              <p className="mt-3 text-center text-xs text-[#FFF7E9]/75 drop-shadow">
                Move your cursor near them, left-click, or right-click to test their moods!
              </p>
            </div>
          </div>
        </div>

        {/* Sleek bottom 3-step bar matching reference */}
        <div
          id="how-it-works"
          className="scroll-mt-24 mt-4 rounded-2xl border border-[#D8AC60]/35 bg-[#0B201A]/85 px-6 py-4 backdrop-blur-md shadow-xl"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: MessageSquareText, label: '1. Tell us about them.' },
              { icon: Sparkles, label: '2. Watch the elves debate.' },
              { icon: Gift, label: "3. Get Santa's final pick." },
            ].map((step) => (
              <div
                key={step.label}
                className="flex items-center justify-center gap-2.5 text-sm font-medium text-[#FFF7E9]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8AC60]/45 bg-[#173E32] text-[#D8AC60]">
                  <step.icon className="h-4 w-4" />
                </span>
                <span>{step.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet the Council */}
      <section id="meet-the-elves" className="mt-14 scroll-mt-24">
        <div className="text-center mb-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[#D8AC60] font-semibold">
            Four Distinct Voices
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#FFF7E9] mt-1 drop-shadow">
            Meet the Council
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              name: 'Oliver',
              role: 'Practical Elf',
              accent: 'border-emerald-400/50 bg-[#0F2A21]/85',
              badge: 'bg-emerald-950/90 text-emerald-300 border-emerald-400/40',
              quote:
                '"Why spend $40 on something they\'ll forget in two days? Get them something they\'ll actually use!"',
              char: <InteractiveCharacter character="oliver" baseMood="skeptical" className="w-36 h-48" />,
            },
            {
              name: 'Holly',
              role: 'Sentimental Elf',
              accent: 'border-[#B83A36]/60 bg-[#2B0F13]/85',
              badge: 'bg-[#B83A36]/30 text-[#FFF7E9] border-[#B83A36]/60',
              quote:
                '"Oliver, seriously? A calculator? Maybe we should find something that actually means something!"',
              char: <InteractiveCharacter character="holly" baseMood="touched" className="w-36 h-48" />,
            },
            {
              name: 'Jingles',
              role: 'Chaotic Elf',
              accent: 'border-[#D8AC60]/65 bg-[#2D1A09]/85',
              badge: 'bg-[#D8AC60]/20 text-[#D8AC60] border-[#D8AC60]/60',
              quote:
                '"BORING! What if we give them a giant cardboard cutout of their cat? WAIT. That\'s genius."',
              char: <InteractiveCharacter character="jingles" baseMood="excited" className="w-36 h-48" />,
            },
            {
              name: 'Santa Claus',
              role: 'Final Decision Maker',
              accent: 'border-[#D8AC60]/80 bg-[#2A0D0C]/85',
              badge: 'bg-[#B83A36] text-[#FDFCF8] border-[#D8AC60]',
              quote:
                '"Oliver has a point, Holly has a point, and Jingles... somehow has a point too."',
              char: <InteractiveCharacter character="santa" baseMood="celebrate" className="w-40 h-48" />,
            },
          ].map((member) => (
            <motion.div
              key={member.name}
              whileHover={{ y: -4 }}
              className={`flex flex-col items-center text-center rounded-2xl border p-5 backdrop-blur-md shadow-xl ${member.accent}`}
            >
              {member.char}
              <h3 className="mt-2 font-serif text-xl font-bold text-[#FFF7E9]">
                {member.name}
              </h3>
              <span
                className={`mt-1 rounded-full border px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${member.badge}`}
              >
                {member.role}
              </span>
              <p
                className="mt-3 text-base italic leading-snug text-[#FFF7E9]/90"
                style={{ fontFamily: 'var(--font-cormorant)' }}
              >
                {member.quote}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
