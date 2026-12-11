# System Architecture Blueprint

## Heltron India Web Platform & Digital Storefront

**Document ID:** ARCH-2026-V1  
**Target:** Production Architecture for `https://www.heltronindia.com`  
**Stack:** Next.js 15.1.7 (App Router), React 19.0.0, TypeScript 5.7.3, Tailwind CSS 3.4.17, Cloud Firestore 11.3.1  

---

## 1. System Context (C4 Level 1)

The Heltron India web application serves as the single digital point of contact for retail customers, commercial enterprises, B2B franchise dealers, and AI search crawlers.

```mermaid
graph TD
    RetailUser["Retail Customer (Homeowner / EV Owner)"]
    B2BUser["B2B Dealer / Solar EPC Installer"]
    SearchBot["Search Crawlers (Googlebot, Bing, Perplexity, GPTBot)"]
    
    System["Heltron Digital Platform (Next.js 15)"]
    
    PaymentGateway["Payment Gateway (Razorpay / UPI)"]
    RecyclingCenter["CPCB Authorized Lead Smelter"]
    Logistics["Doorstep Logistics & Technician Fleet"]
    CloudFirestore["Cloud Firestore (Orders & Leads)"]
    
    RetailUser -->|Browse, size load, buy batteries & exchange scrap| System
    B2BUser -->|Apply for dealership & wholesale orders| System
    SearchBot -->|Index SSR pages, sitemaps, JSON-LD, llms.txt| System
    
    System -->|Process digital transactions| PaymentGateway
    System -->|Dispatch battery scrap for closed-loop recycling| RecyclingCenter
    System -->|Trigger 24h doorstep delivery & installation| Logistics
    System -->|Persist customer orders, partner leads & tickets| CloudFirestore
```

---

## 2. Container Architecture (C4 Level 2)

The application utilizes a hybrid SSR (Server-Side Rendering) and CSR (Client-Side Rendering) architecture via the Next.js App Router.

```mermaid
graph TD
    ClientBrowser["Client Web Browser (Desktop / Mobile)"]
    EdgeCDN["Cloudflare / Edge Network CDN (Cache & SSL)"]
    
    subgraph NextServer["Next.js 15 Application Server"]
        AppRouter["App Router (app/)"]
        ServerComponents["React Server Components (RSC)"]
        MetadataEngine["Metadata & OpenGraph Generator"]
        JsonLdEngine["Schema.org JSON-LD Injector"]
        RouteHandlers["API Route Handlers (app/api/)"]
    end
    
    subgraph ClientRuntime["Client React 19 Hydration"]
        CartProvider["CartContext (State & LocalStorage)"]
        LoadCalcEngine["Load Calculator Logic (29 Appliances)"]
        ScrapEstimator["Scrap Exchange Valuation Engine"]
        FramerMotion["Framer Motion Animation Layer"]
    end
    
    subgraph DataStorage["Persistence & External Services"]
        FirestoreDB[("Cloud Firestore")]
        FirebaseStorage[("Cloud Storage (Assets)")]
    end
    
    ClientBrowser -->|HTTPS Requests| EdgeCDN
    EdgeCDN -->|Dynamic / SSR Requests| AppRouter
    
    AppRouter --> ServerComponents
    ServerComponents --> MetadataEngine
    ServerComponents --> JsonLdEngine
    ServerComponents -->|Render Initial HTML| ClientBrowser
    
    ClientBrowser --> ClientRuntime
    ClientRuntime -->|Async API Calls (JSON)| RouteHandlers
    
    RouteHandlers -->|Read / Write| FirestoreDB
    AppRouter -->|Serve Static Media| FirebaseStorage
```

---

## 3. Server vs. Client Component Boundaries

To maximize SEO discoverability, page speed (Core Web Vitals), and interactive responsiveness, the application strictly separates Server and Client Component roles:

