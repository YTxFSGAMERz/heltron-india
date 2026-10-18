"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  Wrench,
  Clock,
  Printer,
  ChevronRight,
  HelpCircle,
  PhoneCall,
  RotateCcw,
  Zap,
  Award,
  Calendar,
  Check,
  X,
  Calculator,
  Search,
  ExternalLink,
  Info,
  Layers,
  ArrowRight
} from "lucide-react";

interface WarrantyScheduleItem {
  model: string;
  category: string;
  totalWarrantyMonths: number;
  freeReplacementMonths: number;
  proRataMonths: number;
  warrantyType: string;
  description: string;
  coverageBadge: string;
}

const warrantySchedules: WarrantyScheduleItem[] = [
  {
    model: "HTB-150TT Tall Tubular",
    category: "Inverter Batteries",
    totalWarrantyMonths: 48,
    freeReplacementMonths: 24,
    proRataMonths: 24,
    warrantyType: "24M Free + 24M Pro-Rata",
    description: "48 Months total warranty (24 Months Free Replacement + 24 Months Pro-rata discount on prevailing MRP). High-pressure die-cast spines ensure zero internal micro-fissures.",
    coverageBadge: "48 Months Total Warranty",
  },
  {
    model: "HTB-200TT Heavy Tubular",
    category: "Inverter Batteries",
    totalWarrantyMonths: 60,
    freeReplacementMonths: 36,
    proRataMonths: 24,
    warrantyType: "36M Free + 24M Pro-Rata",
    description: "60 Months total warranty (36 Months Free Replacement + 24 Months Pro-rata). Heavy-duty endurance battery built for frequent, deep power cut zones.",
    coverageBadge: "60 Months Flagship Warranty",
  },
  {
    model: "HTB-100TT Compact Tubular",
    category: "Inverter Batteries",
    totalWarrantyMonths: 36,
    freeReplacementMonths: 18,
    proRataMonths: 18,
    warrantyType: "18M Free + 18M Pro-Rata",
    description: "36 Months total warranty (18 Months Free Replacement + 18 Months Pro-rata). Compact footprint engineered for urban apartments and essential backups.",
    coverageBadge: "36 Months Total Warranty",
  },
  {
    model: "Pure Sine Wave Inverters (1100VA, 1650VA, 3500VA)",
    category: "Inverter Systems",
    totalWarrantyMonths: 24,
    freeReplacementMonths: 24,
    proRataMonths: 0,
    warrantyType: "100% Comprehensive On-Site",
    description: "24 Months 100% Comprehensive On-Site Warranty covering DSP mainboards, heavy copper transformers, display consoles, and MOSFET driver stages.",
    coverageBadge: "24 Months 100% Free Replacement",
  },
  {
    model: "Solar Mono-PERC Bifacial Panels (550Wp)",
    category: "Solar Solutions",
    totalWarrantyMonths: 300,
    freeReplacementMonths: 120,
    proRataMonths: 180,
    warrantyType: "10Y Product + 25Y Linear",
    description: "10 Years Product Warranty + 25 Years Linear Performance Warranty (>84.8% at year 25). Dual glass bifacial encapsulation against PID and micro-cracking.",
    coverageBadge: "25 Years Performance Warranty",
  },
  {
    model: "E-Ride Traction Batteries (120Ah)",
    category: "Electric Mobility",
    totalWarrantyMonths: 12,
    freeReplacementMonths: 12,
    proRataMonths: 0,
    warrantyType: "100% Free Replacement",
    description: "12 Months 100% Free Replacement Warranty. Ruggedized seismic plate grouping for high cyclic commercial electric rickshaws.",
    coverageBadge: "12 Months 100% Free Replacement",
  },
];

