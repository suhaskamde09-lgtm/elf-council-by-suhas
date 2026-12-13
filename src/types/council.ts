export type AgeGroup = 'Child' | 'Teen' | 'Young adult' | 'Adult' | 'Older adult';

export type RelationshipType =
  | 'Friend'
  | 'Family'
  | 'Parent'
  | 'Sibling'
  | 'Partner'
  | 'Colleague'
  | 'Other';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD';

export type ElfId = 'oliver' | 'holly' | 'jingles';

export interface RecipientInput {
  name?: string;
  ageGroup: AgeGroup;
  relationship: RelationshipType;
  interests: string[];
  personality: string[];
  currency: CurrencyCode;
  minBudget?: number;
  maxBudget: number;
  additionalDetails?: string;
  variationSeed?: number;
  forceDemo?: boolean;
}

export interface NormalizedProduct {
  id: string;
  provider: 'amazon.in' | string;
  asin: string | null;
  title: string;
  brand: string | null;
  description: string | null;
  imageUrl: string | null;
  productUrl: string | null;
  searchUrl: string;
  price: {
    amount: number;
    currency: string;
    display?: string;
  } | null;
  rating: number | null;
  reviewCount: number | null;
  availability: string | null;
  retrievedAt: string;
  isLiveProduct: boolean;
}

export interface EvaluationWeights {
  relevance: number; // 0.30
  budget: number; // 0.25
  qualityEvidence: number; // 0.15
  practicality: number; // 0.15
  personalMeaning: number; // 0.10
  originality: number; // 0.05
}

export interface ProductEvaluation {
  productId: string;
  elf: ElfId;
  totalScore: number; // 0-100
  withinBudget: boolean;
  factors: {
    relevance: { score: number; weight: number; note: string };
    budget: { score: number; weight: number; note: string };
    qualityEvidence: { score: number; weight: number; note: string };
    practicality: { score: number; weight: number; note: string };
    personalMeaning: { score: number; weight: number; note: string };
    originality: { score: number; weight: number; note: string };
  };
}

export interface ElfProposal {
  concept: string;
  searchQuery: string;
  gift: string;
  estimated_price: number | null;
  reason: string;
  opening_statement: string;
  rebuttal: string;
  closing_remark: string;
  product: NormalizedProduct;
  overBudgetAlternatives: NormalizedProduct[];
  evaluation: ProductEvaluation;
}

export interface SantaDecision {
  selected_gift: string;
  estimated_price: number | null;
  winning_elf: ElfId;
  winning_product: NormalizedProduct;
  evaluation: ProductEvaluation;
  noSuitableWithinBudget: boolean;
  budgetAdvice?: string;
  reason: string;
  why_it_won: string;
  how_it_matches: string;
  how_it_fits_budget: string;
  runner_up: {
    gift: string;
    estimated_price: number | null;
    elf: ElfId;
    note: string;
    product: NormalizedProduct;
  };
  scores: {
    practicality: number;
    sentimental_value: number;
    originality: number;
    relevance: number;
    budget_compatibility: number;
    quality_evidence: number;
  };
}

export interface CouncilDebateResponse {
  mode: 'live' | 'demo';
  commerceMode: 'live_amazon' | 'search_links_only';
  commerceNotice: string;
  model: string;
  retrievedAt: string;
  recipient_summary: string;
  budget: {
    currency: CurrencyCode;
    minimum?: number;
    maximum: number;
  };
  elves: {
    oliver: ElfProposal;
    holly: ElfProposal;
    jingles: ElfProposal;
  };
  santa: SantaDecision;
}

export interface SavedGiftItem {
  id: string;
  savedAt: string;
  recipientSummary: string;
  currency: CurrencyCode;
  decision: SantaDecision;
}
