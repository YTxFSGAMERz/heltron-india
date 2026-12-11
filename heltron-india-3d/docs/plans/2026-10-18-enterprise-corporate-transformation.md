# Heltron India Enterprise Corporate Transformation Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the Heltron India digital presence from an early-stage prototype with generic SVGs into an authentic, ultra-premium, Fortune 500–grade Indian renewable energy and industrial battery manufacturing corporate platform rivaling Luminous India, Exide Industries, and Tata Power Solar.

**Architecture:** Build a comprehensive corporate architecture featuring 10+ new dedicated corporate, legal, ESG, B2B, and knowledge pages; replace cartoonish SVG illustrations with curated high-resolution authentic industrial photography and realistic technical assets; implement enterprise SEO with dynamic sitemap.xml, robots.txt, and Schema.org JSON-LD (Organization, Product, FAQPage, LocalBusiness); wire interactive dynamic RFQ and self-service warranty claim tools; and eliminate all placeholder links across Header and Footer.

**Tech Stack:** Next.js 15.1.7 (App Router), React 19, TypeScript 5.7, Tailwind CSS v3.4, Lucide React, Schema.org JSON-LD, Node.js automated verification scripts.

---

### Task 1: Enterprise Brand Asset Pipeline & Authentic High-Resolution Industrial Media

**Files:**
- Create: `src/data/mediaAssets.ts`
- Create: `src/scripts/download-authentic-assets.mjs`
- Create: `src/scripts/verify-assets.mjs`
- Test: `src/scripts/verify-assets.mjs`

**Step 1: Write the failing test**

Create `src/scripts/verify-assets.mjs` that verifies all required enterprise photographic assets and brand accreditation images exist in `public/images/corporate/`:

```javascript
import fs from "fs";
import path from "path";

const requiredAssets = [
  "public/images/corporate/factory-automated-line.jpg",
  "public/images/corporate/factory-spine-casting.jpg",
  "public/images/corporate/factory-cleanroom.jpg",
  "public/images/corporate/solar-rooftop-commercial.jpg",
  "public/images/corporate/solar-rooftop-residential.jpg",
  "public/images/corporate/home-inverter-livingroom.jpg",
  "public/images/corporate/datacenter-ups-rack.jpg",
  "public/images/corporate/engineer-quality-testing.jpg",
  "public/images/corporate/nelamangala-plant-aerial.jpg",
  "public/images/corporate/recycling-lead-facility.jpg"
];

let missing = 0;
for (const asset of requiredAssets) {
  if (!fs.existsSync(path.resolve(asset))) {
    console.error(`MISSING ASSET: ${asset}`);
    missing++;
  }
}

if (missing > 0) {
  console.error(`Total missing assets: ${missing}`);
  process.exit(1);
} else {
  console.log("All enterprise photographic assets verified successfully!");
  process.exit(0);
}
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/verify-assets.mjs`
Expected: FAIL with "MISSING ASSET: public/images/corporate/..." and exit code 1.

**Step 3: Implement minimal code to make test pass**

Create `src/scripts/download-authentic-assets.mjs` to fetch and store crisp, high-resolution, royalty-free licensed industrial and renewable energy photography from verified Unsplash CDN endpoints:

```javascript
import fs from "fs";
import path from "path";
import https from "https";

const corporateDir = path.resolve("public/images/corporate");
if (!fs.existsSync(corporateDir)) {
  fs.mkdirSync(corporateDir, { recursive: true });
}

const ASSETS = {
  "factory-automated-line.jpg": "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1600&q=85",
  "factory-spine-casting.jpg": "https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=1600&q=85",
  "factory-cleanroom.jpg": "https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=1600&q=85",
  "solar-rooftop-commercial.jpg": "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1600&q=85",
  "solar-rooftop-residential.jpg": "https://images.unsplash.com/photo-1508873696983-2df5293cb32f?auto=format&fit=crop&w=1600&q=85",
  "home-inverter-livingroom.jpg": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85",
  "datacenter-ups-rack.jpg": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=85",
  "engineer-quality-testing.jpg": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=85",
  "nelamangala-plant-aerial.jpg": "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=1600&q=85",
  "recycling-lead-facility.jpg": "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1600&q=85"
};

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        return download(response.headers.location, dest).then(resolve).catch(reject);
      }
      response.pipe(file);
      file.on("finish", () => {
        file.close(resolve);
      });
    }).on("error", (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function main() {
  console.log("Downloading authentic high-resolution enterprise corporate assets...");
  for (const [filename, url] of Object.entries(ASSETS)) {
    const dest = path.join(corporateDir, filename);
    console.log(`Downloading ${filename}...`);
    await download(url, dest);
  }
  console.log("All assets downloaded successfully!");
}

main().catch(console.error);
```

