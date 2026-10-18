# REA Website Analysis: Luminous India (`luminousindia.com`)

> **Target:** [Luminous Power Technologies](https://www.luminousindia.com/)  
> **Tool Used:** **REA (Reverse Engineering Anything)** via `capture_browser_scenario` & CDP passive telemetry  
> **Timestamp:** October 2026  

---

## 1. Executive Summary

Luminous Power Technologies is one of India's preeminent power backup and solar energy fulfillment enterprises (with over 38 years of industry legacy, endorsed by Sachin Tendulkar). Through **REA's dynamic browser scenario execution and network/DOM reverse engineering**, the website was inspected across client-side architecture, server endpoints, cloud infrastructure, analytics ecosystems, and security mechanisms.

---

## 2. Technical Architecture & Tech Stack

REA captured and dissected the DOM, React Server Component (RSC) streams, and live network transactions:

| Layer | Technology / Implementation | Evidence & Observations |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router)** | RSC flight payload streams (`self.__next_f.push(...)`), router state tokens (`_rsc=...`), and `next-route-announcer`. |
| **Bundler & Tooling** | **Turbopack** | Explicit chunk naming conventions (`turbopack-2w6p6xr2ft-mi.js`) and isolated vendor modules. |
| **Authentication** | **NextAuth.js** | Automated session polling on client bootstrap (`GET /api/auth/session`). |
| **Cloud Hosting & CDN** | **Microsoft Azure** | Response headers expose `x-ms-middleware-request-id: 00000000-0000-0000-0000-000000000000` via Azure Front Door / Application Gateway. |
| **Asset Storage** | **Azure Blob Storage** | Media pipelines route directly via Azure Blob containers (`.../styles/webp_image/azblob/2026-01/...png.webp`). |
| **UI Components & State** | **Zag.js / Ark UI Primitives** | DOM attributes reveal Zag headless state machines (e.g. `data-scope="toast"` and `id="toast-group:bottom-end"`). |
| **Backend Services** | **ASP.NET Core / C# API** | Dedicated microservices API at `https://prodapi.luminousindia.com/` with Anti-Forgery validation tokens (`/customer/api/Account/antiforgery-token`). |

---

## 3. Discovered Network & API Footprint

REA captured **231 live network transactions** across **6 distinct external/internal domains**:

```mermaid
graph TD
    UserBrowser["Browser Client (Next.js SSR/Hydration)"]
    
    subgraph "Luminous Infrastructure (Azure Cloud)"
        UserBrowser -->|"Static Assets & RSC Pages"| WebOrigin["www.luminousindia.com"]
        UserBrowser -->|"Auth Sessions (/api/auth/session)"| AuthProxy["Next.js Route Handlers"]
        UserBrowser -->|"Customer API & Anti-Forgery Token"| ProdAPI["prodapi.luminousindia.com (ASP.NET Core)"]
        UserBrowser -->|"WebP Optimized Media"| BlobStore["Azure Blob Storage (/azblob/)"]
        UserBrowser -->|"CSP Reporting"| CSPReport["solutions.luminousindia.com/edge-content/csp-report"]
    end

    subgraph "Third-Party Telemetry & Marketing"
        UserBrowser -->|"GTM Container GTM-PCR8L97C"| GTM["Google Tag Manager"]
        UserBrowser -->|"Conversion Tracking (AW-18308468925, AW-354580953)"| GoogleAds["Google Ads / DoubleClick"]
        UserBrowser -->|"Telemetry (G-LZNDEQFV07)"| GA4["Google Analytics 4"]
        UserBrowser -->|"Pixel Tracking"| Meta["Meta / Facebook Pixel"]
    end
```

### Key API Endpoints Observed:
1. `GET /api/auth/session` - NextAuth session resolution.
2. `GET https://prodapi.luminousindia.com/customer/api/Account/antiforgery-token` - CSRF protection handshake for authenticated actions.
3. `POST https://www.google.com/ccm/collect` & `ad.doubleclick.net/ccm/s/collect` - Conversion attribution.
4. `GET /?_rsc=...` - Pre-fetched React Server Component layout nodes for instant page transitions.

---

## 4. Product Catalog & Business Architecture

REA parsed 186 internal routes and DOM anchors, categorizing Luminous's offerings:

### A. Solar Energy Solutions
- **On-Grid Solar Systems** (`/solar-solutions/on-grid-solar-system`): Grid-tied solar setups for net metering.
- **Off-Grid Solar Systems** (`/solar-solutions/off-grid-solar-system`): Independent battery-backed solar configurations.
- **Hybrid Solar Systems** (`/solar-solutions/hybrid-solar-system`): Combined grid + storage backup solutions.
- **Solar Components**: High-efficiency Solar Inverters, PV Panels, Solar C10 Batteries, and MPPT/PWM Solar Charge Controllers (`/solar-charge-controllers-retrofits`).

### B. Power Backup & Energy Storage
- **Home Inverters / UPS** (`/home-inverters`): Pure Sine Wave and Square Wave inverters for domestic applications.
- **High-Capacity Inverters** (`/high-capacity-inverters`): 2kVA–10kVA units for light commercial and heavy appliances.
- **Batteries** (`/batteries`): Tall tubular and flat plate lead-acid batteries with high cycle lives.
- **Inverter + Battery Combos** (`/inverter-battery-combo/all-products`): Pre-matched packages available through direct e-commerce.

### C. Digital Solutions & Lifestyle / Portable Power
- **Luminous ConnectX**: IoT smart monitoring mobile ecosystem on iOS (`id6502974687`) and Android for remote inverter telemetry.
- **Solar Data Loggers** (`/digital-solution/data-logger`): Industrial & residential generation monitoring.
- **Luminous EDGE Go 1500** (`/edge/all-products`): Portable power station combining high-output lithium storage with integrated Bluetooth audio & mobility.

### D. Customer & Omnichannel Tools
- **Load Calculator** (`/load-calculator`): Interactive power requirement estimator to guide consumer hardware sizing.
- **E-Shop** (`/e-shop`): Direct-to-consumer digital commerce portal.
- **Partner & Distribution Hub** (`/become-a-partner`, `/bulk-order`, `/enquiry`).

---

## 5. Security Posture & Headers Audit

REA extracted HTTP response headers from edge CDN responses:

| Security Header | Value / Implementation | Status |
| :--- | :--- | :--- |
| **Strict-Transport-Security (HSTS)** | `max-age=63072000; includeSubDomains; preload` | Robust (2-year preload enforcement) |
| **X-Content-Type-Options** | `nosniff` | Enabled |
| **Cross-Origin-Opener-Policy (COOP)** | `same-origin` | Isolation enforced |
| **Cross-Origin-Resource-Policy (CORP)** | `same-origin` | Isolation enforced |
| **Permissions-Policy** | `geolocation=(), microphone=(), camera=()` | Device APIs restricted |
| **Expect-CT** | `max-age=86400, enforce, report-uri="..."` | Enforced with dedicated telemetry endpoint |
| **X-XSS-Protection** | `1; mode=block` | Legacy filter active |
| **CSRF / Anti-Forgery** | Dedicated .NET Antiforgery Tokens on `prodapi` | Active on customer accounts |
