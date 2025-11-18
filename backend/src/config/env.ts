/**
 * Environment configuration loader
 * Loads and validates environment variables
 */

import dotenv from 'dotenv';
import { AppConfig, StoreProvider } from '../types/models';

// Load .env file
dotenv.config();

/**
 * Get environment variable with fallback
 */
function getEnv(key: string, defaultValue?: string): string {
  const value = process.env[key];
  if (!value && defaultValue === undefined) {
    console.warn(`Warning: Environment variable ${key} is not set`);
    return '';
  }
  return value || defaultValue || '';
}

/**
 * Application configuration
 */
export const config: AppConfig = {
  port: parseInt(getEnv('PORT', '3000'), 10),
  nodeEnv: getEnv('NODE_ENV', 'development'),
  databaseUrl: getEnv('DATABASE_URL', 'file:./dev.db'),
  
  awai: {
    apiKey: getEnv('AWAI_API_KEY', ''),
    apiUrl: getEnv('AWAI_API_URL', 'https://api.awai.com/v1/pricing'),
  },
  
  store: {
    provider: (getEnv('STORE_PROVIDER', 'MOCK') as StoreProvider),
    config: {
      // Shopify config
      shopifyUrl: getEnv('SHOPIFY_STORE_URL', ''),
      shopifyToken: getEnv('SHOPIFY_ACCESS_TOKEN', ''),
      shopifyApiVersion: getEnv('SHOPIFY_API_VERSION', '2024-01'),
      
      // WooCommerce config
      wooCommerceUrl: getEnv('WOOCOMMERCE_URL', ''),
      wooCommerceKey: getEnv('WOOCOMMERCE_CONSUMER_KEY', ''),
      wooCommerceSecret: getEnv('WOOCOMMERCE_CONSUMER_SECRET', ''),
    },
  },
};

/**
 * Validate required configuration
 */
export function validateConfig(): boolean {
  const requiredVars = ['PORT', 'DATABASE_URL'];
  
  const missing = requiredVars.filter(
    (key) => !process.env[key] && !key.includes('AWAI') && !key.includes('SHOPIFY')
  );
  
  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    return false;
  }
  
  return true;
}

/**
 * Check if AWAI is configured
 */
export function isAwaiConfigured(): boolean {
  return !!config.awai.apiKey && config.awai.apiKey !== 'your_awai_api_key_here';
}

/**
 * Check if store integration is configured
 */
export function isStoreConfigured(): boolean {
  if (config.store.provider === StoreProvider.MOCK) {
    return true;
  }
  
  if (config.store.provider === StoreProvider.SHOPIFY) {
    return !!config.store.config.shopifyUrl && !!config.store.config.shopifyToken;
  }
  
  if (config.store.provider === StoreProvider.WOOCOMMERCE) {
    return !!config.store.config.wooCommerceUrl && 
           !!config.store.config.wooCommerceKey && 
           !!config.store.config.wooCommerceSecret;
  }
  
  return false;
}
