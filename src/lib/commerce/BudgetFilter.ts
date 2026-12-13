import { NormalizedProduct } from '@/types/council';

export interface BudgetFilterResult {
  withinBudget: NormalizedProduct[];
  overBudget: NormalizedProduct[];
  unpriced: NormalizedProduct[];
}

export function filterProductsByBudget(
  products: NormalizedProduct[],
  maxBudget: number,
  minBudget?: number
): BudgetFilterResult {
  const withinBudget: NormalizedProduct[] = [];
  const overBudget: NormalizedProduct[] = [];
  const unpriced: NormalizedProduct[] = [];

  for (const product of products) {
    if (!product.price || !Number.isFinite(product.price.amount)) {
      unpriced.push(product);
      continue;
    }

    const amt = product.price.amount;
    if (amt > maxBudget) {
      overBudget.push(product);
    } else if (minBudget !== undefined && minBudget > 0 && amt < minBudget) {
      // Below preferred min, still usable if nothing else fits, but keep separate or check
      withinBudget.push(product);
    } else {
      withinBudget.push(product);
    }
  }

  return { withinBudget, overBudget, unpriced };
}
