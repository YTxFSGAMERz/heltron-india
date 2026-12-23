# Heltron India - Engineering & Documentation Hub 📚

Welcome to the central documentation and engineering repository for **Heltron India** (`Heltron Batteries India Private Limited`). This portal contains comprehensive architectural blueprints, technical SEO guidelines, metallurgical whitepapers, API contracts, and operational runbooks.

---

For the redesigned storefront, staff dashboard and Firebase cutover, see [Commerce setup and launch checks](commerce.md).

## 🧭 Documentation Map

```
docs/
├── architecture/
│   └── system-architecture.md         # C4 models, Component Architecture, Data Flow
├── seo/
│   ├── seo-master-guide.md            # Technical SEO, Core Web Vitals, Schema.org, GEO (AI Search)
│   └── keyword-matrix.md              # Organic Keyword Matrix, Search Intent & SERP Mapping
├── engineering/
│   ├── hadi-spine-technology.md       # Hadi 100-Bar High Pressure Casting & Tubular Battery Metallurgy
│   └── cpcb-epr-circular-economy.md   # CPCB EPR Compliance, Lead Smelting & Scrap Trade-In Logistics
├── api/
│   └── api-reference.md               # Next.js 15 App Router REST API Specifications
└── operations/
    └── deployment-and-runbook.md      # Production Deployment, Firebase Hosting, DNS & GSC Manual
```

---

## 📑 Core Documentation Sections

### 1. [System Architecture](./architecture/system-architecture.md)
Detailed breakdown of the Next.js 15 App Router, React 19, and Tailwind CSS implementation. Includes C4 Context and Container diagrams, server vs. client rendering boundaries, state persistence via CartContext, and image optimization pipelines.

### 2. [SEO & GEO Master Guide](./seo/seo-master-guide.md)
The complete reference for maintaining Heltron's position as the #1 ranked battery store. Outlines 2026 Core Web Vitals standards (LCP, INP, CLS), comprehensive Schema.org JSON-LD definitions (`AutoPartsStore`, `Product`, `LocalBusiness`), E-E-A-T trust signals, and Generative Engine Optimization (GEO) protocols for AI engines (Perplexity, ChatGPT, Gemini, Claude).

### 3. [Keyword Matrix & SERP Strategy](./seo/keyword-matrix.md)
Search volume analysis, commercial vs. transactional intent segmentation, and landing page mapping across 4 primary pillars:
- Tall Tubular Inverter Batteries (150Ah, 200Ah, 220Ah)
- Pure Sine Wave Inverters & Home UPS Systems
- PM Surya Ghar Rooftop Solar & Solar Batteries
- Old Battery Scrap Exchange & Doorstep Trade-In

### 4. [Hadi 100-Bar Spine Technology](./engineering/hadi-spine-technology.md)
Deep metallurgical whitepaper explaining the engineering superiority of German Hadi 100-bar high-pressure die casting over traditional gravity casting. Covers micro-porosity elimination, antimony-selenium alloy chemistry, multi-tube woven gauntlets, and 1,200+ cycle life endurance.

### 5. [CPCB EPR & Circular Economy](./engineering/cpcb-epr-circular-economy.md)
Technical and regulatory framework for Heltron's closed-loop lead acid battery recycling program compliant with the Battery Waste Management Rules (BWMR) 2022. Explains the doorstep scrap valuation formula and green smelting processes.

### 6. [REST API Reference](./api/api-reference.md)
Contract documentation for Next.js Route Handlers:
- `POST /api/pincode` — Real-time pincode deliverability and transit estimation.
- `GET/POST /api/products` — Dynamic product catalog queries and inventory check.
- `POST /api/orders` — Checkout order submission and scrap discount redemption.
- `POST /api/partner` — B2B franchise and dealership lead capture.
- `POST /api/support` — Warranty registration, claims, and ticket logging.

### 7. [Deployment & Operations Runbook](./operations/deployment-and-runbook.md)
Production deployment instructions, Firebase integration, environment variables configuration, Cloudflare caching rules, and Google Search Console indexing workflows.

---

*For urgent engineering or corporate queries, contact the Heltron Systems Team at tech@heltronindia.com.*
