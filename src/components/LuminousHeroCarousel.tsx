"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight, Sun, Zap, ShieldCheck, Sparkles } from "lucide-react";

interface HeroSlide {
  id: number;
  badge: string;
  title: string;
  subtitle: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  backgroundImage: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    badge: "INDIA'S LEADING POWER BACKUP & SOLAR COMPANY",
    title: "India’s Premier Power Backup And Solar Energy Fulfilment Company",
    subtitle: "Powering over 1 Million homes, institutions, and businesses with high-efficiency rooftop solar systems, heavy-duty tubular batteries, and pure sine wave inverters.",
    primaryCtaText: "Explore Solar Solutions",
    primaryCtaLink: "/solar-solutions",
    secondaryCtaText: "Explore Energy Solutions",
    secondaryCtaLink: "/products",
    backgroundImage: "/images/hero/hero-solar-rooftop.svg",
  },
  {
    id: 2,
    badge: "FLAGSHIP INVERTER BATTERY",
    title: "Heltron 150Ah Tall Tubular Battery: 5-Hour Uninterrupted Backup",
    subtitle: "Engineered in Bengaluru with heavy spine matrix technology. Runs your entire household (Fan, TV, Refrigerator, LED lights) with zero power dips during long load-shedding.",
    primaryCtaText: "View 150Ah Flagship Battery",
    primaryCtaLink: "/products/heltron-150ah-tall-tubular",
    secondaryCtaText: "Use 29-Appliance Load Calculator",
    secondaryCtaLink: "/load-calculator",
    backgroundImage: "/images/hero/hero-home-backup.svg",
  },
  {
    id: 3,
    badge: "PM SURYA GHAR MUFT BIJLI YOJANA",
    title: "Get Up To ₹78,000 Central Government Solar Subsidy",
    subtitle: "Slash electricity bills to zero with Heltron Rooftop Solar kits. Complete doorstep feasibility survey, net-metering approval, and certified installation across Karnataka & India.",
    primaryCtaText: "Calculate Solar Subsidy",
    primaryCtaLink: "/solar-solutions",
    secondaryCtaText: "Book Free Site Survey",
    secondaryCtaLink: "tel:+917975319194",
    backgroundImage: "/images/hero/hero-surya-ghar.svg",
  },
  {
    id: 4,
    badge: "B2B DEALERSHIP INVITATION 2026",
    title: "Partner With Heltron: Up To 35% Dealer Gross Margins",
    subtitle: "Join India's fastest-growing power backup and solar distribution network. Zero security deposit, direct factory dispatch from Nelamangala within 48 hours, and 100% on-site warranty settlement.",
    primaryCtaText: "Apply for Dealership",
    primaryCtaLink: "/become-a-partner",
    secondaryCtaText: "Speak with Channel Desk",
    secondaryCtaLink: "tel:+917975319194",
    backgroundImage: "/images/hero/hero-nelamangala-plant.svg",
  },
];

export default function LuminousHeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[currentSlide];

  return (
    <section className="relative w-full h-[540px] sm:h-[620px] lg:h-[680px] overflow-hidden bg-black font-sans">
      
      {/* Background Image with Darkened Gradient Overlay (Exact Luminous Hero Atmosphere) */}
      <div className="absolute inset-0 transition-opacity duration-1000 ease-in-out">
        <img
          src={slide.backgroundImage}
          alt={slide.title}
          className="w-full h-full object-cover object-center scale-105 animate-in fade-in zoom-in-105 duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />
      </div>

      {/* Hero Content Container (Exact Luminous typography and button styles) */}
      <div className="relative z-10 max-w-[1440px] mx-auto h-full px-6 sm:px-12 flex flex-col justify-center">
        <div className="max-w-3xl space-y-5 text-white">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md text-white text-[10.5px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-white/20">
            <Sparkles className="w-3 h-3 text-heltron-gold" />
            <span>{slide.badge}</span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-tight leading-[1.12] font-display text-white drop-shadow-sm">
            {slide.title}
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-gray-200 leading-relaxed max-w-2xl font-normal drop-shadow">
            {slide.subtitle}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={slide.primaryCtaLink}
              className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs sm:text-sm font-semibold px-6 py-3.5 rounded-md transition shadow-lg shadow-heltron-red/30 flex items-center gap-2"
            >
              <span>{slide.primaryCtaText}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href={slide.secondaryCtaLink}
              className="bg-white/90 hover:bg-white text-gray-900 text-xs sm:text-sm font-semibold px-6 py-3.5 rounded-md transition border border-gray-200 shadow-sm"
            >
              {slide.secondaryCtaText}
            </Link>
          </div>

        </div>
      </div>

      {/* Luminous-style Slide Navigation Controls (Bottom Right Pagination) */}
      <div className="absolute bottom-8 right-6 sm:right-12 z-20 flex items-center gap-4 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-white text-xs font-mono">
        <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          className="p-1 hover:text-heltron-red transition"
          title="Previous Slide"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="font-bold">
          0{slide.id} <span className="text-gray-400 font-normal">/ 0{HERO_SLIDES.length}</span>
        </span>

        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="p-1 hover:text-heltron-red transition"
          title="Next Slide"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Slide Indicators Strip */}
      <div className="absolute bottom-8 left-6 sm:left-12 z-20 flex gap-2">
        {HERO_SLIDES.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => setCurrentSlide(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentSlide ? "w-8 bg-heltron-red" : "w-2 bg-white/40 hover:bg-white/70"
            }`}
          />
        ))}
      </div>

    </section>
  );
}