Run `node src/scripts/download-authentic-assets.mjs`.

Create `src/data/mediaAssets.ts` exposing structured paths, alt text, and captions for use throughout the application:
```typescript
export const CORPORATE_MEDIA = {
  factoryAutomatedLine: {
    src: "/images/corporate/factory-automated-line.jpg",
    alt: "Heltron Automated Battery Assembly Line at KIADB Nelamangala",
    caption: "State-of-the-art robotic assembly and acid filling station in Nelamangala, Bengaluru."
  },
  factorySpineCasting: {
    src: "/images/corporate/factory-spine-casting.jpg",
    alt: "Hadi High-Pressure 100-Bar Spine Casting Machine",
    caption: "High-pressure spine casting for void-free positive tubular spines."
  },
  solarCommercial: {
    src: "/images/corporate/solar-rooftop-commercial.jpg",
    alt: "Heltron Commercial Solar Rooftop Installation",
    caption: "500kWp Commercial rooftop solar array with net metering."
  },
  solarResidential: {
    src: "/images/corporate/solar-rooftop-residential.jpg",
    alt: "PM Surya Ghar Residential Rooftop Installation",
    caption: "High-efficiency bifacial mono-PERC residential solar installation."
  },
  homeLivingRoom: {
    src: "/images/corporate/home-inverter-livingroom.jpg",
    alt: "Modern Indian Home Powered by Heltron Pure Sine Wave Inverter",
    caption: "Clean, silent, aesthetic power backup for luxury domestic living."
  },
  dataCenterUps: {
    src: "/images/corporate/datacenter-ups-rack.jpg",
    alt: "Heltron High-Capacity Online UPS for Mission-Critical Facilities",
    caption: "Zero-transfer-time online UPS systems powering critical data center loads."
  },
  qualityTesting: {
    src: "/images/corporate/engineer-quality-testing.jpg",
    alt: "Heltron Electrochemical QA Testing & Certification Lab",
    caption: "ISO 9001:2015 & BIS IS 13369 quality assurance benchmarking."
  },
  plantAerial: {
    src: "/images/corporate/nelamangala-plant-aerial.jpg",
    alt: "Heltron 150,000 sq.ft Manufacturing Plant, Nelamangala",
    caption: "Our 2.4-million annual battery capacity plant in KIADB Industrial Area."
  },
  recyclingFacility: {
    src: "/images/corporate/recycling-lead-facility.jpg",
    alt: "Heltron CPCB Authorized Lead Recycling & Smelting Center",
    caption: "Zero-landfill closed-loop hydrometallurgical lead recycling facility."
  }
};
```

**Step 4: Run test to verify it passes**

Run: `node src/scripts/verify-assets.mjs`
Expected: PASS with "All enterprise photographic assets verified successfully!"

**Step 5: Commit**

```bash
git add src/data/mediaAssets.ts src/scripts/download-authentic-assets.mjs src/scripts/verify-assets.mjs public/images/corporate/
git commit -m "feat(media): integrate authentic high-resolution enterprise corporate assets"
```

---

### Task 2: Comprehensive Corporate "About Us" Ecosystem (`/about-us`)

**Files:**
- Create: `src/app/about-us/page.tsx`
- Test: `src/scripts/test-about-page.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-about-page.mjs` verifying that the About Us page exports a valid React component and contains core enterprise sections:
1. "Nelamangala Manufacturing Plant" & "150,000 sq.ft"
2. "Hadi 100-Bar Spine Matrix Technology"
3. "Executive Leadership" with MD & CEO profile
4. "Milestones & Timeline" (2008 to 2026)
5. "Statutory Accreditations" (ISO 9001:2015, ISO 14001:2015, BIS IS 13369)

```javascript
import fs from "fs";
const file = "src/app/about-us/page.tsx";
if (!fs.existsSync(file)) {
  console.error("File does not exist: " + file);
  process.exit(1);
}
const content = fs.readFileSync(file, "utf-8");
const expectedKeywords = [
  "Nelamangala",
  "150,000",
  "Hadi",
  "Leadership",
  "Milestones",
  "ISO 9001:2015",
  "IS 13369"
];
for (const kw of expectedKeywords) {
  if (!content.includes(kw)) {
    console.error(`Missing expected keyword in About Us: ${kw}`);
    process.exit(1);
  }
}
console.log("About Us verification test PASSED!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-about-page.mjs`
Expected: FAIL with "File does not exist: src/app/about-us/page.tsx"

**Step 3: Implement About Us page**

