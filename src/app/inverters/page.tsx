"use client";

import React from "react";
import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { Zap, ShieldCheck, Check, PhoneCall, ArrowRight, Calculator } from "lucide-react";

export default function InvertersPage() {
  const inverters = PRODUCTS.filter((p) => p.category === "inverters_ups");

  return (
    <div className="bg-heltron-surface min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-heltron-blue/10 text-heltron-blue text-xs font-bold uppercase tracking-wider mb-3">
            <Zap className="w-3.5 h-3.5" />
            <span>Smart Microcontroller Technology</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-heltron-charcoal font-display tracking-tight">
            Pure Sine Wave & Commercial UPS Systems
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Delivering clean, distortion-free grid-grade electricity. Protect your sensitive home electronics, LED TVs, and hospital equipment with zero fan humming noise and &lt;15ms switchover.
          </p>
        </div>

        {/* Inverter Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {inverters.map((inv) => (
            <div
              key={inv.id}
              className="bg-white rounded-3xl overflow-hidden border border-gray-200 hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-60 bg-gray-100 overflow-hidden">
                  <img src={inv.image} alt={inv.name} className="w-full h-full object-cover" />
                  {inv.badge && (
                    <div className="absolute top-3 left-3 bg-heltron-blue text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full">
                      {inv.badge}
                    </div>
                  )}
                  <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur text-white text-xs font-mono font-bold px-2 py-0.5 rounded">
                    {inv.capacity}
                  </div>
                </div>

                <div className="p-6">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-heltron-red">
                    {inv.subCategory}
                  </span>
                  <Link href={`/products/${inv.slug}`}>
                    <h3 className="text-lg font-bold text-gray-900 mt-1 hover:text-heltron-red transition">{inv.name}</h3>
                  </Link>
                  <p className="text-xs text-gray-500 mt-2 leading-relaxed">{inv.shortDescription}</p>

                  <ul className="mt-4 space-y-1.5 border-t border-gray-100 pt-3">
                    {inv.keyFeatures.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 text-xs text-gray-700">
                        <Check className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 bg-gray-50 p-3 rounded-xl space-y-1 text-xs text-gray-700">
                    {Object.entries(inv.specs).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-gray-500">{k}:</span>
                        <span className="font-bold text-gray-900">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <div className="flex items-baseline justify-between mb-4 pt-3 border-t border-gray-100">
                  <div>
                    <span className="text-xs text-gray-400 line-through mr-2">₹{inv.mrp.toLocaleString()}</span>
                    <span className="text-2xl font-black text-gray-900">₹{inv.sellingPrice.toLocaleString()}</span>
                  </div>
                  <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded">
                    {inv.discountPercent}% OFF
                  </span>
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/products/${inv.slug}`}
                    className="flex-1 bg-heltron-red hover:bg-heltron-red-hover text-white py-3 rounded-xl font-bold text-xs text-center transition flex items-center justify-center gap-1.5 shadow-md shadow-heltron-red/20"
                  >
                    <span>View Specs & Order</span>
                  </Link>
                  <Link
                    href="/load-calculator"
                    className="px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center justify-center"
                    title="Calculate connected appliances"
                  >
                    <Calculator className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
