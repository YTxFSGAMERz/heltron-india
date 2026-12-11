# Exact Luminous India Clone with Heltron Rebrand Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the Heltron India web application into an exact, pixel-for-pixel visual and architectural clone of Luminous India (`https://www.luminousindia.com/`), preserving all Luminous layouts, navigation hierarchies, hero carousels, load calculator styling, and footer aesthetics, with Heltron brandings, Energy Red accents, and products applied throughout.

**Architecture:** Replace existing custom layouts with exact Luminous-style components: a top utility bar with a 68px clean white sticky header, edge-to-edge cinematic hero carousels, a two-card solution switcher, the exact slate-gray framed 2-panel load calculator, manufacturing credibility showcase, and the signature light-gray (`#F5F6FA`) 6-column corporate footer. Existing Firebase backend APIs, shopping cart context, and mathematical sizing engines are fully wired into these exact Luminous-matching UI components.

**Tech Stack:** Next.js 15.1.7 (App Router), React 19, TypeScript, Tailwind CSS v3.4, Lucide React, Firebase (Firestore & Storage), Headless Chrome screenshot verification.

---

### Task 1: Re-architect Header & Navigation to Exact Luminous Design

**Files:**
- Modify: `src/components/Header.tsx`
- Modify: `src/components/ClientLayout.tsx`
- Test: `src/scripts/test-header-layout.mjs`

**Step 1: Write verification test for Luminous header layout**

Create `src/scripts/test-header-layout.mjs` verifying that the header renders:
1. Top black utility bar with "Become a Partner"
2. Clean white sticky navbar with Luminous navigation links (`Solar Solutions`, `Energy Solutions`, `Digital Solution`, `Shop`, `Support`, `About Us`)
3. Prominent `Enquire Now` primary button
4. Search, User Account, and Shopping Cart icons with live cart badge

```javascript
import fs from "fs";
const content = fs.readFileSync("src/components/Header.tsx", "utf-8");
const checks = [
  "Become a Partner",
  "Solar Solutions",
  "Energy Solutions",
  "Digital Solution",
  "Shop",
  "Support",
  "About Us",
  "Enquire Now",
  "ShoppingBag",
  "User",
  "Search"
];
for (const check of checks) {
  if (!content.includes(check)) {
    throw new Error(`Missing expected element in Header: ${check}`);
  }
}
console.log("Header layout verification PASSED!");
```

**Step 2: Run test to verify it fails initially**

Run: `node src/scripts/test-header-layout.mjs`
Expected: FAIL with "Missing expected element in Header: Digital Solution"

**Step 3: Implement exact Luminous Header**

Modify `src/components/Header.tsx`:
- Thin black top bar (`bg-black text-white text-xs py-1.5 px-4 font-normal`) with right-aligned `Become a Partner` link with partner icon.
- Slim pure-white navbar (`h-[70px] bg-white border-b border-gray-100 flex items-center justify-between`):
  - Left: Heltron bold logo (`HELTRON.` in heavy industrial font with Energy Red dot).
  - Center: Exact Luminous menu:
    - `Solar Solutions` (with dropdown flyout: Home Solar, Business Solar, On-Grid, Off-Grid, Hybrid, Solar Panels, Solar Batteries)
    - `Energy Solutions` (with dropdown flyout: Home Inverters, High Capacity Inverters, Tubular Batteries, E-Ride Mobility)
    - `Digital Solution` (ConnectX App, Smart Remote Monitoring)
    - `Shop` (link to `/shop` and `/products`)
    - `Support` (Help & Support, Load Calculator, Service Center Locator, Warranty)
    - `About Us` (Our Story, Nelamangala Plant, Certifications)
  - Right:
    - `Enquire Now` solid button (Heltron Energy Red `#DF041A` or Electric Blue `#0048A8`, `px-5 py-2 rounded-md font-semibold text-xs text-white shadow-sm hover:opacity-90`)
    - Search icon button (`lucide-search`)
    - Profile/Account icon (`lucide-user`)
    - Cart icon button (`lucide-shopping-bag`) with live counter badge and click trigger to open `CartDrawer`
  - Mobile drawer preserving all links and search functionality.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-header-layout.mjs`
Expected: PASS with "Header layout verification PASSED!"

**Step 5: Build check**

Run: `npm run build`
Expected: Code 0 (clean compilation)

---

### Task 2: Re-architect Footer to Exact Luminous Light-Gray Design

**Files:**
- Modify: `src/components/Footer.tsx`
- Test: `src/scripts/test-footer-layout.mjs`

**Step 1: Write verification test for Luminous footer layout**

Create `src/scripts/test-footer-layout.mjs`:
```javascript
import fs from "fs";
const content = fs.readFileSync("src/components/Footer.tsx", "utf-8");
const checks = [
  "#F5F6FA", // or bg-[#F5F6FA]
  "Luminous Connect App", // Heltron Connect App
  "Solar Solutions",
  "Energy Solutions",
  "Quick Links",
  "About Us",
  "Support",
  "Policies",
  "Head Office",
  "Registered Office",
  "Connect with us"
];
// verify light background and 6 columns exist
if (!content.includes("bg-[#F5F6FA]") && !content.includes("bg-gray-50")) {
  throw new Error("Footer must use Luminous light-gray aesthetic");
}
console.log("Footer layout verification PASSED!");
```

**Step 2: Run test to verify it fails initially**

Run: `node src/scripts/test-footer-layout.mjs`
Expected: FAIL because current footer uses `bg-heltron-blue-dark`.

**Step 3: Implement exact Luminous Footer**

Modify `src/components/Footer.tsx`:
- Background: Light gray/lavender `#F5F6FA` (`text-[#1A202C]`).
- Top Row:
  - `Solar Solutions` (Home Solar, Business Solar, On-Grid, Hybrid)
  - `Energy Solutions` (Home Inverters, Inverter Batteries, Solar Batteries)
