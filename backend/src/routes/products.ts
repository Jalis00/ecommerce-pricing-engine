/**
 * Products Routes
 * Handles product-related endpoints
 */

import express, { Request, Response } from 'express';
import { prisma } from '../db/prismaClient';
import { applyManualPrice, getProductPricingAnalytics } from '../services/pricingService';
import { ApplyPriceRequest } from '../types/models';

const router = express.Router();

/**
 * GET /api/products
 * List all products
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      data: products,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products',
    });
  }
});

/**
 * GET /api/products/:id
 * Get a single product by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    return res.json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch product',
    });
  }
});

/**
 * GET /api/products/:id/prices
 * Get product with competitor prices and pricing analysis
 */
router.get('/:id/prices', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const analytics = await getProductPricingAnalytics(id);

    if (!analytics) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    return res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    console.error('Error fetching product prices:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch product prices',
    });
  }
});

/**
 * POST /api/products/:id/apply-price
 * Update product price (manual or from suggestion)
 * 
 * Body: {
 *   newPrice: number,
 *   source: 'AWAI' | 'MANUAL',
 *   reason?: string
 * }
 */
router.post('/:id/apply-price', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { newPrice, source }: ApplyPriceRequest = req.body;

    // Validation
    if (typeof newPrice !== 'number' || newPrice <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid price: must be a positive number',
      });
    }

    if (!['AWAI', 'MANUAL'].includes(source)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid source: must be "AWAI" or "MANUAL"',
      });
    }

    const result = await applyManualPrice(
      id,
      newPrice,
      source === 'AWAI' ? 'AWAI_SUGGESTION' : 'MANUAL',
      'USER'
    );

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
    console.error('Error applying price:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to apply price',
    });
  }
});

/**
 * GET /api/products/:id/history
 * Get price change history for a product
 */
router.get('/:id/history', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;

    const history = await prisma.priceHistory.findMany({
      where: { productId: id },
      orderBy: { changedAt: 'desc' },
      take: limit,
    });

    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error('Error fetching price history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch price history',
    });
  }
});

export default router;
