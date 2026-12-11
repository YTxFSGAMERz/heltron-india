"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PRODUCTS, Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { 
  Scale, 
  Check, 
  X, 
  ShoppingBag, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Sparkles,
  Sliders
} from "lucide-react";
import SolarexPageHeader from "@/components/SolarexPageHeader";
import SolarexCallToAction from "@/components/SolarexCallToAction";

export default function ComparePage() {
  const { addToCart } = useCart();

  // Selected products to compare (defaults to 150Ah, 200Ah, 100Ah)
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "heltron-150ah-tall-tubular",
    "heltron-200ah-heavy-tubular",
    "heltron-100ah-compact-tubular",
  ]);

  const selectedProducts: Product[] = selectedIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const handleProductChange = (index: number, newId: string) => {
    setSelectedIds((prev) => {
      const next = [...prev];
      next[index] = newId;
      return next;
    });
  };

  const getBackupHours = (capacityValue: number, watts: number = 365) => {
    const wh = capacityValue * 12 * 0.8;
    return (wh / watts).toFixed(1);
  };

  return (
    <div className="bg-solarex-light min-h-screen font-sans pb-16">
      
      {/* Solarex Photographic Page Header */}
      <SolarexPageHeader
        tagline="INTERACTIVE COMPARISON MATRIX"
        title="Compare Hetron Batteries &"
        highlight="Power Inverters"
        description="Select up to 3 models side-by-side to compare backup runtime, spine matrix technology, warranty, and factory-direct savings."
        breadcrumbs={[{ label: "Compare Models" }]}
        backgroundImage="/images/corporate/solar-rooftop-commercial.jpg"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-8">

        {/* Product Selector Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-6 rounded-3xl border border-gray-100 shadow-xs">
          {[0, 1, 2].map((slotIdx) => (
            <div key={slotIdx} className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Slot {slotIdx + 1} Model:
              </label>
              <select
                value={selectedIds[slotIdx] || ""}
                onChange={(e) => handleProductChange(slotIdx, e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-hidden focus:border-heltron-red"
              >
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.capacity})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {/* Comparison Matrix Table */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            {/* 1. Header with Product Images & CTAs */}
            <thead>
              <tr className="border-b border-gray-100">
                <th className="p-6 w-1/4 text-xs font-bold text-gray-400 uppercase tracking-wider bg-gray-50/50">
                  Feature / Specification
                </th>
                {selectedProducts.map((p) => (
                  <th key={p.id} className="p-6 w-1/4 align-top">
                    <div className="space-y-3">
                      <div className="h-36 w-full bg-gray-50 rounded-2xl p-2 flex items-center justify-center overflow-hidden border border-gray-100">
                        <img src={p.image} alt={p.name} className="max-h-full max-w-full object-contain" />
                      </div>
                      <div>
                        <span className="text-[10px] font-black uppercase text-heltron-blue">
                          {p.capacity}
                        </span>
                        <h3 className="text-sm font-bold text-gray-900 line-clamp-2">
                          {p.name}
                        </h3>
                      </div>
                      <div>
                        <div className="text-lg font-black text-heltron-red">
                          ₹{p.sellingPrice.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-400 line-through">
                          MRP ₹{p.mrp.toLocaleString()}
                        </div>
                      </div>
                      <button
                        onClick={() => addToCart(p, 1)}
                        className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-md shadow-heltron-red/20"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* 2. Specs Comparison Rows */}
            <tbody className="divide-y divide-gray-100 text-xs">
              
              {/* Category */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/50">Application Category</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-gray-900 font-semibold uppercase text-[11px]">
                    {p.category.replace("_", " ")}
                  </td>
                ))}
              </tr>

              {/* Benchmark Backup on 365W */}
              <tr className="bg-red-50/30">
                <td className="p-4 font-bold text-heltron-red bg-red-50/50">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-heltron-red" />
                    <span>Backup on 365W Load (Heltron Benchmark)</span>
                  </div>
                </td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4">
                    {p.capacityValue ? (
                      <span className="text-base font-black text-heltron-red font-display">
                        {getBackupHours(p.capacityValue)} Hours
                      </span>
                    ) : (
                      <span className="text-gray-400 font-medium">Inverter / UPS Unit</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Warranty Guarantee */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/50">Warranty Period</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-gray-900 font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-green-600 shrink-0" />
                    <span>{p.warranty}</span>
                  </td>
                ))}
              </tr>

              {/* Battery Plate Technology */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/50">Grid & Plate Technology</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-gray-800">
                    {p.specs["Technology"] || "High Frequency Pure Sine Wave"}
                  </td>
                ))}
              </tr>

              {/* Energy Storage (Wh) */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/50">Energy Storage (Wh)</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4 font-mono font-bold text-gray-900">
                    {p.specs["Energy Storage"] || `${p.capacityValue} VA`}
                  </td>
                ))}
              </tr>

              {/* Operating Voltage */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/50">Nominal Voltage</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-gray-800 font-medium">
                    {p.voltage} V DC
                  </td>
                ))}
              </tr>

              {/* Weight */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/50">Gross / Filled Weight</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-gray-800 font-medium">
                    {p.specs["Filled Weight"] || "10.2 kg"}
                  </td>
                ))}
              </tr>

              {/* Water Topping Frequency */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/50">Water Topping Frequency</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4 text-gray-800 font-medium">
                    {p.specs["Water Topping Frequency"] || "Maintenance-free"}
                  </td>
                ))}
              </tr>

              {/* Action Links */}
              <tr>
                <td className="p-4 font-bold text-gray-700 bg-gray-50/50">Detailed Specification</td>
                {selectedProducts.map((p) => (
                  <td key={p.id} className="p-4">
                    <Link
                      href={`/products/${p.slug}`}
                      className="text-xs font-bold text-heltron-blue hover:text-heltron-red hover:underline flex items-center gap-1"
                    >
                      <span>View Full PDP</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </td>
                ))}
              </tr>

            </tbody>
          </table>
        </div>

        {/* Load Sizer Callout */}
        <div className="bg-solarex-slateDark text-white p-8 rounded-3xl solarex-shadow flex flex-col md:flex-row items-center justify-between gap-6 border border-white/10">
          <div className="space-y-1">
            <h3 className="text-xl font-bold font-display">Still Unsure Which Capacity Fits Your House?</h3>
            <p className="text-xs text-gray-300 max-w-xl">
              Use our 29-Appliance Load Calculator to select exactly what fans, bulbs, refrigerators, and TVs you need to run during power outages.
            </p>
          </div>
          <Link
            href="/load-calculator"
            className="bg-[#E31B23] hover:bg-[#C50014] text-white text-xs font-bold uppercase tracking-wider px-6 py-3.5 rounded-xl shrink-0 transition shadow-lg flex items-center gap-2"
          >
            <span>Open Load Sizer</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>

      {/* Solarex Call To Action Banner */}
      <div className="mt-16">
        <SolarexCallToAction />
      </div>
    </div>
  );
}
