"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Sun, 
  BatteryCharging, 
  Home, 
  Zap, 
  Activity, 
  ShieldAlert, 
  Moon, 
  Sparkles,
  ArrowRight
} from "lucide-react";

type ScenarioType = "sunny" | "outage" | "night" | "heavy";

export default function EnergyFlowSimulator() {
  const [scenario, setScenario] = useState<ScenarioType>("sunny");

  const scenarioData = {
    sunny: {
      title: "Peak Solar Generation (1:30 PM)",
      description: "Rooftop solar generates 3.2 kW. It powers all home appliances (800W), charges the Heltron tubular battery (1.2 kW), and exports 1.2 kW excess power to the DISCOM grid via net metering.",
      solarKw: 3.2,
      batteryKw: "+1.2",
      batteryPercent: 92,
      batteryState: "Charging",
      homeKw: 0.8,
      gridKw: "-1.2 (Exporting)",
      gridState: "Active",
      isOutage: false,
    },
    outage: {
      title: "Grid Power Outage / Load-Shedding",
      description: "Grid is offline. Heltron pure sine wave system seamlessly takes over within 10 milliseconds. Essential appliances continue running without a single flicker.",
      solarKw: 1.5,
      batteryKw: "-0.9",
      batteryPercent: 84,
      batteryState: "Discharging",
      homeKw: 2.4,
      gridKw: "0.0 (Blackout)",
      gridState: "Disconnected",
      isOutage: true,
    },
    night: {
      title: "Night-Time Deep Backup (10:00 PM)",
      description: "Zero solar generation. Heltron 150Ah tall tubular battery silently discharges, powering ceiling fans, LED lights, and refrigerator for 5+ uninterrupted hours.",
      solarKw: 0.0,
      batteryKw: "-0.7",
      batteryPercent: 78,
      batteryState: "Discharging",
      homeKw: 0.7,
      gridKw: "0.0 (Off-Grid Mode)",
      gridState: "Idle",
      isOutage: false,
    },
    heavy: {
      title: "Heavy Load Demand (Air Conditioner + Water Pump)",
      description: "Home draws 2.8 kW. Solar generates 2.0 kW, and the Heltron battery buffer supplies the remaining 0.8 kW surge demand, shielding you from expensive grid peak tariffs.",
      solarKw: 2.0,
      batteryKw: "-0.8",
      batteryPercent: 70,
      batteryState: "Surge Assist",
      homeKw: 2.8,
      gridKw: "0.0",
      gridState: "Balanced",
      isOutage: false,
    },
  };

  const current = scenarioData[scenario];

  return (
    <section className="bg-heltron-blue-dark text-white py-20 px-4 sm:px-8 font-sans overflow-hidden relative">
      {/* Decorative ambient background glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-heltron-red/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#0052CC]/30 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1240px] mx-auto space-y-12 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-white text-xs font-black uppercase tracking-wider backdrop-blur-sm">
            <Activity className="w-3.5 h-3.5 text-heltron-gold" />
            <span>Interactive Real-Time Architecture</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black font-display tracking-tight text-white">
            Live Heltron Energy Flow Simulator
          </h2>
          <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
            See how solar modules, heavy-duty tubular batteries, pure sine wave UPS, and smart net-metering harmonize in real time.
          </p>
        </div>

        {/* Scenario Switcher Tabs (Horizontal swipeable on mobile) */}
        <div className="flex items-center sm:justify-center gap-2.5 overflow-x-auto no-scrollbar pb-1 max-w-full">
          {[
            { id: "sunny", label: "☀️ Peak Sunlight", icon: Sun },
            { id: "outage", label: "⚡ Grid Outage", icon: ShieldAlert },
            { id: "night", label: "🌙 Night-Time Battery", icon: Moon },
            { id: "heavy", label: "❄️ Heavy Peak Load", icon: Zap },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = scenario === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScenario(tab.id as ScenarioType)}
                className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs whitespace-nowrap shrink-0 ${
                  isActive
                    ? "bg-heltron-red text-white ring-2 ring-white/20 shadow-lg scale-102"
                    : "bg-white/10 text-gray-200 hover:bg-white/20"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Simulator Graphical Circuit Canvas */}
        <div className="bg-gray-900/80 rounded-2xl sm:rounded-3xl border border-gray-700 p-4 sm:p-8 lg:p-10 shadow-2xl space-y-6 sm:space-y-8 backdrop-blur-sm">
          
          {/* Active Scenario Banner */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-gray-800">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                Active Simulation Scenario
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                {current.title}
              </h3>
              <p className="text-xs text-gray-400 mt-1 max-w-2xl">
                {current.description}
              </p>
            </div>

            <div className="flex items-center gap-2 bg-black/40 px-4 py-2 rounded-xl border border-gray-700 shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-gray-200 font-mono">
                System Latency: &lt; 10 ms
              </span>
            </div>
          </div>

          {/* Interactive Node Grid (5 Connected Nodes with Visual Schematics) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Node 1: Rooftop Solar */}
            <div className={`rounded-2xl border transition relative overflow-hidden flex flex-col justify-between ${
              current.solarKw > 0
                ? "bg-amber-950/20 border-amber-500/40 shadow-lg shadow-amber-500/10"
                : "bg-gray-800/40 border-gray-700 opacity-60"
            }`}>
              <div className="h-28 w-full overflow-hidden bg-black/40 border-b border-gray-800">
                <img
                  src="/images/corporate/solar-rooftop-residential.jpg"
                  alt="Rooftop Solar Array"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">Source</span>
                  <h4 className="text-sm font-bold text-white">Rooftop Solar Array</h4>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-700/60">
                  <div className="text-2xl font-black text-heltron-gold font-mono">
                    {current.solarKw} kW
                  </div>
                  <span className="text-[10px] text-gray-400">
                    {current.solarKw > 0 ? "Generating Clean Power" : "No Solar Radiation"}
                  </span>
                </div>
              </div>
            </div>

            {/* Node 2: Heltron Battery Storage */}
            <div className="rounded-2xl bg-blue-950/20 border border-blue-500/40 shadow-lg shadow-blue-500/10 flex flex-col justify-between overflow-hidden">
              <div className="h-28 w-full overflow-hidden bg-gray-900/60 border-b border-gray-800 flex items-center justify-center p-2">
                <img
                  src="/images/products/heltron-tubular-150.jpg"
                  alt="Heltron 150Ah Tubular"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">Storage Bank</span>
                  <h4 className="text-sm font-bold text-white">Heltron 150Ah Tubular</h4>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-700/60 space-y-1">
                  <div className="flex justify-between items-baseline">
                    <span className="text-2xl font-black text-blue-400 font-mono">
                      {current.batteryPercent}%
                    </span>
                    <span className="text-xs font-bold text-gray-300 font-mono">
                      {current.batteryKw} kW
                    </span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-blue-400 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${current.batteryPercent}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-gray-400 block pt-0.5">
                    State: <strong>{current.batteryState}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Node 3: Home Appliances Load */}
            <div className="rounded-2xl bg-emerald-950/20 border border-emerald-500/40 shadow-lg shadow-emerald-500/10 flex flex-col justify-between overflow-hidden">
              <div className="h-28 w-full overflow-hidden bg-black/40 border-b border-gray-800">
                <img
                  src="/images/corporate/home-inverter-livingroom.jpg"
                  alt="Home Electrical Load"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">Demand</span>
                  <h4 className="text-sm font-bold text-white">Home Electrical Load</h4>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-700/60">
                  <div className="text-2xl font-black text-emerald-400 font-mono">
                    {current.homeKw} kW
                  </div>
                  <span className="text-[10px] text-gray-400">
                    Fans, TV, Refrigerator, Lights
                  </span>
                </div>
              </div>
            </div>

            {/* Node 4: Public Utility Grid */}
            <div className={`rounded-2xl border transition flex flex-col justify-between overflow-hidden ${
              current.isOutage
                ? "bg-red-950/20 border-red-500/40 shadow-lg shadow-red-500/10"
                : "bg-gray-800/40 border-gray-700"
            }`}>
              <div className="h-28 w-full overflow-hidden bg-black/40 border-b border-gray-800">
                <img
                  src="/images/corporate/heltron-commercial-ups-room.jpg"
                  alt="DISCOM Net-Meter"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">Grid Connection</span>
                  <h4 className="text-sm font-bold text-white">DISCOM Net-Meter</h4>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-700/60">
                  <div className="text-2xl font-black font-mono">
                    {current.gridKw} kW
                  </div>
                  <span className="text-[10px] text-gray-400">
                    Status: <strong className={current.isOutage ? "text-red-400" : "text-emerald-400"}>{current.gridState}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-800">
            <span className="text-xs text-gray-400 text-center sm:text-left">
              Want uninterrupted power during Bangalore & South India grid failures?
            </span>
            <div className="flex gap-3">
              <Link
                href="/load-calculator"
                className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold px-6 py-3 rounded-xl transition shadow-sm"
              >
                Size Your Exact Home System
              </Link>
              <Link
                href="/solar-solutions"
                className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-6 py-3 rounded-xl transition border border-white/20"
              >
                Explore Solar Kits
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
