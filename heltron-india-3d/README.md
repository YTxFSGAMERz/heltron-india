# Heltron storefront and After dusk

The [storefront](http://127.0.0.1:3100/) opens by default. Select **Experience in 3D** for [After dusk](http://127.0.0.1:3100/experience). The loading screen follows real startup milestones and fades after the first scene is ready. Visitors without accelerated WebGL can use the rendered version. **Back to website** returns to the shop.

Run `npm run qa:storefront` to check navigation, capacity selection, load estimates, exchange requests, cart persistence and asset isolation. Run `npm run qa:loader` on a WebGL-capable host to test slow and failed requests, recovery and a direct Cutaway link. `npm run qa:entry` records five cold starts per viewport. `npm run qa:performance` checks the storefront with the default software driver and `-- --hardware` records a separate accelerated comparison.

[Open the local preview](http://127.0.0.1:3100/) · [Compare graphics](artifacts/graphics/index.html) · [Visual walkthrough](artifacts/HIGHLIGHTS.jpg) · [Build and test](docs/after-dusk.md) · [Verification report](artifacts/HANDOFF.md)

Use Node 24.12 in this directory. The packed WebGL assets, local fonts and fallbacks are included. Start the production preview with `npm run build` followed by `npm start -- --hostname 127.0.0.1 --port 3100`. See the build guide for a fresh checkout.

Move the pointer across the garden, click the glass door or scroll into the [room](http://127.0.0.1:3100/experience#builder). Set quantities in the planner. **WhatsApp quote** opens a draft with this household’s load, backup time and recommendation.

Click the fan, TV, router, laptop, floor lamp or an individual ceiling light. The camera approaches that device. Scroll along its wire to the inverter. A device set to zero switches on at one unit. Selecting an active device preserves the count. [Watch the room and circuit walkthrough](artifacts/direct/current.mp4).

The inverter starts on. Press its power symbol in the [inverter view](http://127.0.0.1:3100/experience#pedestal) or the planner to switch off, then press again to restore the same setup. **Simulate power cut** runs the brief grid failure and automatic takeover. Use **Replay blackout** to repeat it.

Scroll through [Studio](http://127.0.0.1:3100/experience#nps-exterior), X-ray, Cutaway and Thermal. Selecting a mode moves to its point in the sequence. The section slider gives you control over the cut until you leave Cutaway.

In [Cutaway](http://127.0.0.1:3100/experience#view-Cutaway), scroll through the six cells or drag the slider from 3% to 97%. **Stepped** uses 95 fixed-camera Blender frames for each of the four battery sizes. Drag the battery to orbit the matching 3D model. **Reset camera** returns to the same frame. **Straight** moves a single clipping plane through the original assembly.

[Review the frames offline](artifacts/sections/inspect.html) to magnify the tubes and lid, step through the frames or save a transparent PNG. You can also [compare the browser recordings](artifacts/sections/comparison.mp4) or [rebuild the frames](docs/after-dusk.md#fixed-camera-cutaway).

**Display settings → Motion** defaults to **Animated**, including when the device limits motion. Choose **System** to follow the device or **Still** to use instant views. The browser remembers the selection. Wheel and vertical touch scrolling stay native.

**Display settings → Graphics quality** starts on **Automatic**. Choose **High** for a close look at the lettering and fine parts, or **Efficient** to reduce the number of pixels rendered on a busy device. [Compare the captures](artifacts/graphics/index.html) with the slider at the same viewport and zoom.

Click a layer in **Anatomy** to bring it forward, drag to orbit, then scroll a little in either direction to return to the assembly. The numbered controls offer keyboard access. [Watch the browser walkthrough](artifacts/direct/playthrough.mp4) or [review the gesture checks](artifacts/direct/results.json).

The nested project uses Next 16, React 19 and Three r187. Use [the current catalog](src/config/catalog.json) and [brand records](src/config/brand.config.ts) as the product references. See [decisions](DECISIONS.md) for the distinction between products and label studies.

With the preview server running, use `npm run preview:nvidia` to try Heltron in a separate Chrome window on the NVIDIA GPU. Run `npm run qa:nvidia` for the automated review. Both commands verify the GPU rendering Heltron. The [GPU guide](docs/after-dusk.md#nvidia-on-a-hybrid-laptop) covers the circuit walkthrough, NVENC and timing checks.

<details>
<summary>Historical v1 finder documentation, retained for provenance</summary>

# Heltron 3D home battery finder

Run `npm ci` and `npm run dev` to open the finder at `http://localhost:3000`. For a production preview, use `npm run build` followed by `npm start`. The existing product, warranty, support, and dealer pages retain their routes.

The 3D experience opens on a two-storey garden house modelled around the furnished lounge. Drag to look around, then click the glass door to enter at standing height. A wheel gesture interrupts the walk, and scrolling back retraces the same camera path. Switch on the reading lamp to light the wall and sofa, then return to the garden to see it through the glazing. The fan, reading lamp, TV and router are clickable. Select **Trace lamp backup** (or the corresponding control for the fan, TV or router) to follow that appliance’s AC branch. The camera stops at the inverter. Choose **Follow DC lead** to reach the NPS-T1500, then retrace the cable or open the casing and orbit its parts. You can pause, scrub and change appliances during a trace. Every chapter is reachable by click or scroll. The in-page motion control remembers the visitor’s choice. Browsers without WebGL use landscape or portrait frames captured from the same camera, including a second lighting pass for the selected lamp. Appliance tracing uses an interactive circuit diagram in that mode. The next phases are mapped in [the home power experience plan](docs/plans/home-power-experience.md).

The household selection also drives the sizing form and WhatsApp enquiry. The NPS-T1500 is an exterior visual example, its anatomy illustrates tubular construction, and the finder uses separate residential catalog entries. The story, camera path, part geometry, and inspector live in `src/components/finder`.

The shipped assets in `public/finder` are ready to serve. To rebuild the room, run Blender in background mode with `blender -b -P scripts/build-room.py`. The script renders the still and bakes the scene lighting. The shipped GLB also uses meshopt compression. To reproduce that step, run `npx --package=gltfpack@1.3.0 gltfpack -i public/finder/living-room.glb -o /tmp/living-room-packed.glb -cc -ce ext -kn -km`, then copy the packed file over the source GLB.

### Rebuilding the entrance

Build the glazed bay with `blender -b -P scripts/build-entrance.py`. Use the same gltfpack options shown above to compress the bay, keeping the named door nodes. The garden uses locally served adaptations of Poly Haven’s CC0 environment, tree scan and surface textures. [Ninomaru Teien](https://polyhaven.com/a/ninomaru_teien) · [Tree Small 02](https://polyhaven.com/a/tree_small_02) · [Grass Ground](https://polyhaven.com/a/grass_ground) · [Oak Wood Planks](https://polyhaven.com/a/oak_wood_planks) · [White Rough Plaster](https://polyhaven.com/a/white_rough_plaster)

With the production preview running, capture the two framings and pack their WebP sheets. The capture script uses Playwright and Chrome. Set `PLAYWRIGHT_MODULE` or `CHROME_BIN` to use an existing installation. The packer uses Python and Pillow.

```sh
STORY_URL=http://localhost:3000 node scripts/capture-story.mjs /tmp/heltron-frames landscape
STORY_URL=http://localhost:3000 node scripts/capture-story.mjs /tmp/heltron-frames portrait
python3 scripts/pack-story.py /tmp/heltron-frames
```

Run `STORY_URL=http://localhost:3000 node scripts/check-entrance.mjs` against the preview to check repeated touch entry, the appliance menu and persistent lamp selection in both WebGL and frame playback.

</details>

## Existing site reference

The following is the inherited site documentation. Its setup, product claims, earlier framework versions and paths describe the reference project. The guide above applies to this implementation.

# Heltron India ⚡
### India's #1 Factory-Direct Battery Store, Inverters & Clean Energy Systems

[![Next.js](https://img.shields.io/badge/Next.js-15.1.7-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-11.3-orange?style=for-the-badge&logo=firebase)](https://firebase.google.com/)
[![SEO Ready](https://img.shields.io/badge/SEO-Enterprise%20Grade-success?style=for-the-badge&logo=google)](https://www.heltronindia.com)
[![BIS Certified](https://img.shields.io/badge/BIS-IS%2013369:1992-red?style=for-the-badge)](https://www.bis.gov.in)

> **Official Web Platform:** [https://www.heltronindia.com](https://www.heltronindia.com)  
> **Corporate Identity:** Heltron Batteries India Private Limited  
> **Manufacturing Plant:** Plot 42-B, KIADB Industrial Area, Nelamangala, Bengaluru Rural, Karnataka 562130  
> **Helpline:** +91-79753-19194 | contact@heltronindia.com

---

## 📖 Table of Contents

- [Executive Overview](#-executive-overview)
- [Why Heltron is #1 (Core USPs)](#-why-heltron-is-1-core-usps)
- [Product Portfolio](#-product-portfolio)
- [Interactive Customer Tools](#-interactive-customer-tools)
- [Technical Architecture](#-technical-architecture)
- [SEO & Generative Engine Optimization (GEO)](#-seo--generative-engine-optimization-geo)
- [Directory Structure](#-directory-structure)
- [Getting Started & Local Development](#-getting-started--local-development)
- [Available Scripts](#-available-scripts)
- [Compliance & Certifications](#-compliance--certifications)
- [Documentation Index](#-documentation-index)

---

## ⚡ Executive Overview

**Heltron India** is a premier manufacturer and direct-to-consumer (D2C) power backup leader engineered to disrupt the conventional multi-tier battery distribution model. Headquartered in Bengaluru with a state-of-the-art automated manufacturing facility in Nelamangala, Heltron delivers heavy-duty **tall tubular inverter batteries**, **pure sine wave home UPS systems**, **PM Surya Ghar rooftop solar solutions**, and **e-mobility traction batteries** straight from the factory floor to homeowners, enterprises, and institutions across India.

By eliminating 3-tier distributor layers and dealer cuts, Heltron provides industrial-grade energy storage at **up to 50% below traditional retail MRP**, paired with transparent doorstep old battery scrap trade-in discounts and guaranteed 24-hour delivery and installation.

---

## 🏆 Why Heltron is #1 (Core USPs)

| Feature | Legacy Competitors (Luminous, Exide, Microtek) | Heltron India #1 Advantage |
| :--- | :--- | :--- |
| **Pricing Model** | 3-tier distributor markup + dealer margins (35–50% markup) | **Direct-from-factory pricing (up to 50% off MRP)** with zero intermediaries. |
| **Spine Casting Technology** | Conventional gravity casting or 40–60 bar pressure | **German Hadi 100-Bar High Pressure Casting**: Eliminates void cavities and micro-porosity; delivers 3x anti-corrosion life. |
| **Cycle Life** | 600–900 cycles @ 80% DOD | **1,200+ deep discharge cycles @ 80% DOD** with heavy-duty woven polyester gauntlets. |
| **Scrap Battery Buyback** | Ad-hoc unorganized dealer trade-in (₹1,000–₹1,500) | **Transparent scrap rebate (₹2,000 to ₹3,500)** instantly deducted at checkout with free doorstep scrap pickup. |
| **Warranty & Registration** | Paper warranty card hassles; slow pro-rata settlement | **48 to 60 Months Digital Warranty** registered instantly via QR code on delivery with paperless tracking. |
| **Service & Dispatch** | Centralized customer care centers with multi-day turnaround | **Nelamangala KIADB Manufacturing Hub**: Sub-24h delivery and certified technician installation in Bengaluru metro. |

---

## 🔋 Product Portfolio

### 1. Tall Tubular Inverter Batteries
- **HTB-150TT (12V 150Ah @ C20)**: Flagship residential backup battery. 5.0+ hours continuous backup on 365W load (fans, TV, lights, refrigerator). 48 Months Warranty (24 free replacement + 24 pro-rata).
- **HTB-200TT (12V 200Ah @ C20)**: Extended-duration backup for frequent load-shedding zones and villas. 7.0+ hours backup on 400W load. 54 Months Warranty.
- **HTB-220TT (12V 220Ah @ C20 Jumbo)**: Heavy-duty commercial-grade tubular battery for clinics, offices, and deep-cycle off-grid systems. 60 Months Warranty.

### 2. Pure Sine Wave Inverters
- **HSI-1100SW (12V 1100VA / 900W)**: Digital micro-controller pure sine wave inverter with adaptive 3-stage smart charging, bypass switch, and zero hum on sensitive electronics.
- **HSI-3500SW (48V 3500VA / 2800W)**: Heavy-duty commercial UPS for servers, petrol pumps, diagnostic centers, and luxury homes.

### 3. Solar Solutions & PM Surya Ghar Kits
- **PM Surya Ghar 3kW Hybrid Solar System**: Tier-1 Mono PERC half-cut PV modules (550Wp x 6), 3kVA MPPT hybrid inverter, and 48V C10 solar tubular battery bank. Eligible for up to ₹78,000 Central DBT government subsidy.
- **Heltron C10 Solar Tubular Batteries**: Fast-charging low internal resistance plates designed specifically for cyclical solar charging.

### 4. E-Ride Traction Batteries
- **HTB-120ER (12V 120Ah Traction)**: Deep-discharge traction battery for electric rickshaws (e-rickshaws) and light utility commercial EVs, delivering 85–100 km per charge.

---

## 🧮 Interactive Customer Tools

1. **29-Appliance Interactive Load Calculator (`/load-calculator`)**:
   - Dynamic real-time wattage simulator across living room, kitchen, bedroom, and office appliances.
   - Computes total running wattage, recommended inverter kVA rating, battery Ah capacity, and expected backup runtime.
2. **Battery Scrap Trade-In Estimator (`/`)**:
   - Calculates scrap credit value (₹2,000 to ₹3,500) based on scrap Ah capacity (100Ah, 150Ah, 200Ah, Car/Truck battery).
   - Instantly applies cash discount to the new battery order with doorstep pickup.
3. **Product Comparison Matrix (`/compare`)**:
   - Side-by-side technical comparison across any 3 models simultaneously (warranty, dimensions, spine tech, cycle life, prices).
4. **Pincode Delivery & Serviceability Checker (`/api/pincode`)**:
   - Validates serviceability across 19,000+ Indian postal codes with delivery timeframe estimation.

---

## 🏗 Technical Architecture

```mermaid
graph TD
    User([Customer / B2B Partner]) --> CDN[Cloudflare / Global CDN Edge]
    CDN --> NextServer[Next.js 15 Server - SSR & App Router]
    
    subgraph Frontend Architecture
        NextServer --> Layout[Server Layouts with Dynamic Metadata]
        Layout --> ClientBoundary[Client Components: Framer Motion / UI]
        ClientBoundary --> Cart[CartContext & LocalStorage Persistence]
        ClientBoundary --> Calc[Interactive Load & Scrap Calculators]
    end
    
    subgraph Data & SEO Layer
        NextServer --> JsonLD[Schema.org Engine: AutoPartsStore, Product, Org]
        NextServer --> Sitemap[Dynamic sitemap.xml & robots.ts]
        NextServer --> LLMs[GEO public/llms.txt & llms-full.txt]
        NextServer --> API[Route Handlers: /api/pincode, /api/orders, /api/products]
    end
    
    subgraph Backend & Services
        API --> Firestore[(Cloud Firestore Database)]
        API --> Storage[(Firebase Cloud Storage - CDN Assets)]
    end
```

### Key Technical Specs:
- **Framework**: Next.js 15.1.7 (App Router with Server Components & Turbopack)
- **Runtime**: React 19.0.0
- **Type Safety**: TypeScript 5.7.3 strict mode
- **Styling**: Tailwind CSS 3.4.17 with custom Heltron brand design tokens
- **Animations**: Framer Motion 12.4.7 for smooth interactive state transitions
- **Icons**: Lucide React 0.475.0
- **Database**: Cloud Firestore 11.3.1 (Order pipeline, B2B partner leads, customer support)

---

## 🚀 SEO & Generative Engine Optimization (GEO)

Heltron India is engineered from the foundation up to dominate both traditional Google Search Engine Results Pages (SERPs) and next-generation AI Search Engines:

### 1. Google Technical SEO & Core Web Vitals (2026 Standards)
- **Largest Contentful Paint (LCP)**: ≤ 1.8s achieved via next/image WebP/AVIF asset optimization and localized preconnect hints.
- **Interaction to Next Paint (INP)**: ≤ 120ms through lightweight client state isolation.
- **Cumulative Layout Shift (CLS)**: ≤ 0.02 using strict reservation boxes for all media, sliders, and calculators.
- **Canonicalization**: Explicit server-rendered canonical tags on all static and dynamic paths (`alternates.canonical`).
- **Dynamic Sitemap**: Automatically generated `sitemap.xml` listing static pages, product catalog, and blog articles with update frequency and priority tagging.

### 2. Comprehensive Schema.org Structured Data
Rendered directly in initial SSR HTML via JSON-LD:
- `AutoPartsStore` & `Store`: Identifies Heltron as India's premier online battery store with opening hours, geolocation, price range, and offer catalogs.
- `Organization` & `LocalBusiness`: Details Nelamangala manufacturing facilities, customer service telephone, CPCB EPR license, and social proofs.
- `Product`, `Offer` & `AggregateRating`: Google Merchant & shopping rich snippets with real pricing, stock availability, and verified ratings.
- `BreadcrumbList`: Enhanced navigational breadcrumb display in search results.
- `WebSite` with `SearchAction`: Enables sitelinks search box in Google SERPs.

### 3. Generative Engine Optimization (GEO) for AI Search
- `/public/llms.txt` and `/public/llms-full.txt`: Purpose-built structured Markdown feeds formatted for ChatGPT Search, Perplexity AI, Google AI Overviews, Gemini, and Claude.
- **Entity & Technical Density**: Clear tabular benchmark data, composition chemistry (Hadi 100-bar spine matrix, antimony-selenium alloy), and verifiable regulatory credentials.

---

## 📁 Directory Structure

```
heltron-india/
├── README.md                                 # Primary root documentation (this file)
├── SEO-STRATEGY.md                           # Master Organic SEO Strategic Plan
├── SITE-STRUCTURE.md                         # Complete route hierarchy & URL mapping
├── COMPETITOR-ANALYSIS.md                    # In-depth benchmark vs Luminous, Exide & Amaron
├── CONTENT-CALENDAR.md                       # Editorial roadmap & technical blog calendar
├── IMPLEMENTATION-ROADMAP.md                 # Sprint milestones and rollout phases
├── docs/                                     # Comprehensive Technical Documentation
│   ├── README.md                             # Documentation Portal
│   ├── architecture/
│   │   └── system-architecture.md            # System C4 models & component architecture
│   ├── seo/
│   │   ├── seo-master-guide.md               # Complete SEO & GEO engineering guide
│   │   └── keyword-matrix.md                 # SERP keyword clusters & intent mapping
│   ├── engineering/
│   │   ├── hadi-spine-technology.md          # 100-Bar Pressure Casting Whitepaper
│   │   └── cpcb-epr-circular-economy.md      # Battery Waste Recycling & Scrap Buyback
│   ├── api/
│   │   └── api-reference.md                  # REST Route Handlers Specification
│   └── operations/
│       └── deployment-and-runbook.md         # Production deployment & monitoring manual
├── public/
│   ├── images/                               # Brand, factory, product & diagram assets
│   ├── llms.txt                              # Standard GEO knowledge feed
│   └── llms-full.txt                         # Full technical GEO corpus
├── src/
│   ├── app/                                  # Next.js 15 App Router routes
│   │   ├── layout.tsx                        # Global root layout with Base Metadata
│   │   ├── page.tsx                          # Cinematic Homepage
│   │   ├── robots.ts                         # Dynamic robots.txt generator
│   │   ├── sitemap.ts                        # Dynamic XML sitemap generator
│   │   ├── products/                         # Catalog & Product detail dynamic routes
│   │   ├── solar-solutions/                  # PM Surya Ghar solar rooftop hub
│   │   ├── inverters/                        # Home & Commercial UPS solutions
│   │   ├── commercial-solutions/             # Heavy industrial & data center backup
│   │   ├── e-ride/                           # EV Traction batteries
│   │   ├── load-calculator/                  # 29-appliance battery sizing simulator
│   │   ├── compare/                          # Product comparison tool
│   │   ├── store-locator/                    # Interactive dealer & store finder
│   │   ├── become-a-partner/                 # B2B dealership onboarding portal
│   │   ├── blogs/                            # Technical blog & SEO articles
│   │   └── api/                              # Backend Route Handlers
│   ├── components/                           # Reusable UI & Interactive widgets
│   │   ├── JsonLdSchema.tsx                  # Global Schema.org JSON-LD injector
│   │   ├── Header.tsx / Footer.tsx           # Navigation & Global Layout
│   │   ├── LuminousHeroCarousel.tsx          # High-impact cinematic showcase
│   │   ├── LuminousLoadCalculator.tsx        # Load calculation engine
│   │   ├── BatteryExchangeCalculator.tsx     # Doorstep scrap valuation engine
│   │   └── SpineTechnologyVisualizer.tsx     # 3D interactive spine matrix explorer
│   ├── data/                                 # Static data dictionaries (products, blogs, etc.)
│   └── scripts/                              # Automated testing & verification suites
└── tailwind.config.ts                        # Tailwind theme & design tokens
```

---

## 🛠 Getting Started & Local Development

### Prerequisites
- **Node.js**: v18.18.0 or v20+ recommended
- **npm**: v9+ or **pnpm** / **yarn**

### 1. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/YTxFSGAMERz/Heltron-India.git
cd "Heltron India"
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application with hot module reloading.

### 3. Build for Production
```bash
npm run build
npm run start
```

---

## 🧪 Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts Next.js development server at `http://localhost:3000`. |
| `npm run build` | Compiles production-optimized server and static assets. |
| `npm run start` | Runs the production-built Next.js application. |
| `npm run lint` | Executes ESLint validation across all code files. |
| `node src/scripts/test-seo-architecture.mjs` | Automated assertion of all SEO routes, metadata layouts, schema, and deliverables. |
| `node src/scripts/test-seo-engine.mjs` | Verifies dynamic sitemaps, robots.txt, and meta tags. |
| `node src/scripts/test-e2e-routes.mjs` | Validates end-to-end responsiveness of all application pages. |

---

## 📜 Compliance & Certifications

- **BIS IS 13369:1992**: Certified for Stationary Lead-Acid Batteries with Tubular Positive Plates.
- **BIS IS 16220:2014**: Certified for Inverter and UPS Secondary Battery applications.
- **MNRE Approved**: Fully compliant for Central Financial Assistance (CFA) DBT subsidy under PM Surya Ghar Muft Bijli Yojana.
- **ISO 9001:2015**: Quality Management System certified manufacturing.
- **ISO 14001:2015**: Environmental Management System accredited cleanroom production.
- **ISO 45001:2018**: Occupational Health and Safety Management Systems.
- **CPCB EPR Registered**: Fully compliant with Battery Waste Management Rules (BWMR) 2022 for 100% closed-loop lead recycling.

---

## 📚 Documentation Index

Detailed engineering, operational, and architectural documentation is available in the [`docs/`](./docs) folder:

- 🏛 **[System Architecture](./docs/architecture/system-architecture.md)**: C4 diagrams, state management, and SSR boundaries.
- 🎯 **[SEO & GEO Master Guide](./docs/seo/seo-master-guide.md)**: On-page SEO, technical rules, and AI search citability.
- 🔑 **[Keyword Matrix & SERP Strategy](./docs/seo/keyword-matrix.md)**: Query clusters, search volume, and intent mapping.
- 🔬 **[Hadi 100-Bar Spine Technology](./docs/engineering/hadi-spine-technology.md)**: High-pressure casting and metallurgical breakdown.
- ♻️ **[CPCB EPR & Circular Economy](./docs/engineering/cpcb-epr-circular-economy.md)**: Battery recycling logistics and scrap trade-in model.
- 🔌 **[REST API Specification](./docs/api/api-reference.md)**: Complete route handler contract and data schemas.
- 🚢 **[Deployment & Operations Runbook](./docs/operations/deployment-and-runbook.md)**: CI/CD, Firebase, and GSC indexing.

---

*© 2026 Heltron Batteries India Private Limited. All rights reserved.*
