"use client";

import Image from "next/image";
import React, { useState, useMemo } from "react";
import Link from "next/link";
import { 
  Lightbulb, 
  Tv, 
  Refrigerator, 
  Fan, 
  Cpu, 
  Plus, 
  Minus, 
  ArrowRight, 
  BatteryCharging, 
  CheckCircle2, 
  ShoppingBag,
  Sparkles
} from "lucide-react";
import { APPLIANCES, Appliance } from "@/data/appliances";
import { calculateLoadSizing } from "@/lib/calculator";
import { formatRuntime } from "@/lib/power";
import { whatsappLink } from "@/config/brand.config";
import { energyStorageKey, legacyEnergyKey, readEnergy } from "./finder/energyState";
import { evening } from "./finder/sizing";
import { useCart } from "@/context/CartContext";

export default function LuminousLoadCalculator() {
  const { addToCart } = useCart();

  // 1. Property Type Selector: 2 BHK | 3 BHK | 4 BHK | Custom
  const [propertyType, setPropertyType] = useState<"2bhk" | "3bhk" | "4bhk" | "custom">("custom");

  // 2. Active Tab: All Device | Essential Load | Heavy Load
  const [activeTab, setActiveTab] = useState<"all" | "essential" | "heavy">("all");

  // 3. Sub-Category: all | lights | home | kitchen | heavy | accessories
  const [subCategory, setSubCategory] = useState<string>("all");

  // 4. Quantities per appliance ID
  const [quantities, setQuantities] = useState<Record<string, number>>({ ...evening });
  const [backupHours, setBackupHours] = useState(4);
  React.useEffect(() => {
    try {
      const saved = readEnergy(localStorage.getItem(energyStorageKey) ?? localStorage.getItem(legacyEnergyKey));
      const q: Record<string,number> = { ...saved.quantities };
      if (saved.fan === "bldc") {
        q["ceiling-fan-bldc"] = q["ceiling-fan"];
        q["ceiling-fan"] = 0;
      }
      setQuantities(q);
      setBackupHours(saved.hours);
    } catch { /* Storage is optional. */ }
  }, []);

  // 6. Matched Solution Modal / Section Toggle
  const [showSolution, setShowSolution] = useState<boolean>(false);

  // Property Type Presets
  const applyPreset = (type: "2bhk" | "3bhk" | "4bhk" | "custom") => {
    setPropertyType(type);
    setShowSolution(false);
    if (type === "2bhk") {
      setQuantities({
        "led-bulb-9w": 4,
        "ceiling-fan": 2,
        "smart-tv": 1,
        "wifi-router": 1,
      });
      setBackupHours(5);
    } else if (type === "3bhk") {
      setQuantities({
        "led-bulb-9w": 6,
        "ceiling-fan": 3,
        "smart-tv": 1,
        "refrigerator": 1,
        "wifi-router": 1,
      });
      setBackupHours(5);
    } else if (type === "4bhk") {
      setQuantities({
        "led-bulb-9w": 8,
        "ceiling-fan": 4,
        "smart-tv": 2,
        "refrigerator": 1,
        "wifi-router": 1,
        "mixer-grinder": 1,
      });
      setBackupHours(6);
    }
  };

  const handleQuantityChange = (applianceId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[applianceId] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [applianceId]: next };
    });
    setShowSolution(false);
  };

  const estimate = useMemo(() => calculateLoadSizing(quantities, backupHours), [quantities, backupHours]);
  const totalRunningWatts = estimate.totalWatts;
  const recommendedSizing = estimate.product && estimate.inverter ? {
    recBattery: estimate.product, recInverter: estimate.inverter,
    numBatteries: estimate.count, effectiveWatts: estimate.effectiveWatts,
  } : null;

  // Filtered Appliances
  const filteredAppliances = useMemo(() => {
    return APPLIANCES.filter((app) => {
      // 1. Tab filter
      if (activeTab === "essential" && app.defaultWatts > 150) return false;
      if (activeTab === "heavy" && app.defaultWatts <= 150) return false;

      // 2. Subcategory filter
      if (subCategory === "lights" && app.category !== "Lighting") return false;
      if (subCategory === "home" && app.category !== "Cooling" && app.category !== "Office & Utility") return false;
      if (subCategory === "kitchen" && app.category !== "Kitchen") return false;
      if (subCategory === "heavy" && app.category !== "Heavy Appliance" && app.category !== "Motors" && app.defaultWatts < 300) return false;

      return true;
    });
  }, [activeTab, subCategory]);

  return (
    <section className="bg-[#535e68] py-8 sm:py-16 px-3 sm:px-8 font-sans">
      <div className="max-w-[1240px] mx-auto space-y-4">
        
        {/* Main 2-Panel Card (Exact Luminous Frame from luminous_calculator.png) */}
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-gray-100">
          
          {/* Left Column: Appliance & Property Picker (8 cols) */}
          <div className="lg:col-span-8 p-4 sm:p-8 lg:p-10 space-y-5 sm:space-y-6">
            
            {/* Title */}
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight font-display">
                Load calculator
              </h2>
            </div>

            {/* Choose Your Property Type (Horizontal swipeable on phone) */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-gray-800">
                Choose Your Property Type
              </span>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 max-w-full">
                {[
                  { id: "2bhk", label: "2 BHK" },
                  { id: "3bhk", label: "3 BHK" },
                  { id: "4bhk", label: "4 BHK" },
                  { id: "custom", label: "Custom" },
                ].map((prop) => (
                  <button
                    key={prop.id}
                    onClick={() => applyPreset(prop.id as any)}
                    className={`px-4 sm:px-5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                      propertyType === prop.id
                        ? "bg-[#0052CC] text-white shadow-sm"
                        : "bg-white text-gray-800 border border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    {prop.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Tabs: All Device | Essential Load | Heavy Load */}
            <div className="flex items-center gap-4 sm:gap-6 border-b border-gray-200 text-xs font-semibold pt-1 overflow-x-auto no-scrollbar whitespace-nowrap">
              {[
                { id: "all", label: "All Device" },
                { id: "essential", label: "Essential Load" },
                { id: "heavy", label: "Heavy Load" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`pb-2.5 transition relative shrink-0 ${
                    activeTab === tab.id
                      ? "text-[#0052CC] border-b-2 border-[#0052CC] font-bold"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Subcategories Row: Lights | Home Appliances | Kitchen | Heavy | Accessories */}
            <div className="flex items-center gap-3 sm:gap-5 text-[11px] font-medium text-gray-600 pt-0.5 overflow-x-auto no-scrollbar whitespace-nowrap pb-1">
              {[
                { id: "all", label: "All" },
                { id: "lights", label: "Lights" },
                { id: "home", label: "Home Appliances" },
                { id: "kitchen", label: "Kitchen Appliances" },
                { id: "heavy", label: "Heavy Load Appliances" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSubCategory(cat.id)}
                  className={`hover:text-[#0052CC] transition shrink-0 ${
                    subCategory === cat.id ? "text-[#0052CC] font-bold underline" : ""
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Appliances Grid (Responsive touch cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3.5 max-h-[420px] sm:max-h-[380px] overflow-y-auto no-scrollbar pr-0.5">
              {filteredAppliances.map((app) => {
                const count = quantities[app.id] || 0;
                return (
                  <div
                    key={app.id}
                    className={`rounded-xl p-3 border transition flex items-center justify-between sm:flex-col sm:items-stretch sm:justify-between min-h-[64px] sm:h-[105px] ${
                      count > 0 ? "border-[#0052CC] bg-blue-50/30" : "border-gray-200 bg-white"
                    }`}
                  >
                    <div>
                      <h3 className="text-xs font-bold text-gray-900 truncate">
                        {app.name}
                      </h3>
                      <span className="text-[10px] text-gray-600 font-medium">
                        {app.defaultWatts}W
                      </span>
                    </div>

                    {/* Counter Controls: (-) count (+) */}
                    <div className="flex items-center justify-end gap-2 shrink-0">
                      <button
                        onClick={() => handleQuantityChange(app.id, -1)}
                        disabled={count === 0}
                        className="w-7 h-7 sm:w-6 sm:h-6 rounded-full border border-gray-300 hover:border-gray-500 disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center text-gray-700 transition active:scale-90" aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>

                      <span className="text-xs font-bold text-gray-900 w-5 text-center font-mono">
                        {count}
                      </span>

                      <button
                        onClick={() => handleQuantityChange(app.id, 1)}
                        className="w-7 h-7 sm:w-6 sm:h-6 rounded-full border border-gray-300 hover:border-[#0052CC] hover:text-[#0052CC] flex items-center justify-center text-gray-700 transition active:scale-90" aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Right Column: Running Watts & Solution Finder (4 cols) */}
          <div className="lg:col-span-4 bg-[#EDF2F7] p-5 sm:p-8 lg:p-10 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-gray-200">
            
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-gray-800 block">
                  Your Total Running Load
                </span>
                <div className="text-3xl sm:text-4xl font-black text-[#0052CC] font-display mt-1">
                  {totalRunningWatts} <span className="text-xl sm:text-2xl font-bold">Watts*</span>
                </div>
                <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">
                  Get product suggestions as per your required backup power. Choose your estimates below.
                </p>
              </div>

              {/* Average Daily Backup (Hrs) Slider */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-gray-800">Average Daily Backup (Hrs)</span>
                  <span className="font-black text-[#0052CC] text-sm">{backupHours} hr</span>
                </div>

                <input
                  type="range" aria-label="Required backup hours"
                  min={1}
                  max={10}
                  step={1}
                  value={backupHours}
                  onChange={(e) => {
                    setBackupHours(Number(e.target.value));
                    setShowSolution(false);
                  }}
                  className="w-full accent-[#0052CC] cursor-pointer"
                />

                <div className="flex justify-between text-[10px] text-gray-600 font-semibold">
                  <span>1 hr</span>
                  <span>10 hr</span>
                </div>
              </div>
            </div>

            {/* Find Solution Action Button */}
            <div className="pt-8">
              <button
                onClick={() => setShowSolution(true)}
                disabled={totalRunningWatts === 0}
                className={`w-full py-3.5 px-4 rounded-md font-bold text-sm text-center transition shadow-md flex items-center justify-center gap-2 ${
                  totalRunningWatts > 0
                    ? "bg-[#0052CC] hover:bg-[#0747A6] text-white"
                    : "bg-[#8FAED9] text-white cursor-not-allowed"
                }`}
              >
                <span>Find Solution</span>
              </button>
            </div>

          </div>

        </div>

        {/* Matched Solution Drawer / Card (When "Find Solution" Clicked) */}
        {showSolution && !recommendedSizing && (
          <div className="p-6 bg-white rounded-xl" role="status">
            <p>This load or duration is beyond the listed systems.</p>
            <a className="underline font-semibold" href={whatsappLink("Please size a system for " + totalRunningWatts + " W for " + backupHours + " hours.")}>Ask Heltron for a custom estimate</a>
          </div>
        )}
        {showSolution && recommendedSizing && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xl border-2 border-[#0052CC] space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-4">
              <div>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                  Tailored For Your Home
                </span>
                <h3 className="text-xl font-black text-gray-900 mt-1 font-display">
                  Recommended Heltron Power Combination
                </h3>
                <p className="text-xs text-gray-600">
                  Estimated {formatRuntime(estimate.hours)} for {recommendedSizing.effectiveWatts} W at a steady load. Your goal is {backupHours} h.
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs text-gray-600 line-through mr-2">
                  MRP ₹{(recommendedSizing.recInverter.mrp + recommendedSizing.recBattery.mrp * recommendedSizing.numBatteries).toLocaleString()}
                </span>
                <span className="text-2xl font-black text-heltron-red">
                  ₹{(recommendedSizing.recInverter.sellingPrice + recommendedSizing.recBattery.sellingPrice * recommendedSizing.numBatteries).toLocaleString()}
                </span>
                <span className="block text-[10px] font-bold text-emerald-700">
                  Flat 50% Factory Discount + Free Installation
                </span>
              </div>
            </div>

            {/* Matched Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Battery */}
              <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 flex items-center gap-4">
                <Image width={64} height={64}
                  src={recommendedSizing.recBattery.image}
                  alt={recommendedSizing.recBattery.name}
                  className="w-16 h-16 object-contain rounded-lg bg-white border border-gray-200"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] uppercase font-bold text-[#0052CC]">Inverter Battery</span>
                  <h3 className="text-xs font-bold text-gray-900 truncate">
                    {recommendedSizing.numBatteries > 1 ? `${recommendedSizing.numBatteries}x ` : ""}
                    {recommendedSizing.recBattery.name}
                  </h3>
                  <div className="text-xs font-black text-gray-900 mt-1">
                    ₹{(recommendedSizing.recBattery.sellingPrice * recommendedSizing.numBatteries).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Inverter */}
              <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 flex items-center gap-4">
                <Image width={64} height={64}
                  src={recommendedSizing.recInverter.image}
                  alt={recommendedSizing.recInverter.name}
                  className="w-16 h-16 object-contain rounded-lg bg-white border border-gray-200"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] uppercase font-bold text-[#0052CC]">Pure Sine Wave UPS</span>
                  <h3 className="text-xs font-bold text-gray-900 truncate">
                    {recommendedSizing.recInverter.name}
                  </h3>
                  <div className="text-xs font-black text-gray-900 mt-1">
                    ₹{recommendedSizing.recInverter.sellingPrice.toLocaleString()}
                  </div>
                </div>
              </div>

            </div>

            {/* Action Row */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => {
                  addToCart(recommendedSizing.recInverter, 1);
                  addToCart(recommendedSizing.recBattery, recommendedSizing.numBatteries);
                }}
                className="flex-1 bg-heltron-red hover:bg-heltron-red-hover text-white py-3.5 px-6 rounded-md font-bold text-xs transition shadow-md flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add Matched Combo to Cart</span>
              </button>
              <Link
                href="/checkout"
                onClick={() => {
                  addToCart(recommendedSizing.recInverter, 1);
                  addToCart(recommendedSizing.recBattery, recommendedSizing.numBatteries);
                }}
                className="flex-1 bg-[#0052CC] hover:bg-[#0747A6] text-white py-3.5 px-6 rounded-md font-bold text-xs transition shadow-md flex items-center justify-center gap-2"
              >
                <span>Proceed to Instant Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Disclaimer Text (Exact Luminous wording from luminous_calculator.png) */}
        <p className="text-[11px] text-gray-200 text-center leading-relaxed max-w-4xl mx-auto pt-2">
          *Disclaimer: Calculations are indicative and based on standard assumptions. Actual outputs may vary. Please consult with our solution expert before making final purchase.
        </p>

      </div>
    </section>
  );
}
