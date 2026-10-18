import React from "react";
import Link from "next/link";
import { ArrowRight, Sun, BatteryCharging, ShieldCheck, Award } from "lucide-react";

export default function SolarexAboutSection() {
  return (
    <section className="py-20 lg:py-28 bg-white font-sans overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Photograph with Overlapping Experience Badge */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
              <img
                src="/images/corporate/engineer-quality-testing.jpg"
                alt="Heltron Solar & Battery Engineers"
                className="w-full h-[460px] sm:h-[540px] object-cover hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A2A36]/60 via-transparent to-transparent" />
            </div>

            {/* Overlapping Floating Experience Badge (Solarex Signature) */}
            <div className="absolute -bottom-6 -right-2 sm:bottom-8 sm:-left-8 bg-[#32C36C] text-white p-6 sm:p-8 rounded-xl shadow-2xl border-4 border-white max-w-[220px] sm:max-w-[250px] space-y-1">
              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight font-display">
                25+
              </div>
              <div className="text-sm sm:text-base font-bold leading-snug">
                Years Of Industry <br className="hidden sm:inline" /> Excellence
              </div>
              <p className="text-[11px] text-emerald-100 font-medium pt-1">
                ISO 9001:2015 Nelamangala Plant
              </p>
            </div>
          </div>

          {/* Right Column: About Content */}
          <div className="lg:col-span-6 space-y-7">
            
            <div className="space-y-3">
              <span className="text-[#32C36C] font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-0.5 bg-[#32C36C] inline-block" />
                About Heltron India
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#253745] font-display leading-[1.18]">
                We Provide Advanced Solar <span className="text-[#32C36C]">Energy Solutions</span> For India
              </h2>
            </div>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Heltron Batteries India Pvt. Ltd. is Karnataka&apos;s leading manufacturer of high-durability tubular inverter batteries and end-to-end rooftop solar power plants. Operating from our automated facility in Nelamangala, Bengaluru, we power over 1 million homes, retail centers, and industrial factories with zero-compromise reliability.
            </p>

            {/* Two Key Feature Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F0F4F9] border border-gray-100">
                <div className="w-12 h-12 rounded-lg bg-white text-[#32C36C] shadow-sm flex items-center justify-center shrink-0">
                  <Sun className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[#253745]">
                    High-Yield Solar
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Tier-1 Mono PERC panels slashing power tariffs by up to 90%.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F0F4F9] border border-gray-100">
                <div className="w-12 h-12 rounded-lg bg-white text-[#32C36C] shadow-sm flex items-center justify-center shrink-0">
                  <BatteryCharging className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[#253745]">
                    Hadi 100-Bar Spine
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Heavy-duty tall tubular backup with 60-month warranty.
                  </p>
                </div>
              </div>

            </div>

            {/* Solarex Button & Factory Certifications */}
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                href="/about-us"
                className="group inline-flex items-center gap-3 bg-[#32C36C] hover:bg-[#28A75A] text-white text-sm font-semibold px-7 py-4 rounded-md transition-all duration-300 shadow-lg shadow-emerald-950/15 hover:-translate-y-0.5"
              >
                <span>Discover Factory & Capabilities</span>
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5 text-white" />
                </span>
              </Link>

              <div className="flex items-center gap-3 text-xs text-gray-600 font-medium">
                <ShieldCheck className="w-5 h-5 text-[#32C36C]" />
                <span>BIS Standard IS 13369:1992 Approved</span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
