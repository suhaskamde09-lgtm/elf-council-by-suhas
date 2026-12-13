import { NormalizedProduct } from '@/types/council';

export interface ProductSearchQuery {
  keywords: string;
  marketplace: string; // e.g., 'www.amazon.in'
  currency: string; // e.g., 'INR'
  itemCount?: number;
}

export interface ProductSearchResult {
  providerName: string;
  isLive: boolean;
  products: NormalizedProduct[];
  error?: string;
  retrievedAt: string;
}

export interface ProductSearchProvider {
  readonly name: string;
  isConfigured(): boolean;
  searchProducts(query: ProductSearchQuery): Promise<ProductSearchResult>;
}
