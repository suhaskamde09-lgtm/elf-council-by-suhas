import {
  CouncilDebateResponse,
  ElfId,
  NormalizedProduct,
  ProductEvaluation,
  RecipientInput,
} from '@/types/council';
import { AmazonCreatorsAdapter } from '@/lib/commerce/AmazonCreatorsAdapter';
import { ProductSearchProvider } from '@/lib/commerce/ProductSearchProvider';
import { buildConceptSearchPlaceholder } from '@/lib/commerce/ProductNormalizer';
import { filterProductsByBudget } from '@/lib/commerce/BudgetFilter';
import { evaluateProductCandidate } from '@/lib/commerce/ProductEvaluator';
import { generateGiftConcepts } from '@/lib/commerce/GiftConceptGenerator';
import { generateElfDebate } from '@/lib/commerce/ElfDebateEngine';
import { decideSantaWinner } from '@/lib/commerce/SantaDecisionEngine';
import {
  pickRandomDemoGiftForElf,
  toNormalizedDemoProduct,
} from '@/lib/commerce/DemoCatalog';

export async function runCouncilPipeline(
  input: RecipientInput,
  provider: ProductSearchProvider = new AmazonCreatorsAdapter()
): Promise<CouncilDebateResponse> {
  const retrievedAt = new Date().toISOString();
  const associateTag = process.env.AMAZON_ASSOCIATE_TAG?.trim();
  const seed = Math.abs(input.variationSeed ?? Date.now());

  // 1. GiftConceptGenerator
  const conceptResult = await generateGiftConcepts(input);

  // 2. ProductSearchProvider (Amazon India via Creators API when configured)
  const canUseLiveCommerce = provider.isConfigured() && !input.forceDemo;
  const elves: ElfId[] = ['oliver', 'holly', 'jingles'];

  const searchResults = canUseLiveCommerce
    ? await Promise.all(
        elves.map((elf) =>
          provider.searchProducts({
            keywords: conceptResult.concepts[elf].searchQuery,
            marketplace: 'www.amazon.in',
            currency: input.currency,
            itemCount: 5,
          })
        )
      )
    : null;

  const chosenProducts = {} as Record<ElfId, NormalizedProduct>;
  const overBudgetMap = {} as Record<ElfId, NormalizedProduct[]>;
  const evaluations = {} as Record<ElfId, ProductEvaluation>;
  const rationales = {} as Record<ElfId, string>;

  let anyLiveProductsFound = false;
  let allOverBudget = true;
  let apiErrorNote: string | undefined;

  elves.forEach((elf, idx) => {
    const concept = conceptResult.concepts[elf];
    const res = searchResults?.[idx];
    rationales[elf] = concept.rationale;

    if (res?.error && !apiErrorNote) {
      apiErrorNote = res.error;
    }

    if (res && res.isLive && res.products.length > 0) {
      anyLiveProductsFound = true;
      const filtered = filterProductsByBudget(
        res.products,
        input.maxBudget,
        input.minBudget
      );

      if (filtered.withinBudget.length > 0) {
        allOverBudget = false;
        chosenProducts[elf] = filtered.withinBudget[0];
        overBudgetMap[elf] = filtered.overBudget.slice(0, 2);
      } else if (filtered.unpriced.length > 0) {
        allOverBudget = false;
        chosenProducts[elf] = filtered.unpriced[0];
        overBudgetMap[elf] = filtered.overBudget.slice(0, 2);
      } else {
        chosenProducts[elf] = buildConceptSearchPlaceholder({
          id: `${elf}-concept-${Date.now()}`,
          conceptTitle: concept.concept,
          searchQuery: concept.searchQuery,
          retrievedAt,
          associateTag,
        });
        overBudgetMap[elf] = filtered.overBudget.slice(0, 2);
      }
    } else {
      // Demo Catalog: randomized budget-matched gift from the 40-gift showcase (10 per character)
      const demoPick = pickRandomDemoGiftForElf({
        elf,
        interests: input.interests,
        maxBudget: input.maxBudget,
        minBudget: input.minBudget,
        seed,
      });
      chosenProducts[elf] = toNormalizedDemoProduct(
        demoPick.chosen,
        retrievedAt,
        associateTag
      );
      overBudgetMap[elf] = demoPick.overBudget.map((o) =>
        toNormalizedDemoProduct(o, retrievedAt, associateTag)
      );
      rationales[elf] = demoPick.chosen.description;
      if (demoPick.chosen.priceInr <= input.maxBudget) {
        allOverBudget = false;
      }
    }

    evaluations[elf] = evaluateProductCandidate({
      product: chosenProducts[elf],
      elf,
      input,
    });
  });

  // 3. ElfDebateEngine (grounded in retrieved or demo catalog products)
  const debateLines = await generateElfDebate({
    input,
    concepts: conceptResult.concepts,
    products: chosenProducts,
    evaluations,
  });

  // 4. SantaDecisionEngine (weighted evaluation + hard budget constraint)
  const santa = decideSantaWinner({
    input,
    concepts: conceptResult.concepts,
    products: chosenProducts,
    evaluations,
    anyLiveProductsFound,
    allOverBudget: anyLiveProductsFound && allOverBudget,
  });

  const commerceMode = anyLiveProductsFound ? 'live_amazon' : 'search_links_only';
  const commerceNotice = anyLiveProductsFound
    ? 'Live product details retrieved from Amazon.in Creators API. Prices and availability may change.'
    : apiErrorNote
      ? `Amazon Creators API unavailable (${apiErrorNote}) — showing randomized Demo Catalog picks with Amazon.in search links.`
      : 'Demo Catalog Mode (40 curated gifts, 10 per character) — randomized by budget with real Amazon.in search links.';

  return {
    mode: conceptResult.mode,
    commerceMode,
    commerceNotice,
    model: conceptResult.model,
    retrievedAt,
    recipient_summary: conceptResult.recipientSummary,
    budget: {
      currency: input.currency,
      minimum: input.minBudget,
      maximum: input.maxBudget,
    },
    elves: {
      oliver: {
        concept: chosenProducts.oliver.title,
        searchQuery: conceptResult.concepts.oliver.searchQuery,
        gift: chosenProducts.oliver.title,
        estimated_price: chosenProducts.oliver.price?.amount ?? null,
        reason: rationales.oliver,
        opening_statement: debateLines.oliver.opening_statement,
        rebuttal: debateLines.oliver.rebuttal,
        closing_remark: debateLines.oliver.closing_remark,
        product: chosenProducts.oliver,
        overBudgetAlternatives: overBudgetMap.oliver,
        evaluation: evaluations.oliver,
      },
      holly: {
        concept: chosenProducts.holly.title,
        searchQuery: conceptResult.concepts.holly.searchQuery,
        gift: chosenProducts.holly.title,
        estimated_price: chosenProducts.holly.price?.amount ?? null,
        reason: rationales.holly,
        opening_statement: debateLines.holly.opening_statement,
        rebuttal: debateLines.holly.rebuttal,
        closing_remark: debateLines.holly.closing_remark,
        product: chosenProducts.holly,
        overBudgetAlternatives: overBudgetMap.holly,
        evaluation: evaluations.holly,
      },
      jingles: {
        concept: chosenProducts.jingles.title,
        searchQuery: conceptResult.concepts.jingles.searchQuery,
        gift: chosenProducts.jingles.title,
        estimated_price: chosenProducts.jingles.price?.amount ?? null,
        reason: rationales.jingles,
        opening_statement: debateLines.jingles.opening_statement,
        rebuttal: debateLines.jingles.rebuttal,
        closing_remark: debateLines.jingles.closing_remark,
        product: chosenProducts.jingles,
        overBudgetAlternatives: overBudgetMap.jingles,
        evaluation: evaluations.jingles,
      },
    },
    santa,
  };
}
