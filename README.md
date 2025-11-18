# E-Commerce Prisjämförelse Motor

> ⚠️ **UNDER KONSTRUKTION** - Detta projekt är under aktiv utveckling och är inte komplett ännu.

En prisjämförelse-motor för e-handel där du anger din hemsida, hämtar dina produkter, och matchar dessa mot konkurrenters priser för att se marknadspositionering.

## ⚠️ Status

**Detta projekt är inte klart och är under aktiv utveckling.**

Vad som fungerar just nu:
- ✅ Grundläggande UI för produkthantering
- ✅ Manuell produktsynkronisering (mock-data)
- ✅ Automatisk konkurrentdetektering baserat på nisch
- ✅ Mock prisdata från konkurrenter
- ✅ Prishistorik och analytics

Vad som saknas:
- ❌ Verklig API-integration med Shopify/WooCommerce
- ❌ Faktisk web scraping av konkurrentpriser
- ❌ AI-baserade prisförslag (AWAI integration)
- ❌ Produktion-klar deployment
- ❌ Omfattande testning

## 🎯 Funktioner (Planerade)

- **Automatisk Produkthämtning**: Hämta dina produkter direkt från din hemsida (Shopify, WooCommerce, custom)
- **Konkurrentspårning**: Skrapa konkurrenters hemsidor för att spåra produktpriser
- **Produktmatchning**: Matcha dina produkter mot konkurrenternas motsvarande produkter
- **Prishistorik**: Spåra alla prisändringar med fullständig revision
- **Realtids Dashboard**: Övervaka priser, konkurrenter och pristrender
- **Prisanalys**: Se hur dina priser står sig mot konkurrenterna

## 🏗️ Architecture

```
Frontend (React + Vite) 
    ↓
Backend API (Express + TypeScript)
    ↓
├─ Scraper Service → Competitor Prices → Database
├─ AWAI Pricing Service → AI Suggestions → Database
└─ Store Service → Update Shopify/WooCommerce
```

## 📁 Project Structure

```
awai-ecommerce-pricing-engine/
├─ backend/          # Node.js + Express API
├─ frontend/         # React + Vite dashboard
├─ ai-pricing/       # AWAI integration layer
└─ docs/            # Architecture & API documentation
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Windows 10 or higher

### Installation

1. **Clone or navigate to the project:**
   ```powershell
   cd C:\Users\jacob\Desktop\awai-ecommerce-pricing-engine
   ```

2. **Install backend dependencies:**
   ```powershell
   cd backend
   npm install
   ```

3. **Set up the database:**
   ```powershell
   # Generate Prisma client
   npx prisma generate
   
   # Run migrations
   npx prisma migrate dev --name init
   
   # Seed with sample data
   npm run seed
   ```

4. **Configure environment variables:**
   ```powershell
   # Copy the example file
   cp .env.example .env
   
   # Edit .env with your settings (optional for MVP)
   ```

5. **Install frontend dependencies:**
   ```powershell
   cd ..\frontend
   npm install
   ```

### Running the Application

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```
Backend runs on: http://localhost:3000

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```
Frontend runs on: http://localhost:5173

## 🔧 Configuration

### Environment Variables (backend/.env)

```env
PORT=3000
DATABASE_URL="file:./dev.db"
NODE_ENV=development

# AWAI Configuration (TODO: Add when ready)
AWAI_API_KEY=your_api_key_here
AWAI_API_URL=https://api.awai.com/v1/pricing

# Store Configuration (TODO: Add when ready)
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your_token_here
```

## 📊 API Endpoints

### Products
- `GET /api/products` - List all products
- `GET /api/products/:id/prices` - Get product with competitor prices
- `POST /api/products/:id/apply-price` - Update product price

### Competitors
- `GET /api/competitors` - List all competitors
- `POST /api/competitors` - Add new competitor

### Scraping
- `POST /api/scrape` - Trigger competitor price scraping

### AWAI Pricing
- `POST /api/awai/suggest-prices` - Get AI pricing suggestions
- `GET /api/awai/suggestions/:productId` - Get latest suggestion for product

See `docs/api-design.md` for detailed API documentation.

## 🔌 Integration Points

### AWAI Integration

Location: `ai-pricing/awaiClient.ts`

To integrate real AWAI API:
1. Add your AWAI API key to `backend/.env`
2. Update the `requestPricingSuggestions()` function
3. Map AWAI response format to `PricingSuggestion[]`

Current status: **Stubbed with mock data**

### Store Integration

Location: `backend/src/services/storeService.ts`

To integrate Shopify/WooCommerce:
1. Add store credentials to `backend/.env`
2. Implement the `updateProductPrice()` method
3. Add error handling and retry logic

Current status: **Mocked (logs to console)**

### Web Scraping

Location: `backend/src/services/scraperService.ts`

To enable real scraping:
1. Install a headless browser library (e.g., Puppeteer)
2. Implement CSS selectors for each competitor site
3. Add rate limiting and proxy support

Current status: **Mock data generation**

## 🗄️ Database Schema

Using SQLite with Prisma ORM:

- **Product**: SKU, name, current price, min/max bounds
- **Competitor**: Name, URL for scraping
- **CompetitorPrice**: Historical competitor pricing data
- **PriceHistory**: Audit log of all price changes
- **AwaiSuggestion**: AI-generated pricing recommendations

View schema: `backend/prisma/schema.prisma`

## 🧪 Development Workflow

1. **Run scraper** to fetch competitor prices (currently mocked)
2. **Request AWAI suggestions** based on market data
3. **Review suggestions** in the dashboard
4. **Apply prices** with one click
5. **Monitor history** and performance

## 📈 Future Enhancements

- [ ] Real web scraping with Puppeteer/Playwright
- [ ] Live AWAI API integration
- [ ] Shopify/WooCommerce connectors
- [ ] Advanced analytics and charts
- [ ] Automated pricing rules engine
- [ ] Email notifications for price changes
- [ ] Multi-user authentication
- [ ] A/B testing for pricing strategies

## 🛠️ Tech Stack

- **Backend**: Node.js, Express, TypeScript, Prisma, SQLite
- **Frontend**: React, TypeScript, Vite, Axios
- **AI**: AWAI (stubbed)
- **Database**: SQLite (production: PostgreSQL/MySQL)

## 📝 License

MIT

## 🤝 Contributing

This is a private project. For questions, contact the development team.

---

**Status**: MVP Ready ✅  
**Next Steps**: Integrate real AWAI API and store connectors
