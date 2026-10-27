# Heltron India - SEO Implementation Roadmap (Phases 1-4)

```mermaid
flowchart TD
    Phase1["Phase 1: Foundation (Weeks 1-4)<br/>• Next.js 15 SSR Metadata Refactoring<br/>• Full Schema.org JSON-LD (Product, Article, LocalBusiness)<br/>• GEO Assets (llms.txt, llms-full.txt)<br/>• Sitemap & Robots Optimization"]
    Phase2["Phase 2: Expansion (Weeks 5-12)<br/>• Core Buying Guides & Category Pillars<br/>• Doorway-Compliant Bengaluru Regional Hubs<br/>• Google Search Console & CrUX Baseline<br/>• Scrap Battery Calculator Optimization"]
    Phase3["Phase 3: Scale (Weeks 13-24)<br/>• PM Surya Ghar Solar Subdomain / Silo<br/>• Commercial B2B RFQ Portals<br/>• High-Authority Backlink Acquisition<br/>• INP & LCP Core Web Vitals Optimization"]
    Phase4["Phase 4: Authority (Months 7-12)<br/>• Technical Whitepapers & Engineering Byline E-E-A-T<br/>• Industry Awards & ESG Reporting<br/>• Brand Mentions & PR Footprint<br/>• Voice & AI Overviews Dominance"]

    Phase1 --> Phase2 --> Phase3 --> Phase4
```

---

## Phase 1: Technical Foundation & Core Infrastructure (Weeks 1-4)

### Objectives
Eliminate all search engine crawl/index barriers, establish dynamic server-rendered metadata on Next.js 15, deploy Schema.org v29.4 JSON-LD, and establish AI search engine accessibility via `llms.txt`.

### Key Deliverables & Action Items
1. **RSC Metadata Engine Refactoring**:
   - Extract interactive logic from `"use client"` pages (`/products/[slug]`, `/blogs/[slug]`, `/solar-solutions`, `/inverters`, `/about-us`, `/commercial-solutions`, `/careers`, etc.) into dedicated client components.
   - Implement `generateMetadata()` on server pages with page-specific titles (30-60 chars), descriptions (120-160 chars), OpenGraph tags, and canonical links.
2. **Schema.org Structured Data**:
   - Deploy `Product`, `Offer`, `AggregateRating`, `Brand`, `hasCertification` schema in initial SSR HTML for Google Shopping free listings.
   - Deploy `Article`, `BlogPosting`, `Person` (Author), and `BreadcrumbList` schema for all blog posts.
   - Deploy `LocalBusiness` (Nelamangala Plant) with geo-coordinates, priceRange, openingHours, and telephone.
   - Deploy `WebSite` with `potentialAction` (SearchAction) on root layout.
3. **Generative Engine Optimization (GEO)**:
   - Deploy `public/llms.txt` and `public/llms-full.txt` formatted for AI crawlers (Perplexity, ChatGPT, Gemini, Claude).
4. **Sitemap & Robots**:
   - Update `src/app/sitemap.ts` to include missing routes (`/compare`, `/support`, `/shop`), image sitemaps, and last-modified dates.
   - Enhance `src/app/robots.ts` with explicit rules.
5. **Automated Verification**:
   - Create `src/scripts/test-seo-architecture.mjs` to continuously verify metadata lengths, schema syntax, and sitemap integrity in CI.

---

## Phase 2: Category Expansion & Local Metro Authority (Weeks 5-12)

### Objectives
Establish rank dominance for high-intent queries in Bengaluru Urban & Rural and build the top-of-funnel consumer buying guide ecosystem.

### Key Deliverables & Action Items
1. **Category Pillar Optimization**:
   - Enrich `/inverters` and `/solar-solutions` with 800+ words of unique editorial content, comparison tables, and FAQ accordions.
   - Implement `CollectionPage` and `ItemList` schema for category catalog listings.
2. **Doorway-Compliant Bengaluru Regional Hubs**:
   - Create primary city service hub for Bengaluru Metro adhering strictly to Quality Gates (< 30 locations, 60%+ unique local content, specific local landmarks, local technician team bios).
   - Target zones: Nelamangala (KIADB Factory), Peenya Industrial Estate, Whitefield Tech Corridor, Electronic City, and JP Nagar Corporate HQ.
3. **Google Business Profile (GBP) Synchronization**:
   - Verify Nelamangala manufacturing plant on Google Business Profile with video verification.
   - Ensure 100% NAP (Name, Address, Phone) consistency across website footer, schema, and GBP.
   - Connect official WhatsApp channel (+91-79753-19194) for direct messaging.
4. **Scrap Battery Calculator Optimization**:
   - Add structured FAQ and conversion triggers directly under the battery scrap trade-in calculator to capture high-intent replacement queries.

---

## Phase 3: B2B Commercial Scale & Government Schemes (Weeks 13-24)

### Objectives
Capture high-value B2B commercial leads (hospitals, schools, factories) and establish Heltron as the authority on PM Surya Ghar rooftop solar in Karnataka.

### Key Deliverables & Action Items
1. **PM Surya Ghar Content Silo**:
   - Publish comprehensive guides on BESCOM, HESCOM, MESCOM, GESCOM net-metering processes.
   - Add interactive subsidy calculator estimating exact state and central DBT payouts.
2. **Commercial Solutions Landing Pages**:
   - Create dedicated sub-solutions for:
     - Healthcare & Hospital Power Backup
     - Educational Institutions & Colleges
     - Manufacturing & CNC Machinery UPS
     - Electric Vehicle / E-Rickshaw Fleet Operators
3. **High-Authority Backlink Acquisition**:
   - Submit press releases and factory inauguration coverage to regional business outlets (Deccan Herald, Times of India Bangalore, The Hindu Business Line, Economic Times Energy).
   - Partner with certified solar installer directories (MNRE empanelled vendors list).
4. **Core Web Vitals Optimization**:
   - Audit INP (Interaction to Next Paint) across mobile devices.
   - Preload primary LCP hero assets and optimize font display (`swap`).

---

## Phase 4: National Authority & AI Search Dominance (Months 7-12)

### Objectives
Solidify Heltron India as a top 3 national challenger brand alongside Luminous and Exide, securing AI search citations and industry thought leadership.

### Key Deliverables & Action Items
1. **Engineering Whitepaper Series**:
   - Publish quarterly technical whitepapers on electrochemical battery degradation, heavy-duty alloy casting, and circular economy battery recycling.
   - Author attribution linking to verified LinkedIn profiles and industry research papers.
2. **CPCB EPR Recycling Portal Authority**:
   - Launch public ESG sustainability dashboard showcasing lead reclamation metrics and environmental impact reduction.
   - Secure backlinks from clean-tech organizations, green energy publications, and government portal mentions.
3. **Continuous GEO & AI Overviews Monitoring**:
   - Monitor brand citations on ChatGPT, Perplexity, and Google AI Overviews for queries like *"best inverter battery manufacturer in Bangalore"* and *"Hadi spine battery benefits"*.
   - Update `llms.txt` and `llms-full.txt` quarterly with new product specifications, price revisions, and warranty updates.
