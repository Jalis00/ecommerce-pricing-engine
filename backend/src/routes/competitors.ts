/**
 * Competitors Routes
 * Handles competitor-related endpoints
 */

import express, { Request, Response } from 'express';
import { prisma } from '../db/prismaClient';
import { scrapeAllCompetitors } from '../services/scraperService';

const router = express.Router();

/**
 * GET /api/competitors
 * List all competitors
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const competitors = await prisma.competitor.findMany({
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      data: competitors,
    });
  } catch (error) {
    console.error('Error fetching competitors:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch competitors',
    });
  }
});

/**
 * GET /api/competitors/:id
 * Get a single competitor
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const competitor = await prisma.competitor.findUnique({
      where: { id },
      include: {
        prices: {
          orderBy: { scrapedAt: 'desc' },
          take: 100,
        },
      },
    });

    if (!competitor) {
      return res.status(404).json({
        success: false,
        error: 'Competitor not found',
      });
    }

    return res.json({
      success: true,
      data: competitor,
    });
  } catch (error) {
    console.error('Error fetching competitor:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch competitor',
    });
  }
});

/**
 * POST /api/competitors
 * Add a new competitor
 * 
 * Body: {
 *   name: string,
 *   url: string,
 *   active?: boolean
 * }
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, url, active } = req.body;

    // Validation
    if (!name || !url) {
      return res.status(400).json({
        success: false,
        error: 'Name and URL are required',
      });
    }

    const competitor = await prisma.competitor.create({
      data: {
        name,
        url,
        active: active !== undefined ? active : true,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Competitor added successfully',
      data: competitor,
    });
  } catch (error) {
    console.error('Error creating competitor:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create competitor',
    });
  }
});

/**
 * PUT /api/competitors/:id
 * Update a competitor
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, url, active } = req.body;

    const competitor = await prisma.competitor.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(url && { url }),
        ...(active !== undefined && { active }),
      },
    });

    res.json({
      success: true,
      message: 'Competitor updated successfully',
      data: competitor,
    });
  } catch (error) {
    console.error('Error updating competitor:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update competitor',
    });
  }
});

/**
 * DELETE /api/competitors/:id
 * Delete a competitor
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.competitor.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Competitor deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting competitor:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete competitor',
    });
  }
});

/**
 * POST /api/scrape
 * Trigger scraping of all active competitors
 */
router.post('/scrape', async (_req: Request, res: Response) => {
  try {
    const results = await scrapeAllCompetitors();

    res.json({
      success: true,
      message: 'Scraping completed',
      data: results,
    });
  } catch (error) {
    console.error('Error during scraping:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to complete scraping',
    });
  }
});

export default router;
