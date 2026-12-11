"use client";

import React from "react";
import SolarexPageHeader from "@/components/SolarexPageHeader";
import LuminousLoadCalculator from "@/components/LuminousLoadCalculator";
import SolarexWhyChooseUs from "@/components/SolarexWhyChooseUs";
import SolarexCallToAction from "@/components/SolarexCallToAction";

export default function LoadCalculatorPage() {
  return (
    <div className="bg-solarex-light min-h-screen font-sans">
      {/* 1. Solarex Banner Header with Breadcrumbs */}
      <SolarexPageHeader
        tagline="SMART SIZING ENGINE • 29 APPLIANCES"
        title="Interactive Household"
        highlight="Load & Battery Calculator"
        description="Select your household appliances to instantly calculate your peak wattage, required pure sine wave inverter VA capacity, and exact backup hours."
        breadcrumbs={[
          { label: "Load Calculator", href: "/load-calculator" }
        ]}
        backgroundImage="/images/corporate/home-inverter-livingroom.jpg"
      />

      {/* 2. Interactive Calculator Tool Container */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12">
        <LuminousLoadCalculator />
      </section>

      {/* 3. Solarex Why Choose Us Metrics & Factory */}
      <SolarexWhyChooseUs />

      {/* 4. Full-Width CTA Banner */}
      <SolarexCallToAction />
    </div>
  );
}
