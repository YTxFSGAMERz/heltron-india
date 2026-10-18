"use client";

import React from "react";
import Link from "next/link";
import { 
  Sun, 
  Zap, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Home, 
  BatteryCharging, 
  ShoppingBag,
  Sparkles,
  Award,
  Layers,
  PhoneCall
} from "lucide-react";
import EnergyFlowSimulator from "@/components/EnergyFlowSimulator";
import SolarSavingsCalculator from "@/components/SolarSavingsCalculator";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";

export default function SolarSolutionsPage() {
  const { addToCart } = useCart();
  const solarKit = PRODUCTS.find((p) => p.category === "solar_solutions") || PRODUCTS[4];

  return (
    <div className="bg-[#FAFBFD] min-h-screen font-sans pb-20">
      
      {/* 1. Hero Header Banner */}
      <section className="bg-gradient-to-br from-[#0B1B3D] via-[#091530] to-black text-white py-16 px-4 sm:px-8 border-b border-white/10 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-heltron-gold/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-heltron-red/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1440px] mx-auto relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-heltron-gold/20 text-heltron-gold text-xs font-black uppercase tracking-wider border border-heltron-gold/30">
              <Sun className="w-3.5 h-3.5 fill-heltron-gold" />
              <span>National PM Surya Ghar Muft Bijli Approved EPC</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight leading-tight">
              Switch to Solar, Slash Bills to <span className="text-heltron-gold">₹0</span> & Claim up to <span className="text-emerald-400">₹78,000 Subsidy</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed font-light">
              Heltron EPC Solar combines Tier-1 Bifacial PV modules, intelligent hybrid micro-inverters, and Nelamangala-manufactured C10 Solar Tubular batteries for uninterrupted round-the-clock green independence.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#solar-calculator"
                className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-black uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-lg transition flex items-center gap-2"
              >
                <span>Calculate Your Rooftop Subsidy</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                onClick={() => addToCart(solarKit, 1)}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold px-6 py-3.5 rounded-xl transition flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4 text-heltron-gold" />
                <span>Book 3kW Solar Kit (₹1,85,000)</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Badge Card */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-8 space-y-5 w-full md:w-96 shrink-0 shadow-2xl">
            <h3 className="text-xs font-black uppercase tracking-wider text-gray-400">
              Heltron Solar Benchmarks
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs text-gray-300">Govt DBT Subsidy</span>
                <span className="text-base font-black text-emerald-400">₹78,000 Direct</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs text-gray-300">Module Performance Warranty</span>
                <span className="text-base font-black text-heltron-gold">25 Years Tier-1</span>
              </div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs text-gray-300">Average Payback Period</span>
                <span className="text-base font-black text-white">3.4 Years</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-300">25-Yr Net Wealth Generated</span>
                <span className="text-base font-black text-emerald-400">₹14.2+ Lakhs</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Real-Time Hybrid Energy Flow Simulation */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-12">
        <EnergyFlowSimulator />
      </section>

      {/* 3. PM Surya Ghar Muft Bijli Sizing & Financial ROI Calculator */}
      <section id="solar-calculator" className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-12">
        <SolarSavingsCalculator />
      </section>

      {/* 4. Why Heltron C10 Solar Battery Outperforms Ordinary Inverter Batteries */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-16">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200/80 shadow-sm space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-heltron-red">
              Engineering Superiority
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
              Why Solar Demands C10 Rated Chemistry (Not C20)
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Ordinary home backup batteries are C20 rated (designed to be discharged gently over 20 hours). Solar cycles demand rapid, high-current daytime charging and intense evening discharge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-heltron-red/10 text-heltron-red flex items-center justify-center font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900">Rapid C10 Discharge Rating</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Heltron Solar batteries deliver their full rated 150Ah capacity in just 10 hours, safely absorbing high solar charging currents without electrolyte boiling or grid corrosion.
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-heltron-blue/10 text-heltron-blue flex items-center justify-center font-bold">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900">100-Bar Hadi High-Pressure Spines</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Cast under 100 bars of pneumatic pressure to eliminate microscopic voids. Ensures 1500+ daily charge-discharge cycles at 80% Depth of Discharge (DoD).
              </p>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200/80 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900">60-Month Doorstep Guarantee</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Backed by Heltron Care factory-direct technicians from Nelamangala. If your battery drops capacity, we service it at your doorstep within 24-48 hours.
              </p>
            </div>
          </div>

          {/* Bottom Helpline Banner */}
          <div className="bg-gradient-to-r from-[#0B1B3D] to-gray-900 rounded-2xl p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="text-base font-bold">Have Questions About Roof Feasibility or Net Metering?</h4>
              <p className="text-xs text-gray-300">Talk to our chief solar architect in Bengaluru directly.</p>
            </div>
            <a
              href="tel:+917975319194"
              className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-black uppercase tracking-wider px-6 py-3 rounded-xl shadow transition flex items-center gap-2 shrink-0"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Solar Desk: +91 79753 19194</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
