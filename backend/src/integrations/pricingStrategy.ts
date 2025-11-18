/**
 * Pricing Strategy
 * Orchestrates the pricing decision process
 * Reads data from database, calls AWAI, and formats suggestions
 */

import { requestPricingSuggestions } from './awaiClient';
import { PricingPayload, PricingSuggestion } from '../types/models';
import { prisma } from '../db/prismaClient';

/**
 * Generate pricing suggestions from current database state
 * This is the main entry point for the pricing engine
 */
export async function generatePriceSuggestionsFromDb(): Promise<PricingSuggestion[]> {
  console.log('📊 Building pricing payload from database...');

  // 1. Fetch all active products
  const products = await prisma.product.findMany({
    where: { active: true },
    include: {
      competitorPrices: {
        include: {
          competitor: true,
        },
        orderBy: {
          scrapedAt: 'desc',
        },
      },
      priceHistory: {
        orderBy: {
          changedAt: 'desc',
        },
        take: 30, // Last 30 price changes
      },
    },
  });

  if (products.length === 0) {
    console.log('⚠️  No active products found');
    return [];
  }

  // 2. Build payload for AWAI
  const payload: PricingPayload = {
    products: products.map((product: any) => {
      // Get latest price from each competitor
      const competitorMap = new Map();
      for (const cp of product.competitorPrices) {
        if (!competitorMap.has(cp.competitorId)) {
          competitorMap.set(cp.competitorId, {
            competitor: cp.competitor.name,
            price: cp.price,
            inStock: cp.inStock,
          });
        }
      }

      // Format historical prices
      const historicalPrices = product.priceHistory.map((ph: any) => ({
        date: ph.changedAt,
        price: ph.newPrice,
        revenue: undefined, // Would come from sales data in real system
      }));

      return {
        id: product.id,
        sku: product.sku,
        name: product.name,
        currentPrice: product.currentPrice,
        minPrice: product.minPrice,
        maxPrice: product.maxPrice,
        category: product.category || undefined,
        competitorPrices: Array.from(competitorMap.values()),
        historicalPrices: historicalPrices.length > 0 ? historicalPrices : undefined,
      };
    }),
    marketContext: {
      // Could include seasonal adjustments, economic indicators, etc.
      targetMargin: 0.3, // 30% target margin
    },
  };

  console.log(`   Payload contains ${payload.products.length} products`);

  // 3. Call AWAI
  const suggestions = await requestPricingSuggestions(payload);

  return suggestions;
}

/**
 * Generate suggestions for a specific product
 */
export async function generateSuggestionForProduct(
  productId: string
): Promise<PricingSuggestion | null> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      competitorPrices: {
        include: {
          competitor: true,
        },
        orderBy: {
          scrapedAt: 'desc',
        },
      },
    },
  });

  if (!product) {
    return null;
  }

  // Get latest price from each competitor
  const competitorMap = new Map();
  for (const cp of product.competitorPrices) {
    if (!competitorMap.has(cp.competitorId)) {
      competitorMap.set(cp.competitorId, {
        competitor: cp.competitor.name,
        price: cp.price,
        inStock: cp.inStock,
      });
    }
  }

  const payload: PricingPayload = {
    products: [
      {
        id: product.id,
        sku: product.sku,
        name: product.name,
        currentPrice: product.currentPrice,
        minPrice: product.minPrice,
        maxPrice: product.maxPrice,
        category: product.category || undefined,
        competitorPrices: Array.from(competitorMap.values()),
      },
    ],
  };

  const suggestions = await requestPricingSuggestions(payload);
  return suggestions[0] || null;
}

/**
 * Apply business rules to filter/adjust suggestions
 */
export function applyBusinessRules(
  suggestions: PricingSuggestion[],
  rules?: {
    maxPriceChangePercent?: number;
    minConfidence?: number;
    requireCompetitorData?: boolean;
  }
): PricingSuggestion[] {
  const defaultRules = {
    maxPriceChangePercent: 10, // Don't change price by more than 10%
    minConfidence: 0.6, // Require at least 60% confidence
    requireCompetitorData: true,
    ...rules,
  };

  return suggestions.filter((suggestion) => {
    // Check confidence
    if (suggestion.confidence < defaultRules.minConfidence) {
      console.log(
        `   Filtered ${suggestion.sku}: low confidence (${suggestion.confidence})`
      );
      return false;
    }

    // Check price change magnitude
    if (Math.abs(suggestion.priceChangePercent) > defaultRules.maxPriceChangePercent) {
      console.log(
        `   Filtered ${suggestion.sku}: large price change (${suggestion.priceChangePercent.toFixed(1)}%)`
      );
      return false;
    }

    return true;
  });
}

/**
 * Rank suggestions by priority
 * Higher priority = more important to apply
 */
export function rankSuggestionsByPriority(
  suggestions: PricingSuggestion[]
): PricingSuggestion[] {
  return suggestions.sort((a, b) => {
    // Priority score: confidence * abs(expected profit change)
    const scoreA = a.confidence * Math.abs(a.expectedProfit || 0);
    const scoreB = b.confidence * Math.abs(b.expectedProfit || 0);
    return scoreB - scoreA;
  });
}
