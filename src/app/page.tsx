"use client";

import React from "react";
import LuminousHeroCarousel from "@/components/LuminousHeroCarousel";
import SolarexAboutSection from "@/components/SolarexAboutSection";
import SolarexServicesSection from "@/components/SolarexServicesSection";
import SolarSavingsCalculator from "@/components/SolarSavingsCalculator";
import SolarexWhyChooseUs from "@/components/SolarexWhyChooseUs";
import SolarexWorkingProcess from "@/components/SolarexWorkingProcess";
import SolarexPricingPackages from "@/components/SolarexPricingPackages";
import SolarexProjectsSection from "@/components/SolarexProjectsSection";
import LuminousLoadCalculator from "@/components/LuminousLoadCalculator";
import SpineTechnologyVisualizer from "@/components/SpineTechnologyVisualizer";
import EnergyFlowSimulator from "@/components/EnergyFlowSimulator";
import BatteryExchangeCalculator from "@/components/BatteryExchangeCalculator";
import SolarexTestimonials from "@/components/SolarexTestimonials";
import SolarexCallToAction from "@/components/SolarexCallToAction";

export default function HomePage() {
  return (
    <div className="bg-white w-full">
      {/* 1. Solarex Cinematic Hero Carousel & 3 Overlapping Feature Cards */}
      <LuminousHeroCarousel />

      {/* 2. Solarex 2-Column About Us with Real Engineer Photo & 25+ Years Badge */}
      <SolarexAboutSection />

      {/* 3. Solarex "What We Offer" Services & Solutions 4-Card Photographic Grid */}
      <SolarexServicesSection />

      {/* 4. PM Surya Ghar Muft Bijli Yojana Central DBT Solar Rooftop & ROI Calculator */}
      <SolarSavingsCalculator />

      {/* 5. Solarex "Why Choose Us" Dark Section with 4 Stats Boxes & Nelamangala Plant Aerial */}
      <SolarexWhyChooseUs />

      {/* 6. Solarex "Working Process" 4-Step Journey to Clean Solar Power */}
      <SolarexWorkingProcess />

      {/* 7. Solarex 3-Tier Transparent Solar Rooftop Packages (3kW, 5kW Hybrid, 10kW Commercial) */}
      <SolarexPricingPackages />

      {/* 8. 29-Appliance Interactive Household Load & Battery Sizing Calculator */}
      <LuminousLoadCalculator />

      {/* 9. Solarex Featured Projects & Recent Installations Gallery */}
      <SolarexProjectsSection />

      {/* 10. Real-Time Interactive Hybrid Solar & Inverter Energy Flow Simulator */}
      <EnergyFlowSimulator />

      {/* 11. Hadi 100-Bar Spine Matrix Technology 3D Cutaway & Benchmark */}
      <SpineTechnologyVisualizer />

      {/* 12. Battery Scrap Trade-In Estimator (up to ₹3,600 Discount + EPR Green Certificate) */}
      <BatteryExchangeCalculator />

      {/* 13. Solarex Client Testimonials with 5-Star Badges */}
      <SolarexTestimonials />

      {/* 14. Solarex Call To Action Banner with Direct Call & Drone Survey Booking */}
      <SolarexCallToAction />
    </div>
  );
}
