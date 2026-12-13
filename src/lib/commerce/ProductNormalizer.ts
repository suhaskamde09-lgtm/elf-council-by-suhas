import { NormalizedProduct } from '@/types/council';

export function buildAmazonSearchUrl(keywords: string, associateTag?: string): string {
  const url = new URL('https://www.amazon.in/s');
  url.searchParams.set('k', keywords.trim());
  if (associateTag && associateTag.trim()) {
    url.searchParams.set('tag', associateTag.trim());
  }
  return url.toString();
}

function isValidHttpUrl(val: unknown): val is string {
  if (typeof val !== 'string' || !val.trim()) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Normalizes a single item returned by the official Amazon Creators API
 * without inventing missing fields (missing price/image/rating/url stay null).
 */
export function normalizeAmazonCreatorsItem(
  raw: unknown,
  opts: {
    retrievedAt: string;
    fallbackSearchUrl: string;
    defaultCurrency: string;
  }
): NormalizedProduct | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;

  const asin = typeof r.asin === 'string' && r.asin.trim() ? r.asin.trim() : null;
  const itemInfo = (r.itemInfo ?? {}) as Record<string, unknown>;
  const titleObj = (itemInfo.title ?? {}) as Record<string, unknown>;
  const title =
    typeof titleObj.displayValue === 'string' && titleObj.displayValue.trim()
      ? titleObj.displayValue.trim()
      : null;

  if (!title) return null;

  const byLine = (itemInfo.byLineInfo ?? {}) as Record<string, unknown>;
  const brandObj = (byLine.brand ?? {}) as Record<string, unknown>;
  const brand =
    typeof brandObj.displayValue === 'string' && brandObj.displayValue.trim()
      ? brandObj.displayValue.trim()
      : null;

  const featuresObj = (itemInfo.features ?? {}) as Record<string, unknown>;
  const featureValues = Array.isArray(featuresObj.displayValues)
    ? featuresObj.displayValues.filter((v): v is string => typeof v === 'string')
    : [];
  const description = featureValues.length > 0 ? featureValues[0].slice(0, 180) : null;

  const images = (r.images ?? {}) as Record<string, unknown>;
  const primaryImg = (images.primary ?? {}) as Record<string, unknown>;
  const largeImg = (primaryImg.large ?? {}) as Record<string, unknown>;
  const mediumImg = (primaryImg.medium ?? {}) as Record<string, unknown>;
  const imageUrl = isValidHttpUrl(largeImg.url)
    ? largeImg.url
    : isValidHttpUrl(mediumImg.url)
      ? mediumImg.url
      : null;

  const productUrl = isValidHttpUrl(r.detailPageURL) ? r.detailPageURL : null;

  // OffersV2 (Creators API)
  const offersV2 = (r.offersV2 ?? {}) as Record<string, unknown>;
  const listings = Array.isArray(offersV2.listings) ? offersV2.listings : [];
  const primaryListing = (listings[0] ?? {}) as Record<string, unknown>;
  const priceObj = (primaryListing.price ?? {}) as Record<string, unknown>;
  const moneyObj = (priceObj.money ?? priceObj) as Record<string, unknown>;

  const rawAmount = Number(moneyObj.amount);
  const priceCurrency =
    typeof moneyObj.currency === 'string' && moneyObj.currency.trim()
      ? moneyObj.currency.trim()
      : opts.defaultCurrency;
  const price =
    Number.isFinite(rawAmount) && rawAmount > 0
      ? {
          amount: rawAmount,
          currency: priceCurrency,
          display:
            typeof priceObj.displayAmount === 'string'
              ? priceObj.displayAmount
              : undefined,
        }
      : null;

  const availObj = (primaryListing.availability ?? {}) as Record<string, unknown>;
  const availability =
    typeof availObj.message === 'string' && availObj.message.trim()
      ? availObj.message.trim()
      : typeof availObj.type === 'string' && availObj.type.trim()
        ? availObj.type.trim()
        : null;

  const reviewsObj = (r.customerReviews ?? {}) as Record<string, unknown>;
  const rawRating = Number(reviewsObj.starRating);
  const rating = Number.isFinite(rawRating) && rawRating > 0 ? rawRating : null;
  const rawCount = Number(reviewsObj.count);
  const reviewCount =
    Number.isFinite(rawCount) && rawCount >= 0 ? Math.round(rawCount) : null;

  return {
    id: asin ?? `amz-${Math.random().toString(36).slice(2, 9)}`,
    provider: 'amazon.in',
    asin,
    title,
    brand,
    description,
    imageUrl,
    productUrl,
    searchUrl: opts.fallbackSearchUrl,
    price,
    rating,
    reviewCount,
    availability,
    retrievedAt: opts.retrievedAt,
    isLiveProduct: true,
  };
}

/**
 * Builds a transparent, honest search-link-only placeholder when live
 * Amazon Creators API credentials are unavailable — never fabricates
 * product photos, prices, ASINs, or reviews.
 */
export function buildConceptSearchPlaceholder(opts: {
  id: string;
  conceptTitle: string;
  searchQuery: string;
  retrievedAt: string;
  associateTag?: string;
}): NormalizedProduct {
  return {
    id: opts.id,
    provider: 'amazon.in',
    asin: null,
    title: opts.conceptTitle,
    brand: null,
    description: 'Gift concept — click "Search on Amazon" to browse live Amazon.in listings.',
    imageUrl: null,
    productUrl: null,
    searchUrl: buildAmazonSearchUrl(opts.searchQuery, opts.associateTag),
    price: null,
    rating: null,
    reviewCount: null,
    availability: null,
    retrievedAt: opts.retrievedAt,
    isLiveProduct: false,
  };
}
