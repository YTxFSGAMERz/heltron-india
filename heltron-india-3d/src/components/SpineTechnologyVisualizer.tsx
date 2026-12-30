"use client";

import Image from "next/image";
import React, { useState } from "react";
import Link from "next/link";
import { 
  Cpu, 
  ShieldCheck, 
  Sparkles, 
  Check, 
  X, 
  ArrowRight, 
  Layers, 
  Flame, 
  Droplets,
  Activity
} from "lucide-react";

interface TechLayer {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  benefit: string;
  icon: string;
}

const TECH_LAYERS: TechLayer[] = [
  {
    id: "spine",
    name: "100-Bar High-Pressure Spine Casting",
    subtitle: "Robotic Hadi Machine Technology",
    description: "Unlike gravity-cast grids with microscopic air pockets that corrode rapidly, Heltron spines are cast under 100 atmospheres of hydraulic pressure using 99.98% virgin lead-antimony alloy.",
    benefit: "Zero void porosity prevents spine thinning, providing 1500+ deep cycles and 5-year operating lifespan.",
    icon: "Activity",
  },
  {
    id: "gauntlet",
    name: "High-Tenacity Polyester Gauntlet Tubes",
    subtitle: "Active Material Encapsulation",
    description: "Every positive plate is woven into multi-tubular gauntlets designed to keep high-density active lead dioxide firmly compacted against the spine even during prolonged fast charging.",
    benefit: "Eliminates active material shedding and bottom sludge short-circuits that kill generic batteries.",
    icon: "Layers",
  },
  {
    id: "separator",
    name: "Microporous Polyethylene Envelope Separator",
    subtitle: "Ultra-Low Electrical Resistance",
    description: "Specialized DARAMIC microporous separators envelope each plate, allowing lightning-fast electrolyte migration while preventing physical contact between positive and negative plates.",
    benefit: "Enables rapid 4-hour recharge cycles during short grid availability windows.",
    icon: "Cpu",
  },
  {
    id: "caps",
    name: "Ceramic Flame-Arrestor Vent Plugs",
    subtitle: "Micro-Baffle Condensation System",
    description: "Advanced ceramic vent plugs filter and condense escaping acid fumes back into distilled water inside the cell, while safely venting pure hydrogen gas.",
    benefit: "Requires topping up only once in 12–18 months. Completely odor-free and safe for indoor living rooms.",
    icon: "Droplets",
  },
  {
    id: "casing",
    name: "Thermal-Stabilized Heavy Polypropylene Casing",
    subtitle: "100% Leak-Proof Monobloc",
    description: "Injection-molded high-impact polymer container engineered to withstand internal pressure surges and ambient temperatures exceeding 48°C in Indian peak summer.",
    benefit: "Never warps, leaks, or cracks. Impact-tested to survive rough rural transport.",
    icon: "Flame",
  },
];

