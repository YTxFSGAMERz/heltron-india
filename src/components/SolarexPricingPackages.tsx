import React from "react";
import Link from "next/link";
import { Check, Star, ArrowRight, ShieldCheck } from "lucide-react";

const PACKAGES = [
  {
    id: "3kw",
    name: "Starter On-Grid Package",
    capacity: "3 kW System",
    idealFor: "Ideal for 2-3 BHK independent houses & villas",
    effectivePrice: "₹1,35,000",
    originalPrice: "₹2,13,000",
    subsidyText: "After ₹78,000 PM Surya Ghar Central Subsidy",
    popular: false,
    monthlySavings: "Saves ~₹3,200 / month",
    features: [
      "6x 550W Tier-1 Mono PERC Bifacial Modules",
      "3kW Pure Sine Wave On-Grid Solar Inverter",
      "100% DISCOM Net-Metering Approval Guaranteed",
      "Galvanized Rust-Proof Rooftop Mounting Structure",
      "25-Year Linear Power Output Warranty",
      "5-Year Full Comprehensive System Warranty",
    ],
    ctaText: "Book 3kW Installation",
    ctaLink: "/solar-solutions",
  },
  {
    id: "5kw",
    name: "Hybrid Storage Power Package",
    capacity: "5 kW Hybrid System",
    idealFor: "For 3-4 BHK villas with frequent power cuts",
    effectivePrice: "₹2,45,000",
    originalPrice: "₹3,23,000",
    subsidyText: "After ₹78,000 PM Surya Ghar Central Subsidy",
    popular: true,
    monthlySavings: "Saves ~₹5,800 / month + 24/7 Backup",
    features: [
      "10x 550W High-Efficiency Mono PERC Panels",
      "5kW Hybrid Inverter with Advanced MPPT Tracking",
      "4x Heltron Solar C10 150Ah Tubular Batteries",
      "Zero Switchover Interruption (Runs AC & Fridge)",
      "Smart Mobile App for Real-Time Solar Analytics",
      "25-Year Panel Warranty + 60M Battery Warranty",
    ],
    ctaText: "Book 5kW Hybrid Package",
    ctaLink: "/solar-solutions",
  },
  {
    id: "10kw",
    name: "Commercial & Industrial EPC",
    capacity: "10kW to 250kW+",
    idealFor: "For factories, schools, hospitals & offices",
    effectivePrice: "Custom Turnkey",
    originalPrice: "ROI in 3.2 Years",
    subsidyText: "40% Accelerated Depreciation Tax Shield",
    popular: false,
    monthlySavings: "Slashing corporate power tariffs by 85%",
    features: [
      "Custom 3-Phase Industrial String Inverters",
      "40% Tax Write-Off in Year 1 Under Sec 32",
      "Remote IoT SCADA Cloud Performance Monitoring",
      "HT/LT Transformer Liaisoning & Approvals",
      "Elevated Rooftop Shed Structures Included",
      "Dedicated Enterprise Account Manager & SLA",
    ],
    ctaText: "Request Enterprise Proposal",
    ctaLink: "/commercial-solutions",
  },
];

export default function SolarexPricingPackages() {
  return (
    <section className="py-20 lg:py-28 bg-[#F0F4F9] font-sans">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-[#32C36C] font-bold text-xs sm:text-sm uppercase tracking-widest inline-block">
            Transparent Sizing & Pricing
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#253745] font-display">
            Rooftop Solar <span className="text-[#32C36C]">Packages</span>
          </h2>
          <div className="w-14 h-1 bg-[#32C36C] mx-auto rounded-full" />
          <p className="text-sm sm:text-base text-gray-500 leading-relaxed pt-2">
            No hidden costs. 100% transparent pricing with subsidized bank financing and hassle-free net-metering.
          </p>
        </div>

        {/* 3 Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative bg-white rounded-2xl p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 ${
                pkg.popular
                  ? "border-2 border-[#32C36C] shadow-2xl scale-105 z-10"
                  : "border border-gray-200 solarex-shadow hover:border-gray-300"
              }`}
            >
              {/* Popular Badge */}
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#32C36C] text-white text-[11px] font-extrabold uppercase tracking-widest px-4 py-1.5 rounded-full shadow flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-white" />
                  <span>Most Popular Choice</span>
                </div>
              )}

              {/* Package Header */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#32C36C]">
                    {pkg.capacity}
                  </span>
                  <h3 className="text-2xl font-bold text-[#253745] font-display">
                    {pkg.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {pkg.idealFor}
                  </p>
                </div>

                {/* Price Box */}
                <div className="pt-2 pb-4 border-b border-gray-100">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-black text-[#253745] font-display">
                      {pkg.effectivePrice}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      {pkg.originalPrice}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-emerald-600 mt-1">
                    {pkg.subsidyText}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {pkg.monthlySavings}
                  </p>
                </div>

                {/* Feature Checklist */}
                <div className="space-y-3 pt-2">
                  <p className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Package Inclusions:
                  </p>
                  <ul className="space-y-2.5">
                    {pkg.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs text-gray-600">
                        <Check className="w-4 h-4 text-[#32C36C] shrink-0 mt-0.5" />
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
                      ? "bg-[#32C36C] hover:bg-[#28A75A] text-white shadow-emerald-900/20"
                      : "bg-[#253745] hover:bg-[#1A2A36] text-white"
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
