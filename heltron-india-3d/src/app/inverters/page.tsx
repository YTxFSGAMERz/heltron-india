"use client";

import React from "react";
import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { Zap, ShieldCheck, Check, PhoneCall, ArrowRight, Calculator } from "lucide-react";
import SolarexPageHeader from "@/components/SolarexPageHeader";
import SolarexCallToAction from "@/components/SolarexCallToAction";

export default function InvertersPage() {
  const inverters = PRODUCTS.filter((p) => p.category === "inverters_ups");

  return (
    <div className="bg-solarex-light min-h-screen font-sans pb-16">
      
      {/* Solarex Photographic Page Header */}
      <SolarexPageHeader
        tagline="SMART MICROCONTROLLER TECHNOLOGY"
        title="Pure Sine Wave &"
        highlight="Commercial UPS Systems"
        description="Delivering clean, distortion-free grid-grade electricity. Protect your sensitive home electronics, LED TVs, and hospital equipment with zero fan humming noise and <15ms switchover."
        breadcrumbs={[{ label: "Inverters & UPS" }]}
        backgroundImage="/images/corporate/home-inverter-livingroom.jpg"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-10">
        
        {/* Quick Intro Feature Card */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 solarex-shadow border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <span className="text-xs font-bold text-[#E31B23] uppercase tracking-widest">
              Digital Signal Processor (DSP) Architecture
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 font-display">
              Heavy Copper Transformers &bull; Pure Sine Wave AC Output
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-2xl">
              Equipped with smart multi-stage battery charging (Bulk, Absorption, Float) to extend tubular battery lifespan by up to 35%.
            </p>
          </div>

          <Link
            href="/load-calculator"
            className="shrink-0 bg-[#E31B23] hover:bg-[#C50014] text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center gap-2 shadow-md"
          >
            <Calculator className="w-4 h-4" />
            <span>Open Sizing Calculator</span>
          </Link>
        </div>

        {/* Inverter Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {inverters.map((inv) => (
            <div
              key={inv.id}
              className="bg-white rounded-3xl overflow-hidden solarex-shadow border border-gray-100 hover:border-[#E31B23]/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-64 bg-white border-b border-gray-100 flex items-center justify-center p-4 overflow-hidden">
                  <img src={inv.image} alt={inv.name} className="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300" />
                  {inv.badge && (
                    <div className="absolute top-3 left-3 bg-solarex-slateDark text-white text-[10px] font-bold uppercase px-3 py-1 rounded-full">
                      {inv.badge}
                    </div>
                  )}
                  <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-[#E31B23] text-xs font-mono font-bold px-2.5 py-1 rounded-lg">
                    {inv.capacity}
                  </div>
                </div>

                <div className="p-6 sm:p-7">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#E31B23]">
                    {inv.subCategory}
                  </span>
                  <Link href={`/products/${inv.slug}`}>
                    <h3 className="text-lg font-bold text-gray-900 mt-1 hover:text-[#E31B23] transition">{inv.name}</h3>
                  </Link>
                  <p className="text-xs text-gray-500 mt-2 leading-relaxed">{inv.shortDescription}</p>

                  <ul className="mt-4 space-y-2 border-t border-gray-100 pt-3">
                    {inv.keyFeatures.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                        <Check className="w-4 h-4 text-[#E31B23] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 bg-solarex-light p-3 rounded-xl space-y-1 text-xs text-gray-700">
                    {Object.entries(inv.specs).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-gray-500">{k}:</span>
                        <span className="font-bold text-gray-900">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-7 pt-0">
                <div className="flex items-baseline justify-between mb-4 pt-3 border-t border-gray-100">
                  <div>
                    <span className="text-xs text-gray-400 line-through mr-2">₹{inv.mrp.toLocaleString()}</span>
                    <span className="text-2xl font-bold text-gray-900">₹{inv.sellingPrice.toLocaleString()}</span>
                  </div>
                  <span className="text-xs font-bold text-[#E31B23] bg-[#E31B23]/10 border border-[#E31B23]/20 px-2 py-0.5 rounded-sm">
                    {inv.discountPercent}% OFF
                  </span>
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/products/${inv.slug}`}
                    className="flex-1 bg-solarex-slateDark hover:bg-[#E31B23] text-white py-3 rounded-xl font-bold text-xs text-center transition flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <span>View Specs & Order</span>
                  </Link>
                  <Link
                    href="/load-calculator"
                    className="px-4 bg-solarex-light hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center justify-center transition"
                    title="Calculate connected appliances"
                  >
                    <Calculator className="w-4 h-4 text-[#E31B23]" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Solarex Call To Action Banner */}
      <div className="mt-16">
        <SolarexCallToAction />
      </div>
    </div>
  );
}