export default function SpineTechnologyVisualizer() {
  const [activeLayerId, setActiveLayerId] = useState<string>("spine");
  const activeLayer = TECH_LAYERS.find((l) => l.id === activeLayerId) || TECH_LAYERS[0];

  return (
    <section className="bg-white py-20 px-4 sm:px-8 font-sans border-t border-gray-100">
      <div className="max-w-[1240px] mx-auto space-y-16">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-heltron-red/10 border border-heltron-red/20 text-heltron-red-dark text-xs font-black uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5 text-heltron-red" />
            <span>Nelamangala Quality R&D Lab</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-950 font-display tracking-tight">
            Inside The Heltron Heavy-Duty Spine Matrix
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            Why do Heltron tubular batteries last twice as long as competitor batteries during extreme Indian power cuts? Explore our 5-stage precision engineering architecture.
          </p>
        </div>

        {/* Interactive Technology Cutaway */}
        <div className="bg-[#FAFBFD] rounded-3xl border border-gray-200 p-4 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          
          {/* Left Column: Layer Navigation (5 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            
            {/* Mobile Header Row */}
            <div className="flex items-center justify-between px-1 lg:hidden">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-600">
                5-Stage Architecture
              </span>
              <span className="text-[10px] font-bold text-heltron-red bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                Tap layer to inspect
              </span>
            </div>

            {/* Mobile Segmented Pill Track */}
            <div className="lg:hidden flex overflow-x-auto no-scrollbar gap-2 pb-1">
              {TECH_LAYERS.map((layer, idx) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayerId(layer.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border whitespace-nowrap ${
                    activeLayerId === layer.id
                      ? "bg-heltron-red text-white border-heltron-red shadow-sm scale-[1.02]"
                      : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-black ${
                    activeLayerId === layer.id ? "bg-white text-heltron-red" : "bg-gray-100 text-gray-600"
                  }`}>
                    {idx + 1}
                  </span>
                  <span>{layer.subtitle}</span>
                </button>
              ))}
            </div>

            {/* Desktop Vertical Layer Cards */}
            <div className="hidden lg:flex flex-col space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-600 block">
                Tap to inspect component:
              </span>
              {TECH_LAYERS.map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayerId(layer.id)}
                  className={`w-full p-4 rounded-2xl border text-left transition flex items-center justify-between ${
                    activeLayerId === layer.id
                      ? "bg-white border-heltron-red shadow-md ring-1 ring-heltron-red text-gray-900"
                      : "bg-white/60 border-gray-200 text-gray-700 hover:bg-white hover:border-gray-300"
                  }`}
                >
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold block">{layer.name}</h3>
                    <span className="text-[10px] text-gray-600 block">{layer.subtitle}</span>
                  </div>
                  <ArrowRight className={`w-4 h-4 shrink-0 transition-transform ${
                    activeLayerId === layer.id ? "text-heltron-red translate-x-1" : "text-gray-300"
                  }`} />
                </button>
              ))}
            </div>

          </div>

          {/* Right Column: Deep Engineering Spotlight & 3D CAD Cutaway (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-10 border border-gray-200 shadow-xl space-y-5 sm:space-y-6">
            
            {/* 3D CAD Technical Cutaway Illustration */}
            <div className="w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-gray-950 border border-gray-800 shadow-inner">
              <Image width={768} height={768}
                src="/images/technology/heltron-hadi-spine-cutaway.jpg"
                alt="Heltron Tall Tubular Spine 3D Internal Architecture"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-heltron-red/10 text-heltron-red-dark">
                Component Spotlight
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-gray-950 font-display">
                {activeLayer.name}
              </h3>
              <div className="text-xs font-bold text-[#0052CC]">
                {activeLayer.subtitle}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {activeLayer.description}
            </p>

            <div className="bg-[#FAFBFD] border border-gray-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Customer Reliability Impact:</span>
              </div>
              <p className="text-xs text-emerald-800 font-semibold leading-relaxed pl-6">
                {activeLayer.benefit}
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Link
                href="/products/heltron-150ah-tall-tubular"
                className="bg-heltron-red hover:bg-heltron-red-hover text-white py-3 px-6 rounded-xl font-bold text-xs transition shadow-md text-center"
              >
                View 150Ah Flagship Battery
              </Link>
              <Link
                href="/store-locator"
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 py-3 px-6 rounded-xl font-bold text-xs transition text-center"
              >
                Visit Nelamangala Testing Lab
              </Link>
            </div>

          </div>

        </div>

        {/* Benchmark Comparison: Responsive Layout */}
        <div className="space-y-6">
          <div className="text-center space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-gray-900 font-display">
              Technical Comparison: Why Generic Batteries Fail
            </h3>
            <p className="text-xs text-gray-600">
              Lab benchmark test data according to IS 13369 Indian Bureau of Standards protocols.
            </p>
          </div>

          {/* 1. Mobile Native Comparison Cards (No horizontal scroll, native card-stack UX) */}
          <div className="md:hidden space-y-3">
            {/* Card 1: Cycle Life */}
            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Deep Discharge Cycle Life (@ 80% DoD)</span>
                <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">2.5x Longevity</span>
              </div>
              
              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-red-50/70 border border-red-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-heltron-red" />
                    <span className="text-xs font-bold text-gray-900">Heltron Spine Matrix</span>
                  </div>
                  <strong className="text-xs font-black text-heltron-red">1,500+ Deep Cycles</strong>
                </div>

                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Standard Tubular</span>
                  <span className="text-xs font-bold text-gray-700">800 - 1,000 cycles</span>
                </div>

                <div className="p-2.5 rounded-xl bg-gray-50/60 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Ordinary Flat Plate</span>
                  <span className="text-xs text-gray-600">400 - 500 cycles</span>
                </div>
              </div>
            </div>

            {/* Card 2: Continuous Backup */}
            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Backup Time (365W Household Load)</span>
                <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">2x Backup</span>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-red-50/70 border border-red-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-heltron-red" />
                    <span className="text-xs font-bold text-gray-900">Heltron Spine Matrix</span>
                  </div>
                  <strong className="text-xs font-black text-heltron-red">5.0 Uninterrupted Hours</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Standard Tubular</span>
                  <span className="text-xs font-bold text-gray-700">~3.8 Hours</span>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50/60 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Ordinary Flat Plate</span>
                  <span className="text-xs text-gray-600">~2.5 Hours</span>
                </div>
              </div>
            </div>

            {/* Card 3: Heat Tolerance */}
            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Summer Heat Tolerance (45°C - 50°C)</span>
                <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Zero Grid Burst</span>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-red-50/70 border border-red-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-heltron-red" />
                    <span className="text-xs font-bold text-gray-900">Heltron Spine Matrix</span>
                  </div>
                  <strong className="text-xs font-black text-emerald-700">99.98% Pure Lead</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Standard Tubular</span>
                  <span className="text-xs font-bold text-amber-800">Moderate Water Loss</span>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50/60 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Ordinary Flat Plate</span>
                  <span className="text-xs text-red-700 font-bold">Severe Grid Corrosion</span>
                </div>
              </div>
            </div>

            {/* Card 4: Topping Frequency */}
            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Distilled Water Topping Frequency</span>
                <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">Lowest Maintenance</span>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-red-50/70 border border-red-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-heltron-red" />
                    <span className="text-xs font-bold text-gray-900">Heltron Spine Matrix</span>
                  </div>
                  <strong className="text-xs font-black text-emerald-700">Once in 12–18 Months</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Standard Tubular</span>
                  <span className="text-xs font-bold text-gray-700">Every 5–6 Months</span>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50/60 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Ordinary Flat Plate</span>
                  <span className="text-xs text-gray-600">Every 2–3 Months</span>
                </div>
              </div>
            </div>

            {/* Card 5: Warranty */}
            <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Doorstep Replacement Warranty</span>
                <span className="text-[10px] font-black uppercase text-heltron-red bg-red-50 px-2 py-0.5 rounded-full border border-red-100">Factory Care</span>
              </div>

              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-red-50/70 border border-red-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-heltron-red" />
                    <span className="text-xs font-bold text-gray-900">Heltron Spine Matrix</span>
                  </div>
                  <strong className="text-xs font-black text-heltron-red">Up to 60 Months</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Standard Tubular</span>
                  <span className="text-xs font-bold text-gray-700">36 Months</span>
                </div>
                <div className="p-2.5 rounded-xl bg-gray-50/60 border border-gray-100 flex items-center justify-between text-gray-600">
                  <span className="text-xs font-medium">Ordinary Flat Plate</span>
                  <span className="text-xs text-gray-600">12 - 24 Months</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Desktop Benchmark Comparison Table */}
          <div className="hidden md:block overflow-x-auto no-scrollbar rounded-2xl border border-gray-200 shadow-sm">
            <table className="w-full min-w-[580px] text-left text-xs bg-white">
              <thead className="bg-[#FAFBFD] border-b border-gray-200 text-gray-700 uppercase font-black tracking-wider text-[10px]">
                <tr>
                  <th className="p-4 sm:p-5">Performance Parameter</th>
                  <th className="p-4 sm:p-5 text-gray-600">Ordinary Flat Plate</th>
                  <th className="p-4 sm:p-5 text-gray-600">Standard Tubular</th>
                  <th className="p-4 sm:p-5 bg-red-50 text-heltron-red font-bold">Heltron Spine Matrix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-gray-900">Deep Discharge Cycle Life (@ 80% DoD)</td>
                  <td className="p-4 sm:p-5 text-gray-600">400 - 500 cycles</td>
                  <td className="p-4 sm:p-5 text-gray-600">800 - 1000 cycles</td>
                  <td className="p-4 sm:p-5 bg-red-50/50 font-black text-heltron-red">1500+ Deep Cycles</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-gray-900">Continuous Backup Time (365W Household Load)</td>
                  <td className="p-4 sm:p-5 text-gray-600">~2.5 Hours</td>
                  <td className="p-4 sm:p-5 text-gray-600">~3.8 Hours</td>
                  <td className="p-4 sm:p-5 bg-red-50/50 font-black text-heltron-red">5.0 Uninterrupted Hours</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-gray-900">High Summer Heat Tolerance (45°C - 50°C)</td>
                  <td className="p-4 sm:p-5 text-red-700">Severe Grid Corrosion</td>
                  <td className="p-4 sm:p-5 text-amber-800">Moderate Water Loss</td>
                  <td className="p-4 sm:p-5 bg-red-50/50 font-black text-emerald-700">99.98% Pure Lead Endurance</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-gray-900">Distilled Water Topping Frequency</td>
                  <td className="p-4 sm:p-5 text-gray-600">Every 2–3 Months</td>
                  <td className="p-4 sm:p-5 text-gray-600">Every 5–6 Months</td>
                  <td className="p-4 sm:p-5 bg-red-50/50 font-black text-emerald-700">Once in 12–18 Months</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-gray-900">Doorstep Replacement Warranty</td>
                  <td className="p-4 sm:p-5 text-gray-600">12 - 24 Months</td>
                  <td className="p-4 sm:p-5 text-gray-600">36 Months</td>
                  <td className="p-4 sm:p-5 bg-red-50/50 font-black text-heltron-red">Up to 60 Months (#HeltronCare)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
}
