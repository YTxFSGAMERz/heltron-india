import React from "react";
import Link from "next/link";
import { Calculator, MapPin, FileCheck, CheckCircle2, ArrowRight } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Calculate & Select",
    description: "Input your monthly electricity bill to calculate optimal 3kW to 10kW rooftop solar capacity and subsidy.",
    icon: Calculator,
  },
  {
    step: "02",
    title: "Free Drone Survey",
    description: "Certified engineers visit your premises within 48h for 3D satellite shadow profiling and roof feasibility testing.",
    icon: MapPin,
  },
  {
    step: "03",
    title: "Subsidy & Net-Metering",
    description: "We handle 100% paperwork with DISCOM and Central Govt for ₹78,000 direct bank transfer subsidy.",
    icon: FileCheck,
  },
  {
    step: "04",
    title: "Turnkey Installation",
    description: "1-day rapid installation with Tier-1 Mono PERC modules, bi-directional net meter, and 25-year performance warranty.",
    icon: CheckCircle2,
  },
];

export default function SolarexWorkingProcess() {
  return (
    <section className="py-20 lg:py-28 bg-white font-sans overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-[#32C36C] font-bold text-xs sm:text-sm uppercase tracking-widest inline-block">
            Working Process
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#253745] font-display">
            How It <span className="text-[#32C36C]">Works</span>
          </h2>
          <div className="w-14 h-1 bg-[#32C36C] mx-auto rounded-full" />
          <p className="text-sm sm:text-base text-gray-500 leading-relaxed pt-2">
            A seamless 4-step journey from high electricity bills to clean, independent solar power.
          </p>
        </div>

        {/* 4 Process Cards with Step Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.step}
                className="group relative bg-[#F0F4F9] rounded-xl p-8 text-center space-y-5 solarex-card-hover border border-gray-100"
              >
                {/* Step Circle with Solarex Step Number Badge */}
                <div className="relative mx-auto w-20 h-20 rounded-full bg-white text-[#32C36C] shadow-md flex items-center justify-center group-hover:bg-[#32C36C] group-hover:text-white transition-colors duration-300">
                  <Icon className="w-9 h-9" />
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#253745] text-white text-xs font-bold font-mono flex items-center justify-center shadow">
                    {step.step}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-[#253745] font-display">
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
            href="/solar-solutions"
            className="group inline-flex items-center gap-3 bg-[#32C36C] hover:bg-[#28A75A] text-white text-sm font-semibold px-8 py-4 rounded-md transition-all duration-300 shadow-lg shadow-emerald-950/15 hover:-translate-y-0.5"
          >
            <span>Start With A Free Rooftop Survey</span>
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </span>
          </Link>
        </div>

      </div>
    </section>
  );
}
