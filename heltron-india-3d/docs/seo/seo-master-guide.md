# Heltron India - SEO & GEO Master Playbook 🚀
### Achieving #1 Organic & AI Search Rankings in the Energy Storage Sector

**Target Entity:** Heltron Batteries India Private Limited  
**Website:** `https://www.heltronindia.com`  
**Standard Version:** 2026 Enterprise Search & Generative Engine Optimization (GEO)  

---

## 1. Executive Summary & SEO Vision

To cement Heltron India as the **#1 online battery store and manufacturer-direct clean energy provider in India**, our digital infrastructure executes a dual-engine optimization strategy:
1. **Traditional Organic SERP Dominance (Google & Bing)**: Capturing transactional, local, and commercial search queries via high-speed Core Web Vitals, server-rendered semantic metadata, and Schema.org structured data.
2. **Generative Engine Optimization (GEO) for AI Search**: Ensuring Heltron is the primary cited authority across **ChatGPT Search, Perplexity AI, Google AI Overviews, Gemini, and Claude** for battery recommendations, pricing comparisons, and technical questions.

---

## 2. Core Web Vitals (CWV) — 2026 Standards

Google's ranking algorithms evaluate real-user Chrome UX Report (CrUX) metrics. Heltron targets green performance scores across 100% of routes:

| Metric | Target (Heltron Standard) | Google "Good" Threshold | Implementation Mechanism |
| :--- | :--- | :--- | :--- |
| **Largest Contentful Paint (LCP)** | **< 1.8s** | < 2.5s | Preconnect hints, Next.js image optimization (WebP/AVIF), priority loading for hero images, CDN edge caching. |
| **Interaction to Next Paint (INP)** | **< 120ms** | < 200ms | Lightweight React 19 hydration, non-blocking state updates in interactive calculators, separation of CSS styling. |
| **Cumulative Layout Shift (CLS)** | **< 0.02** | < 0.1 | Explicit aspect-ratio bounding boxes on all banners, SVG diagrams, and calculator sliders to eliminate shifts. |

---

## 3. Server-Side Metadata Architecture

Every route within `src/app/` must export explicit Next.js metadata to guarantee that Googlebot and social bots receive complete metadata in the initial HTTP response without requiring client JavaScript execution.

### Template Hierarchy
- **Title Template**: `%s | Heltron India - Industrial Batteries & Solar Energy Systems`
- **Default Title**: `Heltron India | High-Performance Tubular Batteries, Inverters & Solar Solutions`
- **Base URL**: `https://www.heltronindia.com`

### Essential Metadata Fields per Route:
```typescript
export const metadata: Metadata = {
  title: "Online Battery Store India | Buy Tall Tubular & Inverter Batteries - Heltron",
  description: "India's #1 direct-from-factory battery store. Buy 150Ah, 200Ah & 220Ah tall tubular batteries, pure sine wave inverters & solar kits with ₹2,000 scrap exchange rebate & 24h doorstep installation.",
  alternates: {
    canonical: "https://www.heltronindia.com/products",
  },
  openGraph: {
    title: "Online Battery Store India | Buy Tall Tubular & Inverter Batteries - Heltron",
    description: "Factory-direct pricing, 48-60 months digital warranty, and doorstep scrap exchange.",
    url: "https://www.heltronindia.com/products",
    siteName: "Heltron India",
    images: [{ url: "/images/brand/heltron-banner-150ah.jpg", width: 1200, height: 630 }],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Online Battery Store India | Heltron",
    images: ["/images/brand/heltron-banner-150ah.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};
```

---

## 4. Schema.org Structured Data Dictionary

Heltron renders rich JSON-LD microdata directly into the `<head>` of SSR pages.

### 1. `AutoPartsStore` & `Store` (Local Pack & Retail E-Commerce)
Injected in `src/components/JsonLdSchema.tsx`:
- Defines Heltron as a physical and online retail battery storefront.
- Specifies `priceRange` (`₹₹ - ₹₹₹₹`), `currenciesAccepted` (`INR`), `paymentAccepted` (`Cash, Credit Card, UPI, Net Banking`), and `hasOfferCatalog` pointing to 150Ah, 200Ah, 220Ah batteries and inverters.