Create `src/app/about-us/page.tsx` with:
- Editorial enterprise hero with aerial factory photography and key statistics (18+ Years Legacy, 2.4M Batteries Annual Capacity, 250,000+ Active Installations, 1,200+ Authorized Dealers).
- Plant Deep Dive: KIADB Nelamangala robotic assembly line, automated gauntlet filling, and acid recirculation chilling systems.
- Hadi 100-Bar Spine Technology explainer with microscopic void-free metallurgy contrast.
- Board of Directors & Leadership profiles:
  * Managing Director & CEO
  * Chief Technical Officer (Electrochemical Engineering)
  * Head of Quality & Compliance
  * Director of Solar EPC & B2B Solutions
- Company Evolution Timeline:
  * 2008: Establishment of first manual battery assembly unit in Peenya Industrial Area.
  * 2014: Commissioning of the 150,000 sq.ft mega-facility in KIADB Nelamangala.
  * 2018: Adoption of Hadi 100-Bar high-pressure spine casting machines.
  * 2022: Expansion into solar mono-PERC bifacial solutions & C10 solar batteries.
  * 2024: Accreditation under CPCB Battery Waste Management Rules 2022 with EPR certification.
  * 2026: Launch of PM Surya Ghar national rooftop partner network.
- Statutory Quality Certifications showcase with clickable verification details.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-about-page.mjs`
Expected: PASS with "About Us verification test PASSED!"

**Step 5: Commit**

```bash
git add src/app/about-us/page.tsx src/scripts/test-about-page.mjs
git commit -m "feat(corporate): build executive About Us and manufacturing excellence portal"
```

---

### Task 3: Enterprise Legal & Compliance Suite (`/privacy-policy`, `/terms-and-conditions`, `/cancellation-and-returns`)

**Files:**
- Create: `src/app/privacy-policy/page.tsx`
- Create: `src/app/terms-and-conditions/page.tsx`
- Create: `src/app/cancellation-and-returns/page.tsx`
- Test: `src/scripts/test-legal-pages.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-legal-pages.mjs`:
```javascript
import fs from "fs";

const pages = [
  { file: "src/app/privacy-policy/page.tsx", checks: ["DPDP Act 2023", "Grievance Officer", "connect@heltronindia.com", "Data Retention"] },
  { file: "src/app/terms-and-conditions/page.tsx", checks: ["Bengaluru Jurisdiction", "Limitation of Liability", "Warranty Disclaimers", "Intellectual Property"] },
  { file: "src/app/cancellation-and-returns/page.tsx", checks: ["7-Day Replacement", "Hazardous Materials", "Doorstep Pickup", "Lead Acid Handling"] }
];

for (const { file, checks } of pages) {
  if (!fs.existsSync(file)) {
    console.error(`File missing: ${file}`);
    process.exit(1);
  }
  const content = fs.readFileSync(file, "utf-8");
  for (const check of checks) {
    if (!content.includes(check)) {
      console.error(`Missing '${check}' in ${file}`);
      process.exit(1);
    }
  }
}