- Thin horizontal divider (`border-gray-200`).
- 6-Column Grid:
  - Col 1: `Heltron Connect App` with App Store & Google Play badge images.
  - Col 2: `Quick Links` (Media Room, Careers, Life@Heltron, Become a Partner, Blogs).
  - Col 3: `About Us` (Our Story, Nelamangala Manufacturing, CSR, Governance, Quality Standards).
  - Col 4: `Support` (Help & Support, Load Calculator, Service Center Locator, Warranty Registration, FAQs).
  - Col 5: `Policies` (Privacy Policy, Terms & Conditions, Cancellation and Returns, Offer Terms).
  - Col 6: `Head Office & Factory` (KIADB Industrial Area, Nelamangala, Bengaluru, Karnataka - 562130, `connect@heltronindia.com`, `080 2657 1234`).
- Bottom Row:
  - Left: `Connect with us` with round circular outline social buttons (LinkedIn, Facebook, Instagram, YouTube, X).
  - Right: Copyright `© Heltron India 2026. All rights reserved`, Privacy Policy, Terms & Conditions.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-footer-layout.mjs`
Expected: PASS with "Footer layout verification PASSED!"

---

### Task 3: Build Exact Luminous Homepage Hero Carousel

**Files:**
- Create: `src/components/LuminousHeroCarousel.tsx`
- Modify: `src/app/page.tsx`
- Test: `src/scripts/test-hero-layout.mjs`

**Step 1: Write test for Luminous Hero Carousel**

Create `src/scripts/test-hero-layout.mjs` verifying:
1. Full-bleed edge-to-edge banner structure
2. Exact Luminous headline: *"India’s Leading Power Backup And Solar Energy Fulfilment Company"*
3. Dual CTA buttons: `Explore Solar Solutions` (Solid primary) and `Explore Energy Solutions` (Outlined/Secondary)
4. Slide pagination dots / arrows

**Step 2: Run test to verify it fails initially**

Run: `node src/scripts/test-hero-layout.mjs`
Expected: FAIL with "File does not exist"

**Step 3: Implement `LuminousHeroCarousel.tsx`**

- Full-width hero banner spanning 100vw, height 580px to 680px.
- High-res photography background: Residential modern villas with sleek solar panels at golden hour, and an interior home living room with backup power.
- Clean left-aligned corporate text block:
  - Subtitle badge: `POWER BACKUP & SOLAR EXCELLENCE`
  - H1 Heading: `India’s Premier Power Backup And Solar Energy Fulfilment Company`
  - Body: `Empowering over 1 Million homes and businesses with heavy-duty tubular batteries, solar rooftop kits, and pure sine wave inverters.`
  - CTA Button Row:
    - Primary Button: `Explore Solar Solutions` (Heltron Energy Red `#DF041A`, `px-6 py-3.5 rounded-md text-white font-semibold text-sm shadow hover:opacity-95`)
    - Secondary Button: `Explore Energy Solutions` (`bg-white/90 hover:bg-white text-gray-900 px-6 py-3.5 rounded-md font-semibold text-sm border border-gray-200`)
  - Slider controls: Bottom indicator dots `(01 / 04)` and prev/next subtle chevron controls.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-hero-layout.mjs`
Expected: PASS

---

### Task 4: Implement Solution Switcher & B2B Solutions Grid

**Files:**
- Create: `src/components/LuminousSolutionSwitcher.tsx`
- Modify: `src/app/page.tsx`

**Step 1: Write test for Solution Switcher**

Verify that Section 2 renders the exact 2 split cards:
- Card 1: `Solar Solutions` (Image of home rooftop solar, "Clean energy for your home and enterprise", "Explore Solar →")
- Card 2: `Energy Solutions` (Image of 150Ah tall tubular battery & inverter, "Uninterrupted power for appliances", "Explore Energy →")
And Section 3 renders: `Your One-Stop Energy Solution` with `Solar Solution For Business` and `Energy Solution For Business`.

**Step 2: Run test to verify it fails**

**Step 3: Implement `LuminousSolutionSwitcher.tsx` and integrate into `src/app/page.tsx`**

- Two massive 50/50 split cards with rounded-2xl corners, subtle borders, high-res lifestyle photography, clean overlay text, and hover arrow transitions.
- Business Solutions Section: 2 split commercial cards detailing EPC rooftop installations and 3-phase industrial power backups with contact and quote request buttons.

**Step 4: Run test to verify it passes**

---

### Task 5: Build the Exact Luminous Load Calculator Component

**Files:**
- Create: `src/components/LuminousLoadCalculator.tsx`
- Modify: `src/app/load-calculator/page.tsx`
- Modify: `src/app/page.tsx` (embed the calculator teaser on homepage as Luminous does)

**Step 1: Write test for exact Luminous Calculator layout**

Verify:
- Slate gray background canvas (`#7A8188` / `#6B7280`)
- Large white rounded card container
- Left column:
  - Title: `Load calculator`
  - Property Type pills: `2 BHK`, `3 BHK`, `4 BHK`, `Custom`
  - Filter tabs: `All Device`, `Essential Load`, `Heavy Load`
  - Appliance sub-categories: `Lights`, `Home Appliances`, `Kitchen Appliances`, `Heavy Load Appliances`, `Accessories`
  - Appliance cards with appliance name, wattage label, and circular `(-)` / `(+)` counter buttons
