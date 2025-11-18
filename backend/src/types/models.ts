/**
 * Core TypeScript interfaces and types for the AWAI Pricing Engine
 * These complement the Prisma-generated types with additional DTOs and service types
 */

// ============================================================================
// Product Types
// ============================================================================

export interface ProductDTO {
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
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductWithPricing extends ProductDTO {
  competitorPrices: CompetitorPriceDTO[];
  latestSuggestion?: AwaiSuggestionDTO;
  priceHistory?: PriceHistoryDTO[];
}

// ============================================================================
// Competitor Types
// ============================================================================

export interface CompetitorDTO {
  id: string;
  name: string;
  url: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompetitorPriceDTO {
  id: string;
  productId: string;
  competitorId: string;
  competitorName?: string;
  price: number;
  currency: string;
  inStock: boolean;
  productUrl?: string;
  scrapedAt: Date;
}

// ============================================================================
// Price History Types
// ============================================================================

export type PriceChangeReason = 
  | 'AWAI_SUGGESTION'
  | 'MANUAL'
  | 'COMPETITOR_MATCH'
  | 'AUTOMATED_RULE'
  | 'SEASONAL_ADJUSTMENT'
  | 'INVENTORY_BASED';

export interface PriceHistoryDTO {
  id: string;
  productId: string;
  oldPrice: number;
  newPrice: number;
  reason: string;
  changedBy?: string;
  metadata?: any;
  changedAt: Date;
}

// ============================================================================
// AWAI Suggestion Types
// ============================================================================

export interface AwaiSuggestionDTO {
  id: string;
  productId: string;
  suggestedPrice: number;
  confidence?: number;
  explanation: string;
  expectedRevenue?: number;
  expectedProfit?: number;
  competitorAvg?: number;
  applied: boolean;
  appliedAt?: Date;
  createdAt: Date;
}

// ============================================================================
// AWAI API Types (for ai-pricing module)
// ============================================================================

export interface PricingPayload {
  products: Array<{
    id: string;
    sku: string;
    name: string;
    currentPrice: number;
    minPrice: number;
    maxPrice: number;
    category?: string;
    competitorPrices: Array<{
      competitor: string;
      price: number;
      inStock: boolean;
    }>;
    historicalPrices?: Array<{
      date: Date;
      price: number;
      revenue?: number;
    }>;
  }>;
  marketContext?: {
    season?: string;
    economicIndicators?: any;
    targetMargin?: number;
  };
}

export interface PricingSuggestion {
  productId: string;
  sku: string;
  suggestedPrice: number;
  confidence: number;
  explanation: string;
  expectedRevenue?: number;
  expectedProfit?: number;
  priceChange: number;
  priceChangePercent: number;
  reasoning: {
    competitorAnalysis?: string;
    marketPosition?: string;
    demandForecast?: string;
  };
}

// ============================================================================
// Scraper Types
// ============================================================================

export interface ScrapeResult {
  success: boolean;
  competitor: string;
  productsScraped: number;
  errors: string[];
  scrapedAt: Date;
}

export interface ScraperConfig {
  competitorId: string;
  baseUrl: string;
  selectors: {
    price: string;
    title?: string;
    availability?: string;
  };
  rateLimit?: number; // Milliseconds between requests
}

// ============================================================================
// Store Integration Types
// ============================================================================

export interface StoreUpdateResult {
  success: boolean;
  productId: string;
  externalId?: string; // Shopify/WooCommerce product ID
  oldPrice: number;
  newPrice: number;
  message?: string;
  error?: string;
}

export enum StoreProvider {
  SHOPIFY = 'SHOPIFY',
  WOOCOMMERCE = 'WOOCOMMERCE',
  MOCK = 'MOCK'
}

// ============================================================================
// API Request/Response Types
// ============================================================================

export interface ApplyPriceRequest {
  newPrice: number;
  source: 'AWAI' | 'MANUAL';
  reason?: string;
  metadata?: any;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================================================
// Configuration Types
// ============================================================================

export interface AppConfig {
  port: number;
  nodeEnv: string;
  databaseUrl: string;
  awai: {
    apiKey: string;
    apiUrl: string;
  };
  store: {
    provider: StoreProvider;
    config: Record<string, any>;
  };
}
