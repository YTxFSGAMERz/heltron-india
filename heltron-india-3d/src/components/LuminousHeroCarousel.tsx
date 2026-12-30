"use client";

import Image from "next/image";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  BatteryCharging, 
  Zap, 
  ShieldCheck, 
  Sparkles,
  ArrowUpRight, 
  CheckCircle2,
  Award,
  Factory
} from "lucide-react";

interface HeroTier {
  id: number;
  wattageRange: string;
  capacityTag: string;
  recommendedFor: string;
  tagline: string;
  price: string;
  mrp: string;
  warranty: string;
  cycles: string;
  description: string;
  productSlug: string;
  image: string;
  keyFeature: string;
}

const HERO_TIERS: HeroTier[] = [
  {
    id: 1,
    wattageRange: "1500 & ABOVE WATTS",
    capacityTag: "220 AH JUMBO",
    recommendedFor: "Air Conditioners, Heavy Commercial & Clinics",
    tagline: "Unstoppable Power for Heavy Loads",
    price: "₹17,999",
    mrp: "₹33,999",
    warranty: "60 Months",
    cycles: "1,500+ Deep Cycles",
    description: "Heltron 220Ah Jumbo Tall Tubular Battery is engineered for high-surge 1500W+ loads, deep freezers, and extended 8+ hour outages with German Hadi spine die-casting.",
    productSlug: "/products/heltron-220ah-jumbo-tubular",
    image: "/images/products/heltron-tubular-220.jpg",
    keyFeature: "2640 Wh Heavy Reserve • 100-Bar Hadi Spine"
  },
  {
    id: 2,
    wattageRange: "800 – 1500 WATTS",
    capacityTag: "200 AH HEAVY-DUTY",
    recommendedFor: "3-4 BHK Villas, Refrigerator, LED TVs & Office",
    tagline: "India's Best-Selling Heavy Backup",
    price: "₹15,999",
    mrp: "₹29,999",
    warranty: "60 Months",
    cycles: "1,800+ Deep Cycles",
    description: "Built for residences with multiple fans, computers, LED TVs, and refrigeration. Thick positive tubular spines provide extended backup and zero grid-voltage humming.",
    productSlug: "/products/heltron-200ah-tall-tubular",
    image: "/images/products/heltron-tubular-200.jpg",
    keyFeature: "2400 Wh Reserve • Best Seller for 800W–1500W"
  },
  {
    id: 3,
    wattageRange: "UP TO 800 WATTS",
    capacityTag: "150 AH TALL TUBULAR",
    recommendedFor: "2-3 BHK Standard Homes (Fans, Lights, Wi-Fi, TV)",
    tagline: "India's #1 Household Backup Choice",
    price: "₹13,499",
    mrp: "₹23,999",
    warranty: "48-60 Months",
    cycles: "1,500+ Deep Cycles",
    description: "Tested 5.0 hours continuous backup on standard household loads (Fans, Lights, TV, Wi-Fi). Rapid recharge technology replenishes stored energy even during short grid windows.",
    productSlug: "/products/heltron-150ah-tall-tubular",
    image: "/images/products/heltron-tubular-150.jpg",
    keyFeature: "1800 Wh Household Benchmark • Rapid Recharge"
  }
];

