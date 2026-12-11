import React from "react";
import Link from "next/link";
import { Calculator, BatteryCharging, Truck, CheckCircle2, ArrowRight } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Calculate Load Wattage",
    description: "Input your household or commercial appliances (fans, lights, fridge, AC) to determine required capacity.",
    icon: Calculator,
  },
  {
    step: "02",
    title: "Select Battery Tier",
    description: "Choose 150AH (up to 800W), 200AH (800-1500W), or 220AH Jumbo (1500W+) with Hadi 100-bar spine durability.",
    icon: BatteryCharging,
  },
  {
    step: "03",
    title: "Factory Dispatch",
    description: "Direct dispatch from our automated Nelamangala facility with guaranteed 100% factory formed fresh charge.",
    icon: Truck,
  },
  {
    step: "04",
    title: "Doorstep Setup & Buyback",
    description: "Certified technicians install the battery, test terminal voltages, and provide instant cash credit for old batteries.",
    icon: CheckCircle2,
  },
];

export default function SolarexWorkingProcess() {
  return (
    <section className="py-20 lg:py-28 bg-white font-sans overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-[#E31B23] font-bold text-xs sm:text-sm uppercase tracking-widest inline-block">
            Seamless Setup Journey
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-solarex-dark font-display">
            How It <span className="text-[#E31B23]">Works</span>
          </h2>
          <div className="w-14 h-1 bg-[#E31B23] mx-auto rounded-full" />
          <p className="text-sm sm:text-base text-gray-500 leading-relaxed pt-2">
            A hassle-free 4-step process from wattage load calculation to certified doorstep installation and uninterrupted home lighting.
          </p>
        </div>

        {/* 4 Process Cards with Step Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.step}
                className="group relative bg-solarex-light rounded-xl p-8 text-center space-y-5 solarex-card-hover border border-gray-100"
              >
                {/* Step Circle with Solarex Step Number Badge */}
                <div className="relative mx-auto w-20 h-20 rounded-full bg-white text-[#E31B23] shadow-md flex items-center justify-center group-hover:bg-[#E31B23] group-hover:text-white transition-colors duration-300">
                  <Icon className="w-9 h-9" />
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-solarex-slateDark text-white text-xs font-bold font-mono flex items-center justify-center shadow-sm">
                    {step.step}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-solarex-dark font-display">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-gray-500 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Connector Arrow for Desktop */}
                {idx < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 z-10 text-gray-300">
                    <ArrowRight className="w-6 h-6" />
                  </div>
                )}
              </div>
            );
          })}

        </div>

        {/* Action Button Below Process */}
        <div className="text-center pt-14">
          <Link
            href="/load-calculator"
            className="group inline-flex items-center gap-3 bg-[#E31B23] hover:bg-[#C50014] text-white text-sm font-semibold px-8 py-4 rounded-md transition-all duration-300 shadow-lg shadow-red-950/15 hover:-translate-y-0.5"
          >
            <span>Calculate Your Exact Battery Requirement</span>
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </span>
          </Link>
        </div>

      </div>
    </section>
  );
}
