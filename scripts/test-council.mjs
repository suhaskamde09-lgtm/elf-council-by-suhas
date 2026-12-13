import assert from 'node:assert/strict';
import { normalizeAmazonCreatorsItem, buildConceptSearchPlaceholder } from '../src/lib/commerce/ProductNormalizer.ts';
import { filterProductsByBudget } from '../src/lib/commerce/BudgetFilter.ts';
import { evaluateProductCandidate } from '../src/lib/commerce/ProductEvaluator.ts';
import { runCouncilPipeline } from '../src/lib/commerce/CouncilPipeline.ts';

function makeMockProvider(itemsByKeyword) {
  return {
    name: 'amazon.in',
    isConfigured: () => true,
    async searchProducts(query) {
      const retrievedAt = new Date().toISOString();
      const raw = itemsByKeyword(query.keywords) ?? [];
      const products = raw
        .map((item) =>
          normalizeAmazonCreatorsItem(item, {
            retrievedAt,
            fallbackSearchUrl: `https://www.amazon.in/s?k=${encodeURIComponent(query.keywords)}`,
            defaultCurrency: query.currency,
          })
        )
        .filter(Boolean);
      return { providerName: 'amazon.in', isLive: true, products, retrievedAt };
    },
  };
}

// Case 1: Photography enthusiast with ₹4,000 budget (live mock)
{
  const provider = makeMockProvider((kw) => [
    {
      asin: 'B0TEST001',
      detailPageURL: 'https://www.amazon.in/dp/B0TEST001',
      itemInfo: {
        title: { displayValue: `Kodak Mini Shot (${kw})` },
        byLineInfo: { brand: { displayValue: 'Kodak' } },
        features: { displayValues: ['Portable photo printing'] },
      },
      images: { primary: { large: { url: 'https://m.media-amazon.com/images/I/test1.jpg' } } },
      offersV2: { listings: [{ price: { money: { amount: 3499, currency: 'INR' }, displayAmount: '₹3,499' } }] },
      customerReviews: { starRating: 4.5, count: 120 },
    },
    {
      asin: 'B0OVER001',
      detailPageURL: 'https://www.amazon.in/dp/B0OVER001',
      itemInfo: { title: { displayValue: 'Expensive Pro Printer' } },
      offersV2: { listings: [{ price: { money: { amount: 9500, currency: 'INR' } } }] },
    },
  ]);

  const res = await runCouncilPipeline(
    {
      name: 'Alex',
      ageGroup: 'Young adult',
      relationship: 'Friend',
      interests: ['Photography', 'Travel'],
      personality: ['Creative'],
      currency: 'INR',
      maxBudget: 4000,
    },
    provider
  );
  assert.equal(res.commerceMode, 'live_amazon');
  assert.ok(res.santa.winning_product.price.amount <= 4000);
  assert.equal(res.santa.noSuitableWithinBudget, false);
  assert.ok(res.elves.oliver.overBudgetAlternatives.some((p) => p.asin === 'B0OVER001'));
  console.log('PASS Case 1: Photography ₹4,000');
}

// Case 2 & 3: Book lover ₹1,000 & Gaming enthusiast ₹5,000
for (const [label, interests, maxBudget] of [
  ['Book lover ₹1,000', ['Books'], 1000],
  ['Gaming ₹5,000', ['Gaming'], 5000],
  ['Specific interests', ['Science', 'Cooking'], 2500],
  ['Extremely low budget', ['Books'], 100],
]) {
  const res = await runCouncilPipeline({
    ageGroup: 'Adult',
    relationship: 'Friend',
    interests,
    personality: ['Curious'],
    currency: 'INR',
    maxBudget,
  });
  assert.equal(res.commerceMode, 'search_links_only');
  assert.equal(res.elves.oliver.product.isLiveProduct, false);
  assert.ok(res.elves.oliver.product.imageUrl.startsWith('/demo-gifts/'));
  assert.ok(res.elves.oliver.product.searchUrl.startsWith('https://www.amazon.in/s?k='));
  console.log(`PASS ${label}`);
}

// Case 6: No suitable matching products (all over budget)
{
  const provider = makeMockProvider(() => [
    {
      asin: 'B0EXP1',
      detailPageURL: 'https://www.amazon.in/dp/B0EXP1',
      itemInfo: { title: { displayValue: 'Luxury Camera' } },
      offersV2: { listings: [{ price: { money: { amount: 45000, currency: 'INR' } } }] },
    },
  ]);
  const res = await runCouncilPipeline(
    {
      ageGroup: 'Adult',
      relationship: 'Partner',
      interests: ['Photography'],
      personality: ['Creative'],
      currency: 'INR',
      maxBudget: 1500,
    },
    provider
  );
  assert.equal(res.santa.noSuitableWithinBudget, true);
  assert.ok(res.santa.budgetAdvice.includes('1500'));
  console.log('PASS Case 6: All over budget -> Santa explains');
}

// Case 7: Amazon API unavailable
{
  const unavailableProvider = {
    name: 'amazon.in',
    isConfigured: () => false,
    async searchProducts() {
      throw new Error('Should not be called when unconfigured');
    },
  };
  const res = await runCouncilPipeline(
    {
      ageGroup: 'Teen',
      relationship: 'Sibling',
      interests: ['Gaming'],
      personality: ['Funny'],
      currency: 'INR',
      maxBudget: 2000,
    },
    unavailableProvider
  );
  assert.equal(res.commerceMode, 'search_links_only');
  assert.equal(res.santa.winning_product.productUrl, null);
  console.log('PASS Case 7: Amazon API unavailable');
}

// Case 8, 9, 10: Missing image, missing price, missing URL
{
  const norm = normalizeAmazonCreatorsItem(
    {
      asin: 'B0MISSING',
      itemInfo: { title: { displayValue: 'Minimalist Notebook' } },
    },
    {
      retrievedAt: new Date().toISOString(),
      fallbackSearchUrl: 'https://www.amazon.in/s?k=notebook',
      defaultCurrency: 'INR',
    }
  );
  assert.ok(norm);
  assert.equal(norm.imageUrl, null);
  assert.equal(norm.price, null);
  assert.equal(norm.productUrl, null);
  const filtered = filterProductsByBudget([norm], 1000);
  assert.equal(filtered.unpriced.length, 1);
  const ev = evaluateProductCandidate({
    product: norm,
    elf: 'oliver',
    input: {
      ageGroup: 'Adult',
      relationship: 'Colleague',
      interests: ['Books'],
      personality: ['Minimalist'],
      currency: 'INR',
      maxBudget: 1000,
    },
  });
  assert.equal(ev.factors.qualityEvidence.score, 7); // Missing rating is neutral, not penalized
  console.log('PASS Cases 8, 9, 10: Missing image, price, URL & neutral missing rating');
}

console.log('ALL 10 COMMERCE & DECISION ENGINE TESTS PASSED');
