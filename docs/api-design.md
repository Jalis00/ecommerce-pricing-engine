# API Design Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Currently no authentication required (MVP). Production should implement JWT-based auth.

---

## Products Endpoints

### GET `/products`
List all active products.

**Response 200 OK:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "sku": "LAPTOP-PRO-15",
      "name": "Professional Laptop 15\"",
      "description": "High-performance laptop",
      "currentPrice": 1299.99,
      "minPrice": 999.99,
      "maxPrice": 1599.99,
      "category": "Electronics",
      "imageUrl": "https://...",
      "active": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

### GET `/products/:id`
Get a single product by ID.

**Parameters:**
- `id` (path): Product UUID

**Response 200 OK:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "sku": "LAPTOP-PRO-15",
    "name": "Professional Laptop 15\"",
    "currentPrice": 1299.99,
    ...
  }
}
```

**Response 404 Not Found:**
```json
{
  "success": false,
  "error": "Product not found"
}
```

---

### GET `/products/:id/prices`
Get product with comprehensive pricing analysis including competitor prices, AWAI suggestions, and price history.

**Parameters:**
- `id` (path): Product UUID

**Response 200 OK:**
```json
{
  "success": true,
  "data": {
    "product": {
      "id": "uuid",
      "sku": "LAPTOP-PRO-15",
      "name": "Professional Laptop 15\"",
      "currentPrice": 1299.99,
      ...
    },
    "currentPrice": 1299.99,
    "competitorAnalysis": {
      "average": 1250.00,
      "min": 1199.99,
      "max": 1349.99,
      "ourPosition": 4.0,
      "competitorCount": 3
    },
    "recentPrices": [
      {
        "id": "uuid",
        "productId": "uuid",
        "competitorId": "uuid",
        "competitorName": "Amazon",
        "price": 1234.99,
        "currency": "USD",
        "inStock": true,
        "productUrl": "https://amazon.com/...",
        "scrapedAt": "2024-01-01T12:00:00Z"
      }
    ],
    "priceHistory": [
      {
        "id": "uuid",
        "productId": "uuid",
        "oldPrice": 1399.99,
        "newPrice": 1299.99,
        "reason": "AWAI_SUGGESTION",
        "changedBy": "USER",
        "changedAt": "2024-01-01T10:00:00Z"
      }
    ],
    "suggestions": [...],
    "latestSuggestion": {
      "id": "uuid",
      "productId": "uuid",
      "suggestedPrice": 1275.00,
      "confidence": 0.85,
      "explanation": "Recommend lowering price by $24.99 to match market average",
      "expectedRevenue": 153000.00,
      "expectedProfit": 45900.00,
      "competitorAvg": 1250.00,
      "applied": false,
      "createdAt": "2024-01-01T11:00:00Z"
    }
  }
}
```

---

### POST `/products/:id/apply-price`
Update a product's price (manually or from AWAI suggestion).

**Parameters:**
- `id` (path): Product UUID

**Request Body:**
```json
{
  "newPrice": 1275.00,
  "source": "AWAI",
  "reason": "Following AI recommendation"
}
```

**Fields:**
- `newPrice` (number, required): New price to set
- `source` (string, required): Either "AWAI" or "MANUAL"
- `reason` (string, optional): Explanation for price change

**Response 200 OK:**
```json
{
  "success": true,
  "message": "Price updated from 1299.99 to 1275.00",
  "data": {
    "priceHistory": {
      "id": "uuid",
      "productId": "uuid",
      "oldPrice": 1299.99,
      "newPrice": 1275.00,
      "reason": "AWAI_SUGGESTION",
      "changedBy": "USER",
      "changedAt": "2024-01-01T12:00:00Z"
    },
    "storeUpdate": {
      "success": true,
      "productId": "uuid",
      "externalId": "MOCK-LAPTOP-PRO-15",
      "oldPrice": 1299.99,
      "newPrice": 1275.00,
      "message": "Price updated successfully in mock store"
    }
  }
}
```

**Response 400 Bad Request:**
```json
{
  "success": false,
  "error": "Price 2000.00 is outside acceptable range [999.99, 1599.99]"
}
```

---

### GET `/products/:id/history`
Get price change history for a product.

**Parameters:**
- `id` (path): Product UUID
- `limit` (query, optional): Number of records to return (default: 50)

**Response 200 OK:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "productId": "uuid",
      "oldPrice": 1399.99,
      "newPrice": 1299.99,
      "reason": "AWAI_SUGGESTION",
      "changedBy": "USER",
      "metadata": "{\"suggestionId\": \"uuid\"}",
      "changedAt": "2024-01-01T10:00:00Z"
    }
  ]
}
```

