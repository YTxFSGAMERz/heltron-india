import React from "react";
import Link from "next/link";
import { Check, Star, ArrowRight, ShieldCheck, Zap } from "lucide-react";

const PACKAGES = [
  {
    id: "150ah",
    name: "150 AH Tall Tubular",
    capacity: "Up to 800 Watts",
    badgeLabel: "Standard Residential",
    idealFor: "Ideal for 1-2 BHK flats: 2-3 Fans, 5 LED Bulbs, TV, Wi-Fi & Laptop Charging",
    effectivePrice: "₹14,499",
    originalPrice: "₹19,999",
    warrantyTag: "60 Months Warranty (36M Replacement + 24M Pro-rata)",
    popular: false,
    backupHours: "5-7 Hours continuous backup at typical load",
    image: "/images/brand/heltron-banner-150ah.jpg",
    features: [
      "Hadi 100-bar high-pressure spine casting for low corrosion",
      "Special selenium-low antimony alloy minimizing top-up intervals",
      "6 Ceramic float indicators for instant electrolyte monitoring",
      "Superior charge acceptance under intermittent Indian grid power",
      "High thermal stability engineered for 45°C+ summer peaks",
      "Free doorstep delivery & certified installation across Bengaluru",
    ],
    ctaText: "Order 150 AH Battery",
    ctaLink: "/products/heltron-150ah-tall-tubular",
  },
  {
    id: "200ah",
    name: "200 AH Heavy-Duty Tubular",
    capacity: "800 – 1500 Watts",
    badgeLabel: "Most Popular Choice",
    idealFor: "Ideal for 3-4 BHK villas & clinics: Refrigerator, Multiple TVs, Fans & Medical Devices",
    effectivePrice: "₹18,499",
    originalPrice: "₹24,999",
    warrantyTag: "60 Months Warranty (36M Replacement + 24M Pro-rata)",
    popular: true,
    backupHours: "6-8 Hours extended backup at 1000W+ load",
    image: "/images/brand/heltron-banner-200ah.jpg",
    features: [
      "Extra electrolyte reservoir preventing dry-out during heavy cycles",
      "Heavy-duty spine geometry resisting plate shedding & shedding",
      "Compatible with all DSP pure sine wave & solar hybrid inverters",
      "Factory charged & ready to deliver instantaneous peak current",
      "Micro-porous ceramic filter plugs preventing hazardous acid fumes",
      "Direct factory exchange discount with old battery trade-in",
    ],
    ctaText: "Order 200 AH Battery",
    ctaLink: "/products/heltron-200ah-tall-tubular",
  },
  {
    id: "220ah",
    name: "220 AH Jumbo Tall Tubular",
    capacity: "1500 & Above Watts",
    badgeLabel: "Heavy Commercial & Villas",
    idealFor: "Ideal for Deep Freezers, 1.5-Ton Inverter ACs, Petrol Pumps, Clinics & Offices",
    effectivePrice: "₹21,999",
    originalPrice: "₹28,999",
    warrantyTag: "60 Months Warranty (36M Replacement + 24M Pro-rata)",
    popular: false,
    backupHours: "8-10+ Hours high-demand industrial backup",
    image: "/images/brand/heltron-banner-220ah.jpg",
    features: [
      "Jumbo container volume with ultra-thick positive tubular spines",
      "Engineered for deep 80% discharge depth with 1500+ life cycles",
      "Handles heavy surge inductive currents from compressor motors",
      "Automated curing & plate formation at Nelamangala robotics plant",
      "Zero maintenance requirement with annual electrolyte inspection",
      "Free same-day express dispatch & priority HeltronCare warranty",
    ],
    ctaText: "Order 220 AH Jumbo",
    ctaLink: "/products/heltron-220ah-jumbo-tubular",
  },
];

export default function SolarexPricingPackages() {
  return (
    <section className="py-20 lg:py-28 bg-solarex-light font-sans">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-[#E31B23] font-bold text-xs sm:text-sm uppercase tracking-widest inline-block">
            Official Heltron Selection Guide
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-solarex-dark font-display">
            Battery Capacity <span className="text-[#E31B23]">By Wattage</span>
          </h2>
          <div className="w-14 h-1 bg-[#E31B23] mx-auto rounded-full" />
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed pt-2">
            Ghar ki Roshni, Bina Rukavat. Select the exact battery capacity engineered to handle your connected power load without strain.
          </p>
        </div>

        {/* 3 Battery Wattage Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative bg-white rounded-2xl p-5 sm:p-10 flex flex-col justify-between transition-all duration-300 ${
                pkg.popular
                  ? "border-2 border-[#E31B23] shadow-2xl lg:scale-105 z-10"
                  : "border border-gray-200 solarex-shadow hover:border-gray-300"
              }`}
            >
              {/* Popular / Best Seller Badge */}
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#E31B23] text-white text-[11px] font-extrabold uppercase tracking-widest px-4 py-1.5 rounded-full shadow-sm flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-white" />
                  <span>{pkg.badgeLabel}</span>
                </div>
              )}

              {/* Package Header */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-sm bg-[#FFC107] text-solarex-slateDark">
                      <Zap className="w-3.5 h-3.5 fill-solarex-slateDark" />
                      {pkg.capacity}
                    </span>
                    {!pkg.popular && (
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">
                        {pkg.badgeLabel}
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl font-bold text-solarex-dark font-display pt-2">
                    {pkg.name}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {pkg.idealFor}
                  </p>
                </div>

                {/* Price Box */}
                <div className="pt-2 pb-4 border-b border-gray-100">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-black text-solarex-dark font-display">
                      {pkg.effectivePrice}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      {pkg.originalPrice}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#E31B23] mt-1 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0 text-[#E31B23]" />
                    {pkg.warrantyTag}
                  </p>
                  <p className="text-[11px] font-medium text-gray-500 mt-1">
                    {pkg.backupHours}
                  </p>
                </div>

                {/* Feature Checklist */}
                <div className="space-y-3 pt-2">
                  <p className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Engineering Highlights:
                  </p>
                  <ul className="space-y-2.5">
                    {pkg.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-gray-600">
                        <Check className="w-4 h-4 text-[#E31B23] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-8">
                <Link
                  href={pkg.ctaLink}
                  className={`group w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 rounded-lg text-sm font-bold transition-all duration-300 shadow ${
                    pkg.popular
                      ? "bg-[#E31B23] hover:bg-[#C50014] text-white shadow-red-900/20"
                      : "bg-solarex-dark hover:bg-solarex-slateDark text-white"
                  }`}
                >
                  <span>{pkg.ctaText}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
