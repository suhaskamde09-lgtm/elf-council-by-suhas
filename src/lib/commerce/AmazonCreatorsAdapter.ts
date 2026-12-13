import {
  ProductSearchProvider,
  ProductSearchQuery,
  ProductSearchResult,
} from '@/lib/commerce/ProductSearchProvider';
import {
  buildAmazonSearchUrl,
  normalizeAmazonCreatorsItem,
} from '@/lib/commerce/ProductNormalizer';

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

const DEFAULT_TOKEN_URL = 'https://api.amazon.co.uk/auth/o2/token'; // EU/India region per Creators API docs
const DEFAULT_API_URL = 'https://creatorsapi.amazon/catalog/v1/searchItems';
const DEFAULT_SCOPE = 'creatorsapi::catalog:readonly';

export class AmazonCreatorsAdapter implements ProductSearchProvider {
  public readonly name = 'amazon.in';
  private tokenCache: CachedToken | null = null;

  private getConfig() {
    return {
      clientId: process.env.AMAZON_CREATORS_API_CLIENT_ID?.trim() || '',
      clientSecret: process.env.AMAZON_CREATORS_API_CLIENT_SECRET?.trim() || '',
      associateTag: process.env.AMAZON_ASSOCIATE_TAG?.trim() || '',
      tokenUrl: process.env.AMAZON_CREATORS_API_TOKEN_URL?.trim() || DEFAULT_TOKEN_URL,
      apiUrl: process.env.AMAZON_CREATORS_API_URL?.trim() || DEFAULT_API_URL,
      scope: process.env.AMAZON_CREATORS_API_SCOPE?.trim() || DEFAULT_SCOPE,
    };
  }

  public isConfigured(): boolean {
    const cfg = this.getConfig();
    return Boolean(cfg.clientId && cfg.clientSecret && cfg.associateTag);
  }

  private async getAccessToken(): Promise<string> {
    const now = Date.now();
    if (this.tokenCache && this.tokenCache.expiresAtMs > now + 60_000) {
      return this.tokenCache.accessToken;
    }

    const cfg = this.getConfig();
    const res = await fetch(cfg.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        grant_type: 'client_credentials',
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        scope: cfg.scope,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`LwA token request failed (${res.status}): ${errText.slice(0, 160)}`);
    }

    const data = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
    };

    if (!data.access_token) {
      throw new Error('LwA response did not include an access_token.');
    }

    const expiresInSec = typeof data.expires_in === 'number' ? data.expires_in : 3600;
    this.tokenCache = {
      accessToken: data.access_token,
      expiresAtMs: now + expiresInSec * 1000,
    };
    return data.access_token;
  }

  public async searchProducts(
    query: ProductSearchQuery
  ): Promise<ProductSearchResult> {
    const retrievedAt = new Date().toISOString();
    const cfg = this.getConfig();
    const marketplace = query.marketplace || 'www.amazon.in';

    if (!this.isConfigured()) {
      return {
        providerName: this.name,
        isLive: false,
        products: [],
        error: 'Amazon Creators API credentials are not configured.',
        retrievedAt,
      };
    }

    try {
      const token = await this.getAccessToken();
      const res = await fetch(cfg.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'x-marketplace': marketplace,
        },
        body: JSON.stringify({
          keywords: query.keywords,
          searchIndex: 'All',
          itemCount: Math.min(10, Math.max(1, query.itemCount ?? 5)),
          itemPage: 1,
          partnerTag: cfg.associateTag,
          marketplace,
          resources: [
            'itemInfo.title',
            'itemInfo.byLineInfo',
            'itemInfo.features',
            'images.primary.large',
            'images.primary.medium',
            'offersV2.listings.price',
            'offersV2.listings.availability',
            'customerReviews.starRating',
            'customerReviews.count',
          ],
        }),
      });

      if (res.status === 429) {
        return {
          providerName: this.name,
          isLive: false,
          products: [],
          error: 'Amazon Creators API rate limit reached. Please try again shortly.',
          retrievedAt,
        };
      }

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        return {
          providerName: this.name,
          isLive: false,
          products: [],
          error: `Amazon Creators API error (${res.status}): ${errBody.slice(0, 180)}`,
          retrievedAt,
        };
      }

      const json = (await res.json()) as {
        searchResult?: { items?: unknown[] };
        itemsResult?: { items?: unknown[] };
      };

      const rawItems =
        json.searchResult?.items ?? json.itemsResult?.items ?? [];

      const searchUrl = buildAmazonSearchUrl(query.keywords, cfg.associateTag);
      const products = rawItems
        .map((item) =>
          normalizeAmazonCreatorsItem(item, {
            retrievedAt,
            fallbackSearchUrl: searchUrl,
            defaultCurrency: query.currency || 'INR',
          })
        )
        .filter((p): p is NonNullable<typeof p> => p !== null);

      return {
        providerName: this.name,
        isLive: true,
        products,
        retrievedAt,
      };
    } catch (err) {
      return {
        providerName: this.name,
        isLive: false,
        products: [],
        error: err instanceof Error ? err.message : 'Amazon Creators API request failed.',
        retrievedAt,
      };
    }
  }
}
