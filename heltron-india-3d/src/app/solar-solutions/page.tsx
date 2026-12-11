"use client";

import React from "react";
import Link from "next/link";
import { 
  Sun, 
  Zap, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Layers, 
  Award,
  PhoneCall,
  ShoppingBag
} from "lucide-react";
import SolarexPageHeader from "@/components/SolarexPageHeader";
import EnergyFlowSimulator from "@/components/EnergyFlowSimulator";
import SolarSavingsCalculator from "@/components/SolarSavingsCalculator";
import SolarexPricingPackages from "@/components/SolarexPricingPackages";
import SolarexWorkingProcess from "@/components/SolarexWorkingProcess";
import SolarexProjectsSection from "@/components/SolarexProjectsSection";
import SolarexCallToAction from "@/components/SolarexCallToAction";
import { PRODUCTS } from "@/data/products";
import { useCart } from "@/context/CartContext";

export default function SolarSolutionsPage() {
  const { addToCart } = useCart();
  const solarKit = PRODUCTS.find((p) => p.category === "solar_solutions") || PRODUCTS[4];

  return (
    <div className="bg-solarex-light min-h-screen font-sans">
      
      {/* 1. Solarex Banner Header with Breadcrumbs */}
      <SolarexPageHeader
        tagline="PM SURYA GHAR MUFT BIJLI YOJANA 2026"
        title="Rooftop Solar"
        highlight="Energy Solutions"
        titleSuffix="& Subsidy"
        description="Switch to high-efficiency rooftop solar, slash monthly electricity bills by up to 90%, and claim up to ₹78,000 direct bank transfer central government subsidy with turnkey DISCOM net-metering."
        breadcrumbs={[
          { label: "Solar Solutions", href: "/solar-solutions" }
        ]}
        backgroundImage="/images/corporate/solar-rooftop-residential.jpg"
      />

      {/* 2. Solarex Pricing & Packages */}
      <SolarexPricingPackages />

      {/* 3. Interactive PM Surya Ghar Subsidy & Financial ROI Calculator */}
      <section id="solar-calculator" className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10">
        <SolarSavingsCalculator />
      </section>

      {/* 4. Solarex 4-Step Working Process */}
      <SolarexWorkingProcess />

      {/* 5. Real-Time Interactive Hybrid Solar & Inverter Energy Flow Simulator */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10">
        <EnergyFlowSimulator />
      </section>

      {/* 6. Why Heltron C10 Solar Battery Outperforms Ordinary Inverter Batteries */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12">
        <div className="bg-white rounded-2xl p-8 sm:p-12 solarex-shadow border border-gray-100 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31B23]">
              Engineering Superiority
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-solarex-dark font-display">
              Why Solar Demands <span className="text-[#E31B23]">C10 Rated Chemistry</span> (Not C20)
            </h2>
            <div className="w-12 h-1 bg-[#E31B23] mx-auto rounded-full" />
            <p className="text-xs sm:text-sm text-gray-500 pt-2">
              Ordinary home backup batteries are C20 rated (designed to be discharged gently over 20 hours). Solar cycles demand rapid, high-current daytime charging and intense evening discharge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-solarex-light rounded-xl p-6 border border-gray-100 space-y-3 solarex-card-hover">
              <div className="w-12 h-12 rounded-full bg-white text-[#E31B23] shadow-xs flex items-center justify-center font-bold">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-solarex-dark font-display">Rapid C10 Discharge Rating</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Heltron Solar batteries deliver their full rated 150Ah capacity in just 10 hours, safely absorbing high solar charging currents without electrolyte boiling or grid corrosion.
              </p>
            </div>

            <div className="bg-solarex-light rounded-xl p-6 border border-gray-100 space-y-3 solarex-card-hover">
              <div className="w-12 h-12 rounded-full bg-white text-[#E31B23] shadow-xs flex items-center justify-center font-bold">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-solarex-dark font-display">100-Bar Hadi High-Pressure Spines</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Cast under 100 bars of pneumatic pressure to eliminate microscopic voids. Ensures 1500+ daily charge-discharge cycles at 80% Depth of Discharge (DoD).
              </p>
            </div>

            <div className="bg-solarex-light rounded-xl p-6 border border-gray-100 space-y-3 solarex-card-hover">
              <div className="w-12 h-12 rounded-full bg-white text-[#E31B23] shadow-xs flex items-center justify-center font-bold">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-solarex-dark font-display">60-Month Doorstep Guarantee</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Backed by HeltronCare factory-direct technicians from Nelamangala. If your battery drops capacity, we service it at your doorstep within 24-48 hours.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Featured Solar Installations Gallery */}
      <SolarexProjectsSection />

      {/* 8. Full-Width High-Conversion CTA Banner */}
      <SolarexCallToAction />

    </div>
  );
}
