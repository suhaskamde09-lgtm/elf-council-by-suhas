import {
  ElfId,
  NormalizedProduct,
  ProductEvaluation,
  RecipientInput,
  SantaDecision,
} from '@/types/council';
import { ElfGiftConcept } from '@/lib/commerce/GiftConceptGenerator';

export function decideSantaWinner(opts: {
  input: RecipientInput;
  concepts: Record<ElfId, ElfGiftConcept>;
  products: Record<ElfId, NormalizedProduct>;
  evaluations: Record<ElfId, ProductEvaluation>;
  anyLiveProductsFound: boolean;
  allOverBudget: boolean;
}): SantaDecision {
  const { input, products, evaluations, anyLiveProductsFound, allOverBudget } = opts;
  const elves: ElfId[] = ['oliver', 'holly', 'jingles'];

  // Hard budget constraint for Santa's primary selection when live prices exist
  const eligible = elves.filter((elf) => evaluations[elf].withinBudget);
  const ranked = (eligible.length > 0 ? eligible : elves).sort(
    (a, b) => evaluations[b].totalScore - evaluations[a].totalScore
  );

  const winningElf = ranked[0];
  const runnerUpElf = ranked[1] ?? elves.find((e) => e !== winningElf) ?? 'holly';

  const winProd = products[winningElf];
  const winEval = evaluations[winningElf];
  const runProd = products[runnerUpElf];

  const noSuitableWithinBudget = anyLiveProductsFound && allOverBudget;

  const elfNames: Record<ElfId, string> = {
    oliver: 'Oliver',
    holly: 'Holly',
    jingles: 'Jingles',
  };

  return {
    selected_gift: winProd.title,
    estimated_price: winProd.price?.amount ?? null,
    winning_elf: winningElf,
    winning_product: winProd,
    evaluation: winEval,
    noSuitableWithinBudget,
    budgetAdvice: noSuitableWithinBudget
      ? `All live Amazon.in results exceeded your ${input.maxBudget} ${input.currency} limit. Consider raising your budget or exploring the more affordable gift concepts below.`
      : undefined,
    reason: noSuitableWithinBudget
      ? `No live Amazon.in product fit within ${input.maxBudget} ${input.currency}; showing the closest concept from ${elfNames[winningElf]}.`
      : `Selected ${elfNames[winningElf]}'s pick (${winEval.totalScore}/100 weighted score) as the strongest balance for ${input.interests.slice(0, 2).join(' & ')}.`,
    why_it_won: noSuitableWithinBudget
      ? `While Oliver, Holly, and Jingles found great ideas, live listings exceeded ${input.maxBudget} ${input.currency}. I've highlighted the closest match and search link so you can compare affordable options.`
      : `Oliver's practicality (${evaluations.oliver.factors.practicality.score}/10), Holly's meaning (${evaluations.holly.factors.personalMeaning.score}/10), and Jingles' originality (${evaluations.jingles.factors.originality.score}/10) all weighed in—${elfNames[winningElf]}'s "${winProd.title}" scored highest overall (${winEval.totalScore}/100).`,
    how_it_matches: winEval.factors.relevance.note,
    how_it_fits_budget: winEval.factors.budget.note,
    runner_up: {
      gift: runProd.title,
      estimated_price: runProd.price?.amount ?? null,
      elf: runnerUpElf,
      note: `${elfNames[runnerUpElf]}'s runner-up (${evaluations[runnerUpElf].totalScore}/100) — ${evaluations[runnerUpElf].factors.relevance.note}`,
      product: runProd,
    },
    scores: {
      practicality: Math.round(winEval.factors.practicality.score),
      sentimental_value: Math.round(winEval.factors.personalMeaning.score),
      originality: Math.round(winEval.factors.originality.score),
      relevance: Math.round(winEval.factors.relevance.score),
      budget_compatibility: Math.round(winEval.factors.budget.score),
      quality_evidence: Math.round(winEval.factors.qualityEvidence.score),
    },
  };
}
