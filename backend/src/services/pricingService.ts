/**
 * Pricing Service
 * Orchestrates pricing decisions using AWAI and business rules
 */

import { prisma } from '../db/prismaClient';
import { generatePriceSuggestionsFromDb } from '../integrations/pricingStrategy';
import { PricingSuggestion, AwaiSuggestionDTO } from '../types/models';
import { updateProductPrice } from './storeService';

/**
 * Generate new pricing suggestions using AWAI
 */
export async function generatePricingSuggestions(): Promise<PricingSuggestion[]> {
  console.log('🤖 Generating AWAI pricing suggestions...');

  // Call AWAI integration layer
  const suggestions = await generatePriceSuggestionsFromDb();

  // Save suggestions to database
  for (const suggestion of suggestions) {
      await prisma.awaiSuggestion.create({
      data: {
        productId: suggestion.productId,
        suggestedPrice: suggestion.suggestedPrice,
        confidence: suggestion.confidence ?? null,
        explanation: suggestion.explanation,
        expectedRevenue: suggestion.expectedRevenue ?? null,
        expectedProfit: suggestion.expectedProfit ?? null,
        competitorAvg: suggestion.priceChange !== 0 ? suggestion.suggestedPrice / (1 + suggestion.priceChange / 100) : null,
        applied: false,
      },
    });
  }

  console.log(`✅ Generated ${suggestions.length} pricing suggestions`);
  return suggestions;
}

/**
 * Apply a pricing suggestion to a product
 */