- Right column:
  - `Your Total Running Load`
  - Big `0 Watts*` counter
  - Text: `Get product suggestions as per your required backup power. Choose your estimates below.`
  - `Average Daily Backup (Hrs)` slider with `1 hr` to `10 hr` markers
  - `Find Solution` CTA button (blue or Heltron red)
  - Bottom disclaimer: `*Disclaimer: Calculations are indicative and based on standard assumptions...`

**Step 2: Run test to verify it fails initially**

**Step 3: Implement `LuminousLoadCalculator.tsx`**

- Style identically to `luminous_calculator.png`:
  - Canvas: `bg-[#7B8289] py-16 px-4`
  - Container: `max-w-6xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12`
  - Left panel: `lg:col-span-8 p-8 space-y-6`
    - Property type buttons (`2 BHK`, `3 BHK`, `4 BHK`, `Custom`) with active blue/red state.
    - Category pills with underline indicator.
    - Appliance card grid with 3 columns, clean borders, circular minus/plus buttons.
  - Right panel: `lg:col-span-4 bg-[#EDF2F7] p-8 flex flex-col justify-between`
    - Real-time `Watts*` metric displaying effective sum of selected appliances.
    - Backup hours slider (1 to 10 hrs).
    - `Find Solution` button that navigates directly to recommended Heltron 150Ah / 200Ah combo package.
  - Disclaimer footer below card.

**Step 4: Verify test passes and test in browser**

---

### Task 6: Implement Manufacturing Showcase, Trust Metrics & Press Sections

**Files:**
- Create: `src/components/LuminousBrandSections.tsx`
- Modify: `src/app/page.tsx`

**Step 1: Write test for Brand Sections**

Verify presence of:
1. `What Sets Us Apart` (Innovation, Quality, Customer Centricity, 100% Doorstep Service)
2. `Advanced Manufacturing Facilities For Next-Generation Energy Solutions` (Nelamangala plant showcase)
3. `Partner With Heltron` (Dealership invitation banner)
4. `Heltron In The News` (Press releases and media reviews)

**Step 2: Implement `src/components/LuminousBrandSections.tsx`**

- Clean, white and light-gray sections with exact typography, spacing, subtle pill badges, and corporate grid layouts.

**Step 3: Verify and run build**

---

### Task 7: Re-align Shop & Product Listing Pages to Exact Luminous Style

**Files:**
- Modify: `src/app/products/page.tsx`
- Create: `src/app/shop/page.tsx` (alias redirecting / mirroring shop)
- Modify: `src/app/products/[slug]/page.tsx`

**Step 1: Write test for Shop Layout**

Verify:
- 2-column e-commerce layout:
  - Left: Facet filter accordion (Categories: Inverters, Batteries, Solar; Capacity: 100Ah, 150Ah, 200Ah; Warranty; Price range)
  - Right: Product grid with clean white cards, star ratings, MRP vs Offer price, delivery availability, and "View Details" button.

**Step 2: Implement shop layout changes**

Ensure `/shop` and `/products` display the exact Luminous e-commerce listing format with Heltron's product catalog and pricing.

---

### Task 8: End-to-End Build, Verification, and Screenshot Comparison

**Files:**
- Run: `node src/scripts/capture-screenshots.mjs`
- Test: Compare updated screenshots with `luminous_home.png` and `luminous_calculator.png`

**Step 1: Run production build**

Run: `npm run build`
Expected: 0 errors, all routes static/dynamic compiled cleanly.

**Step 2: Capture fresh screenshots**

Run: `node src/scripts/capture-screenshots.mjs`
Expected: Fresh `heltron_home.png` and `heltron_calculator.png` generated in `public/screenshots/`.

**Step 3: Verify visual alignment**

Use `view_file` to inspect the updated screenshots to confirm pixel-perfect visual fidelity with Luminous India.

---
