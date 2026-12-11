"use client";

import React from "react";
import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { Award, Zap, Check, PhoneCall, ShieldCheck, BatteryCharging, ArrowRight } from "lucide-react";
import SolarexPageHeader from "@/components/SolarexPageHeader";
import SolarexCallToAction from "@/components/SolarexCallToAction";

export default function ERidePage() {
  const eride = PRODUCTS.find((p) => p.category === "mobility_traction") || PRODUCTS[0];

  return (
    <div className="bg-solarex-light min-h-screen font-sans pb-16">
      
      {/* Solarex Photographic Page Header */}
      <SolarexPageHeader
        tagline="COMMERCIAL EV & E-RICKSHAW TRACTION"
        title="Hetron E-Ride Heavy"
        highlight="Traction Power"
        description="High-mileage traction batteries built for commercial 3-wheel electric passenger rickshaws and cargo loaders across Indian roads with seismic grid plate grouping."
        breadcrumbs={[{ label: "E-Ride Traction" }]}
        backgroundImage="/images/corporate/nelamangala-automated-assembly.jpg"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-10">
        
        {/* Main Showcase Card */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 solarex-shadow border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <span className="text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full bg-[#E31B23]/10 text-[#E31B23] border border-[#E31B23]/20 inline-block">
                Commercial Driver&apos;s High-Mileage Choice
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 font-display leading-tight">
                {eride.name}
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed font-normal">
                {eride.shortDescription}
              </p>

              <div className="space-y-3 pt-2">
                {eride.keyFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-xs font-semibold text-gray-800">
                    <Check className="w-4 h-4 text-[#E31B23] shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-baseline gap-4">
                <div>
                  <span className="text-xs text-gray-400 line-through">₹{eride.mrp.toLocaleString()}</span>
                  <div className="text-3xl font-bold text-gray-900">₹{eride.sellingPrice.toLocaleString()}</div>
                </div>
                <span className="text-xs font-bold text-[#E31B23] bg-[#E31B23]/10 border border-[#E31B23]/20 px-3 py-1 rounded-xl">
                  Fleet Discount Available
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href={`/products/${eride.slug}`}
                  className="flex-1 bg-solarex-slateDark hover:bg-[#E31B23] text-white py-3.5 rounded-xl font-bold text-xs text-center transition flex items-center justify-center gap-2 shadow-md"
                >
                  <span>View Full Specs & Order</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href="tel:+917975319194"
                  className="flex-1 bg-[#E31B23] hover:bg-[#C50014] text-white py-3.5 rounded-xl font-bold text-xs text-center transition flex items-center justify-center gap-2 shadow-md"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call Fleet Desk</span>
                </a>
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-100 bg-white p-6 flex items-center justify-center">
                <img src={eride.image} alt={eride.name} className="max-h-80 max-w-full object-contain hover:scale-105 transition-transform duration-300" />
              </div>

              <div className="bg-solarex-light rounded-2xl p-5 space-y-2 text-xs text-gray-700 border border-gray-100">
                <div className="font-bold uppercase text-[10px] text-gray-400 tracking-wider">Technical Specifications</div>
                <div className="flex justify-between py-1.5 border-b border-gray-200">
                  <span className="text-gray-500">Nominal Voltage:</span>
                  <span className="font-bold text-gray-900">12V (Sets of 4 for 48V or 5 for 60V)</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-200">
                  <span className="text-gray-500">Rated Capacity:</span>
                  <span className="font-bold text-gray-900">120 Ah</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">Mileage per Charge:</span>
                  <span className="font-bold text-[#E31B23]">90 - 100 Kilometers</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Solarex Call To Action Banner */}
      <div className="mt-16">
        <SolarexCallToAction />
      </div>
    </div>
  );
}