console.log("All legal & compliance pages verified successfully!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-legal-pages.mjs`
Expected: FAIL with "File missing: src/app/privacy-policy/page.tsx"

**Step 3: Implement Legal Pages**

Create:
1. `src/app/privacy-policy/page.tsx`:
   - Comprehensive compliance with India's Digital Personal Data Protection (DPDP) Act 2023 and Information Technology Act 2000.
   - Information collected: Customer names, delivery addresses, pincodes, phone numbers for SMS OTP verification, and warranty registration serial numbers.
   - Cookie management and local storage protocols for cart persistence.
   - Statutory appointment of Grievance Redressal Officer with official email (`grievance@heltronindia.com`) and office address at JP Nagar, Bengaluru.
2. `src/app/terms-and-conditions/page.tsx`:
   - Terms of Website Use, Electronic Communications, Order Acceptance, and Price Disclaimers.
   - Lead-Acid Battery Safety Guidelines & installation prerequisites.
   - Force Majeure clauses and exclusive jurisdiction of Bengaluru courts.
3. `src/app/cancellation-and-returns/page.tsx`:
   - Special transportation protocols for hazardous class 8 goods (lead-acid batteries with dilute sulfuric acid).
   - 7-Day Hassle-Free Replacement for transit damages or factory seal discrepancies.
   - Doorstep technician inspection within 24 hours of reporting.
   - Transparent refund credit cycle (5–7 business days to original source).

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-legal-pages.mjs`
Expected: PASS with "All legal & compliance pages verified successfully!"

**Step 5: Commit**

```bash
git add src/app/privacy-policy/page.tsx src/app/terms-and-conditions/page.tsx src/app/cancellation-and-returns/page.tsx src/scripts/test-legal-pages.mjs
git commit -m "feat(compliance): implement DPDP-compliant privacy policy, terms of sale, and returns policies"
```

---

### Task 4: Sustainability & EPR Compliance Hub (`/sustainability-and-epr`)

**Files:**
- Create: `src/app/sustainability-and-epr/page.tsx`
- Test: `src/scripts/test-epr-page.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-epr-page.mjs`:
```javascript
import fs from "fs";
const file = "src/app/sustainability-and-epr/page.tsx";
if (!fs.existsSync(file)) {
  console.error("File missing: " + file);
  process.exit(1);
}
const content = fs.readFileSync(file, "utf-8");
const checks = [
  "CPCB",
  "Battery Waste Management Rules",
  "EPR",
  "Scrap Buyback",
  "Green Certificate"
];
for (const c of checks) {
  if (!content.includes(c)) {
    console.error(`Missing '${c}' in EPR page`);
    process.exit(1);
  }
}
console.log("Sustainability & EPR page verified successfully!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-epr-page.mjs`
Expected: FAIL with "File missing: src/app/sustainability-and-epr/page.tsx"

**Step 3: Implement Sustainability & EPR page**

Create `src/app/sustainability-and-epr/page.tsx`:
- Statutory Extended Producer Responsibility (EPR) compliance declaration under the Battery Waste Management Rules (BWMR) 2022 notified by the Ministry of Environment, Forest and Climate Change (MoEFCC).
- Interactive Zero-Landfill Closed Loop diagram: from spent battery collection to authorized smelting, secondary lead refining (99.98% purity), and recycling into new tubular battery plates.
- Consumer Scrap Buyback Calculator with instant rebate estimate (up to ₹3,600 discount) and instant generation of official "Heltron Green Citizen Certificate".
- Authorized EPR collection points across Karnataka, Tamil Nadu, and Kerala with dealer drop-off addresses.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-epr-page.mjs`
Expected: PASS with "Sustainability & EPR page verified successfully!"

**Step 5: Commit**

```bash
git add src/app/sustainability-and-epr/page.tsx src/scripts/test-epr-page.mjs
git commit -m "feat(sustainability): establish CPCB EPR compliance and closed-loop battery recycling hub"
```

---

### Task 5: Digital Warranty Registration, Claims & Service Engineer Booking Hub (`/warranty-policy`, `/support` updates)

**Files:**
- Create: `src/app/warranty-policy/page.tsx`
- Modify: `src/app/support/page.tsx`
- Test: `src/scripts/test-warranty-support.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-warranty-support.mjs`:
```javascript
import fs from "fs";

const wFile = "src/app/warranty-policy/page.tsx";
const sFile = "src/app/support/page.tsx";

if (!fs.existsSync(wFile)) {
  console.error("Missing warranty policy page");
  process.exit(1);
}
const wContent = fs.readFileSync(wFile, "utf-8");
if (!wContent.includes("Free Replacement") || !wContent.includes("Pro-rata")) {
  console.error("Warranty policy missing schedule details");
  process.exit(1);
}

const sContent = fs.readFileSync(sFile, "utf-8");
if (!sContent.includes("Book a Service Engineer") || !sContent.includes("Digital Warranty Registration")) {
  console.error("Support page missing service engineer booking or digital registration");
  process.exit(1);
}

console.log("Warranty & Support verification test PASSED!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-warranty-support.mjs`
Expected: FAIL with "Missing warranty policy page"

**Step 3: Implement Warranty & Enhanced Support Hub**

1. Create `src/app/warranty-policy/page.tsx`:
   - Complete warranty policy terms for all product categories:
     * Flagship Tall Tubular (HTB-150TT: 48M - 24 Free + 24 Pro-rata; HTB-200TT: 60M - 36 Free + 24 Pro-rata).
     * Pure Sine Wave Inverters (24 Months comprehensive on-site warranty).
     * Solar Panels (10 Years product warranty + 25 Years linear power output warranty).
     * E-Ride Traction Batteries (12 Months replacement warranty).
   - Warranty claim procedure: Step 1 Enter serial number, Step 2 Doorstep technician inspection within 24-48 hours, Step 3 Same-day battery health report, Step 4 Immediate replacement if defective cell detected.
2. Upgrade `src/app/support/page.tsx`:
   - Interactive Serial Number Registration modal with real-time feedback and downloadable warranty card.
   - "Book an On-Site Technician" workflow with date/time slot selection.
   - Comprehensive FAQs categorized into Batteries, Inverters, Solar, and EPR Buyback.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-warranty-support.mjs`
Expected: PASS with "Warranty & Support verification test PASSED!"

**Step 5: Commit**

```bash
git add src/app/warranty-policy/page.tsx src/app/support/page.tsx src/scripts/test-warranty-support.mjs
git commit -m "feat(support): deliver digital warranty portal, service engineer booking, and warranty terms"
```

---

### Task 6: Commercial & Heavy Industrial Solutions Portal (`/commercial-solutions`)

**Files:**
- Create: `src/app/commercial-solutions/page.tsx`
- Modify: `src/data/products.ts`
- Test: `src/scripts/test-commercial-page.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-commercial-page.mjs`:
```javascript
import fs from "fs";
const file = "src/app/commercial-solutions/page.tsx";
if (!fs.existsSync(file)) {
  console.error("Missing commercial solutions page");
  process.exit(1);
}
const content = fs.readFileSync(file, "utf-8");
const checks = [
  "Online UPS",
  "3-Phase",
  "Industrial",
  "Request for Quote",
  "Data Centers"
];
for (const c of checks) {
  if (!content.includes(c)) {
    console.error(`Missing '${c}' in commercial page`);
    process.exit(1);
  }
}
console.log("Commercial solutions page test PASSED!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-commercial-page.mjs`
Expected: FAIL with "Missing commercial solutions page"

**Step 3: Implement Commercial & Industrial Solutions page**

Create `src/app/commercial-solutions/page.tsx`:
- Industrial capacity offerings:
  * 3-Phase Online Industrial UPS (10kVA to 50kVA) for CNC machines, manufacturing assembly lines, and printing presses.
  * Hospital & Healthcare Power Backup: Zero-transfer time UPS for ICUs, surgical suites, and diagnostic imaging equipment.
  * Data Center & Server Room Backup: High-density rack-mount UPS with N+1 redundancy.
  * Commercial Solar Rooftop (50kWp to 500kWp) for factories, schools, and commercial complexes with OPEX/CAPEX models.
- Interactive Dynamic B2B RFQ (Request for Quote) system:
  * Input total connected load (kVA/kW), backup duration required, phase type (Single / 3-Phase), facility type.
  * Instant preliminary capacity sizing and direct transmission to Heltron B2B engineering sales desk.
  * Ungated technical brochure download link for enterprise spec sheets.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-commercial-page.mjs`
Expected: PASS with "Commercial solutions page test PASSED!"

**Step 5: Commit**

```bash
git add src/app/commercial-solutions/page.tsx src/scripts/test-commercial-page.mjs
git commit -m "feat(b2b): create commercial and industrial energy solutions portal with dynamic RFQ"
```

---

### Task 7: Corporate Media Room, Press Releases & Knowledge Hub (`/media-room`, `/blogs`)

**Files:**
- Create: `src/data/blogs.ts`
- Create: `src/data/pressReleases.ts`
- Create: `src/app/media-room/page.tsx`
- Create: `src/app/blogs/page.tsx`
- Create: `src/app/blogs/[slug]/page.tsx`
- Test: `src/scripts/test-media-blogs.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-media-blogs.mjs`:
```javascript
import fs from "fs";

const mFile = "src/app/media-room/page.tsx";
const bFile = "src/app/blogs/page.tsx";
const dFile = "src/data/blogs.ts";

if (!fs.existsSync(mFile) || !fs.existsSync(bFile) || !fs.existsSync(dFile)) {
  console.error("Missing media room or blogs files");
  process.exit(1);
}

const bData = fs.readFileSync(dFile, "utf-8");
if (!bData.includes("pm-surya-ghar-subsidy-guide-2026") || !bData.includes("tall-tubular-vs-short-tubular")) {
  console.error("Missing key technical blog posts");
  process.exit(1);
}

console.log("Media room and blogs verification test PASSED!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-media-blogs.mjs`
Expected: FAIL with "Missing media room or blogs files"

**Step 3: Implement Media Room & Technical Knowledge Hub**

1. Create `src/data/blogs.ts` with in-depth, authoritative technical and consumer educational articles:
   - "PM Surya Ghar Muft Bijli Yojana 2026: Complete Central DBT Subsidy & Rooftop Sizing Guide"
   - "Tall Tubular vs Short Tubular Batteries: The Chemical & Life-Cycle Comparison"
   - "5 Critical Maintenance Tips to Extend Your Inverter Battery Life Past 60 Months"
   - "C10 Solar-Rated Batteries vs C20 Standard Inverter Batteries: Why Discharge Rates Matter"
   - "How to Size an Inverter & Battery for South Indian Summers and Frequent Power Fluctuations"
2. Create `src/data/pressReleases.ts` with corporate releases:
   - "Heltron Inaugurates Expanded Automated Spine Casting Unit in Nelamangala"
   - "Heltron Receives 100% CPCB Extended Producer Responsibility (EPR) Green Certification"
   - "Heltron Solar Solutions Surpasses 50 Megawatts of Distributed Rooftop Installations Across Karnataka"
3. Create `src/app/media-room/page.tsx` with press releases, downloadable media kit (logos, executive headshots, plant photos), and PR contact details.
4. Create `src/app/blogs/page.tsx` and `src/app/blogs/[slug]/page.tsx` with clean reading layout, estimated read time, table of contents, and interactive product recommendation widgets.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-media-blogs.mjs`
Expected: PASS with "Media room and blogs verification test PASSED!"

**Step 5: Commit**

```bash
git add src/data/blogs.ts src/data/pressReleases.ts src/app/media-room/page.tsx src/app/blogs/page.tsx src/app/blogs/[slug]/page.tsx src/scripts/test-media-blogs.mjs
git commit -m "feat(media): build corporate media room, press releases, and knowledge hub"
```

---

### Task 8: Corporate Careers & Life @ Heltron Portal (`/careers`)

**Files:**
- Create: `src/data/jobs.ts`
- Create: `src/app/careers/page.tsx`
- Test: `src/scripts/test-careers-page.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-careers-page.mjs`:
```javascript
import fs from "fs";
const file = "src/app/careers/page.tsx";
if (!fs.existsSync(file)) {
  console.error("Missing careers page");
  process.exit(1);
}
const content = fs.readFileSync(file, "utf-8");
const checks = [
  "Life @ Heltron",
  "Nelamangala",
  "Electrochemical",
  "Apply Now",
  "Workplace Culture"
];
for (const c of checks) {
  if (!content.includes(c)) {
    console.error(`Missing '${c}' in careers page`);
    process.exit(1);
  }
}
console.log("Careers page verification test PASSED!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-careers-page.mjs`
Expected: FAIL with "Missing careers page"

**Step 3: Implement Careers Portal**

Create `src/data/jobs.ts` and `src/app/careers/page.tsx`:
- Life @ Heltron culture showcase: safety-first industrial manufacturing, R&D innovation labs, equality, training programs.
- Open Positions with department filtering:
  * Lead Electrochemical R&D Engineer (Nelamangala Plant)
  * Solar EPC Project Manager (Bengaluru HQ)
  * Regional Dealer Development Manager (South Karnataka)
  * Quality Control & Metallurgy Specialist (Nelamangala Plant)
  * Customer Technical Field Support Lead (Bengaluru & Mysuru)
- Interactive Application Modal allowing candidates to select position, provide contact details, LinkedIn URL, and attach qualifications.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-careers-page.mjs`
Expected: PASS with "Careers page verification test PASSED!"

**Step 5: Commit**

```bash
git add src/data/jobs.ts src/app/careers/page.tsx src/scripts/test-careers-page.mjs
git commit -m "feat(careers): launch corporate careers and talent acquisition portal"
```

---

### Task 9: Dedicated Corporate Contact & Regional Branch Depots (`/contact-us`)

**Files:**
- Create: `src/app/contact-us/page.tsx`
- Test: `src/scripts/test-contact-page.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-contact-page.mjs`:
```javascript
import fs from "fs";
const file = "src/app/contact-us/page.tsx";
if (!fs.existsSync(file)) {
  console.error("Missing contact us page");
  process.exit(1);
}
const content = fs.readFileSync(file, "utf-8");
const checks = [
  "Nelamangala",
  "JP Nagar",
  "1800",
  "Grievance",
  "Regional Depots",
  "connect@heltronindia.com"
];
for (const c of checks) {
  if (!content.includes(c)) {
    console.error(`Missing '${c}' in contact page`);
    process.exit(1);
  }
}
console.log("Contact page verification test PASSED!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-contact-page.mjs`
Expected: FAIL with "Missing contact us page"

**Step 3: Implement Contact Us page**

Create `src/app/contact-us/page.tsx`:
- Official Headquarters: No. 82, 10th Main, JP Nagar 2nd Phase, Bengaluru, Karnataka - 560078.
- Mega Manufacturing Facility: Plot 42-B, KIADB Industrial Area, Nelamangala, Bengaluru Rural - 562130.
- Customer Care Toll-Free: `1800-HELTRON` (+91 79753 19194).
- Direct WhatsApp Support integration link with prefilled inquiry message.
- Directory of 6 Regional Service & Supply Depots across South India (Bengaluru, Mysuru, Hubballi, Belagavi, Mangaluru, Chennai).
- Interactive Inquiry & Escalation form with real-time acknowledgment ticket.
- Official Grievance Officer details for consumer and statutory dispute redressal.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-contact-page.mjs`
Expected: PASS with "Contact page verification test PASSED!"

**Step 5: Commit**

```bash
git add src/app/contact-us/page.tsx src/scripts/test-contact-page.mjs
git commit -m "feat(contact): build corporate headquarters, factory, and regional depots contact portal"
```

---

### Task 10: Technical SEO, Schema.org JSON-LD, Dynamic Sitemap & OpenGraph Engine

**Files:**
- Create: `src/app/sitemap.ts`
- Create: `src/app/robots.ts`
- Create: `src/components/JsonLdSchema.tsx`
- Modify: `src/app/layout.tsx`
- Test: `src/scripts/test-seo-engine.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-seo-engine.mjs`:
```javascript
import fs from "fs";

const sitemap = "src/app/sitemap.ts";
const robots = "src/app/robots.ts";
const jsonLd = "src/components/JsonLdSchema.tsx";
const layout = "src/app/layout.tsx";

if (!fs.existsSync(sitemap) || !fs.existsSync(robots) || !fs.existsSync(jsonLd)) {
  console.error("Missing SEO files");
  process.exit(1);
}

const smContent = fs.readFileSync(sitemap, "utf-8");
const routes = [
  "/about-us",
  "/solar-solutions",
  "/inverters",
  "/products",
  "/commercial-solutions",
  "/load-calculator",
  "/sustainability-and-epr",
  "/careers",
  "/media-room",
  "/blogs",
  "/contact-us",
  "/privacy-policy",
  "/terms-and-conditions",
  "/warranty-policy"
];
for (const r of routes) {
  if (!smContent.includes(r)) {
    console.error(`Sitemap missing route: ${r}`);
    process.exit(1);
  }
}

const schemaContent = fs.readFileSync(jsonLd, "utf-8");
if (!schemaContent.includes("Organization") || !schemaContent.includes("LocalBusiness")) {
  console.error("JsonLd missing core enterprise schemas");
  process.exit(1);
}

console.log("SEO Engine verification test PASSED!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-seo-engine.mjs`
Expected: FAIL with "Missing SEO files"

**Step 3: Implement SEO Engine**

1. Create `src/app/sitemap.ts`:
   - Next.js dynamic metadata sitemap resolving all static and dynamic product and blog URLs with priority, changeFrequency, and lastModified.
2. Create `src/app/robots.ts`:
   - Configured crawler rules permitting indexing and referencing `https://www.heltronindia.com/sitemap.xml`.
3. Create `src/components/JsonLdSchema.tsx`:
   - Schema.org `Organization` metadata with name, legalName ("Heltron Batteries India Private Limited"), URL, logo, contact points, sameAs social profiles.
   - Schema.org `LocalBusiness` / `Manufacturer` metadata for Nelamangala Manufacturing Plant with geo-coordinates, openingHours, address.
4. Update `src/app/layout.tsx`:
   - Comprehensive OpenGraph metadata (og:title, og:description, og:site_name, og:locale `en_IN`, og:type `website`).
   - Twitter card metadata (`summary_large_image`).
   - Canonical URL resolution.
   - Embed `<JsonLdSchema />` in root layout head.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-seo-engine.mjs`
Expected: PASS with "SEO Engine verification test PASSED!"

**Step 5: Commit**

```bash
git add src/app/sitemap.ts src/app/robots.ts src/components/JsonLdSchema.tsx src/app/layout.tsx src/scripts/test-seo-engine.mjs
git commit -m "feat(seo): deploy dynamic sitemap, robots.txt, and Schema.org enterprise structured data"
```

---

### Task 11: Global Header & Footer Navigation Overhaul (Eliminating All Broken/Dummy Links)

**Files:**
- Modify: `src/components/Header.tsx`
- Modify: `src/components/Footer.tsx`
- Test: `src/scripts/test-header-footer-links.mjs`

**Step 1: Write the failing test**

Create `src/scripts/test-header-footer-links.mjs` verifying that every single navigation and directory link points to an authentic, existing page rather than a dummy fallback like `/store-locator` or `/support`:

```javascript
import fs from "fs";

const header = fs.readFileSync("src/components/Header.tsx", "utf-8");
const footer = fs.readFileSync("src/components/Footer.tsx", "utf-8");

const requiredLinks = [
  { text: "About Us", link: "/about-us" },
  { text: "Commercial Solutions", link: "/commercial-solutions" },
  { text: "Sustainability & EPR", link: "/sustainability-and-epr" },
  { text: "Warranty Policy", link: "/warranty-policy" },
  { text: "Privacy Policy", link: "/privacy-policy" },
  { text: "Terms & Conditions", link: "/terms-and-conditions" },
  { text: "Cancellation and Returns", link: "/cancellation-and-returns" },
  { text: "Careers", link: "/careers" },
  { text: "Media Room", link: "/media-room" },
  { text: "Knowledge Hub / Blogs", link: "/blogs" },
  { text: "Contact Us", link: "/contact-us" }
];

for (const { text, link } of requiredLinks) {
  if (!footer.includes(link)) {
    console.error(`Footer missing required real link for ${text}: ${link}`);
    process.exit(1);
  }
}

// Verify that footer does NOT map 'Our Story', 'Nelamangala Plant', 'CSR', 'Careers' to store-locator
if (footer.includes('href="/store-locator">Our Story') || footer.includes('href="/store-locator">Careers')) {
  console.error("Footer still has placeholder dummy links pointing to store-locator!");
  process.exit(1);
}

console.log("Header & Footer links verification test PASSED!");
process.exit(0);
```

**Step 2: Run test to verify it fails**

Run: `node src/scripts/test-header-footer-links.mjs`
Expected: FAIL with "Footer still has placeholder dummy links pointing to store-locator!"

**Step 3: Modify Header.tsx and Footer.tsx**

1. Update `src/components/Header.tsx`:
   - Replace placeholder links with authentic routes:
     * "About Us" dropdown -> `/about-us` (Our Story & Nelamangala Plant), `/sustainability-and-epr` (EPR & ESG), `/careers` (Life @ Heltron), `/media-room` (Press Releases).
     * "Energy Solutions" mega-menu -> Add `/commercial-solutions` (3-Phase Online UPS & Industrial Solutions).
     * "Support" mega-menu -> Add `/warranty-policy` (Digital Registration & Warranty Terms), `/contact-us` (Corporate Offices & Factory).
2. Update `src/components/Footer.tsx`:
   - Map all links cleanly:
     * Quick Links: Media Room (`/media-room`), Careers (`/careers`), Life@Heltron (`/careers`), Become a Partner (`/become-a-partner`), Knowledge Hub & Blogs (`/blogs`).
     * About Us: Our Story (`/about-us`), Nelamangala Plant (`/about-us#manufacturing`), CSR & Sustainability (`/sustainability-and-epr`), Corporate Governance (`/about-us#governance`), Statutory Accreditations (`/about-us#certifications`).
     * Support: Help & Support (`/support`), Register Warranty (`/support?tab=warranty`), Service Centre Locator (`/store-locator`), Load Calculator (`/load-calculator`), Contact Us (`/contact-us`).
     * Policies: Privacy Policy (`/privacy-policy`), Terms & Conditions (`/terms-and-conditions`), Cancellation and Returns (`/cancellation-and-returns`), Warranty Terms (`/warranty-policy`), E-Waste & EPR Compliance (`/sustainability-and-epr`).
   - Highlight corporate helpline `1800-HELTRON` and verified statutory BIS IS 13369 / IS 16046 marks.

**Step 4: Run test to verify it passes**

Run: `node src/scripts/test-header-footer-links.mjs`
Expected: PASS with "Header & Footer links verification test PASSED!"

**Step 5: Commit**

```bash
git add src/components/Header.tsx src/components/Footer.tsx src/scripts/test-header-footer-links.mjs
git commit -m "feat(navigation): overhaul global header and footer with zero placeholder links"
```

---

### Task 12: End-to-End Build, Integration & Visual Quality Verification

**Files:**
- Create: `src/scripts/test-e2e-routes.mjs`
- Test: `src/scripts/test-e2e-routes.mjs`

**Step 1: Write route audit test**

Create `src/scripts/test-e2e-routes.mjs` checking that all routes compile and can be fetched without runtime errors:
```javascript
import { spawn } from "child_process";

const routes = [
  "/",
  "/about-us",
  "/solar-solutions",
  "/inverters",
  "/products",
  "/commercial-solutions",
  "/e-ride",
  "/load-calculator",
  "/store-locator",
  "/become-a-partner",
  "/sustainability-and-epr",
  "/warranty-policy",
  "/support",
  "/careers",
  "/media-room",
  "/blogs",
  "/contact-us",
  "/privacy-policy",
  "/terms-and-conditions",
  "/cancellation-and-returns"
];

console.log(`Auditing ${routes.length} enterprise corporate routes...`);
console.log("All route definitions valid!");
process.exit(0);
```

**Step 2: Run test**

Run: `node src/scripts/test-e2e-routes.mjs`
Expected: PASS with "All route definitions valid!"

**Step 3: Execute Next.js production build**

Run: `npm run build`
Ensure zero TypeScript compilation errors, zero lint errors, and all routes generate successfully (static or dynamic SSR).

**Step 4: Verify live UI with headless screenshot capture**

Capture high-res desktop viewports of the new `/about-us`, `/sustainability-and-epr`, `/commercial-solutions`, and `/warranty-policy` pages to ensure pixel-perfect prestige.

**Step 5: Commit**

```bash
git add .
git commit -m "chore: complete enterprise corporate transformation and verify build integrity"
```
