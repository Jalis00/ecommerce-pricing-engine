/**
 * Main Dashboard Page
 * Primary interface for the pricing engine
 */

import { useState, useEffect } from 'react';
import * as api from '../api/client';
import type { Product, ProductPricingAnalytics, Competitor } from '../types/models';
import PriceTable from '../components/PriceTable';
import CompetitorTable from '../components/CompetitorTable';
import PriceSuggestionCard from '../components/AwaiSuggestionCard';

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<ProductPricingAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [storeUrl, setStoreUrl] = useState('');

  // Load initial data
  useEffect(() => {
    loadProducts();
    loadCompetitors();
  }, []);

  async function loadProducts() {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (error) {
      showMessage('error', 'Failed to load products');
    }
  }

  async function loadCompetitors() {
    try {
      const data = await api.getCompetitors();
      setCompetitors(data);
    } catch (error) {
      showMessage('error', 'Failed to load competitors');
    }
  }

  async function handleProductSelect(productId: string) {
    setLoading(true);
    try {
      const data = await api.getProductPrices(productId);
      setSelectedProduct(data);
    } catch (error) {
      showMessage('error', 'Failed to load product details');
    } finally {
      setLoading(false);
    }
  }

  async function handleRunScraper() {
    setLoading(true);
    setMessage(null);
    try {
      const results = await api.scrapeCompetitors();
      const successful = results.filter(r => r.success).length;
      showMessage('success', `Scraping completed: ${successful}/${results.length} competitors`);
      if (selectedProduct) {
        await handleProductSelect(selectedProduct.product.id);
      }
    } catch (error) {
      showMessage('error', 'Failed to run scraper');
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateSuggestions() {
    setLoading(true);
    setMessage(null);
    try {
      const suggestions = await api.generatePricingSuggestions();
      showMessage('success', `Generated ${suggestions.length} pricing suggestions`);
      if (selectedProduct) {
        await handleProductSelect(selectedProduct.product.id);
      }
    } catch (error) {
      showMessage('error', 'Failed to generate suggestions');
    } finally {
      setLoading(false);
    }
  }

  async function handleApplySuggestion(suggestionId: string) {
    setLoading(true);
    setMessage(null);
    try {
      const result = await api.applySuggestion(suggestionId);
      showMessage('success', result.message || 'Price updated successfully');
      await loadProducts();
      if (selectedProduct) {
        await handleProductSelect(selectedProduct.product.id);
      }
    } catch (error) {
      showMessage('error', 'Failed to apply suggestion');
    } finally {
      setLoading(false);
    }
  }

  async function handleSyncStore() {
    if (!storeUrl) {
      showMessage('error', 'Ange en butiks-URL');
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      console.log('Syncing from:', storeUrl);
      const result = await api.syncStoreProducts(storeUrl);
      console.log('Sync result:', result);
      showMessage('success', `✅ ${result.message || 'Produkter synkade från din butik!'} (Detta är demo-data, riktigt API kommer senare)`);
      await loadProducts();
      setStoreUrl(''); // Clear input after success
    } catch (error: any) {
      console.error('Sync error:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Kunde inte synka produkter från butiken';
      showMessage('error', errorMsg);
    } finally {
      setLoading(false);
    }
  }

  function showMessage(type: 'success' | 'error', text: string) {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>💰 Prisjämförelse Motor</h1>
        <div className="header-actions">
          <button
            className="btn btn-secondary"
            onClick={handleRunScraper}
            disabled={loading}
          >
            {loading ? '⏳ Skrapar...' : '🔍 Skrapa Konkurrenter'}
          </button>
          <button
            className="btn btn-primary"
            onClick={handleGenerateSuggestions}
            disabled={loading}
          >
            {loading ? '⏳ Analyserar...' : '📊 Analysera Priser'}
          </button>
        </div>
      </header>

      {message && (
        <div className={`message message-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="dashboard-content">
        <div className="sidebar">
          <div className="section">
            <h2>Products</h2>
            <div className="product-list">
              {products.length > 0 ? (
                products.map((product) => (
                  <div
                    key={product.id}
                    className={`product-item ${
                      selectedProduct?.product.id === product.id ? 'selected' : ''
                    }`}
                    onClick={() => handleProductSelect(product.id)}
                  >
                    <div className="product-name">{product.name}</div>
                    <div className="product-sku">{product.sku}</div>
                    <div className="product-price">{product.currentPrice.toFixed(0)} kr</div>
                  </div>
                ))
              ) : (
                <p className="no-data">No products available</p>
              )}
            </div>
          </div>

          <div className="section">
            <h3>Konkurrenter</h3>
            <CompetitorTable competitors={competitors} />
          </div>
          
          <div className="section">
            <h3>🏪 Synka från Din Butik</h3>
            <p style={{fontSize: '0.85rem', color: '#666', marginBottom: '10px'}}>
              Lägg till din butiks-URL för att importera produkter.
              <br/><small>(Demo-läge: Visar exempelprodukter)</small>
            </p>
            <div className="store-input">
              <input 
                type="url" 
                placeholder="https://din-butik.se"
                className="store-url-input"
                value={storeUrl}
                onChange={(e) => setStoreUrl(e.target.value)}
              />
              <button 
                className="btn btn-primary"
                onClick={handleSyncStore}
                disabled={loading}
                title="Synka produkter från din butik (Shopify/WooCommerce)"
              >
                {loading ? '⏳ Synkar...' : '🔄 Synka Produkter'}
              </button>
            </div>
          </div>
        </div>

        <div className="main-content">
          {selectedProduct ? (
            <>
              <div className="product-header">
                <div>
                  <h2>{selectedProduct.product.name}</h2>
                  <p className="product-sku">{selectedProduct.product.sku}</p>
                  {selectedProduct.product.description && (
                    <p className="product-description">{selectedProduct.product.description}</p>
                  )}
                </div>
                {selectedProduct.product.imageUrl && (
                  <img
                    src={selectedProduct.product.imageUrl}
                    alt={selectedProduct.product.name}
                    className="product-image"
                  />
                )}
              </div>

              <div className="section">
                <PriceSuggestionCard
                  suggestion={selectedProduct.latestSuggestion}
                  product={selectedProduct.product}
                  onApply={handleApplySuggestion}
                  loading={loading}
                />
              </div>

              <div className="section">
                <PriceTable
                  product={selectedProduct.product}
                  competitorPrices={selectedProduct.recentPrices}
                  competitorAnalysis={selectedProduct.competitorAnalysis}
                />
              </div>

              {selectedProduct.priceHistory.length > 0 && (
                <div className="section">
                  <h3>Price History</h3>
                  <table className="price-history">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Old Price</th>
                        <th>New Price</th>
                        <th>Change</th>
                        <th>Reason</th>
                        <th>By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedProduct.priceHistory.slice(0, 10).map((history) => {
                        const change = history.newPrice - history.oldPrice;
                        return (
                          <tr key={history.id}>
                            <td>{new Date(history.changedAt).toLocaleString()}</td>
                            <td>${history.oldPrice.toFixed(2)}</td>
                            <td>${history.newPrice.toFixed(2)}</td>
                            <td className={change > 0 ? 'positive' : 'negative'}>
                              {change > 0 ? '+' : ''}${change.toFixed(2)}
                            </td>
                            <td>{history.reason}</td>
                            <td>{history.changedBy || 'N/A'}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <h2>Select a product to view details</h2>
              <p>Choose a product from the list on the left to see pricing analysis and AWAI suggestions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
