/**
 * Scraper Service
 * Handles web scraping of competitor prices
 * 
 * TODO: Implement real web scraping using Puppeteer/Playwright
 * Current implementation generates mock data for MVP
 */

import { prisma } from '../db/prismaClient';
import { ScrapeResult } from '../types/models';

/**
 * Get Swedish competitors for a specific niche
 */
function getCompetitorsForNiche(niche: string): Array<{ name: string; url: string }> {
  const competitorsByNiche: Record<string, Array<{ name: string; url: string }>> = {
    'gym-fitness': [
      { name: 'Gymgrossisten', url: 'https://www.gymgrossisten.com' },
      { name: 'Proteinfabriken', url: 'https://www.proteinfabriken.se' },
      { name: 'Gymonline', url: 'https://www.gymonline.se' },
    ],
    'fashion': [
      { name: 'Boozt', url: 'https://www.boozt.com' },
      { name: 'Nelly', url: 'https://nelly.com' },
      { name: 'Zalando', url: 'https://www.zalando.se' },
    ],
    'electronics': [
      { name: 'Elgiganten', url: 'https://www.elgiganten.se' },
      { name: 'MediaMarkt', url: 'https://www.mediamarkt.se' },
      { name: 'Webhallen', url: 'https://www.webhallen.com' },
    ],
    'home-garden': [
      { name: 'Jysk', url: 'https://jysk.se' },
      { name: 'Ikea', url: 'https://www.ikea.com/se' },
      { name: 'Hemtex', url: 'https://www.hemtex.se' },
    ],
    'beauty': [
      { name: 'Lyko', url: 'https://www.lyko.se' },
      { name: 'Kicks', url: 'https://www.kicks.se' },
      { name: 'Eleven', url: 'https://www.eleven.se' },
    ],
    'sports-outdoor': [
      { name: 'Stadium', url: 'https://www.stadium.se' },
      { name: 'XXL', url: 'https://www.xxl.se' },
      { name: 'Intersport', url: 'https://www.intersport.se' },
    ],
    'food-beverages': [
      { name: 'MatHem', url: 'https://www.mathem.se' },
      { name: 'Willys', url: 'https://www.willys.se' },
      { name: 'Coop', url: 'https://www.coop.se' },
    ],
  };
  
  return competitorsByNiche[niche] || [
    { name: 'Konkurrent 1', url: 'https://example1.se' },
    { name: 'Konkurrent 2', url: 'https://example2.se' },
    { name: 'Konkurrent 3', url: 'https://example3.se' },
  ];
}

/**
 * Auto-create competitors based on product categories
 */
async function autoCreateCompetitors(): Promise<void> {
  // Get all unique product categories
  const products = await prisma.product.findMany({
    select: { category: true },
  });
  
  const categories = [...new Set(products.map(p => p.category).filter(c => c !== null))];
  
  for (const category of categories) {
    const niche = detectNicheFromCategory(category || 'general');
    const competitors = getCompetitorsForNiche(niche);
    
    for (const comp of competitors) {
      // Check if competitor already exists
      const existing = await prisma.competitor.findFirst({
        where: { 
          OR: [
            { name: comp.name },
            { url: comp.url }
          ]
        },
      });
      
      if (!existing) {
        await prisma.competitor.create({
          data: {
            name: comp.name,
            url: comp.url,
            active: true,
          },
        });
        console.log(`  ✅ Created competitor: ${comp.name}`);
      }
    }
  }
}

/**
 * Detect niche from product category
 */
function detectNicheFromCategory(category: string): string {
  const cat = category.toLowerCase();
  
  if (cat.includes('kosttillskott') || cat.includes('träning') || cat.includes('protein')) {
    return 'gym-fitness';
  }
  if (cat.includes('kläder') || cat.includes('mode') || cat.includes('skor')) {
    return 'fashion';
  }
  if (cat.includes('elektronik') || cat.includes('ljud') || cat.includes('dator')) {
    return 'electronics';
  }
  if (cat.includes('hem') || cat.includes('möbel') || cat.includes('inredning')) {
    return 'home-garden';
  }
  if (cat.includes('skönhet') || cat.includes('hudvård') || cat.includes('makeup')) {
    return 'beauty';
  }
  if (cat.includes('sport') || cat.includes('friluft') || cat.includes('camping')) {
    return 'sports-outdoor';
  }
  if (cat.includes('mat') || cat.includes('livsmedel')) {
    return 'food-beverages';
  }
  
  return 'general';
}

/**
 * Scrape all active competitors for current product prices
 */
