'use client';

import React from 'react';
import { Sparkles, BookmarkCheck, Volume2, VolumeX, Play, RotateCcw } from 'lucide-react';
import { useCharacterInteraction } from '@/components/characters/CharacterInteractionContext';

export type AppScreen = 'home' | 'form' | 'debate' | 'decision';

interface NavbarProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen, sectionId?: string) => void;
  savedCount: number;
  onOpenSaved: () => void;
  onOpenDemoCatalog: () => void;
  demoMode: boolean;
  onStartDemo: () => void;
  onRestartDemo: () => void;
}

export function Navbar({
  currentScreen,
  onNavigate,
  savedCount,
  onOpenSaved,
  onOpenDemoCatalog,
  demoMode,
  onStartDemo,
  onRestartDemo,
}: NavbarProps) {
  const { soundEnabled, toggleSound } = useCharacterInteraction();
  return (
    <header className="sticky top-0 z-40 border-b border-[#D8AC60]/20 bg-[#102D25]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8AC60]/50 bg-[#173E32] text-[#D8AC60] shadow-inner transition-transform group-hover:scale-105">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <span className="font-serif text-lg font-bold tracking-wide text-[#FFF7E9]">
              ELF COUNCIL
            </span>
            <span className="hidden sm:block text-[11px] uppercase tracking-[0.2em] text-[#A7BBA8]">
              North Pole Gift Workshop
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-2 sm:gap-5">
          <button
            type="button"
            onClick={() => onNavigate('home', 'how-it-works')}
            className="hidden md:inline-block text-sm text-[#FFF7E9]/85 hover:text-[#D8AC60] transition-colors cursor-pointer"
          >
            How it works
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home', 'meet-the-elves')}
            className="hidden md:inline-block text-sm text-[#FFF7E9]/85 hover:text-[#D8AC60] transition-colors cursor-pointer"
          >
            Meet the elves
          </button>

          <button
            type="button"
            onClick={demoMode ? onRestartDemo : onStartDemo}
            title={
              demoMode
                ? 'Restart hackathon demo from the beginning'
                : 'Start guided hackathon demo flow with sample profile'
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              demoMode
                ? 'border-[#D8AC60] bg-[#D8AC60]/20 text-[#D8AC60] hover:bg-[#D8AC60]/30'
                : 'border-[#D8AC60]/35 bg-[#173E32]/85 text-[#FFF7E9]/90 hover:border-[#D8AC60] hover:text-[#D8AC60]'
            }`}
          >
            {demoMode ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restart Demo</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Demo Flow</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenDemoCatalog}
            className="hidden sm:inline-flex items-center rounded-full border border-[#D8AC60]/30 bg-[#173E32]/80 px-3 py-1.5 text-xs font-medium text-[#FFF7E9]/90 hover:border-[#D8AC60] hover:text-[#D8AC60] transition-colors cursor-pointer"
          >
            40 Demo Gifts
          </button>

          <button
            type="button"
            onClick={toggleSound}
            title={soundEnabled ? 'Mute workshop sound effects' : 'Enable workshop sound effects'}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              soundEnabled
                ? 'border-[#D8AC60] bg-[#D8AC60]/20 text-[#D8AC60]'
                : 'border-[#D8AC60]/25 bg-[#173E32]/80 text-[#A7BBA8] hover:text-[#FFF7E9]'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'SFX On' : 'SFX Off'}</span>
          </button>

          {savedCount > 0 && (
            <button
              type="button"
              onClick={onOpenSaved}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8AC60]/35 bg-[#173E32] px-3 py-1.5 text-xs font-medium text-[#D8AC60] hover:bg-[#173E32]/80 transition-colors cursor-pointer"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              <span>Saved ({savedCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('form')}
            className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              currentScreen === 'form'
                ? 'bg-[#D8AC60] text-[#102D25] shadow-md'
                : 'bg-[#B83A36] text-[#FDFCF8] hover:bg-[#c84440] border border-[#D8AC60]/40 shadow-sm'
            }`}
          >
            Start finding a gift
          </button>
        </nav>
      </div>
    </header>
  );
}