### Server Components (`RSC`)
- **Role**: Execute exclusively on the server at request time or build time (SSG/ISR).
- **Locations**:
  - `src/app/layout.tsx` (Global root metadata, fonts, JSON-LD injection)
  - `src/app/products/[slug]/page.tsx` (`generateMetadata()`, `generateStaticParams()`, Product Schema)
  - `src/app/blogs/[slug]/page.tsx` (`generateMetadata()`, `generateStaticParams()`, Article/BlogPosting Schema)
  - All route `layout.tsx` files (`/solar-solutions/layout.tsx`, `/products/layout.tsx`, etc.)
- **Advantages**: Zero JavaScript sent to the client for page structure, perfect initial HTML crawling for Googlebot and LLM scrapers.

### Client Components (`"use client"`)
- **Role**: Handle interactive state, form validation, and reactive UI elements.
- **Locations**:
  - `src/components/LuminousLoadCalculator.tsx` (Slider interactions, dynamic Ah calculation)
  - `src/components/BatteryExchangeCalculator.tsx` (Scrap selection and instant pricing calculation)
  - `src/components/ProductCompareBar.tsx` & `src/app/compare/page.tsx` (Client side-by-side array manipulation)
  - `src/context/CartContext.tsx` (Cart items, doorstep delivery pincode validation, checkout state)
  - `src/components/Header.tsx` (Mobile hamburger toggle, search drawer, cart badge)
- **Advantage**: Fast client-side feedback without server roundtrips.

---

## 4. State Management Architecture

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant Page as Product Detail / Catalog
    participant Cart as CartContext
    participant LocalStorage as Browser Storage
    participant API as /api/orders
    participant DB as Cloud Firestore

    Customer->>Page: Selects 150Ah Battery + "With Scrap Exchange"
    Page->>Cart: addToCart(item, scrapOption=true)
    Cart->>Cart: Deducts ₹2,000 Scrap Credit from Subtotal
    Cart->>LocalStorage: Persist cart state & delivery pincode
    Customer->>Cart: Clicks "Proceed to Checkout"
    Customer->>Cart: Enters Delivery Address & Contact Details
    Cart->>API: POST /api/orders (payload with items, scrap rebate & address)
    API->>DB: Create Order document (status: "confirmed")
    API-->>Cart: Return orderId & delivery date
    Cart->>Customer: Route to /order-confirmation?id=HLT-XXXX
```

---

## 5. Interactive Calculators Logic Flow

### A. Load Calculator (`/load-calculator`)
1. User adjusts quantity sliders for up to 29 appliances (LED lights, ceiling fans, 43" Smart TV, refrigerator, mixer grinder, air conditioner, laptop).
2. The engine computes:
   $$\text{Total Running Wattage (W)} = \sum (\text{Appliance Wattage} \times \text{Quantity})$$
   $$\text{Required Inverter VA} = \frac{\text{Total Wattage}}{\text{Power Factor (0.8)}} \times 1.25 \text{ (Surge Safety)}$$
   $$\text{Battery Capacity (Ah)} = \frac{\text{Total Wattage} \times \text{Desired Backup Hours}}{\text{System Voltage (12V/24V/48V)} \times \text{Battery Efficiency (0.8)} \times \text{Depth of Discharge (0.8)}}$$
3. Outputs recommended Heltron battery model (HTB-150TT, HTB-200TT, or HTB-220TT) and matching pure sine wave inverter.

### B. Battery Scrap Trade-In Estimator
1. User selects old battery type:
   - 100Ah – 135Ah Inverter Battery: **₹2,000 cash rebate**
   - 150Ah – 160Ah Tall Tubular Battery: **₹2,500 cash rebate**
   - 200Ah – 220Ah Jumbo Tubular Battery: **₹3,000 cash rebate**
   - Commercial / Solar / 4-Wheeler Battery: **₹3,500 cash rebate**
2. Rebate is credited upfront during checkout.
3. Logistics delivery executive verifies and collects scrap during doorstep installation of the new battery.

---

## 6. Media & Asset Pipeline

- **Images**: Located in `/public/images/` categorized by domain (`brand`, `corporate`, `products`, `technology`, `factory`, `badges`).
- **Formats**: WebP and high-resolution JPEG with width/height attributes for zero layout shift (CLS < 0.02).
- **Icons**: Modular Lucide React vector icons imported on demand to prevent bundle bloat.
