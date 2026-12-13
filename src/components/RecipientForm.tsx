'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  AlertCircle,
  ArrowLeft,
  Laptop,
  BookOpen,
  Gamepad2,
  Palette,
  Shirt,
  Trophy,
  Music,
  Plane,
  Utensils,
  Camera,
  Atom,
  CircleDot,
} from 'lucide-react';
import {
  AgeGroup,
  CurrencyCode,
  RecipientInput,
  RelationshipType,
} from '@/types/council';
import { DEMO_RECIPIENT_PROFILE } from '@/lib/demo-profile';

const AGE_GROUPS: AgeGroup[] = [
  'Child',
  'Teen',
  'Young adult',
  'Adult',
  'Older adult',
];

const RELATIONSHIPS: RelationshipType[] = [
  'Friend',
  'Family',
  'Parent',
  'Sibling',
  'Partner',
  'Colleague',
  'Other',
];

const INTERESTS: { label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { label: 'Technology', icon: Laptop },
  { label: 'Books', icon: BookOpen },
  { label: 'Gaming', icon: Gamepad2 },
  { label: 'Art', icon: Palette },
  { label: 'Fashion', icon: Shirt },
  { label: 'Sports', icon: Trophy },
  { label: 'Music', icon: Music },
  { label: 'Travel', icon: Plane },
  { label: 'Cooking', icon: Utensils },
  { label: 'Photography', icon: Camera },
  { label: 'Science', icon: Atom },
  { label: 'Other', icon: CircleDot },
];

const PERSONALITIES = [
  'Creative',
  'Practical',
  'Adventurous',
  'Introverted',
  'Funny',
  'Sentimental',
  'Minimalist',
  'Curious',
];

const CURRENCIES: { code: CurrencyCode; label: string; presets: number[] }[] = [
  { code: 'USD', label: 'USD ($)', presets: [25, 50, 75, 100] },
  { code: 'EUR', label: 'EUR (€)', presets: [25, 50, 75, 100] },
  { code: 'GBP', label: 'GBP (£)', presets: [20, 40, 80, 150] },
  { code: 'CAD', label: 'CAD (CA$)', presets: [30, 60, 120, 250] },
  { code: 'AUD', label: 'AUD (A$)', presets: [30, 60, 120, 250] },
  { code: 'INR', label: 'INR (₹)', presets: [1000, 2500, 5000, 10000] },
];

interface RecipientFormProps {
  initialData?: RecipientInput | null;
  onBack: () => void;
  onSubmit: (data: RecipientInput) => void;
}

