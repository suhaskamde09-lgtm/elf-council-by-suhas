'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gift,
  RefreshCw,
  Search,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  Cog,
  Heart,
  Star,
  ExternalLink,
  ShoppingBag,
  ShieldCheck,
  Wallet,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import { CouncilDebateResponse } from '@/types/council';
import { formatMoney } from '@/lib/demo-council';
import { InteractiveCharacter } from '@/components/characters/InteractiveCharacter';
import { ProductCard } from '@/components/ProductCard';

interface SantaRevealProps {
  data: CouncilDebateResponse;
  isSaved: boolean;
  demoMode?: boolean;
  onAskAgain: () => void;
  onNewSearch: () => void;
  onSaveGift: () => void;
  onRestartDemo?: () => void;
}

export function SantaReveal({
  data,
  isSaved,
  demoMode = false,
  onAskAgain,
  onNewSearch,
  onSaveGift,
  onRestartDemo,
}: SantaRevealProps) {
  const [revealed, setRevealed] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const { santa, budget } = data;
  const winProd = santa.winning_product;
  const hasLiveListing = Boolean(winProd.isLiveProduct && winProd.productUrl);
  const primaryHref = hasLiveListing ? winProd.productUrl! : winProd.searchUrl;
  const primaryCta = hasLiveListing ? 'VIEW ON AMAZON' : 'SEARCH ON AMAZON';

  const elfNames = {
    oliver: 'Oliver (Practical Elf)',
    holly: 'Holly (Sentimental Elf)',
    jingles: 'Jingles (Chaotic Elf)',
  };

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div
            key="wrapped-box"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            className="mx-auto max-w-3xl rounded-3xl border-2 border-[#D8AC60]/70 bg-gradient-to-b from-[#173E32]/90 to-[#0B201A]/95 p-8 sm:p-12 text-center shadow-2xl backdrop-blur-md space-y-6"
          >
            <div className="flex justify-center">
              <InteractiveCharacter character="santa" baseMood="thinking" className="w-48 h-60" />
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.25em] text-[#D8AC60] font-bold">
                Santa&apos;s Golden Ledger Is Sealed
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#FFF7E9]">
                THE FINAL GIFT IS READY
              </h1>
              <p className="max-w-lg mx-auto text-sm text-[#A7BBA8]">
                Santa has weighed Oliver&apos;s practicality, Holly&apos;s heart, and Jingles&apos; wild spark against your{' '}
                {formatMoney(budget.maximum, budget.currency)} budget.
              </p>
            </div>

            <motion.button
              type="button"
              onClick={() => setRevealed(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="mx-auto flex flex-col items-center gap-4 group cursor-pointer"
            >
              <motion.div
                animate={{ y: [0, -6, 0], rotate: [-1.5, 1.5, -1.5] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="relative flex h-28 w-28 items-center justify-center rounded-3xl border-2 border-[#D8AC60] bg-[#B83A36] shadow-[0_0_40px_rgba(216,172,96,0.45)]"
              >
                <Gift className="h-14 w-14 text-[#FFF7E9]" />
                <Sparkles className="absolute -top-3 -right-3 h-7 w-7 text-[#D8AC60]" />
              </motion.div>

              <span className="inline-flex items-center gap-2 rounded-full bg-[#D8AC60] px-8 py-3.5 text-sm font-bold tracking-wider text-[#102D25] shadow-lg group-hover:bg-[#e8c37c] transition-colors">
                REVEAL SANTA&apos;S PICK
              </span>
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="revealed-pick"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative space-y-6"
          >
            {/* Celebratory Golden Radial Burst */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: [0, 0.75, 0.35], scale: [0.6, 1.15, 1] }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 h-80 w-[42rem] max-w-full rounded-full bg-[radial-gradient(circle,rgba(216,172,96,0.38)_0%,rgba(216,172,96,0.1)_45%,transparent_72%)] blur-2xl"
            />

            {/* Ornate Red & Gold Ribbon Banner */}
            <motion.div
              initial={{ opacity: 0, y: -14, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="relative flex justify-center"
            >
              <div className="inline-flex items-center gap-3 rounded-2xl border-2 border-[#D8AC60] bg-gradient-to-r from-[#8F2724] via-[#B83A36] to-[#8F2724] px-8 sm:px-14 py-2.5 shadow-[0_12px_36px_rgba(216,172,96,0.3)]">
                <Sparkles className="h-5 w-5 text-[#D8AC60] shrink-0" />
                <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-wide text-[#FFF7E9] text-center">
                  SANTA&apos;S FINAL PICK
                </h1>
                <Sparkles className="h-5 w-5 text-[#D8AC60] shrink-0" />
              </div>
            </motion.div>

            {santa.noSuitableWithinBudget && santa.budgetAdvice && (
              <div className="mx-auto max-w-3xl flex items-start gap-3 rounded-2xl border border-[#D8AC60] bg-[#591F1D]/90 px-5 py-3.5 text-sm text-[#FFF7E9] shadow-lg">
                <AlertTriangle className="h-5 w-5 text-[#D8AC60] shrink-0 mt-0.5" />
                <span>{santa.budgetAdvice}</span>
              </div>
            )}

            {/* Main 3-Column Storybook Layout: Santa Left | Parchment Card Center | Runner-Up Right */}
            <div className="grid gap-5 lg:grid-cols-12 items-start">
              {/* Left: Big Santa & Winning Elf */}
              <div className="lg:col-span-3 flex flex-col items-center justify-center pt-4">
                <div className="flex items-end justify-center -space-x-6">
                  <InteractiveCharacter
                    character="santa"
                    baseMood="celebrate"
                    className="w-44 h-56 sm:w-52 sm:h-64"
                  />
                  <InteractiveCharacter
                    character={santa.winning_elf}
                    baseMood="celebrate"
                    className="w-28 h-40"
                  />
                </div>
                <span className="mt-1 rounded-full border border-[#D8AC60]/60 bg-[#0B201A]/85 px-3 py-1 text-xs font-semibold text-[#D8AC60]">
                  Championed by {elfNames[santa.winning_elf]}
                </span>
              </div>

              {/* Center: Warm Parchment Winner Card */}
              <div className="lg:col-span-6 rounded-3xl border-4 border-[#D8AC60]/85 bg-gradient-to-b from-[#FAF0D7] via-[#F4E3C0] to-[#EAD2A5] p-6 sm:p-8 text-[#2C180C] shadow-[0_24px_70px_rgba(0,0,0,0.65)] space-y-5">
                <div className="text-center border-b border-[#8C6239]/25 pb-5">
                  {/* Real Product Photo or Clean Concept Fallback */}
                  <div className="mx-auto mb-4 h-36 w-36 overflow-hidden rounded-2xl border-2 border-[#D8AC60] bg-white shadow-[0_0_32px_rgba(216,172,96,0.45)] flex items-center justify-center">
                    {winProd.imageUrl && !imgFailed ? (
                      <img
                        src={winProd.imageUrl}
                        alt={winProd.title}
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-contain p-2"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center bg-[#173E32] h-full w-full text-[#FFF7E9] p-3">
                        <ShoppingBag className="h-10 w-10 text-[#D8AC60]" />
                        <span className="mt-1 text-[10px] uppercase tracking-wider text-[#A7BBA8]">
                          {winProd.isLiveProduct ? 'Image Unavailable' : 'Gift Concept'}
                        </span>
                      </div>
                    )}
                  </div>

                  {!winProd.isLiveProduct && (
                    <span className="mb-2 inline-block rounded-full border border-[#8C6239]/40 bg-[#8C6239]/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#6B462B]">
                      Demo Catalog · Sample Product
                    </span>
                  )}

                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C180C]">
                    {winProd.title}
                  </h2>

                  {winProd.brand && (
                    <p className="text-xs font-semibold text-[#6B462B] mt-1">
                      Brand: {winProd.brand}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                    <span className="font-serif text-xl font-bold text-[#8F2724]">
                      {winProd.price
                        ? winProd.price.display ??
                          formatMoney(winProd.price.amount, budget.currency)
                        : `Search live price (Budget: ${formatMoney(budget.maximum, budget.currency)})`}
                    </span>

                    {winProd.rating !== null && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2C180C]/10 px-2.5 py-0.5 text-xs font-bold text-[#2C180C]">
                        <Star className="h-3.5 w-3.5 fill-[#D8AC60] text-[#D8AC60]" />
                        {winProd.rating.toFixed(1)}
                        {winProd.reviewCount !== null &&
                          ` (${winProd.reviewCount.toLocaleString()})`}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm text-[#4A2A17] leading-relaxed">
                    {santa.how_it_matches}
                  </p>

                  {/* Prominent VIEW ON AMAZON / SEARCH ON AMAZON CTA */}
                  <a
                    href={primaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B83A36] to-[#8F2724] px-7 py-3 text-sm font-bold tracking-wider text-[#FDFCF8] shadow-lg border-2 border-[#D8AC60] hover:brightness-110 transition-all"
                  >
                    <span>{primaryCta}</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>

                {/* WHY THIS WON (Real Weighted Scores) */}
                <div>
                  <h3 className="text-center text-xs font-extrabold uppercase tracking-[0.2em] text-[#6B462B] mb-3">
                    WHY THIS WON (SCORE: {santa.evaluation.totalScore}/100)
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                    {[
                      { label: 'Relevance', score: santa.scores.relevance, weight: '30%', icon: Sparkles, bg: 'bg-[#1B5E43]' },
                      { label: 'Budget Fit', score: santa.scores.budget_compatibility, weight: '25%', icon: Wallet, bg: 'bg-[#8F2724]' },
                      { label: 'Quality', score: santa.scores.quality_evidence, weight: '15%', icon: ShieldCheck, bg: 'bg-[#6B462B]' },
                      { label: 'Practicality', score: santa.scores.practicality, weight: '15%', icon: Cog, bg: 'bg-[#1B5E43]' },
                      { label: 'Meaning', score: santa.scores.sentimental_value, weight: '10%', icon: Heart, bg: 'bg-[#B83A36]' },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="rounded-2xl border border-[#8C6239]/25 bg-[#FFF9EB]/85 p-2.5 flex flex-col items-center"
                      >
                        <span className={`flex h-8 w-8 items-center justify-center rounded-full ${m.bg} text-[#FFF7E9] mb-1 shadow`}>
                          <m.icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-[10px] font-bold text-[#2C180C] leading-tight">
                          {m.label} ({m.weight})
                        </span>
                        <span className="text-xs font-extrabold text-[#8F2724] mt-0.5">
                          {m.score}/10
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Santa's Final Quote */}
                <div className="rounded-2xl border border-[#8C6239]/25 bg-[#FFF9EB]/90 p-4 text-center">
                  <p
                    className="text-base sm:text-lg italic font-semibold text-[#2C180C] leading-snug"
                    style={{ fontFamily: 'var(--font-cormorant)' }}
                  >
                    &ldquo;{santa.why_it_won}&rdquo;
                  </p>
                  <span className="mt-1 block text-xs font-bold text-[#6B462B]">
                    — Santa Claus • {santa.how_it_fits_budget}
                  </span>
                </div>
              </div>

              {/* Right: The Council's Runner-Up */}
              <div className="lg:col-span-3 space-y-3">
                <div className="rounded-3xl border-2 border-[#D8AC60]/75 bg-gradient-to-b from-[#FAF0D7] to-[#E6CA96] p-4 text-[#2C180C] text-center shadow-2xl space-y-3">
                  <span className="inline-block rounded-full bg-[#2C180C] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#D8AC60]">
                    THE COUNCIL&apos;S RUNNER-UP
                  </span>
                  <ProductCard
                    product={santa.runner_up.product}
                    elf={santa.runner_up.elf}
                    maxBudget={budget.maximum}
                    currency={budget.currency}
                    rationale={santa.runner_up.note}
                    compact
                  />
                </div>
              </div>
            </div>

            {/* Freshness & Retailer Disclaimer */}
            <p className="text-center text-xs text-[#A7BBA8]">
              {winProd.isLiveProduct
                ? `Last checked: ${new Date(data.retrievedAt).toLocaleString()} • Prices and availability may change. Please confirm details on the retailer's website.`
                : 'Demonstration catalog data — prices and listings are illustrative workshop samples, not live retailer inventory.'}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {demoMode && onRestartDemo && (
                <button
                  type="button"
                  onClick={onRestartDemo}
                  className="inline-flex items-center gap-2 rounded-full bg-[#D8AC60] px-6 py-3 text-sm font-bold text-[#102D25] border border-[#FFF7E9]/40 hover:bg-[#e8c37c] shadow-lg transition-all cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Restart Demo</span>
                </button>
              )}

              <button
                type="button"
                onClick={onAskAgain}
                className="inline-flex items-center gap-2 rounded-full bg-[#2C180C] px-6 py-3 text-sm font-bold text-[#FFF7E9] border border-[#D8AC60]/70 hover:bg-[#4A2A17] shadow-lg transition-all cursor-pointer"
              >
                <RefreshCw className="h-4 w-4 text-[#D8AC60]" />
                <span>Ask the Elves Again</span>
              </button>

              <button
                type="button"
                onClick={onNewSearch}
                className="inline-flex items-center gap-2 rounded-full bg-[#B83A36] px-6 py-3 text-sm font-bold text-[#FDFCF8] border border-[#D8AC60]/70 hover:bg-[#c9433f] shadow-lg transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4" />
                <span>Start Another Gift Search</span>
              </button>

              <button
                type="button"
                onClick={onSaveGift}
                disabled={isSaved}
                className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold border transition-all cursor-pointer ${
                  isSaved
                    ? 'border-emerald-400/60 bg-[#1B5E43] text-[#FFF7E9] cursor-default'
                    : 'border-[#D8AC60] bg-[#1B5E43] text-[#FFF7E9] hover:bg-[#237554]'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    <span>Saved to Workshop List</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    <span>Save This Gift</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
