'use client';

import React, { useState } from 'react';
import { X, ExternalLink, Gift } from 'lucide-react';
import {
  CatalogOwner,
  DEMO_GIFT_CATALOG,
} from '@/lib/commerce/DemoCatalog';
import { buildAmazonSearchUrl } from '@/lib/commerce/ProductNormalizer';

interface DemoCatalogModalProps {
  onClose: () => void;
}

const TABS: { id: CatalogOwner | 'all'; label: string }[] = [
  { id: 'all', label: 'All (40)' },
  { id: 'oliver', label: 'Oliver (10)' },
  { id: 'holly', label: 'Holly (10)' },
  { id: 'jingles', label: 'Jingles (10)' },
  { id: 'santa', label: 'Santa (10)' },
];

export function DemoCatalogModal({ onClose }: DemoCatalogModalProps) {
  const [activeTab, setActiveTab] = useState<CatalogOwner | 'all'>('all');

  const items =
    activeTab === 'all'
      ? DEMO_GIFT_CATALOG
      : DEMO_GIFT_CATALOG.filter((g) => g.owner === activeTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#06120E]/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-5xl rounded-3xl border-2 border-[#D8AC60]/60 bg-[#102D25] p-5 sm:p-7 shadow-2xl flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between border-b border-[#D8AC60]/25 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B83A36] text-[#FFF7E9] border border-[#D8AC60]">
              <Gift className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#FFF7E9]">
                40 Demo Gift Showcase
              </h2>
              <p className="text-xs text-[#A7BBA8]">
                10 curated gifts per character with saved illustrations, INR pricing, and Amazon.in search links
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#A7BBA8] hover:text-[#FFF7E9] cursor-pointer"
            aria-label="Close demo catalog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Character Filter Tabs */}
        <div className="flex flex-wrap gap-2 py-4">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#D8AC60] text-[#102D25] border-[#D8AC60]'
                  : 'bg-[#173E32] text-[#FFF7E9]/85 border-[#D8AC60]/30 hover:border-[#D8AC60]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="overflow-y-auto grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pr-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#D8AC60]/30 bg-[#0B201A]/90 p-3.5 shadow"
            >
              <div className="flex gap-3">
                <img
                  src={item.imagePath}
                  alt={item.title}
                  className="h-20 w-20 shrink-0 rounded-xl border border-[#D8AC60]/40 object-cover"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#D8AC60]">
                    {item.owner} • {item.brand}
                  </span>
                  <h3 className="font-serif text-sm font-bold text-[#FFF7E9] leading-snug line-clamp-2 mt-0.5">
                    {item.title}
                  </h3>
                  <p className="font-serif text-sm font-bold text-emerald-300 mt-1">
                    ₹{item.priceInr.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <p className="mt-2 text-[11px] text-[#A7BBA8] leading-snug">
                {item.description}
              </p>

              <a
                href={buildAmazonSearchUrl(item.searchQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D8AC60]/45 bg-[#173E32] px-3 py-1.5 text-xs font-semibold text-[#FFF7E9] hover:border-[#D8AC60] hover:text-[#D8AC60] transition-colors"
              >
                <span>Search on Amazon.in</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