---

## Competitors Endpoints

### GET `/competitors`
List all competitors.

**Response 200 OK:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Amazon",
      "url": "https://www.amazon.com",
      "active": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

### GET `/competitors/:id`
Get a single competitor with recent price data.

**Parameters:**
- `id` (path): Competitor UUID

**Response 200 OK:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Amazon",
    "url": "https://www.amazon.com",
    "active": true,
    "prices": [
      {
        "id": "uuid",
        "productId": "uuid",
        "price": 1234.99,
        "scrapedAt": "2024-01-01T12:00:00Z"
      }
    ],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### POST `/competitors`
Add a new competitor to monitor.

**Request Body:**
```json
{
  "name": "Best Buy",
  "url": "https://www.bestbuy.com",
  "active": true
}
```

**Response 201 Created:**
```json
{
  "success": true,
  "message": "Competitor added successfully",
  "data": {
    "id": "uuid",
    "name": "Best Buy",
    "url": "https://www.bestbuy.com",
    "active": true,
    "createdAt": "2024-01-01T12:00:00Z",
    "updatedAt": "2024-01-01T12:00:00Z"
  }
}
```

---

### PUT `/competitors/:id`
Update a competitor's information.

**Parameters:**
- `id` (path): Competitor UUID

**Request Body:**
```json
{
  "name": "Best Buy US",
  "active": false
}
```

**Response 200 OK:**
```json
{
  "success": true,
  "message": "Competitor updated successfully",
  "data": {
    "id": "uuid",
    "name": "Best Buy US",
    "url": "https://www.bestbuy.com",
    "active": false,
    ...
  }
}
```

---

### DELETE `/competitors/:id`
Remove a competitor.

**Parameters:**
- `id` (path): Competitor UUID

**Response 200 OK:**
```json
{
  "success": true,
  "message": "Competitor deleted successfully"
}
```

---

## Scraping Endpoints

### POST `/scrape`
Trigger competitor price scraping for all active competitors.

**Response 200 OK:**
```json
{
  "success": true,
  "message": "Scraping completed",
  "data": [
    {
      "success": true,
      "competitor": "Amazon",
      "productsScraped": 5,
      "errors": [],
      "scrapedAt": "2024-01-01T12:00:00Z"
    },
    {
      "success": true,
      "competitor": "Walmart",
      "productsScraped": 5,
      "errors": [],
      "scrapedAt": "2024-01-01T12:00:00Z"
    }
  ]
}
```

---

## AWAI Endpoints

### GET `/awai/status`
Check AWAI API integration status.

**Response 200 OK:**
```json
{
  "success": true,
  "data": {
    "available": false,
    "configured": false,
    "message": "AWAI API key not configured - using mock pricing engine"
  }
}
```

---

### POST `/awai/suggest-prices`
Generate new pricing suggestions for all products using AWAI.

