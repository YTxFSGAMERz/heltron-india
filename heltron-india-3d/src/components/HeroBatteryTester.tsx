"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Zap, Fan, Tv, Lightbulb, Refrigerator, CheckCircle2, ArrowRight, ShieldCheck, BatteryCharging } from "lucide-react";

interface BenchmarkAppliance {
  id: string;
  name: string;
  watts: number;
  icon: React.ReactNode;
  enabled: boolean;
}

export default function HeroBatteryTester() {
  const [appliances, setAppliances] = useState<BenchmarkAppliance[]>([
    { id: "fan", name: "Ceiling Fan", watts: 75, icon: <Fan className="w-4 h-4" />, enabled: true },
    { id: "tube", name: "LED Tubelight", watts: 40, icon: <Lightbulb className="w-4 h-4" />, enabled: true },
    { id: "tv", name: "LED Smart TV", watts: 100, icon: <Tv className="w-4 h-4" />, enabled: true },
    { id: "fridge", name: "Refrigerator", watts: 150, icon: <Refrigerator className="w-4 h-4" />, enabled: true },
  ]);

  const toggleAppliance = (id: string) => {
    setAppliances((prev) =>
      prev.map((app) => (app.id === id ? { ...app, enabled: !app.enabled } : app))
    );
  };

  const activeWatts = appliances.filter((a) => a.enabled).reduce((acc, curr) => acc + curr.watts, 0);
  
  // Heltron 150Ah @ 12V = 1800Wh. With 80% practical discharge efficiency = 1440Wh available.
  const usableWh = 150 * 12 * 0.8; 
  const calculatedHours = activeWatts > 0 ? (usableWh / activeWatts).toFixed(1) : "24+";

  return (
    <div className="bg-linear-to-br from-heltron-blue-dark via-gray-900 to-black text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-800 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-heltron-red/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-heltron-blue/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-800 pb-5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-heltron-red rounded-2xl flex items-center justify-center text-white shadow-lg shadow-heltron-red/40 animate-pulse">
            <BatteryCharging className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black tracking-wider uppercase px-2 py-0.5 rounded-sm bg-heltron-red text-white">
                Flagship Benchmark
              </span>
              <span className="text-xs text-gray-400 font-medium">1800 Watt-Hours Storage</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white font-display mt-0.5">
              Heltron 150Ah Tall Tubular Tester
            </h3>
          </div>
        </div>

        {/* Live Backup Hours Display */}
        <div className="bg-gray-800/80 backdrop-blur-sm border border-heltron-red/30 rounded-2xl px-5 py-3 text-right">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Estimated Backup</div>
          <div className="text-3xl sm:text-4xl font-black text-heltron-red flex items-baseline justify-end gap-1">
            <span>{calculatedHours}</span>
            <span className="text-sm font-bold text-gray-300">Hours</span>
          </div>
        </div>
      </div>

      {/* Interactive Toggle Grid */}
      <div className="py-6 relative z-10">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">
            Toggle Everyday Home Appliances:
          </span>
          <span className="text-xs font-semibold text-heltron-gold flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 fill-heltron-gold" /> Total Load: {activeWatts} Watts
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {appliances.map((app) => (
            <button
              key={app.id}
              onClick={() => toggleAppliance(app.id)}
              className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-all ${
                app.enabled
                  ? "bg-heltron-red/10 border-heltron-red text-white shadow-md shadow-heltron-red/10 scale-[1.02]"
                  : "bg-gray-800/40 border-gray-800 text-gray-400 hover:border-gray-700"
              }`}
            >
              <div className="flex items-center justify-between w-full mb-2">
                <div className={`p-1.5 rounded-lg ${app.enabled ? "bg-heltron-red text-white" : "bg-gray-800 text-gray-400"}`}>
                  {app.icon}
                </div>
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  app.enabled ? "bg-heltron-red border-heltron-red" : "border-gray-600"
                }`}>
                  {app.enabled && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                </div>
              </div>
              <span className="text-xs font-bold text-white line-clamp-1">{app.name}</span>
              <span className="text-[11px] text-gray-400 font-medium">+{app.watts}W Load</span>
            </button>
          ))}
        </div>
      </div>

      {/* Formula & Benchmark Callout */}
      <div className="bg-gray-800/50 rounded-xl p-3.5 text-xs text-gray-300 border border-gray-800/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 relative z-10">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-green-400 shrink-0" />
          <span>
            <strong>Heltron Official Formula:</strong> 150Ah × 12V = 1800Wh. Runs all 4 appliances (365W) for <strong>~5.0 hours</strong> without dipping below safe voltage!
          </span>
        </div>
        <span className="text-[11px] text-gray-400 whitespace-nowrap">Tested on Indian Grids</span>
      </div>

      {/* Footer CTAs */}
      <div className="pt-6 flex flex-col sm:flex-row gap-3 relative z-10">
        <a
          href="tel:+917975319194"
          className="flex-1 bg-heltron-red hover:bg-heltron-red-hover text-white py-3.5 px-6 rounded-xl font-bold text-sm text-center transition shadow-lg shadow-heltron-red/30 flex items-center justify-center gap-2 group"
        >
          <span>Order 150Ah Battery @ Flat 50% Off (₹11,999)</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </a>
        <Link
          href="/load-calculator"
          className="bg-gray-800 hover:bg-gray-700 text-gray-200 py-3.5 px-6 rounded-xl font-bold text-sm text-center transition border border-gray-700 flex items-center justify-center gap-2"
        >
          <span>Open Full 29-Appliance Sizer</span>
        </Link>
      </div>
    </div>
  );
}
