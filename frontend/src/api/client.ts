/**
 * API Client
 * Handles all communication with the backend API
 */

import axios from 'axios';
import type {
  Product,
  ProductPricingAnalytics,
  Competitor,
  AwaiSuggestion,
  ScrapeResult,
  ApiResponse,
} from '../types/models';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================================
// Products
// ============================================================================

export async function getProducts(): Promise<Product[]> {
  const response = await api.get<ApiResponse<Product[]>>('/products');
  return response.data.data || [];
}

export async function getProduct(id: string): Promise<Product> {
  const response = await api.get<ApiResponse<Product>>(`/products/${id}`);
  return response.data.data!;
}

export async function getProductPrices(id: string): Promise<ProductPricingAnalytics> {
  const response = await api.get<ApiResponse<ProductPricingAnalytics>>(`/products/${id}/prices`);
  return response.data.data!;
}

export async function applyPrice(
  productId: string,
  newPrice: number,
  source: 'AWAI' | 'MANUAL'
): Promise<ApiResponse> {
  const response = await api.post<ApiResponse>(`/products/${productId}/apply-price`, {
    newPrice,
    source,
  });
  return response.data;
}

// ============================================================================
// Competitors
// ============================================================================

export async function getCompetitors(): Promise<Competitor[]> {
  const response = await api.get<ApiResponse<Competitor[]>>('/competitors');
  return response.data.data || [];
}

export async function scrapeCompetitors(): Promise<ScrapeResult[]> {
  const response = await api.post<ApiResponse<ScrapeResult[]>>('/scrape');
  return response.data.data || [];
}

export async function syncStoreProducts(storeUrl: string): Promise<{ success: boolean; message: string; data: any }> {
  const response = await api.post('/store/sync', { storeUrl });
  return response.data;
}

// ============================================================================
// Pricing Analysis
// ============================================================================

export async function generatePricingSuggestions(): Promise<any[]> {
  const response = await api.post<ApiResponse<any[]>>('/awai/suggest-prices');
  return response.data.data || [];
}

export async function getAwaiSuggestions(): Promise<AwaiSuggestion[]> {
  const response = await api.get<ApiResponse<AwaiSuggestion[]>>('/awai/suggestions');
  return response.data.data || [];
}

export async function applySuggestion(suggestionId: string): Promise<ApiResponse> {
  const response = await api.post<ApiResponse>(`/awai/suggestions/${suggestionId}/apply`);
  return response.data;
}

export async function getAwaiStatus(): Promise<any> {
  const response = await api.get<ApiResponse<any>>('/awai/status');
  return response.data.data;
}

export default api;
