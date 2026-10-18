"use client";

import React from "react";
import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { Award, Zap, Check, PhoneCall, ShieldCheck, BatteryCharging } from "lucide-react";

export default function ERidePage() {
  const eride = PRODUCTS.find((p) => p.category === "mobility_traction") || PRODUCTS[0];

  return (
    <div className="bg-heltron-surface min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-bold uppercase tracking-wider mb-3">
            <Award className="w-3.5 h-3.5" />
            <span>Commercial EV & E-Rickshaw Traction</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-heltron-charcoal font-display tracking-tight">
            Heltron E-Ride Heavy Traction Power
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            High-mileage traction batteries built for commercial 3-wheel electric passenger rickshaws and cargo loaders across Indian roads.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-sm border border-gray-200 mb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            
            <div className="space-y-5">
              <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-green-600 text-white">
                Commercial Driver's Choice
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
                {eride.name}
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                {eride.shortDescription}
              </p>

              <div className="space-y-3 pt-2">
                {eride.keyFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-gray-800">
                    <Check className="w-4 h-4 text-green-600 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-baseline gap-4">
                <div>
                  <span className="text-xs text-gray-400 line-through">₹{eride.mrp.toLocaleString()}</span>
                  <div className="text-3xl font-black text-gray-900">₹{eride.sellingPrice.toLocaleString()}</div>
                </div>
                <span className="text-xs font-bold text-green-700 bg-green-100 px-2.5 py-1 rounded-lg">
                  Special Bulk Fleet Pricing Available
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href={`/products/${eride.slug}`}
                  className="flex-1 bg-white hover:bg-gray-50 border border-gray-200 text-gray-900 py-3.5 rounded-xl font-bold text-xs text-center transition flex items-center justify-center gap-2"
                >
                  <span>View Full Specs & Order</span>
                </Link>
                <a
                  href="tel:+917975319194"
                  className="flex-1 bg-heltron-red hover:bg-heltron-red-hover text-white py-3.5 rounded-xl font-bold text-xs text-center transition flex items-center justify-center gap-2 shadow-md shadow-heltron-red/20"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call Fleet Desk (+91 79753 19194)</span>
                </a>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-200">
                <img src={eride.image} alt={eride.name} className="w-full h-72 object-cover" />
              </div>

              <div className="bg-gray-50 rounded-2xl p-4 space-y-2 text-xs text-gray-700 border border-gray-100">
                <div className="font-bold uppercase text-[10px] text-gray-400">Technical Specifications</div>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-gray-500">Nominal Voltage:</span>
                  <span className="font-bold">12V (Sets of 4 for 48V or 5 for 60V)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-gray-500">Rated Capacity:</span>
                  <span className="font-bold">120 Ah</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-500">Mileage per Charge:</span>
                  <span className="font-bold text-green-700">90 - 100 Kilometers</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
