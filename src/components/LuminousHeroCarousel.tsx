"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowRight, 
  Sun, 
  Zap, 
  ShieldCheck, 
  Sparkles,
  Users,
  Cpu,
  Clock,
  ArrowUpRight,
  CheckCircle2
} from "lucide-react";

interface HeroSlide {
  id: number;
  subTitle: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  description: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  backgroundImage: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    subTitle: "Solar & Renewable Energy • PM Surya Ghar 2026",
    titlePrefix: "Best Solar ",
    titleHighlight: "Energy Solutions",
    titleSuffix: " For You",
    description: "Powering homes and commercial enterprises across India with MNRE-approved high-efficiency rooftop solar systems, certified grid net-metering, and up to ₹78,000 direct bank subsidy.",
    primaryCtaText: "Calculate Solar Subsidy",
    primaryCtaLink: "/solar-solutions",
    secondaryCtaText: "Book Free Site Survey",
    secondaryCtaLink: "/contact-us",
    backgroundImage: "/images/corporate/solar-rooftop-residential.jpg",
  },
  {
    id: 2,
    subTitle: "Heavy-Duty Inverter Batteries • Hadi Spine Matrix",
    titlePrefix: "Uninterrupted ",
    titleHighlight: "Power Backup",
    titleSuffix: " When You Need It",
    description: "Engineered in our ISO 9001:2015 Nelamangala factory with 100-bar high-pressure spine casting technology. 5-hour full household backup with zero voltage dips and 60-month warranty.",
    primaryCtaText: "Explore 150Ah & 200Ah Batteries",
    primaryCtaLink: "/products",
    secondaryCtaText: "Use Load Calculator",
    secondaryCtaLink: "/load-calculator",
    backgroundImage: "/images/corporate/home-inverter-livingroom.jpg",
  },
  {
    id: 3,
    subTitle: "Turnkey Commercial & Industrial EPC",
    titlePrefix: "Slash Commercial ",
    titleHighlight: "Power Tariffs",
    titleSuffix: " By Up To 85%",
    description: "Custom-engineered 10kW to 250kW rooftop solar power plants for factories, hospitals, and educational campuses. Unlock 40% accelerated depreciation tax savings.",
    primaryCtaText: "Commercial Solar EPC",
    primaryCtaLink: "/commercial-solutions",
    secondaryCtaText: "Corporate Consultation",
    secondaryCtaLink: "/contact-us",
    backgroundImage: "/images/corporate/solar-rooftop-commercial.jpg",
  },
  {
    id: 4,
    subTitle: "State-of-the-Art Factory • Nelamangala, Bengaluru",
    titlePrefix: "Advanced ",
    titleHighlight: "Automated Manufacturing",
    titleSuffix: " Facility",
    description: "Equipped with automated spine casting, automated acid-filling, CPCB EPR-compliant lead recycling, and rigorous 100% capacity cycle testing before dispatch.",
    primaryCtaText: "Tour Nelamangala Plant",
    primaryCtaLink: "/about-us",
    secondaryCtaText: "Become a Dealership Partner",
    secondaryCtaLink: "/become-a-partner",
    backgroundImage: "/images/corporate/nelamangala-plant-aerial.jpg",
  },
];