export async function scrapeAllCompetitors(): Promise<ScrapeResult[]> {
  console.log('🕷️  Starting competitor price scraping...');

  // Auto-create competitors based on product categories if none exist
  const existingCompetitors = await prisma.competitor.count();
  if (existingCompetitors === 0) {
    console.log('  No competitors found, auto-creating based on your products...');
    await autoCreateCompetitors();
  }

  const competitors = await prisma.competitor.findMany({
    where: { active: true },
  });

  if (competitors.length === 0) {
    console.log('  No competitors or products found. Add products first.');
    return [];
  }

  const products = await prisma.product.findMany({
    where: { active: true },
  });

  const results: ScrapeResult[] = [];

  for (const competitor of competitors) {
    try {
      console.log(`  Scraping ${competitor.name}...`);
      const result = await scrapeCompetitor(competitor.id, competitor.name, products);
      results.push(result);
    } catch (error) {
      console.error(`  ❌ Error scraping ${competitor.name}:`, error);
      results.push({
        success: false,
        competitor: competitor.name,
        productsScraped: 0,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
        scrapedAt: new Date(),
      });
    }
  }

  console.log('✅ Scraping completed');
  return results;
}

/**
 * Scrape a specific competitor
 * 
 * @todo Replace with real scraping logic:
 * 1. Use Puppeteer/Playwright to load competitor pages
 * 2. Extract prices using CSS selectors
 * 3. Handle pagination, rate limiting, and errors
 * 4. Store results in CompetitorPrice table
 */
async function scrapeCompetitor(
  competitorId: string,
  competitorName: string,
  products: any[]
): Promise<ScrapeResult> {
  const scrapedPrices = [];
  const errors: string[] = [];

  for (const product of products) {
    try {
      // TODO: Real scraping implementation
      // const page = await browser.newPage();
      // await page.goto(`${competitor.url}/search?q=${product.sku}`);
      // const price = await page.$eval('.price-selector', el => parseFloat(el.textContent));

      // For MVP: Generate realistic mock prices
      const mockPrice = generateMockPrice(product.currentPrice, competitorName);
      const inStock = Math.random() > 0.15; // 85% in stock rate

      scrapedPrices.push({
        productId: product.id,
        competitorId: competitorId,
        price: mockPrice,
        currency: 'SEK',
        inStock,
        productUrl: `${competitorName.toLowerCase().replace(/\s+/g, '')}.se/product/${product.sku}`,
        scrapedAt: new Date(),
      });
    } catch (error) {
      errors.push(`Failed to scrape ${product.sku}: ${error}`);
    }
  }

  // Save to database
  if (scrapedPrices.length > 0) {
    await prisma.competitorPrice.createMany({
      data: scrapedPrices,
    });
  }

  return {
    success: errors.length === 0,
    competitor: competitorName,
    productsScraped: scrapedPrices.length,
    errors,
    scrapedAt: new Date(),
  };
}

/**
 * Generate realistic mock competitor prices
 * Different competitors have different pricing strategies
 */
function generateMockPrice(basePrice: number, competitorName: string): number {
  let variance = 0;

  const name = competitorName.toLowerCase();
  
  // Swedish competitors with different pricing strategies
  if (name.includes('gymgrossisten') || name.includes('elgiganten') || name.includes('willys')) {
    // Budget competitors - typically 5-10% lower
    variance = -0.05 - Math.random() * 0.05;
  } else if (name.includes('zalando') || name.includes('webhallen') || name.includes('stadium')) {
    // Mid-range - competitive pricing
    variance = -0.03 + Math.random() * 0.06;
  } else if (name.includes('kicks') || name.includes('boozt')) {
    // Premium positioning - typically higher
    variance = 0.02 + Math.random() * 0.05;
  } else {
    // Default random variance
    variance = -0.05 + Math.random() * 0.1;
  }

  const price = basePrice * (1 + variance);
  return Math.round(price); // Round to whole numbers for SEK
}

/**
 * Get latest competitor prices for a specific product
 */
export async function getLatestCompetitorPrices(productId: string) {
  // Get the most recent price from each competitor
  const competitors = await prisma.competitor.findMany({
    where: { active: true },
  });

  const latestPrices = await Promise.all(
    competitors.map(async (competitor: any) => {
      const latestPrice = await prisma.competitorPrice.findFirst({
        where: {
          productId,
          competitorId: competitor.id,
        },
        orderBy: {
          scrapedAt: 'desc',
        },
      });

      return latestPrice
        ? {
            ...latestPrice,
            competitorName: competitor.name,
          }
        : null;
    })
  );

  return latestPrices.filter((price: any) => price !== null);
}

/**
 * Get competitor price history for a product
 */
export async function getCompetitorPriceHistory(
  productId: string,
  days: number = 30
) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return await prisma.competitorPrice.findMany({
    where: {
      productId,
      scrapedAt: {
        gte: cutoffDate,
      },
    },
    include: {
      competitor: true,
    },
    orderBy: {
      scrapedAt: 'desc',
    },
  });
}
