# Deployment & Operations Runbook 🚢
### Production Build, Firebase Hosting, DNS, SSL & Search Console Manual

**Production Domain:** `https://www.heltronindia.com`  
**Host Infrastructure:** Firebase Hosting / Next.js Server Runtime  
**Document Revision:** 2026.1  

---

## 1. Prerequisites & Environment Setup

Ensure the production environment contains the following tools:
- Use Node 26.x on Vercel. The local `.nvmrc` selects Node 24.12.0.
- Use npm with the committed lockfile. See [build runtime and install scripts](../commerce.md#build-runtime).
- **Firebase CLI**: `npm install -g firebase-tools`
- **Git**: Configured for repository `YTxFSGAMERz/Heltron-India`

### Required Environment Variables (`.env.production`)
```env
NEXT_PUBLIC_BASE_URL=https://www.heltronindia.com
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=heltron-india.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=heltron-india
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=heltron-india.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=9823412...
NEXT_PUBLIC_FIREBASE_APP_ID=1:9823412...:web:...
```

---

## 2. Production Build & Test Protocol

Before deploying to production, execute the 3-step verification suite:

```bash
# Step 1: Install clean dependencies
npm ci

# Step 2: Run automated SEO architecture & engine tests
node src/scripts/test-seo-architecture.mjs
node src/scripts/test-seo-engine.mjs

# Step 3: Execute Next.js type-checking & production compile
npm run build
```

Expected output:
- `✓ Compiled successfully`
- `✓ Generating static pages (SSG/ISR)`
- `✓ Finalizing page optimization`
- Zero TypeScript (`tsc`) compilation errors.

---

## 3. Deployment Commands

### Deploying to Firebase Hosting
```bash
# Log into authorized Firebase account
firebase login

# Validate active project selection
firebase use heltron-india

# Deploy hosting and security rules
firebase deploy --only hosting,firestore:rules,firestore:indexes
```

---

## 4. Domain, DNS & SSL Configuration

Configure your domain DNS zone file (Cloudflare, GoDaddy, or Namecheap) with the following records:

| Record Type | Name / Host | Target / Value | TTL | Proxy Status |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `@` (apex) | `199.36.158.100` | Auto | DNS Only / Proxied |
| **CNAME** | `www` | `heltron-india.web.app.` | Auto | Proxied |
| **TXT** | `@` | `google-site-verification=...` | Auto | DNS Only |

*SSL Certificate is automatically issued and renewed via Let's Encrypt / Google Trust Services.*

---

## 5. Google Search Console (GSC) & Indexing Protocol

To accelerate indexing and rank #1 for high-intent battery queries:

### 1. Sitemap Submission
1. Log into [Google Search Console](https://search.google.com/search-console).
2. Select property `https://www.heltronindia.com`.
3. Navigate to **Index > Sitemaps**.
4. Enter URL: `https://www.heltronindia.com/sitemap.xml` and click **Submit**.
5. Verify status reads **Success** with all routes detected.

### 2. URL Inspection & Priority Request
Request immediate indexing for primary transactional hubs:
- `https://www.heltronindia.com/`
- `https://www.heltronindia.com/products`
- `https://www.heltronindia.com/products/heltron-150ah-tall-tubular`
- `https://www.heltronindia.com/solar-solutions`
- `https://www.heltronindia.com/load-calculator`

### 3. Bing Webmaster Tools & IndexNow
- Submit `sitemap.xml` to Bing Webmaster Tools.
- Configure `IndexNow` API key to immediately ping Bing and Yandex when product prices or blog articles are updated.

---

## 6. Generative Engine Verification (GEO Audit)

Test AI search discoverability across engines:
- **Perplexity AI**: Query `"Heltron 150Ah tall tubular battery price and specifications"`. Confirm citation of `https://www.heltronindia.com/products/heltron-150ah-tall-tubular`.
- **ChatGPT Search**: Query `"Best inverter battery store in Bangalore with doorstep scrap trade-in"`. Verify citation of Nelamangala plant and ₹2,500 scrap rebate.
- **Google AI Overviews**: Verify presence of Hadi 100-bar spine casting bullet points in query results for `"Hadi spine inverter battery India"`.

---

## 7. Incident Response & Rollback Procedures

If a critical issue or regression occurs in production:
1. View recent deployment history:
   ```bash
   firebase hosting:releases:list
   ```
2. Instantly rollback to the previous stable release:
   ```bash
   firebase hosting:rollback
   ```
3. Inspect production logs:
   ```bash
   firebase hosting:channel:list
   ```
