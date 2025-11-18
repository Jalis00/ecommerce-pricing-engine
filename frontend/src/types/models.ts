/**
 * TypeScript models matching backend types
 */

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  currentPrice: number;
  minPrice: number;
  maxPrice: number;
  category?: string;
  imageUrl?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompetitorPrice {
  id: string;
  productId: string;
  competitorId: string;
  competitorName?: string;
  competitor?: {
    id: string;
    name: string;
    url: string;
  };
  price: number;
  currency: string;
  inStock: boolean;
  productUrl?: string;
  scrapedAt: string;
}

export interface Competitor {
  id: string;
  name: string;
  url: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PriceHistory {
  id: string;
  productId: string;
  oldPrice: number;
  newPrice: number;
  reason: string;
  changedBy?: string;
  metadata?: any;
  changedAt: string;
}

export interface AwaiSuggestion {
  id: string;
  productId: string;
  suggestedPrice: number;
  confidence?: number;
  explanation: string;
  expectedRevenue?: number;
  expectedProfit?: number;
  competitorAvg?: number;
  applied: boolean;
  appliedAt?: string;
  createdAt: string;
}

export interface ProductPricingAnalytics {
  product: Product;
  currentPrice: number;
  competitorAnalysis: {
    average: number;
    min: number;
    max: number;
    ourPosition: number;
    competitorCount: number;
  };
  recentPrices: CompetitorPrice[];
  priceHistory: PriceHistory[];
  suggestions: AwaiSuggestion[];
  latestSuggestion: AwaiSuggestion | null;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ScrapeResult {
  success: boolean;
  competitor: string;
  productsScraped: number;
  errors: string[];
  scrapedAt: string;
}
