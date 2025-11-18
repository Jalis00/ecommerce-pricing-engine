/**
 * Main Express Application
 * AWAI E-Commerce Pricing Engine API Server
 */

import express from 'express';
import cors from 'cors';
import { config, validateConfig } from './config/env';
import { disconnectDatabase } from './db/prismaClient';

// Import routes
import productsRouter from './routes/products';
import competitorsRouter from './routes/competitors';
import awaiRouter from './routes/awai';
import storeRouter from './routes/store';

const app = express();

// ============================================================================
// Middleware
// ============================================================================

// Parse JSON bodies
app.use(express.json());

// Enable CORS for frontend
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Request logging
app.use((req: any, _res: any, next: any) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// ============================================================================
// Routes
// ============================================================================

// Health check
app.get('/health', (_req: any, res: any) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API routes
app.use('/api/products', productsRouter);
app.use('/api/competitors', competitorsRouter);
app.use('/api/pricing', awaiRouter);
app.use('/api/store', storeRouter);

// Special scrape endpoint at root level for convenience
app.post('/api/scrape', async (_req: any, res: any) => {
  // Delegate to competitors router
  const { scrapeAllCompetitors } = await import('./services/scraperService');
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

// 404 handler
app.use((req: any, res: any) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path,
  });
});

// Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message,
  });
});

// ============================================================================
// Server Startup
// ============================================================================

async function startServer() {
  // Validate configuration
  if (!validateConfig()) {
    console.error('❌ Configuration validation failed');
    process.exit(1);
  }

  // Start server
  const server = app.listen(config.port, () => {
    console.log('\n🚀 AWAI E-Commerce Pricing Engine');
    console.log('=====================================');
    console.log(`✅ Server running on http://localhost:${config.port}`);
    console.log(`✅ Environment: ${config.nodeEnv}`);
    console.log(`✅ Database: ${config.databaseUrl}`);
    console.log('\n📡 API Endpoints:');
    console.log(`   GET    /health`);
    console.log(`   GET    /api/products`);
    console.log(`   GET    /api/products/:id/prices`);
    console.log(`   POST   /api/products/:id/apply-price`);
    console.log(`   GET    /api/competitors`);
    console.log(`   POST   /api/scrape`);
    console.log(`   POST   /api/awai/suggest-prices`);
    console.log(`   GET    /api/awai/suggestions`);
    console.log(`   POST   /api/awai/suggestions/:id/apply`);
    console.log('\n💡 Tips:');
    console.log('   - Run "npm run seed" to populate with sample data');
    console.log('   - Frontend should be running on http://localhost:5173');
    console.log('   - Check README.md for integration instructions\n');
  });

  // Graceful shutdown
  const shutdown = async () => {
    console.log('\n🛑 Shutting down gracefully...');
    server.close(async () => {
      await disconnectDatabase();
      console.log('✅ Server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

// Start server if this file is run directly
if (require.main === module) {
  startServer().catch((error) => {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  });
}

export default app;
