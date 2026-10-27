# Heltron India - Information Architecture & Site Structure

## 1. Complete URL Hierarchy

```
https://www.heltronindia.com/
│
├── / (Homepage - Cinematic Hero, Sizing, Scrap Exchange, Factory Trust, Technology Cutaway)
│
├── /products/ (Comprehensive Product Catalog)
│   ├── /products/heltron-150ah-tall-tubular (Flagship 150Ah Inverter Battery)
│   ├── /products/heltron-200ah-tall-tubular (Heavy-Duty 200Ah Inverter Battery)
│   ├── /products/heltron-220ah-tall-tubular (Commercial 220Ah Jumbo Tubular)
│   ├── /products/heltron-100ah-tall-tubular (Compact 100Ah Tubular)
│   ├── /products/heltron-1100va-pure-sine-wave-inverter (1100VA Sine Wave Inverter)
│   ├── /products/heltron-ups-3500-heavy-duty (3500VA Commercial Inverter/UPS)
│   ├── /products/heltron-solar-c10-tall-tubular (150Ah Solar C10 Battery)
│   ├── /products/heltron-solar-rooftop-kit-3kw (3kW PM Surya Ghar Complete Kit)
│   └── /products/heltron-eride-120ah-traction (120Ah E-Rickshaw Traction Battery)
│
├── /solar-solutions/ (Rooftop Solar, PM Surya Ghar DBT, Net Metering)
├── /inverters/ (Pure Sine Wave & Heavy Duty Power Backup)
├── /commercial-solutions/ (B2B, Industrial 3-Phase UPS, Hospital & IT Backup)
├── /e-ride/ (Electric Mobility, E-Rickshaw Traction Batteries)
│
├── /load-calculator/ (29-Appliance Interactive Household & Office Sizing Tool)
├── /compare/ (Side-by-side Battery & Inverter Specification Comparison)
├── /shop/ (E-Commerce Catalog & Instant Scrap Trade-in Checkout)
│
├── /store-locator/ (120+ Verified Dealer & Service Centers in Karnataka)
├── /become-a-partner/ (B2B Dealership & Franchise Inquiries)
├── /support/ (Customer Support, Service Requests & Escalation Matrix)
├── /warranty-policy/ (Digital QR Warranty Registration & Pro-Rata Matrix)
│
├── /about-us/ (Nelamangala Factory Tour, Leadership, R&D Lab & Certifications)
├── /sustainability-and-epr/ (CPCB Battery Recycling, EPR Protocol, Green Lead)
├── /careers/ (Engineering & Operations Job Openings)
├── /media-room/ (Press Releases, Factory Inauguration & Media Coverage)
├── /contact-us/ (Corporate HQ, Plant Address, Toll-Free Line)
│
├── /blogs/ (Engineering Knowledge Base & Consumer Buying Guides)
│   ├── /blogs/pm-surya-ghar-subsidy-guide-2026
│   └── ... (Quarterly editorial calendar additions)
│
├── /privacy-policy/
├── /terms-and-conditions/
└── /cancellation-and-returns/
```

---

## 2. Topic Clusters & Internal Linking Silos

```mermaid
graph TD
    subgraph "Core Hub: Power Backup & Storage"
        P_Home["/ (Home)"]
        P_Cat_Inverters["/inverters"]
        P_Prod_150["/products/heltron-150ah-tall-tubular"]
        P_Prod_200["/products/heltron-200ah-tall-tubular"]
        P_Prod_Inv["/products/heltron-1100va-pure-sine-wave-inverter"]
        P_Calc["/load-calculator"]
        
        P_Home --> P_Cat_Inverters
        P_Cat_Inverters --> P_Prod_150
        P_Cat_Inverters --> P_Prod_200
        P_Cat_Inverters --> P_Prod_Inv
        P_Prod_150 <--> P_Calc
        P_Prod_200 <--> P_Calc
    end

    subgraph "Core Hub: Renewable Solar Energy"
        P_Solar["/solar-solutions"]
        P_Blog_Surya["/blogs/pm-surya-ghar-subsidy-guide-2026"]
        P_Prod_SolarKit["/products/heltron-solar-rooftop-kit-3kw"]
        P_Prod_SolarBat["/products/heltron-solar-c10-tall-tubular"]
        
        P_Solar --> P_Blog_Surya
        P_Blog_Surya --> P_Prod_SolarKit
        P_Blog_Surya --> P_Prod_SolarBat
        P_Solar --> P_Prod_SolarKit
    end

    subgraph "Core Hub: Trust, ESG & Plant Authority"
        P_About["/about-us"]
        P_EPR["/sustainability-and-epr"]
        P_Warranty["/warranty-policy"]
        P_Store["/store-locator"]
        
        P_About --> P_Warranty
        P_About --> P_EPR
        P_Warranty --> P_Store
    end
```

---

## 3. Breadcrumb Navigation & Schema Mapping

Every product and blog route must reflect exact breadcrumb structured data (`BreadcrumbList`):

### Product Breadcrumbs:
`Home > Products > [Product Category] > [Product Name]`
- Item 1: `https://www.heltronindia.com/` (Home)
- Item 2: `https://www.heltronindia.com/products` (Products)
- Item 3: `https://www.heltronindia.com/inverters` or `/solar-solutions` (Category)
- Item 4: `https://www.heltronindia.com/products/[slug]` (Current Product)

### Blog Breadcrumbs:
`Home > Knowledge Center > [Category] > [Article Title]`
- Item 1: `https://www.heltronindia.com/` (Home)
- Item 2: `https://www.heltronindia.com/blogs` (Knowledge Center)
- Item 3: `https://www.heltronindia.com/blogs/[slug]` (Article)

---

## 4. Canonical URL & Indexation Governance

1. **Protocol & Host**: All canonical tags must resolve to `https://www.heltronindia.com` (with lowercase path and no trailing slash, unless home).
2. **Filtered & Parameterized URLs**:
   - Query strings for sort/filter (`?category=...`, `?sort=...`, `?search=...`) must canonicalize to the parent category/catalog page to prevent duplicate content indexation.
3. **Noindex Directives**:
   - Cart (`/cart`), Checkout (`/checkout`), Order Confirmation (`/order-confirmation`), and internal APIs (`/api/*`) are strictly excluded via `robots.ts` and `X-Robots-Tag: noindex, nofollow`.
