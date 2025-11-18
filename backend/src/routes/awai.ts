/**
 * AWAI Routes
 * Handles AI pricing suggestion endpoints
 */

import express, { Request, Response } from 'express';
import { prisma } from '../db/prismaClient';
import {
  generatePricingSuggestions,
  applySuggestion,
  getLatestSuggestion,
  getUnappliedSuggestions,
} from '../services/pricingService';
import { getAwaiApiStatus } from '../integrations/awaiClient';

const router = express.Router();

/**
 * GET /api/awai/status
 * Check AWAI API integration status
 */
router.get('/status', async (_req: Request, res: Response) => {
  try {
    const status = await getAwaiApiStatus();

    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    console.error('Error checking AWAI status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check AWAI status',
    });
  }
});

/**
 * POST /api/awai/suggest-prices
 * Generate new pricing suggestions for all products
 */
router.post('/suggest-prices', async (_req: Request, res: Response) => {
  try {
    const suggestions = await generatePricingSuggestions();

    res.json({
      success: true,
      message: `Generated ${suggestions.length} pricing suggestions`,
      data: suggestions,
    });
  } catch (error) {
    console.error('Error generating suggestions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate pricing suggestions',
    });
  }
});

/**
 * GET /api/awai/suggestions
 * Get all unapplied suggestions
 */
router.get('/suggestions', async (_req: Request, res: Response) => {
  try {
    const suggestions = await getUnappliedSuggestions();

    res.json({
      success: true,
      data: suggestions,
    });
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch suggestions',
    });
  }
});

/**
 * GET /api/awai/suggestions/:productId
 * Get latest suggestion for a specific product
 */
router.get('/suggestions/:productId', async (req: Request, res: Response) => {
  try {
    const { productId } = req.params;

    const suggestion = await getLatestSuggestion(productId);

    if (!suggestion) {
      return res.status(404).json({
        success: false,
        error: 'No suggestion found for this product',
      });
    }

    return res.json({
      success: true,
      data: suggestion,
    });
  } catch (error) {
    console.error('Error fetching suggestion:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch suggestion',
    });
  }
});

/**
 * POST /api/awai/suggestions/:id/apply
 * Apply a specific AWAI suggestion
 */
router.post('/suggestions/:id/apply', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await applySuggestion(id, 'USER');

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.message,
      });
    }

    return res.json({
      success: true,
      message: result.message,
      data: {
        priceHistory: result.priceHistory,
        storeUpdate: result.storeUpdate,
      },
    });
  } catch (error) {
    console.error('Error applying suggestion:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to apply suggestion',
    });
  }
});

/**
 * GET /api/awai/history
 * Get history of all AWAI suggestions
 */
router.get('/history', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;

    const history = await prisma.awaiSuggestion.findMany({
      include: {
        product: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error('Error fetching AWAI history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch AWAI history',
    });
  }
});

export default router;