**Response 200 OK:**
```json
{
  "success": true,
  "message": "Generated 5 pricing suggestions",
  "data": [
    {
      "productId": "uuid",
      "sku": "LAPTOP-PRO-15",
      "suggestedPrice": 1275.00,
      "confidence": 0.85,
      "explanation": "Recommend lowering price by $24.99 to match market average",
      "expectedRevenue": 153000.00,
      "expectedProfit": 45900.00,
      "priceChange": -24.99,
      "priceChangePercent": -1.9,
      "reasoning": {
        "competitorAnalysis": "3 competitors: min $1199.99, avg $1250.00, max $1349.99",
        "marketPosition": "Above market - opportunity to gain share",
        "demandForecast": "Estimated 120 units/month at $1275.00"
      }
    }
  ]
}
```

---

### GET `/awai/suggestions`
Get all unapplied AWAI suggestions.

**Response 200 OK:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "productId": "uuid",
      "suggestedPrice": 1275.00,
      "confidence": 0.85,
      "explanation": "...",
      "applied": false,
      "createdAt": "2024-01-01T11:00:00Z",
      "product": {
        "id": "uuid",
        "name": "Professional Laptop 15\"",
        "currentPrice": 1299.99
      }
    }
  ]
}
```

---

### GET `/awai/suggestions/:productId`
Get the latest AWAI suggestion for a specific product.

**Parameters:**
- `productId` (path): Product UUID

**Response 200 OK:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "productId": "uuid",
    "suggestedPrice": 1275.00,
    "confidence": 0.85,
    "explanation": "...",
    "applied": false,
    "createdAt": "2024-01-01T11:00:00Z"
  }
}
```

**Response 404 Not Found:**
```json
{
  "success": false,
  "error": "No suggestion found for this product"
}
```

---

### POST `/awai/suggestions/:id/apply`
Apply a specific AWAI suggestion to update the product price.

**Parameters:**
- `id` (path): Suggestion UUID

**Response 200 OK:**
```json
{
  "success": true,
  "message": "Price updated from 1299.99 to 1275.00",
  "data": {
    "priceHistory": {...},
    "storeUpdate": {...}
  }
}
```

**Response 400 Bad Request:**
```json
{
  "success": false,
  "error": "Suggestion already applied"
}
```

---

### GET `/awai/history`
Get history of all AWAI suggestions.

**Parameters:**
- `limit` (query, optional): Number of records (default: 100)

**Response 200 OK:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "productId": "uuid",
      "suggestedPrice": 1275.00,
      "applied": true,
      "appliedAt": "2024-01-01T12:00:00Z",
      "createdAt": "2024-01-01T11:00:00Z",
      "product": {
        "name": "Professional Laptop 15\"",
        "sku": "LAPTOP-PRO-15"
      }
    }
  ]
}
```

---

## Health Check

### GET `/health`
Check if the API server is running.

**Response 200 OK:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T12:00:00Z",
  "uptime": 3600
}
```

---

## Error Responses

All endpoints may return these error responses:

### 400 Bad Request
```json
{
  "success": false,
  "error": "Validation error message"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Resource not found",
  "path": "/api/products/invalid-id"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error",
  "message": "Detailed error message (development only)"
}
```

---

## Rate Limiting (Production)

In production, implement rate limiting:
- **Public endpoints**: 100 requests/minute
- **Heavy operations** (scraping, AI): 10 requests/minute
- Return `429 Too Many Requests` when exceeded

---

## CORS

CORS is enabled for:
- `http://localhost:5173` (development)
- Add production frontend URLs when deploying

---

## Pagination (Future)

For large datasets, implement pagination:

**Request:**
```
GET /api/products?page=2&limit=20
```

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

---

## Webhooks (Future)

Implement webhooks for:
- Price change notifications
- New AWAI suggestions
- Scraping completion

**Example:**
```json
POST https://your-server.com/webhook
{
  "event": "price.updated",
  "data": {
    "productId": "uuid",
    "oldPrice": 1299.99,
    "newPrice": 1275.00
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

---

**Version**: 1.0.0  
**Last Updated**: November 2025
