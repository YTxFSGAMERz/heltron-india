"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { 
  Sun, 
  Zap, 
  TrendingUp, 
  ShieldCheck, 
  TreePine, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle,
  FileCheck
} from "lucide-react";

export default function SolarSavingsCalculator() {
  // Inputs
  const [monthlyBill, setMonthlyBill] = useState<number>(4500);
  const [roofArea, setRoofArea] = useState<number>(450);
  const [phaseType, setPhaseType] = useState<"single" | "three">("single");
  const [isSurveyModalOpen, setIsSurveyModalOpen] = useState(false);
  const [surveySubmitted, setSurveySubmitted] = useState(false);

  // Solar Calculations
  const results = useMemo(() => {
    // 1. Estimate units consumed per month (Avg ₹7.5 per unit in Karnataka/India)
    const avgTariffPerUnit = 7.5;
    const monthlyUnits = Math.round(monthlyBill / avgTariffPerUnit);

    // 2. 1 kW of solar generates approx 120 units/month in South India
    const requiredKwByBill = +(monthlyUnits / 120).toFixed(1);

    // 3. 1 kW requires approx 90 sq ft shadow-free rooftop area
    const maxKwByRoof = +(roofArea / 90).toFixed(1);

    // 4. Optimal recommended system size (snapped to standard increments: 1kW, 2kW, 3kW, 4kW, 5kW, etc.)
    let recommendedKw = Math.min(requiredKwByBill, maxKwByRoof);
    recommendedKw = Math.max(1, Math.min(10, Math.round(recommendedKw * 2) / 2));

    // 5. System Cost (Approx ₹58,000 per kW all-inclusive Mono PERC bifacial + On-grid inverter)
    const costPerKw = 58000;
    const totalSystemCost = Math.round(recommendedKw * costPerKw);

    // 6. PM Surya Ghar Muft Bijli Yojana Central Subsidy Formula (2025-2026 Guidelines):
    // 1 kW = ₹30,000 | 2 kW = ₹60,000 | 3 kW and above = ₹78,000 (Capped at 3kW for residential)
    let centralSubsidy = 0;
    if (recommendedKw >= 3) {
      centralSubsidy = 78000;
    } else if (recommendedKw >= 2) {
      centralSubsidy = 60000;
    } else {
      centralSubsidy = 30000;
    }

    // 7. Net Customer Out-of-Pocket Cost
    const netCost = Math.max(0, totalSystemCost - centralSubsidy);

    // 8. Financial Savings
    // Monthly bill reduction (~85% reduction)
    const monthlySavings = Math.round(Math.min(monthlyBill * 0.9, recommendedKw * 120 * avgTariffPerUnit));
    const annualSavings = monthlySavings * 12;
    const paybackYears = +(netCost / (annualSavings || 1)).toFixed(1);
    const lifetimeSavings25Years = Math.round(annualSavings * 25 - netCost);

    // 9. Environmental Impact
    const co2OffsetKgPerYear = Math.round(recommendedKw * 1250);
    const treesPlantedEquivalent = Math.round(recommendedKw * 19);

    return {
      monthlyUnits,
      recommendedKw,
      totalSystemCost,
      centralSubsidy,
      netCost,
      monthlySavings,
      annualSavings,
      paybackYears,
      lifetimeSavings25Years,
      co2OffsetKgPerYear,
      treesPlantedEquivalent,
    };
  }, [monthlyBill, roofArea]);

  return (
    <section className="bg-linear-to-b from-[#FAFBFD] via-white to-[#F5F6FA] py-16 px-4 sm:px-8 font-sans">
      <div className="max-w-[1240px] mx-auto space-y-10">
        
        {/* Header Badge & Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-900 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-800" />
            <span>PM Surya Ghar Muft Bijli Yojana 2026</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-950 font-display tracking-tight">
            Solar Rooftop Subsidy & ROI Calculator
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            Estimate your direct central government subsidy (up to ₹78,000), monthly bill reduction, and 25-year financial returns with Heltron high-efficiency mono-PERC rooftop kits.
          </p>
        </div>

        {/* 2-Panel Calculator Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Column: Interactive Sliders (7 Cols) */}
          <div className="lg:col-span-7 p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-8 border-b lg:border-b-0 lg:border-r border-gray-100">
            
            {/* Slider 1: Monthly Electricity Bill */}
            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <label className="text-xs sm:text-sm font-bold text-gray-800 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-heltron-red" />
                  <span>Average Monthly Electricity Bill</span>
                </label>
                <div className="text-base sm:text-xl font-black text-gray-900 font-mono bg-gray-50 border border-gray-200 px-3 py-1 rounded-lg">
                  ₹{monthlyBill.toLocaleString()}
                  <span className="text-[11px] font-normal text-gray-500 ml-1">/mo</span>
                </div>
              </div>

              <input
                type="range"
                min="1000"
                max="25000"
                step="500"
                value={monthlyBill}
                onChange={(e) => setMonthlyBill(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-heltron-red"
              />

              <div className="flex justify-between text-[11px] font-semibold text-gray-400">
                <span>₹1,000</span>
                <span>₹10,000</span>
                <span>₹25,000+</span>
              </div>
            </div>

            {/* Slider 2: Available Rooftop Area */}
            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <label className="text-xs sm:text-sm font-bold text-gray-800 flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-heltron-gold" />
                  <span>Available Shadow-Free Rooftop Area</span>
                </label>
                <div className="text-base sm:text-xl font-black text-gray-900 font-mono bg-gray-50 border border-gray-200 px-3 py-1 rounded-lg">
                  {roofArea}
                  <span className="text-[11px] font-normal text-gray-500 ml-1">sq. ft.</span>
                </div>
              </div>

              <input
                type="range"
                min="100"
                max="2000"
                step="50"
                value={roofArea}
                onChange={(e) => setRoofArea(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-heltron-gold"
              />

              <div className="flex justify-between text-[11px] font-semibold text-gray-400">
                <span>100 sq ft</span>
                <span>1,000 sq ft</span>
                <span>2,000+ sq ft</span>
              </div>
            </div>

            {/* Phase Selector */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600 block">
                Grid Connection Type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setPhaseType("single")}
                  className={`p-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 ${
                    phaseType === "single"
                      ? "border-heltron-red bg-heltron-red/5 text-heltron-red shadow-xs"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 ${phaseType === "single" ? "text-heltron-red" : "text-gray-300"}`} />
                  <span>Single Phase (1kW - 3kW)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhaseType("three")}
                  className={`p-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 ${
                    phaseType === "three"
                      ? "border-heltron-red bg-heltron-red/5 text-heltron-red shadow-xs"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <CheckCircle2 className={`w-3.5 h-3.5 ${phaseType === "three" ? "text-heltron-red" : "text-gray-300"}`} />
                  <span>Three Phase (4kW - 10kW)</span>
                </button>
              </div>
            </div>

            {/* PM Surya Ghar Central Subsidy Banner */}
            <div className="bg-linear-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                <FileCheck className="w-6 h-6 text-amber-800" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-900">
                  Direct Bank Transfer (DBT) Scheme
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-gray-900">
                  Eligible for ₹{results.centralSubsidy.toLocaleString()} Central Government Subsidy
                </h4>
                <p className="text-[11px] text-gray-600">
                  Directly deposited into your Aadhaar-linked bank account within 30 days of net-meter commissioning.
                </p>
              </div>
            </div>

          </div>

          {/* Right Column: Live Output & Financial Sizing (5 Cols) */}
          <div className="lg:col-span-5 bg-[#FAFBFD] p-4 sm:p-8 lg:p-10 space-y-5 sm:space-y-6 flex flex-col justify-between">
            
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Recommended System
                </span>
                <span className="text-sm font-black text-[#0052CC] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  {results.recommendedKw} kW Peak
                </span>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2.5 text-xs text-gray-700">
                <div className="flex justify-between">
                  <span>Gross Turnkey Installation Cost</span>
                  <span className="font-semibold text-gray-900">₹{results.totalSystemCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-green-700 font-bold">
                  <span>Central Govt Subsidy (PM Surya Ghar)</span>
                  <span>- ₹{results.centralSubsidy.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex justify-between items-baseline">
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">Net Customer Cost</span>
                    <span className="text-[10px] text-gray-500">Includes panels, inverter, mounting & net metering</span>
                  </div>
                  <span className="text-2xl font-black text-gray-900 font-display">
                    ₹{results.netCost.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* ROI & Payback Tiles */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-white border border-gray-200 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-gray-500 block uppercase">Estimated Monthly Savings</span>
                  <div className="text-lg font-black text-green-700 mt-0.5">
                    ₹{results.monthlySavings.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-gray-400">~{Math.min(95, Math.round((results.monthlySavings / monthlyBill) * 100))}% reduction</span>
                </div>

                <div className="bg-white border border-gray-200 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-gray-500 block uppercase">Payback Period</span>
                  <div className="text-lg font-black text-gray-900 mt-0.5">
                    {results.paybackYears} Years
                  </div>
                  <span className="text-[10px] text-gray-400">22+ yrs free electricity</span>
                </div>
              </div>

              {/* 25-Year Lifetime Wealth & Planet Impact */}
              <div className="bg-white border border-gray-200 p-4 rounded-xl space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">25-Year Cumulative Savings:</span>
                  <strong className="text-gray-900 font-black">₹{(results.lifetimeSavings25Years / 100000).toFixed(1)} Lakhs+</strong>
                </div>
                <div className="flex items-center gap-3 pt-2 border-t border-gray-100 text-[11px] text-emerald-700">
                  <TreePine className="w-4 h-4 shrink-0" />
                  <span>Equivalent to planting <strong>{results.treesPlantedEquivalent} trees/year</strong> ({results.co2OffsetKgPerYear.toLocaleString()} kg CO2 offset)</span>
                </div>
              </div>
            </div>

            {/* Action CTA */}
            <div className="space-y-2 pt-4">
              <button
                type="button"
                onClick={() => setIsSurveyModalOpen(true)}
                className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white py-3.5 px-6 rounded-xl font-bold text-xs transition shadow-lg shadow-heltron-red/25 flex items-center justify-center gap-2 group"
              >
                <span>Book Free Drone Site Feasibility Survey</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <div className="text-center">
                <span className="text-[10.5px] text-gray-500">
                  Zero obligation • Includes rooftop shadow simulation & DISCOM net-metering check
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Free Site Survey Modal */}
      {isSurveyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative space-y-6">
            <button
              onClick={() => { setIsSurveyModalOpen(false); setSurveySubmitted(false); }}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-700"
            >
              ✕
            </button>

            {surveySubmitted ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Site Survey Request Received!</h3>
                <p className="text-xs text-gray-600 max-w-sm mx-auto">
                  Our certified solar engineering consultant from Nelamangala plant will contact you within 2 hours to confirm your rooftop shadow assessment.
                </p>
                <button
                  onClick={() => setIsSurveyModalOpen(false)}
                  className="bg-heltron-red text-white text-xs font-bold px-6 py-2.5 rounded-lg"
                >
                  Close
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-heltron-red">
                    Direct Factory Solar Desk
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 mt-0.5">
                    Schedule Free Feasibility Site Visit
                  </h3>
                  <p className="text-xs text-gray-500">
                    Sizing: <strong>{results.recommendedKw} kW</strong> | Subsidy: <strong>₹{results.centralSubsidy.toLocaleString()}</strong>
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSurveySubmitted(true);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 block mb-1">Full Name *</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-heltron-red outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-gray-700 block mb-1">Mobile Number *</label>
                      <input
                        required
                        type="tel"
                        placeholder="10-digit number"
                        className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-heltron-red outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-gray-700 block mb-1">Installation PIN Code *</label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. 562130"
                        className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-heltron-red outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-gray-700 block mb-1">Property Type</label>
                    <select className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-heltron-red outline-hidden bg-white">
                      <option>Individual Independent House / Villa</option>
                      <option>Apartment Society Rooftop</option>
                      <option>Commercial Building / Factory / Hospital</option>
                      <option>Educational Institution</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white py-3.5 rounded-xl font-bold text-xs transition shadow-md"
                  >
                    Confirm Free Inspection
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
