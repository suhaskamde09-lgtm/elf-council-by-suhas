'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Trash2 } from 'lucide-react';
import {
  CouncilDebateResponse,
  RecipientInput,
  SavedGiftItem,
} from '@/types/council';
import { formatMoney } from '@/lib/demo-council';
import { DEMO_RECIPIENT_PROFILE } from '@/lib/demo-profile';
import { WorkshopBackdrop } from '@/components/WorkshopBackdrop';
import { Navbar, AppScreen } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { HeroSection } from '@/components/HeroSection';
import { RecipientForm } from '@/components/RecipientForm';
import { DebateRoom } from '@/components/DebateRoom';
import { SantaReveal } from '@/components/SantaReveal';
import { CharacterInteractionProvider } from '@/components/characters/CharacterInteractionContext';
import { DemoCatalogModal } from '@/components/DemoCatalogModal';

const STORAGE_KEY = 'elf_council_saved_gifts_v1';

export default function HomePage() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [recipientInput, setRecipientInput] = useState<RecipientInput | null>(null);
  const [councilData, setCouncilData] = useState<CouncilDebateResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedGifts, setSavedGifts] = useState<SavedGiftItem[]>([]);
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [showDemoCatalog, setShowDemoCatalog] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('demo') === '1') {
        setDemoMode(true);
        setRecipientInput(DEMO_RECIPIENT_PROFILE);
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedGifts(parsed);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const persistSaved = (items: SavedGiftItem[]) => {
    setSavedGifts(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleStartDemo = () => {
    setDemoMode(true);
    setRecipientInput(DEMO_RECIPIENT_PROFILE);
    setCouncilData(null);
    setError(null);
    setIsLoading(false);
    setScreen('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestartDemo = () => {
    setDemoMode(true);
    setRecipientInput(DEMO_RECIPIENT_PROFILE);
    setCouncilData(null);
    setError(null);
    setIsLoading(false);
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextScreen: AppScreen, sectionId?: string) => {
    setScreen(nextScreen);
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const summonCouncil = async (input: RecipientInput) => {
    setRecipientInput(input);
    setCouncilData(null);
    setError(null);
    setIsLoading(true);
    setScreen('debate');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const res = await fetch('/api/council', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || 'Could not reach the Elf Council.');
      }
      setCouncilData(json as CouncilDebateResponse);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected workshop error occurred.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAskAgain = () => {
    if (!recipientInput) return;
    summonCouncil({
      ...recipientInput,
      variationSeed: Date.now() + Math.floor(Math.random() * 10000),
    });
  };

  const handleSaveGift = () => {
    if (!councilData) return;
    const item: SavedGiftItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toLocaleDateString(),
      recipientSummary: councilData.recipient_summary,
      currency: councilData.budget.currency,
      decision: councilData.santa,
    };
    persistSaved([item, ...savedGifts]);
  };

  const isCurrentGiftSaved =
    !!councilData &&
    savedGifts.some(
      (g) =>
        g.decision.selected_gift === councilData.santa.selected_gift &&
        g.recipientSummary === councilData.recipient_summary
    );

  return (
    <CharacterInteractionProvider>
    <div className="relative min-h-screen flex flex-col">
      <WorkshopBackdrop />

      <Navbar
        currentScreen={screen}
        onNavigate={handleNavigate}
        savedCount={savedGifts.length}
        onOpenSaved={() => setShowSavedModal(true)}
        onOpenDemoCatalog={() => setShowDemoCatalog(true)}
        demoMode={demoMode}
        onStartDemo={handleStartDemo}
        onRestartDemo={handleRestartDemo}
      />

      <main className="relative z-10 flex-1">
        <AnimatePresence mode="wait">
          {screen === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <HeroSection
                onStart={() => handleNavigate('form')}
                onMeetCouncil={() => handleNavigate('home', 'meet-the-elves')}
              />
            </motion.div>
          )}

          {screen === 'form' && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <RecipientForm
                initialData={recipientInput}
                onBack={() => handleNavigate('home')}
                onSubmit={summonCouncil}
              />
            </motion.div>
          )}

          {screen === 'debate' && recipientInput && (
            <motion.div
              key="debate"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <DebateRoom
                input={recipientInput}
                data={councilData}
                isLoading={isLoading}
                error={error}
                onRetry={(forceDemo) =>
                  summonCouncil({
                    ...recipientInput,
                    forceDemo: forceDemo === true,
                    variationSeed: Date.now(),
                  })
                }
                onEditForm={() => handleNavigate('form')}
                onProceedToDecision={() => handleNavigate('decision')}
              />
            </motion.div>
          )}

          {screen === 'decision' && councilData && (
            <motion.div
              key="decision"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            >
              <SantaReveal
                data={councilData}
                isSaved={isCurrentGiftSaved}
                demoMode={demoMode}
                onAskAgain={handleAskAgain}
                onNewSearch={() => handleNavigate('form')}
                onSaveGift={handleSaveGift}
                onRestartDemo={handleRestartDemo}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />

      {/* Saved Gifts Modal */}
      {showSavedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071510]/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-[#D8AC60]/45 bg-[#173E32] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D8AC60]/20 pb-3 mb-4">
              <h2 className="font-serif text-xl font-bold text-[#FFF7E9]">
                Saved Workshop Gifts
              </h2>
              <button
                type="button"
                onClick={() => setShowSavedModal(false)}
                className="rounded-full p-1.5 text-[#A7BBA8] hover:text-[#FFF7E9] cursor-pointer"
                aria-label="Close saved gifts"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {savedGifts.length === 0 ? (
              <p className="text-sm text-[#A7BBA8] py-6 text-center">
                No saved gifts yet.
              </p>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
                {savedGifts.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-[#D8AC60]/25 bg-[#102D25]/85 p-4"
                  >
                    <div>
                      <p className="font-serif text-base font-bold text-[#FFF7E9]">
                        {item.decision.selected_gift}{' '}
                        <span className="text-xs font-semibold text-[#D8AC60]">
                          (~{formatMoney(item.decision.estimated_price, item.currency)})
                        </span>
                      </p>
                      <p className="text-xs text-[#A7BBA8] mt-1">
                        {item.recipientSummary}
                      </p>
                      <p className="text-[11px] text-[#A7BBA8]/70 mt-1">
                        Saved {item.savedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        persistSaved(savedGifts.filter((g) => g.id !== item.id))
                      }
                      className="rounded-lg p-1.5 text-[#A7BBA8] hover:text-[#ff8d88] cursor-pointer"
                      aria-label="Remove saved gift"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showDemoCatalog && (
        <DemoCatalogModal onClose={() => setShowDemoCatalog(false)} />
      )}
    </div>
    </CharacterInteractionProvider>
  );
}
