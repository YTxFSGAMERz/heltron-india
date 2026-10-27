# Heltron India — Client Deployment & Handover Guide 🚀

**Official Production URL:** [https://heltron-india.vercel.app](https://heltron-india.vercel.app)  
**Future Custom Domain:** `https://www.heltronindia.com`  
**Hosting Infrastructure:** Vercel Global Edge Network (Next.js 15.1.12 Serverless Runtime)  
**Database Infrastructure:** Google Cloud Firestore (`heltron-india-prod`)  
**Deployment Date:** October 2026  

---

## 1. Live Deployment Summary

| Service | Provider | Resource Identifier | Status |
| :--- | :--- | :--- | :--- |
| **Web & API Hosting** | Vercel | `heltron-india` (Team: `farhans-projects-79441af0`) | **LIVE & ACTIVE** |
| **Production URL** | Vercel Edge | `https://heltron-india.vercel.app` | **200 OK** |
| **Database** | Google Cloud / Firebase | `heltron-india-prod` | **ACTIVE** |
| **Database Console** | Firebase Console | [heltron-india-prod Console](https://console.firebase.google.com/project/heltron-india-prod/overview) | **CONFIGURED** |
| **Security Rules** | Cloud Firestore | `orders`, `partner_inquiries`, `support_tickets` | **DEPLOYED** |

---

## 2. Connecting the Custom Domain (`heltronindia.com`)

When you purchase the custom domain for Heltron India (e.g., from GoDaddy, Cloudflare, BigRock, or Namecheap), follow these 3 simple steps to make it live:

### Step 1: Add Domain to Vercel
1. Log into your [Vercel Dashboard](https://vercel.com).
2. Select the **`heltron-india`** project.
3. Navigate to **Settings > Domains**.
4. Type `heltronindia.com` and click **Add**.
5. Select the recommended option: **Redirect `heltronindia.com` to `www.heltronindia.com`** (or vice versa according to brand preference).

### Step 2: Configure DNS Records at Your Domain Registrar
In your DNS Management portal (Cloudflare, GoDaddy, Namecheap, etc.), add the following DNS records:

| Record Type | Name / Host | Target / Destination | TTL | Proxy Status |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `@` (apex) | `76.76.21.21` | Auto (or 3600) | DNS Only (Gray Cloud if Cloudflare) |
| **CNAME** | `www` | `cname.vercel-dns.com` | Auto (or 3600) | DNS Only (or Proxied) |
| **TXT** | `@` | Google Site Verification Token (from Google Search Console) | Auto | DNS Only |

### Step 3: SSL/TLS Provisioning
- Vercel automatically detects the DNS propagation and provisions a free, auto-renewing **Let's Encrypt / DigiCert Wildcard SSL certificate** within 5 to 10 minutes.
- HTTP traffic is automatically forced to secure HTTPS (TLS 1.3).

---

## 3. Client Access & Ownership Transfer

### Adding Client Stakeholders to Vercel:
1. Navigate to **Project Settings > Members** (or Team Settings).
2. Click **Invite Member**.
3. Enter the client's email address and assign the **Project Viewer** or **Developer** role.
4. *To transfer complete ownership:* Go to **Settings > General > Transfer Project** and enter the client's Vercel team username.

### Adding Client Stakeholders to Firebase / Google Cloud:
1. Open the [Firebase Console for `heltron-india-prod`](https://console.firebase.google.com/project/heltron-india-prod/overview).
2. Click the gear icon ⚙️ > **Project settings**.
3. Go to the **Users and permissions** tab.
4. Click **Add member**, enter the client's Google Account email, and assign the **Owner** or **Editor** role.

---

## 4. Live API Endpoints Contract

The application features full-stack serverless route handlers:

| Endpoint | Method | Purpose | Backend Storage |
| :--- | :---: | :--- | :--- |
| `/api/products` | `GET` | Fetches full product catalog with category and search filters | Static in-memory cache |
| `/api/pincode?pin=XXXXXX` | `GET` | Verifies Indian pincode delivery timeframe & technician coverage | Static dataset (19,000+ pincodes) |
| `/api/orders` | `POST` | Processes customer battery orders with scrap trade-in | Firestore collection: `orders` |
| `/api/orders?orderId=...` | `GET` | Live order dispatch & tracking status lookup | Firestore collection: `orders` |
| `/api/partner` | `POST` | Receives B2B dealership & distributorship franchise inquiries | Firestore collection: `partner_inquiries` |
| `/api/support` | `POST` | Registers paperless digital warranties & books service complaints | Firestore collection: `support_tickets` |
| `/sitemap.xml` | `GET` | Dynamic XML sitemap covering all 49 pages & catalog routes | Generated dynamically |
| `/robots.txt` | `GET` | Search engine crawl directives & sitemap index pointer | Generated dynamically |
| `/llms.txt` | `GET` | Structured AI Search Knowledge Corpus (GEO) | Static file |

---

## 5. Ongoing Updates & CI/CD Pipeline

### Deploying Future Code Updates:
You can deploy updates in two ways:

1. **Option 1 (CLI Instant Deploy):**
   ```bash
   cd "Heltron India"
   vercel --prod
   ```
2. **Option 2 (Git-Connected Automatic Deploy):**
   - Push your changes to GitHub repository `YTxFSGAMERz/Heltron-India`.
   - In Vercel, connect `YTxFSGAMERz/Heltron-India` under **Settings > Git**.
   - Every `git push` to `main` / `master` will trigger an automated build, type check, and zero-downtime deployment.

---

## 6. Google Search Console & Indexing Setup

Once the custom domain is connected:
1. Open [Google Search Console](https://search.google.com/search-console).
2. Add your custom domain property: `https://www.heltronindia.com`.
3. Submit the sitemap: `https://www.heltronindia.com/sitemap.xml`.
4. Submit index requests for priority transactional hubs:
   - Homepage: `/`
   - Load Calculator: `/load-calculator`
   - Flagship 150Ah Battery: `/products/heltron-150ah-tall-tubular`
   - Rooftop Solar Hub: `/solar-solutions`
   - Store Locator: `/store-locator`

---

*© 2026 Heltron Batteries India Private Limited. Engineering & Operations Manual.*