export default function LuminousHeroCarousel() {
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % HERO_TIERS.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const tier = HERO_TIERS[currentIdx];

  return (
    <div className="relative w-full overflow-hidden bg-[#0A1118]">
      
      {/* 1. Main Cinematic Hero Stage */}
      <section className="relative w-full min-h-0 lg:min-h-[760px] flex items-center overflow-hidden">
        
        {/* Background Studio Visual Stage */}
        <div className="absolute inset-0 pointer-events-none">
          <Image fill sizes="100vw" loading="eager"
            fetchPriority="high"
            src="/images/hero/heltron-hero-dark-stage.jpg"
            alt="Heltron Cinematic Stage"
            className="w-full h-full object-cover object-center opacity-40"
          />
          {/* Multi-Stop Depth Gradients */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A1118] via-[#0A1118]/85 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1118] via-transparent to-[#0A1118]/70" />
          {/* Subtle Ambient Red Glow */}
          <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-[radial-gradient(closest-side,#e31b2326,transparent)]" />
        </div>

        {/* Hero Content Container */}
        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            
            {/* Left Column: Brand Story, Wattage Selector & CTAs (7 Cols) */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              
              {/* Plant & Quality Badge */}
              <div className="inline-flex items-center gap-2 bg-white/10 px-3 sm:px-3.5 py-1.5 rounded-full border border-white/15 text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-gray-200 max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#E31B23] animate-pulse shrink-0" />
                <span className="truncate">Heavy-Duty Tubular Batteries • Nelamangala Plant</span>
              </div>

              {/* Mobile Native 3-Way Segmented Selector (Zero Clipping, 100% Screen Responsive) */}
              <div className="sm:hidden grid grid-cols-3 gap-1 p-1 bg-white/10 rounded-2xl border border-white/15 w-full">
                {HERO_TIERS.map((t, idx) => {
                  const isCurrent = idx === currentIdx;
                  const shortWattage = idx === 0 ? "1500W+" : idx === 1 ? "800–1500W" : "< 800W";
                  const ahValue = t.capacityTag.split(" ")[0];
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`py-2 px-1 rounded-xl text-center transition-all duration-200 flex flex-col items-center justify-center gap-0.5 ${
                        isCurrent
                          ? "bg-[#E31B23] text-white shadow-md shadow-red-950/50 scale-[1.02]"
                          : "text-gray-300 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span className="text-[11px] font-black leading-tight tracking-tight">{shortWattage}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isCurrent ? "bg-black/25 text-[#FFC107]" : "text-gray-400"
                      }`}>
                        {ahValue}AH
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Desktop/Tablet Wattage Selector Tabs */}
              <div className="hidden sm:flex items-center gap-2 pt-1 overflow-x-auto no-scrollbar pb-1 max-w-full">
                {HERO_TIERS.map((t, idx) => (
                  <button
                    key={t.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-bold transition-all duration-300 flex items-center gap-2 border whitespace-nowrap shrink-0 ${
                      idx === currentIdx
                        ? "bg-[#E31B23] text-white border-[#E31B23] shadow-lg shadow-red-950/40 scale-[1.02]"
                        : "bg-white/5 hover:bg-white/10 text-gray-300 border-white/10 hover:border-white/20"
                    }`}
                  >
                    <span>{t.wattageRange}</span>
                    <span className={`text-[11px] px-1.5 py-0.5 rounded ${
                      idx === currentIdx ? "bg-black/40 text-white font-black" : "text-gray-400"
                    }`}>
                      {t.capacityTag.split(" ")[0]}AH
                    </span>
                  </button>
                ))}
              </div>

              {/* Official Brand Slogan Heading */}
              <div className="space-y-2">
                <h1 className="text-3xl sm:text-5xl lg:text-[60px] font-bold text-white tracking-tight leading-[1.1] font-display">
                  Ghar Ki Roshni, <br className="hidden sm:inline" />
                  <span className="text-[#E31B23]">Bina Rukavat.</span>
                </h1>
                <p className="text-xs sm:text-sm font-semibold tracking-wide uppercase text-[#FFC107]">
                  {tier.tagline} • {tier.recommendedFor}
                </p>
              </div>

              {/* Dynamic Description Paragraph */}
              <p className="text-xs sm:text-base text-gray-300 leading-relaxed font-normal max-w-2xl">
                {tier.description}
              </p>

              {/* Action Buttons (Stacked on mobile, row on tablet/desktop) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                <Link
                  href={tier.productSlug}
                  className="group inline-flex items-center justify-center gap-3 bg-[#E31B23] hover:bg-[#C50014] text-white text-sm sm:text-[15px] font-bold px-7 py-3.5 sm:py-4 rounded-xl transition-all duration-300 shadow-xl shadow-red-950/40 hover:-translate-y-0.5 w-full sm:w-auto text-center"
                >
                  <span>Explore {tier.capacityTag}</span>
                  <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-3.5 h-3.5 text-white" />
                  </span>
                </Link>

                <Link
                  href="/load-calculator"
                  className="group inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white text-white hover:text-[#0A1118] text-sm sm:text-[15px] font-bold px-6 py-3.5 sm:py-4 rounded-xl transition-all duration-300 border border-white/20 hover:-translate-y-0.5 w-full sm:w-auto text-center"
                >
                  <span>29-Appliance Load Sizer</span>
                  <ArrowUpRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </div>

              {/* Quality & Trust Highlights Pill List */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/10 text-xs text-gray-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E31B23] shrink-0" />
                  <span>German Hadi 100-Bar Spine</span>
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E31B23] shrink-0" />
                  <span>100% Doorstep SLA</span>
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#E31B23] shrink-0" />
                  <span>{tier.warranty} Warranty</span>
                </span>
              </div>

            </div>

            {/* Right Column: 3D Product Showcase Card (5 Cols) */}
            <div className="lg:col-span-5 relative flex justify-center">
              
              {/* Product Showcase Card */}
              <div className="relative w-full max-w-[460px] bg-gradient-to-b from-white/10 via-white/5 to-white/[0.02] border border-white/20 rounded-3xl p-4 sm:p-7 shadow-2xl space-y-4 sm:space-y-5">
                
                {/* Top Card Badge & Price Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#FFC107] bg-white/10 px-2.5 py-1 rounded-md inline-block">
                      {tier.wattageRange}
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-white pt-1">
                      {tier.capacityTag}
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className="text-xl sm:text-2xl font-black text-white font-mono block">
                      {tier.price}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      MRP {tier.mrp}
                    </span>
                  </div>
                </div>

                {/* 3D Product Visual with Illuminated Studio Pedestal */}
                <div className="relative w-full h-64 sm:h-72 rounded-2xl bg-[#131D24] border border-white/10 p-3 flex items-center justify-center overflow-hidden group">
                  {/* Subtle Red Ambient Glow */}
                  <div className="absolute inset-0 bg-radial from-[#E31B23]/15 via-transparent to-transparent opacity-80" />
                  
                  {/* Clean Studio Showcase Canvas */}
                  <div className="relative z-10 w-full h-full bg-white rounded-xl p-3 flex items-center justify-center shadow-md overflow-hidden">
                    <Image width={360} height={360} sizes="(max-width: 400px) 70vw, 360px" loading="eager"
                      src={tier.image}
                      alt={tier.capacityTag}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Floating Spec Badge (Bottom Center) */}
                    <div className="absolute bottom-2.5 inset-x-2.5 z-20 bg-[#1A2A36]/95 rounded-lg py-1 px-2 border border-white/10 text-center shadow-sm">
                      <span className="text-[11px] font-bold text-white tracking-wide">
                        ★ {tier.cycles} • 99.99% Electrolytic Lead
                      </span>
                    </div>
                  </div>
                </div>

                {/* Feature & Warranty Highlights Footer */}
                <div className="space-y-3 pt-1">
                  <div className="text-xs text-gray-300 flex items-center justify-between">
                    <span className="text-gray-400">Doorstep Warranty:</span>
                    <strong className="text-white font-bold">{tier.warranty} Replacement</strong>
                  </div>
                  <div className="text-xs text-gray-300 flex items-center justify-between">
                    <span className="text-gray-400">Spine Casting:</span>
                    <strong className="text-white font-bold">German Hadi 100-Bar</strong>
                  </div>

                  {/* Quick Model Selector Pills */}
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {HERO_TIERS.map((t, idx) => (
                      <button
                        key={t.id}
                        onClick={() => setCurrentIdx(idx)}
                        className={`py-2 px-2 rounded-lg text-center transition-all ${
                          idx === currentIdx
                            ? "bg-[#E31B23] text-white font-bold shadow-md"
                            : "bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-medium border border-white/10"
                        }`}
                      >
                        <span className="block text-xs font-bold leading-none">{t.capacityTag.split(" ")[0]}</span>
                        <span className="text-[9px] text-white block pt-0.5">{t.price}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Mobile Slide Indicator Capsules (Centered, native app indicators) */}
          <div className="sm:hidden flex items-center justify-center gap-1.5 pt-6 pb-2">
            {HERO_TIERS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-6 border-y-[9px] border-transparent bg-clip-padding transition-all duration-300 ${
                  idx === currentIdx ? "w-8 bg-[#E31B23]" : "w-6 bg-white/30"
                }`}
              />
            ))}
          </div>

        </div>

        {/* Carousel Prev/Next Arrows (Desktop/Tablet Only) */}
        <div className="hidden sm:flex absolute bottom-6 right-4 sm:right-8 lg:right-12 z-20 items-center gap-3">
          <button
            onClick={() => setCurrentIdx((prev) => (prev - 1 + HERO_TIERS.length) % HERO_TIERS.length)}
            aria-label="Previous Tier"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#E31B23] text-white border border-white/20 flex items-center justify-center transition-all hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="px-3 py-1 bg-black/60 rounded-full text-white text-xs font-mono border border-white/10">
            <span className="font-bold text-[#E31B23]">0{tier.id}</span>
            <span className="text-gray-400"> / 0{HERO_TIERS.length}</span>
          </div>

          <button
            onClick={() => setCurrentIdx((prev) => (prev + 1) % HERO_TIERS.length)}
            aria-label="Next Tier"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#E31B23] text-white border border-white/20 flex items-center justify-center transition-all hover:scale-105"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

      </section>

      {/* 2. 3 Feature Cards Strip */}
      <section className="relative z-30 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 mt-4 sm:-mt-14 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          
          {/* Card 1: 150Ah / 200Ah / 220Ah Tubular Range */}
          <div className="relative bg-white rounded-2xl p-5 sm:p-7 solarex-shadow border-l-4 border-[#E31B23] solarex-card-hover group">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-red-50 text-[#E31B23] group-hover:bg-[#E31B23] group-hover:text-white transition-colors duration-300 flex items-center justify-center shrink-0 shadow-sm">
                <BatteryCharging className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <h2 className="text-base sm:text-lg font-bold text-[#253745] font-display">
                  150Ah, 200Ah &amp; 220Ah
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  Tailored power storage for 800W, 1500W, and 1500W+ household &amp; commercial inverter applications.
                </p>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E31B23] hover:underline pt-1"
                >
                  <span>Explore Wattage Models</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2: German Hadi Spine Matrix */}
          <div className="relative bg-white rounded-2xl p-5 sm:p-7 solarex-shadow border-l-4 border-[#E31B23] solarex-card-hover group">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-red-50 text-[#E31B23] group-hover:bg-[#E31B23] group-hover:text-white transition-colors duration-300 flex items-center justify-center shrink-0 shadow-sm">
                <Zap className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <h2 className="text-base sm:text-lg font-bold text-[#253745] font-display">
                  German Hadi Spine Matrix
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  100-bar high-pressure spine casting for 1800+ deep discharge cycles and exceptional summer heat tolerance.
                </p>
                <Link
                  href="/about-us"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E31B23] hover:underline pt-1"
                >
                  <span>See Nelamangala Engineering</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Card 3: Direct Factory Care */}
          <div className="relative bg-white rounded-2xl p-5 sm:p-7 solarex-shadow border-l-4 border-[#E31B23] solarex-card-hover group">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-red-50 text-[#E31B23] group-hover:bg-[#E31B23] group-hover:text-white transition-colors duration-300 flex items-center justify-center shrink-0 shadow-sm">
                <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="space-y-1.5 sm:space-y-2">
                <h2 className="text-base sm:text-lg font-bold text-[#253745] font-display">
                  Toll-Free 1800-HELTRON
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  Direct factory care with 24-48 hour doorstep replacement SLA and certified battery health diagnostics.
                </p>
                <Link
                  href="/support"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E31B23] hover:underline pt-1"
                >
                  <span>Register Warranty Online</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
