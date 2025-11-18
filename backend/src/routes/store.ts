/**
 * Store Integration Routes
 * Endpoints for syncing products from user's store
 */

import express, { Request, Response } from 'express';
import { syncProductsFromStore } from '../services/storeService';

const router = express.Router();

/**
 * POST /api/store/sync
 * Sync products from user's store URL
 * 
 * Body: {
 *   storeUrl: string
 * }
 */
router.post('/sync', async (req: Request, res: Response) => {
  try {
    const { storeUrl } = req.body;

    if (!storeUrl) {
      return res.status(400).json({
        success: false,
        error: 'Store URL is required',
      });
    }

    const result = await syncProductsFromStore(storeUrl);

    return res.json({
      success: true,
      message: `Synced ${result.syncedCount} products from store`,
      data: result,
    });
  } catch (error: any) {
    console.error('Error syncing store:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to sync store products',
    });
  }
});

/**
 * GET /api/store/products
 * Get all synced products from user's store
 */
router.get('/products', async (req: Request, res: Response) => {
  try {
    const { prisma } = await import('../db/prismaClient');
    const products = await prisma.product.findMany({
      where: { active: true },
      orderBy: { name: 'asc' },
    });

    return res.json({
      success: true,
      data: products,
    });
  } catch (error: any) {
    console.error('Error fetching store products:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch store products',
    });
  }
});

export default router;
