/**
 * Price Table Component
 * Displays product prices with comparison to competitors
 */

import type { Product, CompetitorPrice } from '../types/models';

interface Props {
  product: Product;
  competitorPrices: CompetitorPrice[];
  competitorAnalysis?: {
    average: number;
    min: number;
    max: number;
    ourPosition: number;
  };
}

export default function PriceTable({ product, competitorPrices, competitorAnalysis }: Props) {
  return (
    <div className="price-table">
      <h3>Prisjämförelse</h3>

      <div className="current-price">
        <div className="price-card our-price">
          <span className="label">Vårt Pris</span>
          <span className="price">{product.currentPrice.toFixed(0)} kr</span>
          <span className="bounds">
            Spann: {product.minPrice.toFixed(0)} - {product.maxPrice.toFixed(0)} kr
          </span>
        </div>
      </div>

      {competitorAnalysis && (
        <div className="market-stats">
          <div className="stat">
            <span className="stat-label">Marknadsgenomsnitt</span>
            <span className="stat-value">{competitorAnalysis.average.toFixed(0)} kr</span>
          </div>
          <div className="stat">
            <span className="stat-label">Marknadsspann</span>
            <span className="stat-value">
              {competitorAnalysis.min.toFixed(0)} - {competitorAnalysis.max.toFixed(0)} kr
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Vår Position</span>
            <span
              className={`stat-value {
                competitorAnalysis.ourPosition > 0 ? 'above-market' : 'below-market'
              }`}
            >
              {competitorAnalysis.ourPosition > 0 ? '+' : ''}
              {competitorAnalysis.ourPosition.toFixed(1)}%
            </span>
          </div>
        </div>
      )}

      {competitorPrices.length > 0 ? (
        <table className="competitor-prices">
          <thead>
            <tr>
              <th>Konkurrent</th>
              <th>Pris</th>
              <th>Skillnad</th>
              <th>Status</th>
              <th>Skrapad</th>
            </tr>
          </thead>
          <tbody>
            {competitorPrices.map((cp) => {
              const diff = product.currentPrice - cp.price;
              const diffPercent = (diff / cp.price) * 100;

              return (
                <tr key={cp.id}>
                  <td>{cp.competitor?.name || cp.competitorName || 'Okänd'}</td>
                  <td className="price">{cp.price.toFixed(0)} kr</td>
                  <td className={diff > 0 ? 'positive' : 'negative'}>
                    {diff > 0 ? '+' : ''}{diff.toFixed(2)}
                    <span className="percent">({diffPercent.toFixed(1)}%)</span>
                  </td>
                  <td>
                    <span className={`stock-badge {cp.inStock ? 'in-stock' : 'out-of-stock'}`}>
                      {cp.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </td>
                  <td>{new Date(cp.scrapedAt).toLocaleDateString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p className="no-data">No competitor prices available</p>
      )}
    </div>
  );
}
