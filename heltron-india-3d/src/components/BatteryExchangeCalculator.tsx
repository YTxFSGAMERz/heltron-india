"use client";

import Image from "next/image";
import React, { useState } from "react";
import Link from "next/link";
import { 
  Recycle, 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  Sparkles, 
  CheckCircle2, 
  BatteryCharging,
  DollarSign
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";

interface ScrapOption {
  id: string;
  label: string;
  scrapValue: number;
  weightEst: string;
  image: string;
}

const SCRAP_OPTIONS: ScrapOption[] = [
  { id: "150ah-tubular", label: "150 Ah Tall Tubular Battery (Any Brand)", scrapValue: 2500, weightEst: "~50-55 kg lead", image: "/images/products/heltron-tubular-150.jpg" },
  { id: "200ah-tubular", label: "200 Ah Heavy-Duty Tubular (Any Brand)", scrapValue: 3200, weightEst: "~62-65 kg lead", image: "/images/products/heltron-tubular-200.jpg" },
  { id: "100ah-tubular", label: "100 Ah Compact Tubular / Flat Plate", scrapValue: 1800, weightEst: "~38-42 kg lead", image: "/images/products/heltron-tubular-100.jpg" },
  { id: "220ah-tubular", label: "220 Ah Jumbo Tubular Battery", scrapValue: 3600, weightEst: "~68-72 kg lead", image: "/images/products/heltron-tubular-220.jpg" },
  { id: "car-battery", label: "Automotive / E-Ride Battery", scrapValue: 1200, weightEst: "~25-30 kg lead", image: "/images/products/heltron-eride-120.jpg" },
  { id: "old-inverter", label: "Old Non-Working Inverter / UPS unit", scrapValue: 600, weightEst: "Copper transformer scrap", image: "/images/products/heltron-inverter-1100.jpg" },
];

export default function BatteryExchangeCalculator() {
  const [selectedScrapId, setSelectedScrapId] = useState<string>("150ah-tubular");
  const [appliedNotification, setAppliedNotification] = useState(false);
  const { addToCart } = useCart();

  const selectedScrap = SCRAP_OPTIONS.find((s) => s.id === selectedScrapId) || SCRAP_OPTIONS[0];

  // Benchmark Flagship: Heltron 150Ah
  const flagshipProduct = PRODUCTS.find((p) => p.id === "heltron-150ah-tall-tubular") || PRODUCTS[0];
  const netEffectivePrice = Math.max(0, flagshipProduct.sellingPrice - selectedScrap.scrapValue);

  const handleApplyExchange = () => {
    addToCart(flagshipProduct, 1);
    setAppliedNotification(true);
    setTimeout(() => setAppliedNotification(false), 4000);
  };

  return (
    <section className="bg-white py-16 px-4 sm:px-8 font-sans border-t border-gray-100">
      <div className="max-w-[1240px] mx-auto space-y-10">
        
        {/* Title & Badge */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black uppercase tracking-wider">
            <Recycle className="w-3.5 h-3.5 text-emerald-700" />
            <span>Eco-Friendly Lead Recycling Program (EPR Compliant)</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-950 font-display tracking-tight">
            Old Battery Exchange & Scrap Valuation
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            Trade in your old dead battery (any brand: Exide, Luminous, Amaron, Okaya, Microtek) and get up to ₹3,600 instant cash discount with 100% free doorstep collection.
          </p>
        </div>

        {/* Interactive Exchange Card */}
        <div className="bg-[#FAFBFD] rounded-3xl border border-gray-200 p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left: Battery Picker (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-2">
                1. Select Your Existing Old / Dead Battery
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SCRAP_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedScrapId(opt.id)}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-center gap-3 ${
                      selectedScrapId === opt.id
                        ? "border-emerald-600 bg-emerald-50/50 shadow-sm ring-1 ring-emerald-600"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <Image width={56} height={56}
                      src={opt.image}
                      alt={opt.label}
                      className="w-12 h-12 object-contain rounded-xl bg-gray-50 p-1 border border-gray-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold text-gray-900 block truncate leading-snug">
                        {opt.label}
                      </span>
                      <span className="text-[10px] text-gray-600 block">
                        Est. Weight: {opt.weightEst}
                      </span>
                      <div className="mt-1 flex items-center justify-between pt-1 border-t border-gray-100">
                        <span className="text-[9px] uppercase font-bold text-gray-600">Trade-in:</span>
                        <span className="text-xs font-black text-emerald-800">₹{opt.scrapValue.toLocaleString()}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 3 Green Perks */}
            <div className="grid grid-cols-3 gap-3 pt-2 text-[11px] text-gray-600">
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Zero hassle doorstep pickup</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Authorized pollution-free smelting</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Free installation of new battery</span>
              </div>
            </div>
          </div>

          {/* Right: Valuation Output & Combo CTA (5 Cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-lg space-y-6">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Guaranteed Exchange Valuation
              </span>
              <h3 className="text-3xl font-black text-emerald-800 font-display">
                ₹{selectedScrap.scrapValue.toLocaleString()} OFF
              </h3>
              <p className="text-[11px] text-gray-600">
                Applied directly to your new purchase invoice upon doorstep delivery.
              </p>
            </div>

            {/* Applied Product Example */}
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3 text-xs">
              <div className="flex items-center gap-3">
                <Image width={56} height={56}
                  src={flagshipProduct.image}
                  alt={flagshipProduct.name}
                  className="w-14 h-14 object-contain rounded-lg bg-white border border-gray-200"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[9px] font-black uppercase text-heltron-red">Recommended Exchange Match</span>
                  <h4 className="font-bold text-gray-900 truncate">{flagshipProduct.name}</h4>
                  <div className="text-[11px] text-gray-600">5-Hr Household Backup • 48M Warranty</div>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-gray-200 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Regular Factory Price:</span>
                  <span className="line-through text-gray-600">₹{flagshipProduct.sellingPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Old Battery Trade-in Bonus:</span>
                  <span>- ₹{selectedScrap.scrapValue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-gray-200">
                  <span className="font-bold text-gray-900 text-xs">You Pay Only:</span>
                  <span className="text-xl font-black text-gray-950 font-display">
                    ₹{netEffectivePrice.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleApplyExchange}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-3.5 px-6 rounded-xl font-bold text-xs transition shadow-md flex items-center justify-center gap-2"
              >
                <BatteryCharging className="w-4 h-4" />
                <span>Order With ₹{selectedScrap.scrapValue.toLocaleString()} Exchange Discount</span>
              </button>

              {appliedNotification && (
                <div className="text-center text-xs font-bold text-emerald-700 animate-in fade-in duration-200">
                  ✓ Flagship 150Ah added to Cart with Exchange Discount!
                </div>
              )}

              <div className="text-center">
                <Link
                  href="/products"
                  className="text-[11px] font-bold text-[#0052CC] hover:underline"
                >
                  View All Batteries Eligible for Exchange →
                </Link>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