export function RecipientForm({
  initialData,
  onBack,
  onSubmit,
}: RecipientFormProps) {
  const [name, setName] = useState(initialData?.name ?? '');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(
    initialData?.ageGroup ?? 'Young adult'
  );
  const [relationship, setRelationship] = useState<RelationshipType>(
    initialData?.relationship ?? 'Friend'
  );
  const [interests, setInterests] = useState<string[]>(
    initialData?.interests ?? ['Photography', 'Travel']
  );
  const [personality, setPersonality] = useState<string[]>(
    initialData?.personality ?? ['Creative', 'Curious']
  );
  const [currency, setCurrency] = useState<CurrencyCode>(
    initialData?.currency ?? 'INR'
  );
  const [minBudget, setMinBudget] = useState<string>(
    initialData?.minBudget !== undefined ? String(initialData.minBudget) : ''
  );
  const [maxBudget, setMaxBudget] = useState<string>(
    initialData?.maxBudget !== undefined ? String(initialData.maxBudget) : '4000'
  );
  const [additionalDetails, setAdditionalDetails] = useState(
    initialData?.additionalDetails ?? ''
  );
  const [isDemoSample, setIsDemoSample] = useState<boolean>(
    Boolean(initialData?.forceDemo)
  );
  const [error, setError] = useState<string | null>(null);

  const loadSampleProfile = () => {
    setName(DEMO_RECIPIENT_PROFILE.name ?? '');
    setAgeGroup(DEMO_RECIPIENT_PROFILE.ageGroup);
    setRelationship(DEMO_RECIPIENT_PROFILE.relationship);
    setInterests(DEMO_RECIPIENT_PROFILE.interests);
    setPersonality(DEMO_RECIPIENT_PROFILE.personality);
    setCurrency(DEMO_RECIPIENT_PROFILE.currency);
    setMinBudget(
      DEMO_RECIPIENT_PROFILE.minBudget !== undefined
        ? String(DEMO_RECIPIENT_PROFILE.minBudget)
        : ''
    );
    setMaxBudget(String(DEMO_RECIPIENT_PROFILE.maxBudget));
    setAdditionalDetails(DEMO_RECIPIENT_PROFILE.additionalDetails ?? '');
    setIsDemoSample(true);
    setError(null);
  };

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setError(null);
    setter(
      list.includes(value) ? list.filter((i) => i !== value) : [...list, value]
    );
  };

  const activeCurrency =
    CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];

  const submitForm = () => {
    if (interests.length === 0) {
      setError('Please select at least one interest so the elves have something to work with.');
      return;
    }
    if (personality.length === 0) {
      setError('Please select at least one personality trait.');
      return;
    }
    const maxVal = Number(maxBudget);
    if (!Number.isFinite(maxVal) || maxVal <= 0) {
      setError('Please enter a valid maximum budget greater than 0.');
      return;
    }
    let minVal: number | undefined;
    if (minBudget.trim() !== '') {
      minVal = Number(minBudget);
      if (!Number.isFinite(minVal) || minVal < 0) {
        setError('Minimum budget must be 0 or greater.');
        return;
      }
      if (minVal > maxVal) {
        setError('Minimum budget cannot exceed maximum budget.');
        return;
      }
    }

    onSubmit({
      name: name.trim() || undefined,
      ageGroup,
      relationship,
      interests,
      personality,
      currency,
      minBudget: minVal,
      maxBudget: maxVal,
      additionalDetails: additionalDetails.trim() || undefined,
      variationSeed: isDemoSample
        ? DEMO_RECIPIENT_PROFILE.variationSeed
        : Date.now(),
      forceDemo: isDemoSample || undefined,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitForm();
  };

  return (
    <div className="relative z-10 mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-9">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-[#FFF7E9]/90 hover:text-[#D8AC60] transition-colors cursor-pointer drop-shadow"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Workshop</span>
        </button>

        <button
          type="button"
          onClick={loadSampleProfile}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
            isDemoSample
              ? 'border-[#D8AC60] bg-[#D8AC60]/25 text-[#D8AC60]'
              : 'border-[#D8AC60]/50 bg-[#0B201A]/85 text-[#FFF7E9] hover:border-[#D8AC60] hover:text-[#D8AC60]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-[#D8AC60]" />
          <span>
            {isDemoSample
              ? 'Sample Profile Loaded: Aarav (Demo)'
              : 'Load Sample Profile (Aarav)'}
          </span>
        </button>
      </div>

      {/* Ancient Weathered Parchment Scroll */}
      <form
        onSubmit={handleSubmit}
        className="relative overflow-hidden rounded-xl border-2 border-[#7A4B23]/75 p-6 sm:p-10 text-[#2E1A0C] shadow-[0_28px_80px_rgba(0,0,0,0.78),inset_0_0_65px_rgba(122,75,35,0.34)] space-y-6"
        style={{
          background:
            'radial-gradient(circle at 22% 18%, #F8E8C6 0%, #EED5A5 46%, #DFBD84 85%, #CBA164 100%)',
        }}
      >
        {/* Subtle ancient paper grain & burnt edge vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 mix-blend-multiply"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 85%, rgba(120,70,25,0.35), transparent 50%), radial-gradient(circle at 12% 75%, rgba(120,70,25,0.28), transparent 45%), repeating-linear-gradient(0deg, rgba(90,50,15,0.03) 0px, rgba(90,50,15,0.03) 1px, transparent 1px, transparent 4px)',
          }}
        />

        {/* Antique double inner border + corner wax/pine flourishes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-lg border border-[#7A4B23]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-2 h-6 w-6 border-t-2 border-l-2 border-[#7A4B23]/65 rounded-tl-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-2 h-6 w-6 border-t-2 border-r-2 border-[#7A4B23]/65 rounded-tr-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-2 h-6 w-6 border-b-2 border-l-2 border-[#7A4B23]/65 rounded-bl-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 h-6 w-6 border-b-2 border-r-2 border-[#7A4B23]/65 rounded-br-sm"
        />

        <div className="relative text-center border-b-2 border-[#7A4B23]/25 pb-4">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-wide text-[#2B1609] drop-shadow-[0_1px_0_rgba(255,247,233,0.7)]">
            WHO ARE WE SHOPPING FOR?
          </h1>
          <div className="mx-auto mt-2 flex items-center justify-center gap-2 text-xs text-[#6B4122] italic">
            <span className="h-px w-12 bg-[#7A4B23]/35" />
            <span>Santa&apos;s Ancient Workshop Ledger</span>
            <span className="h-px w-12 bg-[#7A4B23]/35" />
          </div>
        </div>

        <div className="relative grid gap-6 md:grid-cols-2">
          {/* Left Column */}
          <div className="space-y-5">
            <div>
              <label
                htmlFor="recipient-name"
                className="block text-sm font-bold text-[#2B1609] mb-1.5"
              >
                Recipient Name <span className="font-normal text-[#6B4122]">(optional)</span>
              </label>
              <input
                id="recipient-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Alex"
                className="w-full rounded-lg border border-[#7A4B23]/45 bg-[#F6E6C4]/90 px-4 py-2.5 text-sm text-[#2B1609] placeholder-[#7A4B23]/55 focus:border-[#8F2724] focus:outline-none shadow-[inset_0_2px_5px_rgba(90,50,15,0.14)]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#2B1609] mb-2">
                Relationship
              </label>
              <div className="flex flex-wrap gap-1.5">
                {RELATIONSHIPS.map((rel) => (
                  <button
                    key={rel}
                    type="button"
                    onClick={() => setRelationship(rel)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                      relationship === rel
                        ? 'bg-[#1D5A40] text-[#FFF7E9] border-[#133D2B] shadow-sm'
                        : 'bg-[#F5E3BE]/85 text-[#3B2314] border-[#7A4B23]/35 hover:border-[#7A4B23]/70'
                    }`}
                  >
                    {rel}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#2B1609] mb-2">
                Interests <span className="font-normal text-xs text-[#6B4122]">(Select all that apply)</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {INTERESTS.map(({ label, icon: Icon }) => {
                  const selected = interests.includes(label);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleItem(interests, setInterests, label)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#9E2B27] text-[#FDFCF8] border-[#6E1A17] shadow-sm'
                          : 'bg-[#F5E3BE]/85 text-[#3B2314] border-[#7A4B23]/35 hover:border-[#7A4B23]/70'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 opacity-85" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#2B1609] mb-2">
                Personality
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PERSONALITIES.map((trait) => {
                  const selected = personality.includes(trait);
                  return (
                    <button
                      key={trait}
                      type="button"
                      onClick={() => toggleItem(personality, setPersonality, trait)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#1D5A40] text-[#FFF7E9] border-[#133D2B] shadow-sm'
                          : 'bg-[#F5E3BE]/85 text-[#3B2314] border-[#7A4B23]/35 hover:border-[#7A4B23]/70'
                      }`}
                    >
                      {trait}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#2B1609] mb-2">
                Age Group
              </label>
              <div className="flex flex-wrap gap-1.5">
                {AGE_GROUPS.map((age) => (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setAgeGroup(age)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                      ageGroup === age
                        ? 'bg-[#1D5A40] text-[#FFF7E9] border-[#133D2B] shadow-sm'
                        : 'bg-[#F5E3BE]/85 text-[#3B2314] border-[#7A4B23]/35 hover:border-[#7A4B23]/70'
                    }`}
                  >
                    {age}
                  </button>
                ))}
              </div>
            </div>

            {/* Ancient Ledger Budget Box */}
            <div className="rounded-xl border border-[#7A4B23]/40 bg-[#EBD2A0]/70 p-4 space-y-3 shadow-[inset_0_2px_6px_rgba(90,50,15,0.12)]">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-bold text-[#2B1609]">
                  Budget
                </label>
                <select
                  aria-label="Currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="rounded-lg border border-[#7A4B23]/45 bg-[#F6E6C4] px-2.5 py-1 text-xs font-bold text-[#2B1609] focus:outline-none"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeCurrency.presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMaxBudget(String(preset))}
                    className={`rounded-full px-3 py-1 text-xs font-bold border transition-colors cursor-pointer ${
                      Number(maxBudget) === preset
                        ? 'bg-[#1D5A40] text-[#FFF7E9] border-[#133D2B]'
                        : 'bg-[#F6E6C4] text-[#3B2314] border-[#7A4B23]/40 hover:border-[#7A4B23]'
                    }`}
                  >
                    {preset.toLocaleString()} {currency}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="min-budget" className="block text-[11px] font-semibold text-[#6B4122] mb-1">
                    Min (optional)
                  </label>
                  <input
                    id="min-budget"
                    type="number"
                    min={0}
                    value={minBudget}
                    onChange={(e) => setMinBudget(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-[#7A4B23]/45 bg-[#F6E6C4] px-3 py-2 text-sm text-[#2B1609] focus:border-[#8F2724] focus:outline-none shadow-[inset_0_1px_4px_rgba(90,50,15,0.12)]"
                  />
                </div>
                <div>
                  <label htmlFor="max-budget" className="block text-[11px] font-semibold text-[#6B4122] mb-1">
                    Max budget *
                  </label>
                  <input
                    id="max-budget"
                    type="number"
                    min={1}
                    required
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    className="w-full rounded-lg border border-[#7A4B23]/45 bg-[#F6E6C4] px-3 py-2 text-sm font-bold text-[#2B1609] focus:border-[#8F2724] focus:outline-none shadow-[inset_0_1px_4px_rgba(90,50,15,0.12)]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="additional-details"
                className="block text-sm font-bold text-[#2B1609] mb-1.5"
              >
                Additional Information <span className="font-normal text-[#6B4122]">(optional)</span>
              </label>
              <textarea
                id="additional-details"
                rows={3}
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    submitForm();
                  }
                }}
                placeholder="They love photography, enjoy travelling and already own a good camera."
                className="w-full rounded-lg border border-[#7A4B23]/45 bg-[#F6E6C4]/90 px-4 py-2.5 text-sm text-[#2B1609] placeholder-[#7A4B23]/55 focus:border-[#8F2724] focus:outline-none shadow-[inset_0_2px_5px_rgba(90,50,15,0.14)]"
              />
              <p className="mt-1 text-[11px] text-[#6B4122]">
                Press <kbd className="rounded bg-[#7A4B23]/15 px-1 py-0.5 font-mono text-[10px]">Enter</kbd> to summon the council (<kbd className="rounded bg-[#7A4B23]/15 px-1 py-0.5 font-mono text-[10px]">Shift+Enter</kbd> for a new line).
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-[#9E2B27] bg-[#9E2B27]/15 px-3.5 py-2.5 text-xs font-medium text-[#6E1A17]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#A62E2A] via-[#8F2724] to-[#6E1A17] px-7 py-3.5 text-sm font-bold tracking-wider text-[#FDFCF8] shadow-[0_10px_25px_rgba(110,26,23,0.45)] border-2 border-[#D8AC60] hover:brightness-110 transition-all hover:scale-[1.01] cursor-pointer"
            >
              <span>SUMMON THE ELF COUNCIL</span>
              <Sparkles className="h-4 w-4 text-[#D8AC60]" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