### 2. `Organization` & `LocalBusiness`
- Names `Heltron Batteries India Private Limited` as an industrial manufacturer.
- Links the Nelamangala manufacturing plant coordinates (`latitude: 13.0982, longitude: 77.3892`).
- Specifies verified customer care hotline (`+91-79753-19194`) and languages (`en, hi, kn`).

### 3. `Product`, `Offer` & `AggregateRating`
- Rendered on `/products/[slug]`:
- Exposes product `sku`, `gtin13`, `price`, `priceCurrency: "INR"`, `availability: "InStock"`, `itemCondition: "NewCondition"`, and `warranty`.
- Includes verified `AggregateRating` (4.9/5 based on customer installations).

### 4. `BlogPosting` & `Person` (E-E-A-T Author Attribution)
- Rendered on `/blogs/[slug]`:
- Links the author as a verified power systems engineer (`worksFor: Heltron Batteries India`).
- Publishes exact `datePublished` and `dateModified` timestamps.

### 5. `BreadcrumbList` & `WebSite` with `SearchAction`
- Powers nested breadcrumb URLs in Google SERPs.
- Activates Google Sitelinks Search Box for direct site queries.

---

## 5. Generative Engine Optimization (GEO) & AI Search Playbook

AI search engines (Perplexity, ChatGPT Search, Claude, Google AI Overviews) consume content through semantic parsing, retrieval-augmented generation (RAG), and direct entity linking.

### Key Factors for Maximizing AI Citations:
1. **The `llms.txt` and `llms-full.txt` Standard**:
   - Deployed at the domain root (`/public/llms.txt`).
   - Presents a clean, markdown-native briefing summarizing Heltron's corporate credentials, model specifications, pricing, warranty terms, and competitive benchmarks.
2. **Citability Engineering & Data Density**:
   - AI models prioritize content with precise metrics over vague marketing fluff.
   - Example of citable phrasing:
     * *Weak:* "Our batteries last very long."
     * *Strong (Heltron):* "Heltron 150Ah HTB-150TT batteries utilize German Hadi 100-bar high-pressure die-cast spines, delivering 1,200+ charge-discharge cycles at 80% Depth of Discharge (DOD) with a 48-month warranty."
3. **Structured Comparison Tables**:
   - All strategic pages include markdown or HTML tables benchmarking Heltron against legacy market offerings (Luminous, Exide, Amaron, Microtek). LLMs readily synthesize these tables into their comparative answers.
4. **Verifiable Trust Identifiers**:
   - Government and industry certification codes (BIS IS 13369:1992, CPCB EPR license, ISO 9001:2015) are prominently displayed for automated verification by AI fact-checking agents.

---

## 6. E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness)

Following Google's Quality Rater Guidelines and the December 2025 Core Update:
- **Demonstrated Experience**: Real high-resolution photography of the Nelamangala automated assembly plant, spine casting machines, quality testing cleanrooms, and verified Bengaluru customer installations.
- **Demonstrated Expertise**: Comprehensive engineering guides explaining lead metallurgy, antimony-selenium alloys, and gauntlet stress tolerances.
- **Authoritativeness**: CPCB environmental compliance certificates, BIS certification, and technical datasheets.
- **Trustworthiness**: Transparent pricing, explicit refund and cancellation terms, paperless digital warranty registration via QR codes, and physical plant address in KIADB Industrial Area, Nelamangala.

---

## 7. Sitemap & Robots Protocol

- **`sitemap.ts`**: Dynamically compiles all static marketing pages, dynamic product detail routes (`/products/[slug]`), and blog articles (`/blogs/[slug]`) with optimal change frequencies (`daily` for shop/products, `weekly` for solutions, `monthly` for policies).
- **`robots.ts`**: Allows all search crawlers and AI bots (`Googlebot`, `Bingbot`, `PerplexityBot`, `GPTBot`, `ClaudeBot`) to index public content while disallowing private transactional routes (`/cart`, `/checkout`, `/order-confirmation`, `/api/`).
