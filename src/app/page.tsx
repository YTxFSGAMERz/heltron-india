"use client";

import React from "react";
import MobileStoryShortcuts from "@/components/MobileStoryShortcuts";
import LuminousHeroCarousel from "@/components/LuminousHeroCarousel";
import SolarexAboutSection from "@/components/SolarexAboutSection";
import SolarexPricingPackages from "@/components/SolarexPricingPackages";
import SolarexServicesSection from "@/components/SolarexServicesSection";
import LuminousLoadCalculator from "@/components/LuminousLoadCalculator";
import SpineTechnologyVisualizer from "@/components/SpineTechnologyVisualizer";
import BatteryExchangeCalculator from "@/components/BatteryExchangeCalculator";
import SolarexWhyChooseUs from "@/components/SolarexWhyChooseUs";
import SolarexWorkingProcess from "@/components/SolarexWorkingProcess";
import SolarexProjectsSection from "@/components/SolarexProjectsSection";
import SolarexTestimonials from "@/components/SolarexTestimonials";
import SolarexCallToAction from "@/components/SolarexCallToAction";

export default function HomePage() {
  return (
    <div className="bg-white w-full">
      {/* Mobile App Quick-Action Stories Strip */}
      <MobileStoryShortcuts />

      {/* 1. Solarex Cinematic Hero Carousel & 3 Overlapping Battery Feature Cards */}
      <LuminousHeroCarousel />

      {/* 2. Solarex 2-Column About Us with Real Engineer Photo & 25+ Years Battery Badge */}
      <SolarexAboutSection />

      {/* 3. Official Heltron 3-Tier Battery Wattage Sizing (150AH, 200AH, 220AH Jumbo) */}
      <SolarexPricingPackages />

      {/* 4. Solarex "What We Offer" Core Battery & Power Solutions Photographic Grid */}
      <SolarexServicesSection />

      {/* 5. 29-Appliance Interactive Household Load & Battery Sizing Calculator */}
      <LuminousLoadCalculator />

      {/* 6. Hadi 100-Bar Spine Matrix Technology 3D Cutaway & Benchmark */}
      <SpineTechnologyVisualizer />

      {/* 7. Battery Scrap Trade-In Estimator (Instant Cash Credit + Doorstep Pickup) */}
      <BatteryExchangeCalculator />

      {/* 8. Solarex "Why Choose Us" Dark Section with 4 Stats Boxes & Nelamangala Plant Aerial */}
      <SolarexWhyChooseUs />

      {/* 9. Solarex "Working Process" 4-Step Setup & Delivery Journey */}
      <SolarexWorkingProcess />

      {/* 10. Solarex Featured Deployments & Real Field Installations */}
      <SolarexProjectsSection />

      {/* 11. Solarex Client Testimonials with 5-Star Badges */}
      <SolarexTestimonials />

      {/* 12. Solarex Call To Action Banner: "Ghar ki Roshni, Bina Rukavat." */}
      <SolarexCallToAction />
    </div>
  );
}