export default function LuminousHeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[currentSlide];

  return (
    <div className="relative w-full">
      {/* 1. Main Cinematic Hero Section */}
      <section className="relative w-full min-h-[580px] sm:min-h-[640px] lg:min-h-[720px] flex items-center overflow-hidden bg-[#1A2A36]">
        {/* Photographic Background Images with Fade Transition */}
        {HERO_SLIDES.map((s, idx) => (
          <div
            key={s.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === currentSlide ? "opacity-100 z-0 scale-100" : "opacity-0 -z-10 scale-105 pointer-events-none"
            }`}
          >
            <img
              src={s.backgroundImage}
              alt={s.titlePrefix + s.titleHighlight}
              className="w-full h-full object-cover object-center transition-transform duration-[7000ms] ease-out scale-105"
            />
            {/* Solarex Signature Cinematic Multi-Stage Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A2A36]/95 via-[#1A2A36]/80 to-[#1A2A36]/40" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1A2A36] via-transparent to-black/30" />
          </div>
        ))}

        {/* Hero Content Container */}
        <div className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="max-w-3xl space-y-6">
            
            {/* Tagline / Subtitle Badge */}
            <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/15 text-xs sm:text-[13px] font-bold tracking-wider uppercase text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{slide.subTitle}</span>
            </div>

            {/* Rubik Bold Heading with Solarex Emerald Green Highlight */}
            <h1 className="text-3xl sm:text-5xl lg:text-[58px] font-bold text-white tracking-tight leading-[1.12] drop-shadow-md font-display">
              {slide.titlePrefix}
              <span className="text-[#32C36C]">{slide.titleHighlight}</span>
              {slide.titleSuffix}
            </h1>

            {/* Description Paragraph */}
            <p className="text-sm sm:text-base lg:text-lg text-gray-200 leading-relaxed font-normal max-w-2xl drop-shadow">
              {slide.description}
            </p>

            {/* Solarex Dual Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-3">
              <Link
                href={slide.primaryCtaLink}
                className="group inline-flex items-center gap-3 bg-[#32C36C] hover:bg-[#28A75A] text-white text-sm sm:text-[15px] font-semibold px-7 py-4 rounded-md transition-all duration-300 shadow-xl shadow-emerald-950/20 hover:-translate-y-0.5"
              >
                <span>{slide.primaryCtaText}</span>
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5 text-white" />
                </span>
              </Link>

              <Link
                href={slide.secondaryCtaLink}
                className="group inline-flex items-center gap-2.5 bg-white/10 hover:bg-white text-white hover:text-[#1A2A36] text-sm sm:text-[15px] font-semibold px-7 py-4 rounded-md transition-all duration-300 border border-white/25 backdrop-blur-sm hover:-translate-y-0.5"
              >
                <span>{slide.secondaryCtaText}</span>
                <ArrowUpRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            </div>

            {/* Quality & Trust Highlights Pill List */}
            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-gray-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#32C36C]" />
                <span>MNRE & BIS Certified</span>
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#32C36C]" />
                <span>₹78,000 Govt Subsidy</span>
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#32C36C]" />
                <span>60-Month Warranty</span>
              </span>
            </div>

          </div>
        </div>

        {/* Solarex Slide Navigation Controls (Bottom Right) */}
        <div className="absolute bottom-10 right-4 sm:right-8 lg:right-12 z-20 flex items-center gap-3">
          <button
            onClick={() => setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            aria-label="Previous Slide"
            className="w-11 h-11 rounded-full bg-white/10 hover:bg-[#32C36C] text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="px-3 py-1 bg-black/40 backdrop-blur-md rounded-full text-white text-xs font-mono border border-white/10">
            <span className="font-bold text-[#32C36C]">0{slide.id}</span>
            <span className="text-gray-400"> / 0{HERO_SLIDES.length}</span>
          </div>

          <button
            onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Next Slide"
            className="w-11 h-11 rounded-full bg-white/10 hover:bg-[#32C36C] text-white border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-105"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom Slide Indicator Lines */}
        <div className="absolute bottom-10 left-4 sm:left-8 lg:left-12 z-20 flex gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${s.id}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentSlide ? "w-10 bg-[#32C36C]" : "w-3 bg-white/30 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Solarex Signature 3 Overlapping Feature Cards */}
      <section className="relative z-30 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 -mt-10 sm:-mt-14 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Trained Workers / Engineers */}
          <div className="relative bg-white rounded-lg p-7 solarex-shadow border-l-4 border-[#32C36C] solarex-card-hover group">
            <div className="flex items-start gap-5">
              <div className="w-14 h-14 rounded-full bg-[#E8F8F0] text-[#32C36C] group-hover:bg-[#32C36C] group-hover:text-white transition-colors duration-300 flex items-center justify-center shrink-0">
                <Users className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-lg font-bold text-[#253745] font-display">
                  Certified Engineers
                </h4>
                <p className="text-xs sm:text-[13px] text-gray-500 leading-relaxed">
                  Over 120+ MNRE & DISCOM certified solar EPC engineers and technician teams across Karnataka and India.
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Quality Material / Hadi Spines (Featured Active Card) */}
          <div className="relative bg-white rounded-lg p-7 solarex-shadow border-l-4 border-[#32C36C] solarex-card-hover group">
            <div className="flex items-start gap-5">
              <div className="w-14 h-14 rounded-full bg-[#E8F8F0] text-[#32C36C] group-hover:bg-[#32C36C] group-hover:text-white transition-colors duration-300 flex items-center justify-center shrink-0">
                <Cpu className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-lg font-bold text-[#253745] font-display">
                  Premium Materials
                </h4>
                <p className="text-xs sm:text-[13px] text-gray-500 leading-relaxed">
                  Hadi 100-bar spine casting matrix for batteries and Tier-1 Bifacial Mono PERC solar modules with 25-year performance guarantee.
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: 24/7 Awesome Support */}
          <div className="relative bg-white rounded-lg p-7 solarex-shadow border-l-4 border-[#32C36C] solarex-card-hover group">
            <div className="flex items-start gap-5">
              <div className="w-14 h-14 rounded-full bg-[#E8F8F0] text-[#32C36C] group-hover:bg-[#32C36C] group-hover:text-white transition-colors duration-300 flex items-center justify-center shrink-0">
                <Clock className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-lg font-bold text-[#253745] font-display">
                  Awesome 24x7 Support
                </h4>
                <p className="text-xs sm:text-[13px] text-gray-500 leading-relaxed">
                  Direct factory helpline +91 79753 19194 with 48-hour on-site doorstep warranty fulfillment and zero service hassle.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
