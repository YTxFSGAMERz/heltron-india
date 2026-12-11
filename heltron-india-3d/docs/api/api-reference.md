# REST API Specification 🔌
### Next.js 15 Server Route Handlers Reference

**Base URL:** `https://www.heltronindia.com/api`  
**Content-Type:** `application/json`  
**Protocol:** HTTPS only  

---

## 1. Overview

The Heltron India backend API is implemented via Next.js 15 App Router Route Handlers (`src/app/api/`). These endpoints handle real-time postal code deliverability checks, product catalog search and filtering, order placement with scrap discount deductions, B2B franchise lead ingestion, and customer support tickets with persistence to Google Cloud Firestore.

---

## 2. API Endpoints

### 2.1 Pincode Serviceability & Transit Estimation
Check whether a specific Indian postal code is serviceable for battery delivery and free doorstep installation.

- **Method:** `GET /api/pincode`
- **Query Parameters:**
  - `pin` (required, string): 6-digit Indian PIN code (e.g. `560078`, `560001`, `570001`).

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "serviceable": true,
  "pincode": "560078",
  "city": "Bengaluru",
  "state": "Karnataka",
  "deliveryDays": 1,
  "codAvailable": true,
  "freeInstallation": true,
  "hub": "Nelamangala Plant Direct Hub"
}
```

#### Error Response (`400 Bad Request`)
```json
{
  "success": false,
  "error": "Please provide a valid 6-digit Indian PIN code"
}
```

---

### 2.2 Product Catalog Query & Search
Search and filter the official Heltron power backup and solar equipment catalog.

- **Method:** `GET /api/products`
- **Query Parameters:**
  - `category` (optional, string): `tubular`, `inverter`, `solar`, `eride`, `commercial`
  - `featured` (optional, boolean): `true` or `false`
  - `q` (optional, string): Keyword search query across product names, SKUs, and specifications

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "total": 6,
  "products": [
    {
      "id": "heltron-150ah-tall-tubular",
      "name": "Heltron 150Ah Tall Tubular Inverter Battery (HTB-150TT)",
      "slug": "heltron-150ah-tall-tubular",
      "sku": "HTB-150TT",
      "category": "tubular",
      "mrp": 23999,
      "sellingPrice": 11999,
      "discountPercent": 50,
      "warranty": "48 Months (24F + 24P)",
      "capacity": "150Ah @ C20",
      "voltage": "12V",
      "technology": "Hadi 100-Bar High Pressure Spine Casting",
      "inStock": true,
      "rating": 4.9,
      "reviewsCount": 428
    }
  ]
}
```

---

### 2.3 Order Submission & Scrap Credit Processing
Submit an e-commerce order, calculate doorstep scrap trade-in deductions, and queue dispatch.

- **Method:** `POST /api/orders`
- **Request Body:**
```json
{
  "customer": {
    "name": "Arjun Sharma",
    "email": "arjun.sharma@example.com",
    "phone": "+919876543210"
  },
  "shippingAddress": {
    "street": "Flat 402, Green Glen Layout, Bellandur",
    "city": "Bengaluru",
    "state": "Karnataka",
    "pincode": "560103"
  },
  "orderSummary": {
    "items": [
      {
        "id": "heltron-150ah-tall-tubular",
        "name": "Heltron 150Ah Tall Tubular Battery",
        "quantity": 1,
        "price": 11999,
        "scrapExchangeSelected": true,
        "scrapCredit": 2500
      }
    ],
    "subtotal": 11999,
    "totalScrapCredit": 2500,
    "deliveryCharge": 0,
    "finalPayableAmount": 9499,
    "paymentMethod": "COD"
  }
}
```

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "orderId": "HLT-2026-84920",
  "firestoreId": "a9kLm48Vzq1OpX",
  "message": "Order placed and scheduled for Heltron dispatch."
}
```

---

### 2.4 Order Tracking
Query order delivery and installation status.

- **Method:** `GET /api/orders?orderId=HLT-2026-84920`
- **Query Parameters:**
  - `orderId` (required, string): Heltron order tracking code

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "order": {
    "orderId": "HLT-2026-84920",
    "status": "DISPATCHED",
    "estimatedDelivery": "2026-10-28T14:00:00Z",
    "technicianAssigned": "Ramesh Kumar (+91-99800-11223)",
    "hub": "Nelamangala Regional Depot"
  }
}
```

---

### 2.5 B2B Dealership & Channel Partner Application
Submit applications to become an authorized Heltron distributor, franchise dealer, or solar EPC partner.

- **Method:** `POST /api/partner`
- **Request Body:**
```json
{
  "businessName": "Sri Lakshmi Power Systems",
  "contactPerson": "Venkatesh Rao",
  "phone": "+919845012345",
  "email": "venkatesh@srilakshmipower.in",
  "city": "Mysuru",
  "state": "Karnataka",
  "pincode": "570001",
  "currentBusiness": "Inverter & Battery Retail",
  "monthlyVolume": "50-100 Units",
  "investmentCapacity": "₹10-15 Lakhs"
}
```

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "leadId": "HLT-B2B-38291",
  "firestoreId": "jK39Fm82Qpl",
  "message": "Dealership inquiry received. Area Channel Manager will reach out within 24 hours."
}
```

---

### 2.6 Customer Support & Warranty Registration
Submit digital warranty registrations, technical service requests, or onsite repair bookings.

- **Method:** `POST /api/support`
- **Request Body:**
```json
{
  "ticketType": "WARRANTY_REGISTRATION",
  "serialNumber": "HTB150-2026-984210",
  "customerName": "Deepak Hegde",
  "phone": "+919740112233",
  "pincode": "560085",
  "purchaseDate": "2026-10-20",
  "invoiceNumber": "INV-HLT-49102"
}
```

#### Success Response (`200 OK`)
```json
{
  "success": true,
  "ticketId": "HLT-SUP-4921",
  "message": "Warranty digitally registered. Confirmation SMS sent to customer."
}
```

---

## 3. Error Handling Standard

All API errors return standard RFC 7807 compliant JSON payloads:

| HTTP Status | Meaning | Typical Trigger |
| :--- | :--- | :--- |
| `400 Bad Request` | Missing or invalid parameters | Invalid 6-digit pincode or missing required customer fields |
| `404 Not Found` | Resource does not exist | Invalid orderId in query parameter |
| `405 Method Not Allowed` | Unsupported HTTP verb | Using `POST` on `/api/pincode` or `GET` on `/api/partner` |
| `500 Internal Server Error` | Unhandled server exception | Database connectivity issues with automatic offline fallbacks |
