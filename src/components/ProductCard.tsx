'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, ShoppingBag, Star, CheckCircle2, AlertCircle } from 'lucide-react';
import { ElfId, NormalizedProduct, CurrencyCode } from '@/types/council';
import { formatMoney } from '@/lib/demo-council';

interface ProductCardProps {
  product: NormalizedProduct;
  elf: ElfId;
  maxBudget: number;
  currency: CurrencyCode;
  rationale?: string;
  compact?: boolean;
}

const ELF_ACCENTS: Record<
  ElfId,
  { border: string; badge: string; button: string; label: string }
> = {
  oliver: {
    border: 'border-emerald-400/50 hover:border-emerald-300',
    badge: 'bg-emerald-950/90 text-emerald-300 border-emerald-400/40',
    button: 'bg-[#1D5A40] hover:bg-[#246e4e] text-[#FFF7E9] border-[#D8AC60]/50',
    label: 'Oliver’s Pick',
  },
  holly: {
    border: 'border-[#B83A36]/60 hover:border-rose-300',
    badge: 'bg-[#5A1822]/90 text-rose-200 border-rose-300/40',
    button: 'bg-[#9E2B27] hover:bg-[#b5332f] text-[#FDFCF8] border-[#D8AC60]/50',
    label: 'Holly’s Pick',
  },
  jingles: {
    border: 'border-amber-400/60 hover:border-amber-300',
    badge: 'bg-amber-950/90 text-amber-300 border-amber-400/40',
    button: 'bg-[#B45309] hover:bg-[#c95e0b] text-[#FFF7E9] border-[#D8AC60]/60',
    label: 'Jingles’ Pick',
  },
};

export function ProductCard({
  product,
  elf,
  maxBudget,
  currency,
  rationale,
  compact = false,
}: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const accent = ELF_ACCENTS[elf];

  const hasLiveListing = Boolean(product.isLiveProduct && product.productUrl);
  const targetHref = hasLiveListing ? product.productUrl! : product.searchUrl;
  const ctaLabel = hasLiveListing ? 'View on Amazon' : 'Search on Amazon';

  const isWithinBudget =
    product.price && Number.isFinite(product.price.amount)
      ? product.price.amount <= maxBudget
      : null;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`rounded-2xl border bg-[#0B201A]/90 p-3 shadow-lg transition-colors ${accent.border}`}
    >
      {/* Image + Title row */}
      <div className="flex gap-3 items-start">
        <div
          className={`shrink-0 overflow-hidden rounded-xl border border-[#D8AC60]/30 bg-[#173E32]/75 flex items-center justify-center ${
            compact ? 'h-16 w-16' : 'h-20 w-20'
          }`}
        >
          {product.imageUrl && !imgFailed ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain bg-white p-1"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-1">
              <ShoppingBag className="h-6 w-6 text-[#D8AC60]" />
              <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#A7BBA8]">
                {product.isLiveProduct ? 'No Photo' : 'Concept'}
              </span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${accent.badge}`}
            >
              {accent.label}
            </span>
            {!product.isLiveProduct && (
              <span className="rounded-full bg-[#D8AC60]/15 border border-[#D8AC60]/40 px-2 py-0.5 text-[10px] font-semibold text-[#D8AC60]">
                Demo Catalog
              </span>
            )}
            {isWithinBudget === true && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-950/90 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                <CheckCircle2 className="h-2.5 w-2.5" />
                Within Budget
              </span>
            )}
            {isWithinBudget === false && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#B83A36]/30 border border-[#B83A36]/60 px-2 py-0.5 text-[10px] font-semibold text-rose-200">
                <AlertCircle className="h-2.5 w-2.5" />
                Over Budget
              </span>
            )}
          </div>

          <h4 className="font-serif text-sm font-bold text-[#FFF7E9] leading-snug line-clamp-2">
            {product.title}
          </h4>

          {product.brand && (
            <p className="text-[11px] text-[#A7BBA8] mt-0.5">
              by <span className="font-medium text-[#FFF7E9]/90">{product.brand}</span>
            </p>
          )}
        </div>
      </div>

      {/* Price + Rating */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#D8AC60]/15 pt-2">
        <div>
          {product.price ? (
            <span className="font-serif text-base font-bold text-[#D8AC60]">
              {product.price.display ??
                formatMoney(product.price.amount, (product.price.currency as CurrencyCode) || currency)}
            </span>
          ) : (
            <span className="text-[11px] italic text-[#A7BBA8]">
              {product.isLiveProduct ? 'Price unavailable' : 'Demo Catalog Estimate'}
            </span>
          )}
        </div>

        {product.rating !== null && (
          <div className="inline-flex items-center gap-1 text-[11px] text-[#FFF7E9]">
            <Star className="h-3.5 w-3.5 fill-[#D8AC60] text-[#D8AC60]" />
            <span className="font-bold">{product.rating.toFixed(1)}</span>
            {product.reviewCount !== null && (
              <span className="text-[#A7BBA8]">
                ({product.reviewCount.toLocaleString()})
              </span>
            )}
          </div>
        )}
      </div>

      {rationale && (
        <p className="mt-1.5 text-[11px] text-[#A7BBA8] leading-snug">
          {rationale}
        </p>
      )}

      {product.availability && (
        <p className="mt-1 text-[10px] text-emerald-300/90">
          {product.availability}
        </p>
      )}

      <a
        href={targetHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-2.5 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${accent.button}`}
      >
        <span>{ctaLabel}</span>
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </motion.div>
  );
}
