import {
  ElfId,
  EvaluationWeights,
  NormalizedProduct,
  ProductEvaluation,
  RecipientInput,
} from '@/types/council';

export const DEFAULT_EVALUATION_WEIGHTS: EvaluationWeights = {
  relevance: 0.30,
  budget: 0.25,
  qualityEvidence: 0.15,
  practicality: 0.15,
  personalMeaning: 0.10,
  originality: 0.05,
};

function clamp10(n: number): number {
  return Math.max(1, Math.min(10, Math.round(n * 10) / 10));
}

export function evaluateProductCandidate(opts: {
  product: NormalizedProduct;
  elf: ElfId;
  input: RecipientInput;
  weights?: EvaluationWeights;
}): ProductEvaluation {
  const { product, elf, input } = opts;
  const w = opts.weights ?? DEFAULT_EVALUATION_WEIGHTS;

  // A. Recipient relevance (30%)
  const text = `${product.title} ${product.description ?? ''} ${product.brand ?? ''}`.toLowerCase();
  const matchedInterests = input.interests.filter((i) =>
    text.includes(i.toLowerCase())
  );
  const relevanceScore = clamp10(
    7.2 + Math.min(2.5, matchedInterests.length * 1.2)
  );
  const relevanceNote =
    matchedInterests.length > 0
      ? `Matches ${matchedInterests.join(', ')}.`
      : `Aligned with ${input.ageGroup.toLowerCase()} ${input.relationship.toLowerCase()} profile.`;

  // B. Budget compatibility (25%)
  let withinBudget = true;
  let budgetScore = 8.0;
  let budgetNote = 'Concept sized to your budget.';

  if (product.price && Number.isFinite(product.price.amount)) {
    const amt = product.price.amount;
    if (amt > input.maxBudget) {
      withinBudget = false;
      const overPct = ((amt - input.maxBudget) / input.maxBudget) * 100;
      budgetScore = clamp10(Math.max(1, 4 - overPct / 25));
      budgetNote = `Over budget (${amt} vs max ${input.maxBudget} ${input.currency}).`;
    } else {
      withinBudget = true;
      const utilization = amt / input.maxBudget;
      budgetScore = utilization >= 0.45 && utilization <= 0.95 ? 9.5 : 8.5;
      budgetNote = `Fits comfortably within ${input.maxBudget} ${input.currency} limit.`;
    }
  } else if (product.isLiveProduct) {
    budgetScore = 6.5;
    budgetNote = 'Current price unavailable from retailer; confirm on Amazon.';
  }

  // C. Product quality evidence (15%) — missing ratings/reviews are neutral (never penalized as bad)
  let qualityScore = 7.0;
  let qualityNote = 'No rating data provided; treated neutrally.';
  if (product.rating !== null) {
    // Balanced score from rating (4.0+ is solid); do not over-reward review count alone
    const ratingPart = Math.min(10, Math.max(4, product.rating * 2));
    const reviewBonus =
      product.reviewCount !== null && product.reviewCount >= 20 ? 0.5 : 0;
    qualityScore = clamp10(ratingPart + reviewBonus);
    qualityNote =
      product.reviewCount !== null
        ? `${product.rating.toFixed(1)}★ across ${product.reviewCount.toLocaleString()} reviews.`
        : `${product.rating.toFixed(1)}★ rating reported.`;
  } else if (product.brand) {
    qualityScore = 7.2;
    qualityNote = `Brand listed (${product.brand}); ratings unavailable.`;
  }

  // D/E/F. Practicality (15%), Personal Meaning (10%), Originality (5%)
  const practicalityScore =
    elf === 'oliver' ? 9.2 : elf === 'holly' ? 7.4 : 7.8;
  const personalMeaningScore =
    elf === 'holly' ? 9.4 : elf === 'oliver' ? 7.2 : 8.0;
  const originalityScore =
    elf === 'jingles' ? 9.5 : elf === 'holly' ? 8.0 : 7.0;

  const totalScore = Math.round(
    (relevanceScore * w.relevance +
      budgetScore * w.budget +
      qualityScore * w.qualityEvidence +
      practicalityScore * w.practicality +
      personalMeaningScore * w.personalMeaning +
      originalityScore * w.originality) *
      10
  );

  return {
    productId: product.id,
    elf,
    totalScore,
    withinBudget,
    factors: {
      relevance: { score: relevanceScore, weight: w.relevance, note: relevanceNote },
      budget: { score: budgetScore, weight: w.budget, note: budgetNote },
      qualityEvidence: {
        score: qualityScore,
        weight: w.qualityEvidence,
        note: qualityNote,
      },
      practicality: {
        score: practicalityScore,
        weight: w.practicality,
        note:
          elf === 'oliver'
            ? 'High everyday utility and durability focus.'
            : 'Practical for regular enjoyment.',
      },
      personalMeaning: {
        score: personalMeaningScore,
        weight: w.personalMeaning,
        note:
          elf === 'holly'
            ? 'Strong emotional resonance and keepsake value.'
            : 'Thoughtfully connected to recipient interests.',
      },
      originality: {
        score: originalityScore,
        weight: w.originality,
        note:
          elf === 'jingles'
            ? 'Unexpected, memorable surprise factor.'
            : 'Distinctive twist on a classic gift.',
      },
    },
  };
}
