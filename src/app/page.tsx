"use client";

import React from "react";
import LuminousHeroCarousel from "@/components/LuminousHeroCarousel";
import LuminousSolutionSwitcher from "@/components/LuminousSolutionSwitcher";
import EnergyFlowSimulator from "@/components/EnergyFlowSimulator";
import LuminousLoadCalculator from "@/components/LuminousLoadCalculator";
import SolarSavingsCalculator from "@/components/SolarSavingsCalculator";
import SpineTechnologyVisualizer from "@/components/SpineTechnologyVisualizer";
import BatteryExchangeCalculator from "@/components/BatteryExchangeCalculator";
import LuminousBrandSections from "@/components/LuminousBrandSections";

export default function HomePage() {
  return (
    <div className="bg-white w-full">
      {/* 1. Edge-to-Edge Hero Photographic Carousel */}
      <LuminousHeroCarousel />

      {/* 2. Solutions & Business Verticals Switcher */}
      <LuminousSolutionSwitcher />

      {/* 3. Real-Time Interactive Hybrid Solar & Inverter Energy Flow Simulator */}
      <EnergyFlowSimulator />

      {/* 4. 29-Appliance Interactive Load Calculator */}
      <LuminousLoadCalculator />

      {/* 5. PM Surya Ghar Muft Bijli Yojana Central DBT Solar Rooftop & ROI Calculator */}
      <SolarSavingsCalculator />

      {/* 6. Hadi 100-Bar Spine Matrix Technology 3D Cutaway & Benchmark */}
      <SpineTechnologyVisualizer />

      {/* 7. Old Battery Scrap Trade-In Estimator (up to ₹3,600 Discount + EPR Green Certificate) */}
      <BatteryExchangeCalculator />

      {/* 8. Brand Sections: What Sets Us Apart, Nelamangala Plant, Dealership & Press Releases */}
      <LuminousBrandSections />
    </div>
  );
}
