# AWAI E-Commerce Pricing Engine - Architecture

## Overview

The AWAI E-Commerce Pricing Engine is a full-stack application designed to automate competitive pricing decisions using AI. The system scrapes competitor prices, analyzes market conditions, and uses AWAI's AI to generate optimal pricing suggestions.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
│                     Dashboard + Visualizations                   │
└──────────────────────────┬──────────────────────────────────────┘
                           │ REST API
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│                    Backend API (Express + TS)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                      Route Handlers                        │  │
│  │  /products  /competitors  /awai  /scrape                  │  │
│  └─────────────────────────┬────────────────────────────────┘  │
│                            │                                     │
│  ┌─────────────────────────┴────────────────────────────────┐  │
│  │                   Service Layer                           │  │
│  │  • ScraperService    • PricingService                     │  │
│  │  • StoreService                                           │  │
│  └─────────────────────────┬────────────────────────────────┘  │
│                            │                                     │
│  ┌─────────────────────────┴────────────────────────────────┐  │
│  │                   Database Layer                          │  │
│  │  Prisma ORM → SQLite                                      │  │
│  └───────────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ↓
┌─────────────────────────────────────────────────────────────────┐
│                 AI Pricing Module (AWAI)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  • awaiClient.ts      - API communication                 │  │
│  │  • pricingStrategy.ts - Business logic & rules            │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────────┘
                           │ (External Integration)
                           ↓
                    ┌──────────────┐
                    │  AWAI API    │
                    │ (Stubbed MVP)│
                    └──────────────┘
                           ↓
                    ┌──────────────┐
                    │  E-Commerce  │
                    │    Store     │
                    │ (Shopify/WC) │
                    └──────────────┘
```

## Data Flow

### 1. Competitor Price Scraping

```
User clicks "Run Scraper"
  ↓
Frontend → POST /api/scrape
  ↓
ScraperService.scrapeAllCompetitors()
  ↓
For each competitor:
  - Fetch product pages (stubbed with mock data in MVP)
  - Extract prices using CSS selectors
  - Store in CompetitorPrice table
  ↓
Return scrape results
```

### 2. AI Price Suggestions

```
User clicks "Ask AWAI for Suggestions"
  ↓
Frontend → POST /api/awai/suggest-prices
  ↓
PricingService.generatePricingSuggestions()
  ↓
PricingStrategy.generatePriceSuggestionsFromDb()
  ↓
1. Load products + competitor prices from DB
2. Build payload with market context
3. Call awaiClient.requestPricingSuggestions(payload)
  ↓
AWAI analyzes:
  - Current prices
  - Competitor prices
  - Historical trends
  - Market positioning
  ↓
Returns suggestions with:
  - Suggested price
  - Confidence score
  - Expected revenue/profit
  - Explanation
  ↓
Store in AwaiSuggestion table
  ↓
Return to frontend
```

### 3. Applying Price Changes

```
User clicks "Apply This Suggestion"
  ↓
Frontend → POST /api/awai/suggestions/:id/apply
  ↓
PricingService.applySuggestion(suggestionId)
  ↓
1. Validate suggestion exists and not applied
2. Check price within min/max bounds
3. Update Product.currentPrice
4. Create PriceHistory entry
5. Mark AwaiSuggestion as applied
  ↓
StoreService.updateProductPrice()
  ↓
Update price in Shopify/WooCommerce (mocked in MVP)
  ↓
