"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  RotateCcw,
  AlertTriangle,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Printer,
  ChevronRight,
  Package,
  Wrench,
  HelpCircle,
  PhoneCall,
  Mail,
  ShieldAlert,
  ArrowRight,
  FileCheck,
  Zap,
  Building2,
  AlertOctagon,
  RefreshCw
} from "lucide-react";

export default function CancellationAndReturnsPage() {
  const [activeTab, setActiveTab] = useState<"cancellation" | "replacement" | "hazmat" | "refunds">("replacement");

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const policySections = [
    { id: "overview", label: "1. Policy Scope & Hazardous Goods Context" },
    { id: "cancellation", label: "2. Order Cancellation (Pre-Dispatch)" },
    { id: "replacement", label: "3. 7-Day Hassle-Free Replacement Policy" },
    { id: "technician-inspection", label: "4. Doorstep Technician Inspection & Pickup" },
    { id: "hazmat-logistics", label: "5. Lead Acid Handling & Chain of Custody" },
    { id: "refund-timelines", label: "6. Refund Timelines & Banking Protocols" },
    { id: "non-returnable", label: "7. Exclusions & Void Perils" },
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
              <span className="text-red-400 font-semibold">Cancellation & Returns</span>
            </div>
            <div className="flex items-center gap-4 text-gray-300">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-500/30 text-amber-300 font-medium text-[11px]">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Class 8 HazMat Logistics
              </span>
              <span className="text-gray-400">Version 3.4 (2026 Edition)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0B1B3D] via-[#10244F] to-[#162D63] text-white py-12 lg:py-16 border-b border-blue-900/40 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#DF041A_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-red-600/20 border border-red-500/30 text-red-300 text-xs font-semibold mb-4 tracking-wide uppercase">
              <RotateCcw className="w-3.5 h-3.5" /> Consumer Protection & Safe Transit
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-4">
              Cancellation, Transit Damage & <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-amber-300">Return Policy</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-300 leading-relaxed">
              Standard operating procedures for order cancellations, Class 8 hazardous corrosive transit protection, 7-day doorstep replacement claims, technician diagnostics, and reverse logistics chain of custody.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-gray-300">
              <span className="bg-white/10 px-3 py-1.5 rounded-md backdrop-blur-sm border border-white/10">
                <strong>Pre-Dispatch:</strong> 100% Full Refund
              </span>
              <span className="bg-white/10 px-3 py-1.5 rounded-md backdrop-blur-sm border border-white/10">
                <strong>Replacement Window:</strong> 7 Calendar Days
              </span>
              <span className="bg-white/10 px-3 py-1.5 rounded-md backdrop-blur-sm border border-white/10">
                <strong>Inspection SLA:</strong> 24–48 Hours Doorstep
              </span>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-md transition font-medium cursor-pointer shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" /> Print Policy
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
              className="px-3.5 py-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 whitespace-nowrap transition"
            >
              Terms & Conditions of Sale
            </Link>
            <Link
              href="/cancellation-and-returns"
              className="px-3.5 py-1.5 rounded-lg bg-red-50 text-heltron-red border border-red-200 font-bold whitespace-nowrap shadow-2xs"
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

      {/* Interactive Summary Highlights */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center text-heltron-red mb-3">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">Pre-Dispatch Cancel</h3>
            <p className="text-xs text-gray-600 mt-1">100% refund with zero cancellation charges prior to warehouse dispatch or E-Way Bill generation.</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">7-Day Replacement</h3>
            <p className="text-xs text-gray-600 mt-1">Free 1-to-1 replacement for transit damage, acid leakage, cell voltage defects, or mismatched capacities.</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 mb-3">
              <Wrench className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">Doorstep Pickup</h3>
            <p className="text-xs text-gray-600 mt-1">Free technician visit within 24-48 hours. Certified safe reverse HazMat logistics handled by Heltron.</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700 mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">5–7 Day Bank Refund</h3>
            <p className="text-xs text-gray-600 mt-1">Direct electronic credit via original payment channel (UPI, NEFT, Net Banking, or Credit Card).</p>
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
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Policy Navigation</span>
                <h2 className="text-sm font-bold text-gray-900 mt-0.5">Clauses & Protocols</h2>
              </div>
              <nav className="space-y-1">
                {policySections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="block px-3 py-2 text-xs rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                  >
                    {sec.label}
                  </a>
                ))}
              </nav>

              <div className="mt-6 pt-4 border-t border-gray-100 bg-red-50 rounded-lg p-3 text-xs text-red-900 space-y-2 border border-red-200/50">
                <div className="font-semibold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-heltron-red" />
                  Urgent Transit Damage Notice
                </div>
                <p className="text-[11px] text-red-800 leading-relaxed">
                  Notice any battery acid leakage or crushed corner during unboxing? Do NOT connect cables. Report within 24h to <strong>+91 79753 19194</strong> or <code>connect@heltronindia.com</code>.
                </p>
              </div>
            </div>
          </aside>

          {/* Right Column: Full Statutory Text */}
          <main className="lg:col-span-8 space-y-10">

            {/* Section 1: Overview & HazMat Context */}
            <section id="overview" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <AlertOctagon className="w-4 h-4" /> Section 1
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Policy Scope & Hazardous Goods Context
              </h2>

              <div className="prose prose-sm text-gray-700 leading-relaxed space-y-3">
                <p>
                  Industrial and domestic flooded tubular lead-acid batteries are classified internationally under <strong>UN 2794, Class 8 Corrosive Hazardous Materials</strong> (Batteries, wet, filled with acid). Consequently, standard e-commerce courier return rules (such as drop-offs at postal offices or third-party drop boxes) are prohibited by statutory transport and environmental safety directives.
                </p>
                <p>
                  Heltron Batteries India Pvt. Ltd. has instituted a specialized, safe return and replacement architecture compliant with the Central Motor Vehicles Rules 1989 (Rules 131–137), Petroleum and Explosives Safety Organisation (PESO) cargo safety advisories, and the Central Pollution Control Board&apos;s (CPCB) Battery Waste Management Rules 2022.
                </p>
              </div>
            </section>

            {/* Section 2: Order Cancellation (Pre-Dispatch) */}
            <section id="cancellation" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <RotateCcw className="w-4 h-4" /> Section 2
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Order Cancellation (Pre-Dispatch)
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  We understand that project plans, solar system configurations, or backup power estimations can shift. Heltron affords a generous, zero-penalty pre-dispatch cancellation policy:
                </p>

                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                  <div className="font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    100% Refund Prior to Warehouse Dispatch
                  </div>
                  <p>
                    Orders canceled before the physical dispatch from our Nelamangala factory or regional distribution hubs (prior to the generation of the GST E-Way Bill for transport) receive an unconditional 100% refund without deduction of payment processing fees.
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-600 space-y-2">
                  <strong className="text-gray-900">How to Cancel:</strong>
                  <p>
                    1. Navigate to your Order Dashboard or initiate via WhatsApp Support at <strong>+91 79753 19194</strong>.<br />
                    2. Provide your 10-character Order ID (e.g. <code>HLT-948201</code>) and registered phone number.<br />
                    3. Cancellation confirmation and credit refund voucher are dispatched via SMS and email instantaneously.
                  </p>
                </div>

                <p className="text-xs text-gray-500">
                  <em>Post-Dispatch Interceptions:</em> If an order has already transitioned to HazMat freight transit and is in transit, cancellation may incur a return freight deduction equivalent to actual round-trip hazardous logistics fuel surcharges.
                </p>
              </div>
            </section>

            {/* Section 3: 7-Day Replacement Policy */}
            <section id="replacement" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <ShieldCheck className="w-4 h-4" /> Section 3
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                7-Day Hassle-Free Replacement Policy
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  To protect consumers against physical transit trauma or factory defects, Heltron provides a comprehensive <strong>7-Day Replacement</strong> guarantee starting from the timestamp of verified OTP doorstep delivery.
                </p>

                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-100 px-4 py-2.5 font-bold text-xs text-gray-800 uppercase tracking-wider">
                    Eligible Replacement Grounds
                  </div>
                  <div className="divide-y divide-gray-200 text-xs text-gray-700">
                    <div className="p-4 hover:bg-gray-50 transition">
                      <strong className="text-gray-900 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600" /> 1. Transit Damage or Electrolyte Leakage
                      </strong>
                      <p className="text-gray-600 mt-1">
                        Any cracked outer polypropylene container, broken cell bridge, broken vent plug, or active acid seepage discovered upon initial unboxing.
                      </p>
                    </div>

                    <div className="p-4 hover:bg-gray-50 transition">
                      <strong className="text-gray-900 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-600" /> 2. Manufacturing Cell Voltage Abnormality
                      </strong>
                      <p className="text-gray-600 mt-1">
                        Open-circuit voltage measuring below 12.4V across terminals upon delivery, internal reverse cell polarity, or failure to accept charge during first commissioning.
                      </p>
                    </div>

                    <div className="p-4 hover:bg-gray-50 transition">
                      <strong className="text-gray-900 flex items-center gap-2">
                        <Package className="w-4 h-4 text-purple-600" /> 3. Mismatched Model or Capacity Discrepancy
                      </strong>
                      <p className="text-gray-600 mt-1">
                        Delivery of an incorrect model code, physical height format, or Ah rating differing from the generated purchase invoice (e.g. 135Ah dispatched instead of ordered 150Ah).
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4: Doorstep Inspection & Pickup */}
            <section id="technician-inspection" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Wrench className="w-4 h-4" /> Section 4
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Doorstep Technician Inspection & Doorstep Pickup
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  Unlike standard retail platforms where consumers bear the burden of shipping returns, Heltron dispatches authorized technicians directly to the consumer&apos;s installation premises.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-heltron-red" /> 24 to 48 Hour On-Site Inspection
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      In all serviceable pincodes across Bengaluru, Chennai, Hyderabad, and Tier-1/Tier-2 hubs, our factory-certified technician arrives with digital load banks, hydrometers, and cell testers within 24 to 48 hours of complaint logging.
                    </p>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                      <Truck className="w-4 h-4 text-blue-600" /> Certified Doorstep Pickup
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      If the battery defect or transit trauma is validated, the technician immediately issues an on-spot replacement order. Our logistics partner coordinates free <strong>Doorstep Pickup</strong> with acid containment strapping.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-lg text-xs text-blue-900">
                  <strong>Zero Consumer Lifting:</strong> Because our 150Ah and 200Ah tubular units weigh up to 65 kilograms, Heltron logistics personnel perform all heavy lifting and vehicle loading in compliance with Indian workplace safety standards.
                </div>
              </div>
            </section>

            {/* Section 5: Hazardous Materials Handling & Chain of Custody */}
            <section id="hazmat-logistics" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <AlertTriangle className="w-4 h-4" /> Section 5 · HazMat Compliance
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Lead Acid Handling & Hazardous Materials Chain of Custody
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  Safe <strong>Lead Acid Handling</strong> is an imperative statutory protocol. Sulfuric acid electrolyte poses severe chemical burn hazards if mishandled, and lead alloys are strictly regulated under CPCB hazardous waste frameworks.
                </p>

                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-xs space-y-3">
                  <strong className="text-gray-900 block uppercase tracking-wide">
                    Mandatory HazMat Transportation Protocols:
                  </strong>
                  <ul className="space-y-2 text-gray-600 list-disc list-inside">
                    <li>
                      <strong>Class 8 Transport Placards:</strong> All transit vehicles carry Class 8 Corrosive diamond HazMat markings, TREM (Transport Emergency) cards, and sodium bicarbonate neutralizing agents.
                    </li>
                    <li>
                      <strong>Strict Upright Orientation:</strong> Batteries are mechanically tethered in dedicated wooden or polymer pallets equipped with vertical tilt-indicators to prevent liquid acid migration into vent manifolds.
                    </li>
                    <li>
                      <strong>Secondary Containment Trays:</strong> Returned units with compromised casings are sealed inside high-density polyethylene (HDPE) acid-resistant overpack containers before loading.
                    </li>
                    <li>
                      <strong>CPCB Chain of Custody:</strong> Reverse transit movements are tracked via digital consignment manifests submitted under the Extended Producer Responsibility (EPR) portal to ensure 100% recycling at authorized smelters.
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 6: Refund Timelines & Banking Protocols */}
            <section id="refund-timelines" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <Clock className="w-4 h-4" /> Section 6
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Refund Timelines & Banking Protocols
              </h2>

              <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  Where a replacement is unavailable due to regional stock depletion or in approved pre-dispatch cancellations, refunds are released in strict conformity with Reserve Bank of India (RBI) payment guidelines.
                </p>

                <div className="bg-emerald-50/70 p-4 rounded-lg border border-emerald-200 text-xs text-emerald-950 space-y-2">
                  <div className="font-bold flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-emerald-600" />
                    5 to 7 Banking Days Settlement
                  </div>
                  <p>
                    Refund disbursements are initiated within <strong>24 business hours</strong> of depot intake verification or cancellation approval. Funds typically credit to the customer&apos;s source account within <strong>5–7 banking days</strong> depending on the issuing bank&apos;s NEFT/RTGS settlement cycle.
                  </p>
                </div>

                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-100 border-b border-gray-200 text-gray-800">
                        <th className="py-2 px-3 font-semibold">Payment Channel</th>
                        <th className="py-2 px-3 font-semibold">Refund Method</th>
                        <th className="py-2 px-3 font-semibold">Expected Timeline</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 text-gray-600">
                      <tr>
                        <td className="py-2 px-3 font-medium text-gray-900">UPI (Google Pay, PhonePe, Paytm)</td>
                        <td className="py-2 px-3">Direct VPA Instant Credit</td>
                        <td className="py-2 px-3">24 to 48 Hours</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-medium text-gray-900">Net Banking (SBI, HDFC, ICICI, etc.)</td>
                        <td className="py-2 px-3">NEFT / RTGS Reverse Transfer</td>
                        <td className="py-2 px-3">3 to 5 Banking Days</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-medium text-gray-900">Credit / Debit Cards</td>
                        <td className="py-2 px-3">Payment Gateway Chargeback Reversal</td>
                        <td className="py-2 px-3">5 to 7 Banking Days</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-medium text-gray-900">Cash on Delivery (COD / Cheque)</td>
                        <td className="py-2 px-3">Verified IMPS to customer bank account</td>
                        <td className="py-2 px-3">3 to 5 Banking Days (post bank verification)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Section 7: Exclusions & Void Perils */}
            <section id="non-returnable" className="bg-white rounded-xl border border-gray-200 p-6 sm:p-8 shadow-xs scroll-mt-20">
              <div className="flex items-center gap-2 text-xs font-bold text-heltron-red uppercase tracking-wider mb-2">
                <ShieldAlert className="w-4 h-4" /> Section 7
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                Non-Returnable Conditions & Policy Exclusions
              </h2>

              <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-700 space-y-2">
                <p className="font-semibold text-gray-900">Returns or replacements cannot be entertained under the following circumstances:</p>
                <ul className="list-disc list-inside space-y-1.5 text-gray-600">
                  <li>Requests initiated beyond the 7 calendar days replacement window from date of delivery.</li>
                  <li>Damage resulting from unauthorized customer tampering, modification, or external short circuit fires.</li>
                  <li>Depletion of electrolyte caused by intentional inversion, tilting exceeding 45 degrees, or draining of acid.</li>
                  <li>Missing original serial number barcode, warranty registration card, or defaced compliance rating plates.</li>
                  <li>Batteries filled or topped up with impure non-demineralized tap water prior to technician inspection.</li>
                </ul>
              </div>

              {/* Dedicated Contact Strip */}
              <div className="mt-6 p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">Need Immediate Transit Assistance?</h3>
                  <p className="text-blue-700 mt-0.5">Heltron Logistics & Emergency Dispatch Desk is active 24/7 for HazMat inquiries.</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href="tel:+917975319194"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 text-white font-medium hover:bg-blue-800 transition"
                  >
                    <PhoneCall className="w-3.5 h-3.5" /> Call +91 79753 19194
                  </a>
                  <a
                    href="mailto:connect@heltronindia.com"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-blue-300 text-blue-700 font-medium hover:bg-blue-50 transition"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email Logistics
                  </a>
                </div>
              </div>
            </section>

          </main>
        </div>
      </div>
    </div>
  );
}
