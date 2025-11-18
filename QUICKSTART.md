# 🚀 Quick Start Guide

## Get Running in 5 Minutes

### Prerequisites
- Windows 10 or higher
- Node.js 18+ installed
- PowerShell or Terminal

---

## Step 1: Navigate to Project
```powershell
cd C:\Users\jacob\Desktop\awai-ecommerce-pricing-engine
```

---

## Step 2: Setup Backend (2 minutes)
```powershell
# Install dependencies
cd backend
npm install

# Setup database
npx prisma generate
npx prisma migrate dev --name init

# Add sample data
npm run seed
```

Expected output:
```
🌱 Seeding database...
  ✅ Created 3 competitors
  ✅ Created 5 products
  ✅ Created 15 competitor prices
  ...
✅ Database seeded successfully!
```

---

## Step 3: Setup Frontend (1 minute)
```powershell
cd ..\frontend
npm install
```

---

## Step 4: Start Backend Server
```powershell
cd ..\backend
npm run dev
```

You should see:
```
🚀 AWAI E-Commerce Pricing Engine
=====================================
✅ Server running on http://localhost:3000
✅ Environment: development
✅ Database: file:./dev.db
```

**Leave this terminal open!**

---

## Step 5: Start Frontend (New Terminal)
```powershell
cd C:\Users\jacob\Desktop\awai-ecommerce-pricing-engine\frontend
npm run dev
```

You should see:
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:5173/
```

---

## Step 6: Open Dashboard

Open your browser to: **http://localhost:5173**

You should see:
- 🖥️ Dashboard with product list
- 💰 Current prices for 5 products
- 🏪 3 competitors (Amazon, Walmart, Target)
- 🤖 AWAI integration ready

---

## Try It Out!

### 1. Select a Product
Click on "Professional Laptop 15"" in the sidebar

### 2. Run Scraper
Click the **"🕷️ Run Scraper"** button at the top
- Generates competitor prices
- Updates in real-time
- See price comparison table

### 3. Get AI Suggestions
Click the **"🤖 Ask AWAI for Suggestions"** button
- Analyzes competitor prices
- Generates optimal pricing
- Shows confidence scores

### 4. Apply Suggestion
Review the AI suggestion card
Click **"Apply This Suggestion"**
- Updates product price
- Creates price history entry
- Logs to "store" (mocked)

---

## 🎉 Success!

You now have a fully working pricing engine with:
- ✅ Competitor price tracking
- ✅ AI-powered pricing suggestions
- ✅ Real-time dashboard
- ✅ Complete audit trail

---

## Next: Integrate Real Services

### Connect Real AWAI API

1. Get your AWAI API key
2. Edit `backend/.env`:
   ```env
   AWAI_API_KEY=your_actual_key_here
   AWAI_API_URL=https://api.awai.com/v1/pricing
   ```
3. Update `ai-pricing/awaiClient.ts` (see TODO comments)

### Add Web Scraping

1. Install Puppeteer:
   ```powershell
   cd backend
   npm install puppeteer
   ```
2. Update `backend/src/services/scraperService.ts`
3. Add CSS selectors for each competitor

### Connect to Shopify

1. Get Shopify API credentials
2. Edit `backend/.env`:
   ```env
   SHOPIFY_STORE_URL=your-store.myshopify.com
   SHOPIFY_ACCESS_TOKEN=your_token
   ```
3. Install Shopify package:
   ```powershell
   npm install @shopify/shopify-api
   ```
4. Update `backend/src/services/storeService.ts`

---

## Troubleshooting

### Backend won't start
```powershell
# Regenerate database
cd backend
npx prisma generate
npx prisma migrate dev
npm run seed
```

### Frontend can't connect
- Ensure backend is running on port 3000
- Check for CORS errors in browser console

### Port already in use
```powershell
# Find and kill process
netstat -ano | findstr :3000
taskkill /PID <pid> /F
```

---

## 📚 Full Documentation

- **Complete Guide**: `PROJECT_SUMMARY.md`
- **Architecture**: `docs/architecture.md`
- **API Docs**: `docs/api-design.md`
- **Main README**: `README.md`

---

## 🎯 Quick Commands Reference

### Backend
```powershell
cd backend
npm run dev          # Start development server
npm run build        # Build for production
npx prisma studio    # Open database GUI
npm run seed         # Reset with sample data
```

### Frontend
```powershell
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

---

**Time to Working App**: ~5 minutes  
**Status**: Ready to use! 🎉