export async function applySuggestion(
  suggestionId: string,
  appliedBy: string = 'SYSTEM'
): Promise<{
  success: boolean;
  message: string;
  priceHistory?: any;
  storeUpdate?: any;
}> {
  // Get the suggestion
  const suggestion = await prisma.awaiSuggestion.findUnique({
    where: { id: suggestionId },
    include: { product: true },
  });

  if (!suggestion) {
    return {
      success: false,
      message: 'Suggestion not found',
    };
  }

  if (suggestion.applied) {
    return {
      success: false,
      message: 'Suggestion already applied',
    };
  }

  const product = suggestion.product;
  const oldPrice = product.currentPrice;
  const newPrice = suggestion.suggestedPrice;

  // Validate price is within bounds
  if (newPrice < product.minPrice || newPrice > product.maxPrice) {
    return {
      success: false,
      message: `Suggested price ${newPrice} is outside acceptable range [${product.minPrice}, ${product.maxPrice}]`,
    };
  }

  try {
    // Update product price in database
    await prisma.product.update({
      where: { id: product.id },
      data: { currentPrice: newPrice },
    });

    // Create price history entry
    const priceHistory = await prisma.priceHistory.create({
      data: {
        productId: product.id,
        oldPrice,
        newPrice,
        reason: 'AWAI_SUGGESTION',
        changedBy: appliedBy,
        metadata: JSON.stringify({
          suggestionId,
          confidence: suggestion.confidence,
          explanation: suggestion.explanation,
        }),
      },
    });

    // Mark suggestion as applied
    await prisma.awaiSuggestion.update({
      where: { id: suggestionId },
      data: {
        applied: true,
        appliedAt: new Date(),
      },
    });

    // Update price in connected store
    const storeUpdate = await updateProductPrice(
      product.id,
      product.sku,
      newPrice,
      oldPrice
    );

    return {
      success: true,
      message: `Price updated from ${oldPrice.toFixed(2)} to ${newPrice.toFixed(2)}`,
      priceHistory,
      storeUpdate,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Apply a manual price change
 */
export async function applyManualPrice(
  productId: string,
  newPrice: number,
  reason: string = 'MANUAL',
  changedBy: string = 'USER'
): Promise<{
  success: boolean;
  message: string;
  priceHistory?: any;
  storeUpdate?: any;
}> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    return {
      success: false,
      message: 'Product not found',
    };
  }

  const oldPrice = product.currentPrice;

  // Validate price is within bounds
  if (newPrice < product.minPrice || newPrice > product.maxPrice) {
    return {
      success: false,
      message: `Price ${newPrice} is outside acceptable range [${product.minPrice}, ${product.maxPrice}]`,
    };
  }

  try {
    // Update product price
    await prisma.product.update({
      where: { id: productId },
      data: { currentPrice: newPrice },
    });

    // Create price history entry
    const priceHistory = await prisma.priceHistory.create({
      data: {
        productId,
        oldPrice,
        newPrice,
        reason,
        changedBy,
      },
    });

    // Update price in store
    const storeUpdate = await updateProductPrice(
      product.id,
      product.sku,
      newPrice,
      oldPrice
    );

    return {
      success: true,
      message: `Price updated from ${oldPrice.toFixed(2)} to ${newPrice.toFixed(2)}`,
      priceHistory,
      storeUpdate,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get latest suggestion for a product
 */
export async function getLatestSuggestion(
  productId: string
): Promise<AwaiSuggestionDTO | null> {
  const suggestion = await prisma.awaiSuggestion.findFirst({
    where: { productId },
    orderBy: { createdAt: 'desc' },
  });

  return suggestion ? {
    ...suggestion,
    confidence: suggestion.confidence ?? undefined,
    expectedRevenue: suggestion.expectedRevenue ?? undefined,
    expectedProfit: suggestion.expectedProfit ?? undefined,
    competitorAvg: suggestion.competitorAvg ?? undefined,
    appliedAt: suggestion.appliedAt ?? undefined,
  } as AwaiSuggestionDTO : null;
}

/**
 * Get all unapplied suggestions
 */
export async function getUnappliedSuggestions(): Promise<AwaiSuggestionDTO[]> {
  const suggestions = await prisma.awaiSuggestion.findMany({
    where: { applied: false },
    include: { product: true },
    orderBy: { createdAt: 'desc' },
  });
  
  return suggestions.map(s => ({
    ...s,
    confidence: s.confidence ?? undefined,
    expectedRevenue: s.expectedRevenue ?? undefined,
    expectedProfit: s.expectedProfit ?? undefined,
    competitorAvg: s.competitorAvg ?? undefined,
    appliedAt: s.appliedAt ?? undefined,
  })) as AwaiSuggestionDTO[];
}

/**
 * Calculate pricing analytics for a product
 */
export async function getProductPricingAnalytics(productId: string) {
  const [product, competitorPrices, priceHistory, suggestions] = await Promise.all([
    prisma.product.findUnique({ where: { id: productId } }),
    prisma.competitorPrice.findMany({
      where: { productId },
      include: { competitor: true },
      orderBy: { scrapedAt: 'desc' },
      take: 10,
    }),
    prisma.priceHistory.findMany({
      where: { productId },
      orderBy: { changedAt: 'desc' },
      take: 10,
    }),
    prisma.awaiSuggestion.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  if (!product) {
    return null;
  }

  // Calculate competitor statistics
  const activePrices = competitorPrices.filter((p: any) => p.inStock);
  const avgCompetitorPrice =
    activePrices.length > 0
      ? activePrices.reduce((sum: number, p: any) => sum + p.price, 0) / activePrices.length
      : 0;
  const minCompetitorPrice =
    activePrices.length > 0 ? Math.min(...activePrices.map((p: any) => p.price)) : 0;
  const maxCompetitorPrice =
    activePrices.length > 0 ? Math.max(...activePrices.map((p: any) => p.price)) : 0;

  return {
    product,
    currentPrice: product.currentPrice,
    competitorAnalysis: {
      average: avgCompetitorPrice,
      min: minCompetitorPrice,
      max: maxCompetitorPrice,
      ourPosition: avgCompetitorPrice > 0 ? (product.currentPrice / avgCompetitorPrice - 1) * 100 : 0,
      competitorCount: activePrices.length,
    },
    recentPrices: competitorPrices,
    priceHistory,
    suggestions,
    latestSuggestion: suggestions[0] || null,
  };
}
