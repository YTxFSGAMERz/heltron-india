"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Scale,
  ShieldAlert,
  FileCheck,
  AlertTriangle,
  Building,
  Truck,
  Zap,
  HelpCircle,
  ExternalLink,
  Printer,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Layers,
  Award
} from "lucide-react";

export default function TermsAndConditionsPage() {
  const [activeSection, setActiveSection] = useState("acceptance");

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const sections = [
    { id: "acceptance", label: "1. Acceptance of Terms & Eligibility" },
    { id: "pricing-gst", label: "2. Product Specs, Pricing & GST Invoicing" },
    { id: "order-dispatch", label: "3. Order Processing & Pincode Serviceability" },
    { id: "hazardous-storage", label: "4. Hazardous Material & Installation Prerequisites" },
    { id: "ip-protection", label: "5. Intellectual Property Protection" },
    { id: "warranty-disclaimers", label: "6. Warranty Disclaimers & Exclusions" },
    { id: "limitation-liability", label: "7. Limitation of Liability & Damages" },
    { id: "governing-law", label: "8. Governing Law & Dispute Resolution" },
  ];

  return (
    <div className="bg-[#F8F9FA] min-h-screen text-gray-800">
      {/* Top Banner & Breadcrumb */}
      <div className="bg-[#0B1B3D] text-white border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center space-x-2 text-gray-300">
              <Link href="/" className="hover:text-white transition">Home</Link>
              <span>/</span>
              <span className="text-gray-400">Legal & Governance</span>
              <span>/</span>
              <span className="text-red-400 font-semibold">Terms & Conditions</span>
            </div>
            <div className="flex items-center gap-4 text-gray-300">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-950/80 border border-blue-500/30 text-blue-300 font-medium text-[11px]">
                <Scale className="w-3.5 h-3.5 text-blue-400" /> Commercial Sale & Digital Terms
              </span>
              <span className="text-gray-400">Version 3.8 (2026 Edition)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0B1B3D] via-[#10244F] to-[#162D63] text-white py-12 lg:py-16 border-b border-blue-900/40 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#DF041A_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-600/20 border border-blue-500/30 text-blue-300 text-xs font-semibold mb-4 tracking-wide uppercase">
              <FileCheck className="w-3.5 h-3.5" /> Statutory Commercial Contract
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-4">
              Terms & Conditions of <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-amber-300">Sale & Website Use</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
              Standard commercial terms governing transactions, retail and enterprise bulk orders, hazardous electrochemical cargo handling, intellectual property enforcement, and warranty boundaries for Heltron Batteries India Pvt. Ltd.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-gray-300">
              <span className="bg-white/10 px-3 py-1.5 rounded-md backdrop-blur-sm border border-white/10">
                <strong>Corporate Entity:</strong> Heltron Batteries India Pvt. Ltd.
              </span>
              <span className="bg-white/10 px-3 py-1.5 rounded-md backdrop-blur-sm border border-white/10">
                <strong>Jurisdiction:</strong> Bengaluru, Karnataka, India
              </span>
              <span className="bg-white/10 px-3 py-1.5 rounded-md backdrop-blur-sm border border-white/10">
                <strong>Statutory Law:</strong> Indian Contract Act, 1872
              </span>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-md transition font-medium cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" /> Print Terms
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Cross-Navigation Bar for Legal Suite */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-1 sm:space-x-4 overflow-x-auto py-2.5 text-xs sm:text-sm font-medium scrollbar-none">
            <Link
              href="/privacy-policy"
              className="px-3.5 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 whitespace-nowrap transition"
            >
              Privacy Policy & DPDP
            </Link>
            <Link
              href="/terms-and-conditions"
              className="px-3.5 py-1.5 rounded-lg bg-red-50 text-heltron-red border border-red-200 font-bold whitespace-nowrap shadow-2xs"
            >
              Terms & Conditions of Sale
            </Link>
            <Link
              href="/cancellation-and-returns"
              className="px-3.5 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 whitespace-nowrap transition"
            >
              Cancellation, Returns & HazMat
            </Link>
            <Link
              href="/support"
              className="px-3.5 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 whitespace-nowrap transition"
            >
              Warranty & Customer Care
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Sticky Section Navigation */}
          <aside className="lg:col-span-4 sticky top-16 hidden lg:block">
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
              <div className="border-b border-gray-100 pb-3">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Navigation Index</span>
                <h2 className="text-sm font-bold text-gray-900 mt-0.5">Agreement Sections</h2>
              </div>
              <nav className="space-y-1">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    onClick={() => setActiveSection(sec.id)}
                    className={`block px-3 py-2 text-xs rounded-lg transition-colors ${
                      activeSection === sec.id
                        ? "bg-red-50 text-heltron-red font-semibold border-l-3 border-heltron-red"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    {sec.label}
                  </a>
                ))}
              </nav>

              <div className="mt-6 pt-4 border-t border-gray-100 bg-amber-50/70 rounded-lg p-3 text-xs text-amber-900 space-y-2 border border-amber-200/50">
                <div className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  HazMat Transport Alert
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Lead-acid batteries contain Class 8 Corrosive electrolyte. Orders are subject to regional hazardous freight dispatch clearance.
                </p>
              </div>
            </div>
          </aside>

          {/* Right Column: Full Terms Text */}
          <main className="lg:col-span-8 space-y-10">

            {/* Section 1: Acceptance & Eligibility */}
            <section id="acceptance" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <FileCheck className="w-4 h-4" /> Section 1
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Acceptance of Terms & User Eligibility
              </h2>

              <div className="prose prose-sm text-gray-700 leading-relaxed space-y-3">
                <p>
                  These Terms and Conditions of Sale (&quot;Agreement&quot;) constitute a legally enforceable contract executed under the provisions of the <strong>Indian Contract Act, 1872</strong> between you (either as an individual consumer or a commercial enterprise entity, hereinafter &quot;Customer&quot;, &quot;Buyer&quot;, or &quot;User&quot;) and <strong>Heltron Batteries India Pvt. Ltd.</strong> (CIN: U31400KA2020PTC138942), having its registered office at No. 82, 10th Main, JP Nagar 2nd Phase, Bengaluru, Karnataka - 560078.
                </p>
                <p>
                  <strong>User Eligibility:</strong> By accessing <code>heltronindia.com</code>, initiating a checkout flow, or registering a warranty, you warrant that you are at least 18 years of age and legally competent to enter into binding agreements. If ordering on behalf of a partnership firm, LLP, or corporation, you represent that you hold full corporate authority to bind said entity.
                </p>
              </div>
            </section>

            {/* Section 2: Product Specifications, Pricing & GST */}
            <section id="pricing-gst" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Scale className="w-4 h-4" /> Section 2
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Product Specifications, Pricing & Statutory GST Invoicing
              </h2>

              <p className="text-sm text-gray-700 leading-relaxed mb-4">
                All electrochemical energy storage products, inverters, and solar systems are manufactured in compliance with Bureau of Indian Standards (BIS) specifications (IS 13369:1992 for stationary lead-acid tubular batteries and IS 16220 for solar photovoltaic applications).
              </p>

              {/* GST Table */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 mb-6">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide mb-3">Statutory GST Council Tax Matrix</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-700">
                        <th className="py-2 px-3 font-semibold">Equipment Category</th>
                        <th className="py-2 px-3 font-semibold">HSN Code</th>
                        <th className="py-2 px-3 font-semibold">GST Rate</th>
                        <th className="py-2 px-3 font-semibold">Invoice Classification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-600">
                      <tr>
                        <td className="py-2.5 px-3 font-medium text-gray-900">Tubular Lead-Acid Inverter & Solar Batteries</td>
                        <td className="py-2.5 px-3 font-mono">8507 20 00</td>
                        <td className="py-2.5 px-3 font-bold text-heltron-red">28% GST</td>
                        <td className="py-2.5 px-3">Tax Invoice with E-Way Bill</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-medium text-gray-900">Pure Sine Wave Home & Commercial Inverters</td>
                        <td className="py-2.5 px-3 font-mono">8504 40 90</td>
                        <td className="py-2.5 px-3 font-bold text-blue-700">18% GST</td>
                        <td className="py-2.5 px-3">Standard Tax Invoice</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-3 font-medium text-gray-900">Solar PCUs, MPPT Charge Controllers & Systems</td>
                        <td className="py-2.5 px-3 font-mono">8504 40 80</td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700">12% / 18% GST</td>
                        <td className="py-2.5 px-3">Renewable Energy Equipment Clause</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-3 text-xs text-gray-600 leading-relaxed">
                <p>
                  <strong>Pricing Policy:</strong> All prices listed on the portal are shown in Indian National Rupees (INR) and are inclusive of statutory GST unless explicitly stated otherwise in B2B quotation documents. Commercial buyers providing a valid Goods and Services Tax Identification Number (GSTIN) will receive a GST-compliant tax invoice permitting Input Tax Credit (ITC) claim.
                </p>
                <p>
                  <strong>Scrap Battery Exchange Valuation:</strong> Valuations calculated via our Battery Exchange Calculator represent indicative scrap lead credits based on standard metal weights (e.g. 150Ah = ₹2,500 trade-in credit). Actual final credit remains contingent on doorstep physical verification of old battery weight, lead plate integrity, and casing condition by our logistics partner.
                </p>
              </div>
            </section>

            {/* Section 3: Order Processing & Pincode Serviceability */}
            <section id="order-dispatch" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Truck className="w-4 h-4" /> Section 3
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Order Processing, Dispatch & Pincode Serviceability
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  Due to the heavy physical weight (typically 50kg – 65kg per 150Ah unit) and Class 8 hazardous chemical nature of wet-filled lead-acid batteries, deliveries cannot be serviced through standard lightweight courier networks.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200">
                    <strong className="text-gray-900 block mb-1">Pincode Serviceability Validation</strong>
                    <p className="text-gray-600">
                      Buyers must enter their 6-digit delivery pincode prior to checkout. Orders for pincodes outside authorized heavy-goods routes will be placed on administrative hold or refunded in full.
                    </p>
                  </div>

                  <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200">
                    <strong className="text-gray-900 block mb-1">Dispatch Timelines & Tracking</strong>
                    <p className="text-gray-600">
                      Orders verified by 2:00 PM IST on working days are prepared for dispatch within 24 to 48 hours from the Nelamangala plant or regional warehouse hubs in Karnataka, Tamil Nadu, Andhra Pradesh, and Telangana.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-lg text-xs text-blue-900 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Mandatory Delivery Verification:</strong> At the time of delivery, the buyer must verify the intact outer seal, inspect for electrolyte leakage, and share the secure one-time password (OTP) with the authorized delivery personnel. Handover signifies physical receipt in good order.
                  </span>
                </div>
              </div>
            </section>

            {/* Section 4: Hazardous Materials Storage & Installation */}
            <section id="hazardous-storage" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <AlertTriangle className="w-4 h-4" /> Section 4 · Safety Mandate
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Hazardous Material Storage & Installation Prerequisites
              </h2>

              <p className="text-sm text-gray-700 leading-relaxed mb-4">
                Lead-acid storage batteries are electro-chemical assemblies containing sulfuric acid electrolyte (Class 8 Corrosive liquid) and during charging emit trace quantities of hydrogen gas. Safe operation requires strict adherence to mandatory site installation prerequisites:
              </p>

              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-3 p-3 bg-red-50/60 rounded-lg border border-red-200 text-red-950">
                  <Zap className="w-4 h-4 text-heltron-red shrink-0 mt-0.5" />
                  <div>
                    <strong>Ventilation Clearance:</strong> The battery must be placed in a well-ventilated, shaded environment with a minimum 150mm air clearance on all six sides. It must NEVER be enclosed in airtight cabinets, near naked flames, cooking gas cylinders, or spark-generating equipment.
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Neutral Float Voltage Settings:</strong> The charging inverter float voltage must be calibrated strictly between 13.6V and 13.8V per 12V monobloc battery (boost voltage 14.4V max). Exceeding these thresholds causes water breakdown and irreversible thermal plate deformation.
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>BIS Certified Cabling:</strong> Connections between battery terminals and inverter must utilize BIS-marked multi-strand copper cables (minimum 25 sq. mm for up to 1500VA systems, 35 sq. mm for higher ratings) crimped with lead-tinned lugs and coated with petroleum jelly or terminal grease.
                  </div>
                </div>
              </div>
            </section>

            {/* Section 5: Intellectual Property */}
            <section id="ip-protection" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Award className="w-4 h-4" /> Section 5
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Intellectual Property & Proprietary Asset Rights
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  All proprietary assets displayed on this portal and incorporated into our products are the exclusive <strong>Intellectual Property</strong> of Heltron Batteries India Pvt. Ltd. and are safeguarded under the Trademarks Act 1999, the Copyright Act 1957, and the Patents Act 1970 of India.
                </p>

                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-xs space-y-2">
                  <p className="font-semibold text-gray-900">Protected Trademarks & Proprietary Technologies include:</p>
                  <ul className="list-disc list-inside space-y-1 text-gray-600">
                    <li><strong>&quot;Heltron&quot;</strong>, &quot;Heltron India&quot;, and the signature stylized red & navy lightning bolt insignia.</li>
                    <li><strong>&quot;Hadi 100-Bar Spine Matrix&quot;</strong> high-pressure casting process and spine die geometries.</li>
                    <li><strong>&quot;Heltron ConnectX&quot;</strong> smart inverter IoT telemetry firmware and cloud diagnostic algorithms.</li>
                    <li>All CAD dimensional drawings, circuit schematics, load calculators, and multimedia assets.</li>
                  </ul>
                </div>

                <p className="text-xs text-gray-600">
                  No license, title, or interest in any trademark or proprietary material is granted to any user. Scraping, unauthorized frame linking, trademark spoofing, or reverse engineering of spine matrices constitutes intellectual property infringement subject to civil damages and criminal prosecution.
                </p>
              </div>
            </section>

            {/* Section 6: Warranty Disclaimers */}
            <section id="warranty-disclaimers" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <ShieldAlert className="w-4 h-4" /> Section 6
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Warranty Disclaimers & Excluded Perils
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  Our official manufacturer warranty is governed strictly by the written terms printed in the Warranty Card accompanying each unit. Except as explicitly set forth therein, Heltron makes no warranties, express or implied, statutory or otherwise.
                </p>

                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-700 space-y-2">
                  <div className="font-bold text-gray-900 uppercase tracking-wide">
                    The following <strong>Warranty Disclaimers</strong> apply and void coverage in entirety:
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-gray-600">
                    <li>Electrolyte dry-out or plate starvation caused by failure to top up with demineralized/distilled water.</li>
                    <li>Topping up with tap water, borewell water, acid, or chemical additives other than approved battery-grade DM water.</li>
                    <li>Irreversible deep plate sulfation resulting from prolonged storage in discharged state exceeding 45 days.</li>
                    <li>External physical breakage, dropped containers, burnt terminal posts from loose lug connections, or fire accidents.</li>
                    <li>Interconnection in series or parallel with disparate brands, mixed capacities, or degraded used cells.</li>
                    <li>Opening or servicing of sealed inverter electronics by unauthorized non-Heltron technicians.</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 7: Limitation of Liability */}
            <section id="limitation-liability" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Scale className="w-4 h-4" /> Section 7
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Limitation of Liability & Consequential Damage Exclusions
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  To the maximum extent permitted by applicable Indian jurisprudence, the total, aggregate <strong>Limitation of Liability</strong> of Heltron Batteries India Pvt. Ltd., its directors, officers, engineers, and authorized sales representatives for any and all claims, disputes, or causes of action arising out of contract, tort (including negligence), strict liability, or breach of statutory warranty, shall under no circumstances exceed the actual net invoice price paid by the customer for the specific battery or inverter unit giving rise to the claim.
                </p>

                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-950 space-y-2">
                  <strong>Consequential & Indirect Damages Waiver:</strong> Under no circumstances shall Heltron be liable for any indirect, incidental, punitive, special, or consequential damages whatsoever, including without limitation, loss of business revenue, loss of commercial profits, spoilage of refrigerated goods, interruption of industrial processes, computational downtime, grid power surges, or external wiring failures.
                </div>
              </div>
            </section>

            {/* Section 8: Governing Law & Dispute Resolution */}
            <section id="governing-law" className="bg-white rounded-xl border-2 border-blue-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider mb-2">
                <Building className="w-4 h-4" /> Section 8 · Statutory Legal Venue
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Governing Law & Dispute Resolution
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  This Agreement, and all sales contracts executed through our platform, shall be governed by, interpreted, and construed in accordance with the substantive laws of the <strong>Republic of India</strong>, without regard to conflict of laws principles.
                </p>

                <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200 space-y-3">
                  <div className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <Scale className="w-4 h-4 text-blue-700" />
                    Exclusive Bengaluru Jurisdiction
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed">
                    Subject to mandatory good-faith mediation described below, the parties irrevocably submit to the exclusive territorial and subject-matter jurisdiction of the competent civil courts and consumer dispute redressal commissions situated in <strong>Bengaluru, Karnataka, India</strong> (&quot;<strong>Bengaluru Jurisdiction</strong>&quot;) for the adjudication of all legal disputes, claims, or controversies.
                  </p>
                </div>

                <div className="text-xs text-gray-600 space-y-2">
                  <strong>Mandatory Pre-Litigation Mediation:</strong> Prior to instituting formal legal proceedings, the aggrieved party agrees to deliver a formal written notice of dispute to <code>legal@heltronindia.com</code>. Both parties shall engage in good-faith executive mediation for a minimum period of thirty (30) days to reach an amicable commercial settlement.
                </div>
              </div>
            </section>

          </main>
        </div>
      </div>
    </div>
  );
}