export default function WarrantyPolicyPage() {
  const [selectedCalcModel, setSelectedCalcModel] = useState("HTB-150TT Tall Tubular");
  const [calcMonthsUsed, setCalcMonthsUsed] = useState<number>(28);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // Calculate pro-rata outcome based on selected battery and months
  const getProRataDetails = (modelName: string, months: number) => {
    const item = warrantySchedules.find((w) => w.model === modelName);
    if (!item) return { status: "Unknown", discount: 0, note: "" };

    if (months <= item.freeReplacementMonths) {
      return {
        status: "100% Free Replacement",
        color: "text-emerald-700 bg-emerald-50 border-emerald-300",
        discount: 100,
        customerCostPercent: 0,
        note: `Within the initial ${item.freeReplacementMonths} months free replacement window. A brand-new replacement battery is provided at zero cost to the customer.`,
      };
    } else if (months <= item.totalWarrantyMonths) {
      const proRataElapsed = months - item.freeReplacementMonths;
      const proRataRemaining = item.proRataMonths - proRataElapsed;
      const discountPercent = Math.max(15, Math.round((proRataRemaining / item.proRataMonths) * 50));
      return {
        status: "Pro-Rata Warranty Period",
        color: "text-amber-700 bg-amber-50 border-amber-300",
        discount: discountPercent,
        customerCostPercent: 100 - discountPercent,
        note: `Month ${months} falls in the ${item.proRataMonths}-month Pro-rata warranty phase. You receive an institutional ${discountPercent}% discount on the prevailing MRP of a fresh replacement unit.`,
      };
    } else {
      return {
        status: "Standard Warranty Expired",
        color: "text-gray-700 bg-gray-50 border-gray-300",
        discount: 0,
        customerCostPercent: 100,
        note: `Battery has exceeded its ${item.totalWarrantyMonths}-month warranty lifespan. You can still surrender your old core under the EPR Battery Buyback Scheme for up to ₹2,500 - ₹4,000 exchange rebate!`,
      };
    }
  };

  const currentCalc = getProRataDetails(selectedCalcModel, calcMonthsUsed);

  return (
    <div className="bg-[#F8F9FA] min-h-screen text-gray-800 font-sans pb-16">
      
      {/* Top Breadcrumb & Metadata */}
      <div className="bg-[#0B1B3D] text-white border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center space-x-2 text-gray-300">
              <Link href="/" className="hover:text-white transition">Home</Link>
              <span>/</span>
              <span className="text-gray-400">Legal & Governance</span>
              <span>/</span>
              <span className="text-red-400 font-semibold">Warranty Policy</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-medium text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> BIS IS 13369:2020 Compliant
              </span>
              <span className="text-gray-400 hidden sm:inline">Statutory Consumer Schedule 2026</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0B1B3D] via-[#10244F] to-[#162D63] text-white py-12 lg:py-16 border-b border-blue-900/40 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#DF041A_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-red-600/20 border border-red-500/30 text-red-300 text-xs font-bold mb-4 tracking-wider uppercase">
              <ShieldCheck className="w-4 h-4 text-heltron-red" />
              <span>Certified HeltronCare™ Protection</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-4">
              Comprehensive Warranty Policy & Digital Claim Framework
            </h1>
            <p className="text-base sm:text-lg text-gray-300 leading-relaxed mb-6">
              Our statutory warranty schedule guarantees 100% on-site diagnostics, transparent Free Replacement periods, and equitable Pro-rata consumer protection backed by Heltron India&apos;s pan-India technical service grid.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/support?tab=warranty"
                className="bg-heltron-red hover:bg-heltron-red-hover text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-heltron-red/25 transition inline-flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Register Warranty Now</span>
              </Link>
              <Link
                href="/support?tab=service"
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold backdrop-blur-sm transition inline-flex items-center gap-2"
              >
                <Wrench className="w-4 h-4 text-amber-400" />
                <span>Book Technician</span>
              </Link>
              <button
                onClick={handlePrint}
                className="bg-black/30 hover:bg-black/50 text-gray-300 hover:text-white border border-gray-700 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Schedule</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        
        {/* Quick Highlights Bar */}
        <div className="bg-white rounded-2xl p-5 shadow-card border border-gray-200/80 grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <div className="flex items-center gap-3 border-r border-gray-100 last:border-0 pr-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-heltron-red flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Service SLA</p>
              <p className="text-xs sm:text-sm font-bold text-gray-900">24–48h Doorstep Visit</p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-r border-gray-100 last:border-0 pr-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-heltron-blue flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Free Replacement</p>
              <p className="text-xs sm:text-sm font-bold text-gray-900">100% Zero-Cost Window</p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-r border-gray-100 last:border-0 pr-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Pro-Rata Security</p>
              <p className="text-xs sm:text-sm font-bold text-gray-900">Tiered MRP Discounts</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Statutory Grade</p>
              <p className="text-xs sm:text-sm font-bold text-gray-900">IS 13369 / MNRE Tier-1</p>
            </div>
          </div>
        </div>

        {/* Section 1: Statutory Product Warranty Schedules */}
        <section className="mb-14" id="statutory-schedules">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-heltron-red uppercase tracking-wider mb-1">
                <FileText className="w-4 h-4" />
                <span>Statutory Schedule A</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
                Statutory Warranty Schedules by Product Category
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-2 sm:mt-0 max-w-sm text-left sm:text-right">
              All warranty terms commence from the official invoice date or digital registration timestamp.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {warrantySchedules.map((schedule, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-200/90 hover:border-heltron-red/40 hover:shadow-card transition duration-200 flex flex-col justify-between overflow-hidden group"
              >
                <div>
                  <div className="p-6 border-b border-gray-100 bg-gradient-to-b from-gray-50/50 to-white">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                        {schedule.category}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-heltron-red border border-red-200">
                        {schedule.coverageBadge}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-heltron-red transition">
                      {schedule.model}
                    </h3>
                  </div>

                  <div className="p-6 space-y-4">
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {schedule.description}
                    </p>

                    <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-100 space-y-2 text-xs">
                      <div className="flex justify-between items-center text-gray-700">
                        <span className="font-medium text-gray-500">Total Warranty Period:</span>
                        <strong className="text-gray-900">
                          {schedule.totalWarrantyMonths >= 12
                            ? `${schedule.totalWarrantyMonths} Months (${schedule.totalWarrantyMonths / 12} Yrs)`
                            : `${schedule.totalWarrantyMonths} Months`}
                        </strong>
                      </div>

                      <div className="flex justify-between items-center text-gray-700">
                        <span className="font-medium text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Free Replacement:
                        </span>
                        <strong className="text-emerald-700 font-bold">
                          {schedule.freeReplacementMonths > 0
                            ? `${schedule.freeReplacementMonths} Months (100% Free)`
                            : "N/A"}
                        </strong>
                      </div>

                      <div className="flex justify-between items-center text-gray-700">
                        <span className="font-medium text-amber-600 flex items-center gap-1">
                          <RotateCcw className="w-3.5 h-3.5" /> Pro-rata Discount:
                        </span>
                        <strong className="text-amber-700 font-bold">
                          {schedule.proRataMonths > 0
                            ? `${schedule.proRataMonths} Months Pro-rata`
                            : "Not Applicable"}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-[11px] text-gray-500 font-medium">On-Site Coverage</span>
                    <span className="text-xs font-bold text-heltron-blue inline-flex items-center gap-1">
                      100% Doorstep Diagnostics <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: Interactive Pro-Rata Calculator & Schedule Breakdown */}
        <section className="mb-14 bg-white rounded-3xl p-6 sm:p-10 border border-gray-200/90 shadow-sm" id="pro-rata-framework">
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase tracking-wider mb-2">
              <Calculator className="w-4 h-4 text-amber-600" />
              <span>Pro-Rata Settlement Economics</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
              Pro-Rata Calculation Formula & Consumer Compensation
            </h2>
            <p className="text-sm text-gray-600 mt-2 leading-relaxed">
              When a battery reaches beyond its initial Free Replacement period but is still within its total warranty lifecycle, Heltron India settles the claim on an equitable <strong>Pro-rata</strong> basis. The consumer is credited with an institutional discount against the prevailing Maximum Retail Price (MRP) of a replacement unit.
            </p>
          </div>

          {/* Formula Display Box */}
          <div className="bg-gradient-to-r from-blue-900 via-[#0B1B3D] to-gray-900 text-white rounded-2xl p-6 mb-8 shadow-inner">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Standard Statutory Formula (IS 13369:2020)
                </span>
                <div className="font-mono text-base sm:text-lg font-bold text-white bg-white/10 p-3 rounded-xl border border-white/15">
                  Customer Settlement Price = Prevailing MRP × [ (Months In Use - Free Replacement Period) / Pro-Rata Warranty Period ]
                </div>
                <p className="text-xs text-gray-300">
                  Alternatively expressed as: <em>Customer Discount % = [ (Total Warranty Months - Month of Failure) / Pro-Rata Period ] × 100%</em>
                </p>
              </div>

              <div className="shrink-0 bg-white/10 border border-white/20 p-4 rounded-xl text-center min-w-[200px]">
                <span className="text-xs text-gray-300 block font-medium">Example (HTB-150TT @ Month 30)</span>
                <span className="text-2xl font-black text-amber-400 mt-1 block">45% OFF MRP</span>
                <span className="text-[11px] text-gray-400 mt-0.5 block">Customer pays only 55% of MRP</span>
              </div>
            </div>
          </div>

          {/* Interactive Calculator Tool */}
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200/80 mb-10">
            <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-heltron-red" />
              <span>Interactive Pro-Rata Claim Estimator</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Select Your Battery Model
                  </label>
                  <select
                    value={selectedCalcModel}
                    onChange={(e) => setSelectedCalcModel(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-medium text-gray-800 focus:outline-none focus:border-heltron-red"
                  >
                    <option value="HTB-150TT Tall Tubular">HTB-150TT Tall Tubular (48 Months: 24 Free + 24 Pro-rata)</option>
                    <option value="HTB-200TT Heavy Tubular">HTB-200TT Heavy Tubular (60 Months: 36 Free + 24 Pro-rata)</option>
                    <option value="HTB-100TT Compact Tubular">HTB-100TT Compact Tubular (36 Months: 18 Free + 18 Pro-rata)</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-gray-700 uppercase">
                      Months Elapsed Since Purchase
                    </label>
                    <span className="text-xs font-mono font-bold text-heltron-red bg-red-50 px-2 py-0.5 rounded border border-red-200">
                      {calcMonthsUsed} Months
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="65"
                    value={calcMonthsUsed}
                    onChange={(e) => setCalcMonthsUsed(Number(e.target.value))}
                    className="w-full accent-heltron-red cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                    <span>1 Month (Brand New)</span>
                    <span>24 Months</span>
                    <span>36 Months</span>
                    <span>48 Months</span>
                    <span>60+ Months</span>
                  </div>
                </div>
              </div>

              {/* Calculator Result Box */}
              <div className={`p-5 rounded-2xl border ${currentCalc.color} flex flex-col justify-between space-y-3`}>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider block opacity-80">
                      Calculated Warranty Entitlement
                    </span>
                    <h4 className="text-xl font-black mt-1">{currentCalc.status}</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black">{currentCalc.discount}%</span>
                    <span className="text-[10px] block opacity-80 uppercase font-bold">MRP Discount</span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed opacity-90">{currentCalc.note}</p>

                <div className="pt-2 border-t border-current/15 flex items-center justify-between text-xs">
                  <span>Consumer Liability: <strong>{currentCalc.customerCostPercent}% of prevailing MRP</strong></span>
                  <Link
                    href="/support?tab=service"
                    className="font-bold underline hover:no-underline inline-flex items-center gap-1"
                  >
                    Raise Claim <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Pro-Rata Table */}
          <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">
            Detailed Pro-Rata Discount Schedule Table
          </h4>
          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-100/80 text-gray-700 font-bold border-b border-gray-200 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3">Product Model</th>
                  <th className="px-4 py-3">Free Replacement</th>
                  <th className="px-4 py-3">Pro-Rata Slab 1</th>
                  <th className="px-4 py-3">Pro-Rata Slab 2</th>
                  <th className="px-4 py-3">Pro-Rata Slab 3</th>
                  <th className="px-4 py-3">Post-Warranty Buyback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-700 font-medium">
                <tr className="hover:bg-gray-50/80">
                  <td className="px-4 py-3 font-bold text-gray-900">HTB-150TT (48M Total)</td>
                  <td className="px-4 py-3 text-emerald-700 font-bold bg-emerald-50/40">0–24 Months (100% Free)</td>
                  <td className="px-4 py-3">25–30 M: <strong>45% Off</strong></td>
                  <td className="px-4 py-3">31–38 M: <strong>30% Off</strong></td>
                  <td className="px-4 py-3">39–48 M: <strong>15% Off</strong></td>
                  <td className="px-4 py-3 text-gray-500">Up to ₹3,000 EPR Rebate</td>
                </tr>
                <tr className="hover:bg-gray-50/80">
                  <td className="px-4 py-3 font-bold text-gray-900">HTB-200TT (60M Total)</td>
                  <td className="px-4 py-3 text-emerald-700 font-bold bg-emerald-50/40">0–36 Months (100% Free)</td>
                  <td className="px-4 py-3">37–44 M: <strong>45% Off</strong></td>
                  <td className="px-4 py-3">45–52 M: <strong>30% Off</strong></td>
                  <td className="px-4 py-3">53–60 M: <strong>15% Off</strong></td>
                  <td className="px-4 py-3 text-gray-500">Up to ₹3,800 EPR Rebate</td>
                </tr>
                <tr className="hover:bg-gray-50/80">
                  <td className="px-4 py-3 font-bold text-gray-900">HTB-100TT (36M Total)</td>
                  <td className="px-4 py-3 text-emerald-700 font-bold bg-emerald-50/40">0–18 Months (100% Free)</td>
                  <td className="px-4 py-3">19–24 M: <strong>40% Off</strong></td>
                  <td className="px-4 py-3">25–30 M: <strong>25% Off</strong></td>
                  <td className="px-4 py-3">31–36 M: <strong>15% Off</strong></td>
                  <td className="px-4 py-3 text-gray-500">Up to ₹2,200 EPR Rebate</td>
                </tr>
                <tr className="hover:bg-gray-50/80">
                  <td className="px-4 py-3 font-bold text-gray-900">Pure Sine Wave Inverters</td>
                  <td className="px-4 py-3 text-emerald-700 font-bold bg-emerald-50/40">0–24 Months (100% Free)</td>
                  <td className="px-4 py-3 text-gray-400" colSpan={3}>Comprehensive On-site Warranty (No Pro-Rata; Free parts & labor)</td>
                  <td className="px-4 py-3 text-gray-500">AMC Renewal Eligible</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: 4-Step Claim Process */}
        <section className="mb-14" id="claim-process">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-heltron-blue uppercase tracking-wider mb-2">
              <Layers className="w-4 h-4" />
              <span>Frictionless Doorstep Experience</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
              The 4-Step Doorstep Warranty Claim Process
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              No need to lug heavy 50kg batteries to a dealer counter. HeltronCare delivers certified engineers right to your premises with calibrated digital testing instruments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Step 1 */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200/90 relative flex flex-col justify-between shadow-xs hover:shadow-card transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-red-100 text-heltron-red flex items-center justify-center font-black text-lg mb-4">
                  01
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">
                  Digital Serial Number Submission
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Submit your 14-digit battery serial number (`HTB-XXXX-XXXX`) or ticket request online via our support hub or WhatsApp. The system verifies invoice validity in seconds.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 text-[11px] font-bold text-heltron-red flex items-center gap-1">
                <span>Instant Ticket Generation</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200/90 relative flex flex-col justify-between shadow-xs hover:shadow-card transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-heltron-blue flex items-center justify-center font-black text-lg mb-4">
                  02
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">
                  Automated On-Site Service Engineer Dispatch
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Within <strong>24–48 Hours</strong>, our nearest authorized service engineer is dispatched directly to your residential or commercial installation with digital service tickets.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 text-[11px] font-bold text-heltron-blue flex items-center gap-1">
                <span>SMS Tracking & OTP Verification</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200/90 relative flex flex-col justify-between shadow-xs hover:shadow-card transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-black text-lg mb-4">
                  03
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">
                  Doorstep Hydrometer & Cell Voltage Testing
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  The engineer performs specific gravity tests across all 6 cells using precision optical hydrometers and measures open-circuit & full-load terminal voltages.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 text-[11px] font-bold text-amber-700 flex items-center gap-1">
                <span>Digital Diagnostics Report</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200/90 relative flex flex-col justify-between shadow-xs hover:shadow-card transition">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-lg mb-4">
                  04
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-2">
                  Instant Replacement Delivery with Fresh Endorsement
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  If internal cell defect is confirmed, a fresh replacement battery is delivered directly with unexpired warranty endorsement stamped in the digital ledger.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                <span>Zero Logistics Hassle</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>

          </div>
        </section>

        {/* Section 4: What Is Covered vs What Is Not Covered */}
        <section className="mb-14" id="coverage-scope">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
              <ShieldCheck className="w-4 h-4 text-heltron-red" />
              <span>Boundary of Liability</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
              What Is Covered vs What Is Not Covered
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Complete transparency in customer rights, engineering defect scope, and user maintenance obligations under Indian Standard IS 13369:2020.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* What Is Covered */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-50 rounded-bl-full -z-0"></div>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-4">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>100% Covered Under Warranty</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Eligible Manufacturing & Structural Defects
                </h3>

                <ul className="space-y-3.5 text-xs text-gray-700">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Internal Spine & Grid Corrosion:</strong> Manufacturing flaws in high-pressure spine casting leading to premature grid breakage.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Internal Short Circuits & Cell Open Circuits:</strong> Failure of microporous polyethylene gauntlets or inter-cell welded straps under standard duty cycle.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Ultrasonic Container Leakage:</strong> Acid seepage caused by factory defects in heat-sealed polypropylene lid-to-container welds.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Premature Capacity Loss:</strong> Inability to deliver 80% nominal rated Ah capacity within Free Replacement window when operated under rated temperatures.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Inverter Electronic Failures:</strong> DSP controller board faults, transformer insulation breakdown, and LCD/LED display glitches.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* What Is Not Covered */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-red-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-28 h-28 bg-red-50 rounded-bl-full -z-0"></div>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold mb-4">
                  <X className="w-4 h-4 text-red-600" />
                  <span>Exclusions & Void Perils</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Circumstances Not Covered Under Warranty
                </h3>

                <ul className="space-y-3.5 text-xs text-gray-700">
                  <li className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span><strong>Improper Water Topping:</strong> Topping up with tap water, ground borewell water, or mineral water rather than pure battery-grade demineralized distilled water (TDS &lt; 10 ppm).</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span><strong>Physical & Terminal Damage:</strong> Cracked container walls, broken terminals caused by violent hammer blows, or melted lead posts due to loose cable bolts.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span><strong>Deep Sulphation via Prolonged Idle Discharge:</strong> Leaving battery disconnected or uncharged for greater than 45 continuous days resulting in irreversible lead sulphate crystallization.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span><strong>Barcode & Serial Tampering:</strong> Tampering, defacing, removing, or modifying the factory laser-etched serial code or hologram sticker.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span><strong>Overcharging & High Ripple Inverters:</strong> Operation with non-standard local chargers delivering excessive ripple current or exceeding 14.4V continuous float limit.</span>
                  </li>
                </ul>
              </div>
            </div>

          </div>
        </section>

        {/* Section 5: Statutory Rights & Consumer Guidelines */}
        <section className="mb-14 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Info className="w-5 h-5 text-heltron-blue" />
            <span>Statutory Consumer Guidance & Terms of Claim Settlement</span>
          </h3>
          <div className="prose prose-sm text-xs text-gray-600 max-w-none space-y-3 leading-relaxed">
            <p>
              1. <strong>Invoice & Digital Registration:</strong> Possession of an original purchase invoice from an authorized dealer or a registered digital warranty certificate in the HeltronCare cloud ledger is required to initiate an on-site service engineer dispatch.
            </p>
            <p>
              2. <strong>Doorstep Diagnostic SLA:</strong> Heltron India commits to a 24 to 48 business hours response time in Tier-1 and Tier-2 metropolitan areas. In remote or rural jurisdictions, visits are fulfilled within 72 hours through authorized regional service centers.
            </p>
            <p>
              3. <strong>Replacement Model Parity:</strong> In the event that an exact discontinued battery or inverter model is unavailable, Heltron India reserves the right to supply a technically superior or equivalent capacity model under the identical remaining warranty tenure.
            </p>
            <p>
              4. <strong>Jurisdiction:</strong> All warranty contracts are governed under the Consumer Protection Act, 2019, subject to the exclusive jurisdiction of the competent courts in Bengaluru, Karnataka.
            </p>
          </div>
        </section>

        {/* Call to Action Banner */}
        <div className="bg-gradient-to-r from-heltron-red to-red-700 rounded-3xl p-8 sm:p-12 text-white shadow-glow flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-black font-display">
              Need to Activate Your Warranty or Request On-Site Service?
            </h3>
            <p className="text-xs sm:text-sm text-red-100 mt-2 leading-relaxed">
              Register your battery serial number in 60 seconds to access your instant digital warranty card and unlock zero-cost doorstep technician support.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/support?tab=warranty"
              className="bg-white text-heltron-red hover:bg-gray-100 font-bold px-6 py-3 rounded-xl text-xs sm:text-sm shadow-md transition inline-flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Register Warranty Now</span>
            </Link>
            <Link
              href="/support?tab=service"
              className="bg-black/30 hover:bg-black/50 text-white font-bold px-6 py-3 rounded-xl text-xs sm:text-sm border border-white/20 transition inline-flex items-center gap-2"
            >
              <Wrench className="w-4 h-4 text-amber-300" />
              <span>Book Technician</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
