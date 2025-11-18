/**
 * Database Seeder
 * Populates the database with sample data for development and testing
 */

import { prisma } from './prismaClient';

async function seed() {
  console.log('🌱 Seeding database...');

  try {
    // Clear existing data (in development)
    console.log('  Clearing existing data...');
    await prisma.awaiSuggestion.deleteMany();
    await prisma.priceHistory.deleteMany();
    await prisma.competitorPrice.deleteMany();
    await prisma.competitor.deleteMany();
    await prisma.product.deleteMany();

    // No default competitors - they will be auto-detected based on your store
    console.log('  No default competitors - will be auto-detected from your niche');
    const products = [];

    console.log(`  ✅ Created ${products.length} products`);
    console.log('  Skipping competitor prices - no products to price');
    console.log('  Skipping price history - no products');
    console.log('  Skipping AWAI suggestions - no products');

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Summary:');
    console.log(`  - ${products.length} products (sync from your store to add)`);
    console.log(`  - 0 competitors (will be auto-detected based on your niche)`);
    console.log(`  - Ready to import products and detect competitors\n`);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run seed if called directly
if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export default seed;
