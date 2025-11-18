/**
 * AWAI Suggestion Card Component
 * Displays AI pricing recommendation
 */

import type { AwaiSuggestion, Product } from '../types/models';

interface Props {
  suggestion: AwaiSuggestion | null;
  product: Product;
  onApply?: (suggestionId: string) => void;
  loading?: boolean;
}

export default function AwaiSuggestionCard({ suggestion, product, onApply, loading }: Props) {
  if (!suggestion) {
    return (
      <div className="awai-card no-suggestion">
        <div className="card-header">
          <h3>🤖 AWAI Pricing Suggestion</h3>
        </div>
        <div className="card-body">
          <p>No active suggestions for this product.</p>
          <p className="hint">Run "Ask AWAI for suggestions" to generate new recommendations.</p>
        </div>
      </div>
    );
  }

  const priceChange = suggestion.suggestedPrice - product.currentPrice;
  const priceChangePercent = (priceChange / product.currentPrice) * 100;
  const isIncrease = priceChange > 0;

  return (
    <div className={`awai-card ${suggestion.applied ? 'applied' : ''}`}>
      <div className="card-header">
        <h3>🤖 AWAI Pricing Suggestion</h3>
        {suggestion.confidence && (
          <span className="confidence">
            Confidence: {(suggestion.confidence * 100).toFixed(0)}%
          </span>
        )}
      </div>

      <div className="card-body">
        <div className="price-comparison">
          <div className="current">
            <span className="label">Nuvarande Pris</span>
            <span className="value">{product.currentPrice.toFixed(0)} kr</span>
          </div>

          <div className="arrow">→</div>

          <div className="suggested">
            <span className="label">Föreslagen Pris</span>
            <span className="value suggested-price">
              {suggestion.suggestedPrice.toFixed(0)} kr
            </span>
            <span className={`change ${isIncrease ? 'increase' : 'decrease'}`}>
              {isIncrease ? '+' : ''}{priceChange.toFixed(0)} kr ({priceChangePercent.toFixed(1)}%)
            </span>
          </div>
        </div>

        <div className="explanation">
          <p>{suggestion.explanation}</p>
        </div>

        {(suggestion.expectedRevenue || suggestion.expectedProfit) && (
          <div className="metrics">
            {suggestion.expectedRevenue && (
              <div className="metric">
                <span className="metric-label">Förväntad Intäkt:</span>
                <span className="metric-value">{suggestion.expectedRevenue.toFixed(0)} kr</span>
              </div>
            )}
            {suggestion.expectedProfit && (
              <div className="metric">
                <span className="metric-label">Förväntad Vinst:</span>
                <span className="metric-value">{suggestion.expectedProfit.toFixed(0)} kr</span>
              </div>
            )}
          </div>
        )}

        {!suggestion.applied ? (
          <button
            className="btn btn-primary"
            onClick={() => onApply && onApply(suggestion.id)}
            disabled={loading}
          >
            {loading ? 'Applying...' : 'Apply This Suggestion'}
          </button>
        ) : (
          <div className="applied-badge">
            ✓ Applied on {new Date(suggestion.appliedAt!).toLocaleString()}
          </div>
        )}

        <div className="suggestion-meta">
          <small>
            Generated: {new Date(suggestion.createdAt).toLocaleString()}
          </small>
        </div>
      </div>
    </div>
  );
}