Return success + history
```

## Component Breakdown

### Backend Components

#### **Routes** (`backend/src/routes/`)
- **products.ts**: Product CRUD, price management
- **competitors.ts**: Competitor management, scraping trigger
- **awai.ts**: AI suggestion generation and application

#### **Services** (`backend/src/services/`)
- **scraperService.ts**: Web scraping logic (mocked in MVP)
- **pricingService.ts**: Price orchestration, suggestion management
- **storeService.ts**: E-commerce platform integration (mocked in MVP)

#### **Database** (`backend/src/db/`)
- **prismaClient.ts**: Singleton Prisma instance
- **seed.ts**: Sample data generator

### AI Pricing Module

#### **awaiClient.ts**
- Communicates with AWAI API
- Handles authentication, requests, responses
- Currently stubbed with intelligent mock data

#### **pricingStrategy.ts**
- Prepares data for AWAI
- Applies business rules to suggestions
- Filters and ranks recommendations

### Frontend Components

#### **Pages** (`frontend/src/pages/`)
- **Dashboard.tsx**: Main application interface

#### **Components** (`frontend/src/components/`)
- **PriceTable.tsx**: Competitor price comparison
- **CompetitorTable.tsx**: List of monitored competitors
- **AwaiSuggestionCard.tsx**: AI recommendation display

#### **API Client** (`frontend/src/api/`)
- **client.ts**: Axios wrapper for backend communication

## Database Schema

### Core Tables

**Product**
- Stores product catalog
- Current price, min/max bounds
- SKU, name, description

**Competitor**
- List of competitors to monitor
- Base URL for scraping
- Active/inactive status

**CompetitorPrice**
- Time-series pricing data
- Links product → competitor
- Scrape timestamp, stock status

**AwaiSuggestion**
- AI-generated recommendations
- Confidence scores
- Expected metrics (revenue, profit)
- Applied status

**PriceHistory**
- Audit log of all changes
- Old/new price comparison
- Reason and responsible party

## Key Design Decisions

### 1. **Separation of AI Logic**
The AI pricing module is separate from the backend to allow:
- Easy swap between AWAI and other AI providers
- Isolated testing of pricing algorithms
- Reusable pricing strategies

### 2. **Service Layer Pattern**
All business logic is in service classes:
- Routes handle HTTP concerns only
- Services are testable independently
- Clean separation of concerns

### 3. **Mock-First Development**
All external integrations (AWAI, Shopify, scraping) have:
- Working mock implementations
- Clear TODO comments for real integration
- Identical interfaces to production code

### 4. **TypeScript Throughout**
Strong typing across frontend and backend:
- Shared type definitions
- Compile-time error checking
- Better IDE support

### 5. **SQLite for MVP, PostgreSQL for Production**
- SQLite for easy local development
- Prisma makes migration to PostgreSQL trivial
- Same ORM interface regardless of database

## Security Considerations

### Current State (MVP)
- No authentication
- No authorization
- API keys in environment variables

### Production Requirements
- Add JWT-based authentication
- Role-based access control (RBAC)
- Rate limiting on public endpoints
- Input validation and sanitization
- HTTPS only
- Secure API key management (vault)

## Scalability Considerations

### Current Limitations
- Single-threaded scraping
- Synchronous price updates
- In-memory processing

### Production Improvements
- Queue-based scraping (Bull, BullMQ)
- Batch price updates
- Caching layer (Redis)
- Background workers for heavy processing
- Database connection pooling
- Horizontal scaling with load balancer

## Extension Points

### 1. **Adding New Competitors**
```typescript
// In database
await prisma.competitor.create({
  name: 'NewCompetitor',
  url: 'https://newcomp.com',
  active: true,
});

// Update scraperService.ts with selectors
```

### 2. **Integrating Real AWAI API**
```typescript
// In ai-pricing/awaiClient.ts
export async function requestPricingSuggestions(payload) {
  const response = await fetch(AWAI_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${AWAI_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  
  return mapAwaiResponse(await response.json());
}
```

### 3. **Adding Shopify Integration**
```typescript
// In backend/src/services/storeService.ts
import Shopify from '@shopify/shopify-api';

async function updateShopifyPrice(...) {
  const client = new Shopify.Clients.Rest(...);
  // ... implementation
}
```

## Error Handling Strategy

1. **Database Errors**: Logged and returned as 500
2. **Validation Errors**: Returned as 400 with message
3. **External API Errors**: Logged, retried, fallback to cache
4. **Scraping Errors**: Logged per competitor, continue others

## Monitoring & Logging

### Current Logging
- Console logs for development
- Structured logs in production

### Recommended Production Setup
- Centralized logging (Winston → CloudWatch/DataDog)
- Error tracking (Sentry)
- Performance monitoring (New Relic)
- Uptime monitoring (Pingdom)

## Deployment Architecture

### Recommended Production Setup

```
Internet
  ↓
Load Balancer (AWS ALB)
  ↓
Frontend (S3 + CloudFront)
  ↓
Backend API (ECS/Fargate × N instances)
  ↓
Database (RDS PostgreSQL)
  ↓
Cache (ElastiCache Redis)
```

## Performance Targets

- API Response Time: < 200ms (p95)
- Scraping Cycle: < 5 minutes for 100 products
- AI Suggestion Generation: < 30 seconds
- Dashboard Load: < 1 second
- Database Queries: < 50ms (p95)

## Testing Strategy

### Unit Tests
- Service layer functions
- Pricing strategy algorithms
- Utility functions

### Integration Tests
- API endpoints
- Database operations
- External API mocks

### E2E Tests
- Full user workflows
- Dashboard interactions
- Price update flows

---

**Version**: 1.0.0 (MVP)  
**Last Updated**: November 2025  
**Status**: Development Ready
