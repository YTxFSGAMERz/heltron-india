import Image from "next/image";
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
              <Image width={768} height={540} sizes="(max-width: 1024px) 100vw, 45vw"
                src="/images/corporate/nelamangala-automated-assembly.jpg"
                alt="Heltron Automated Battery Assembly Line in Nelamangala"
                className="w-full h-[460px] sm:h-[540px] object-cover hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A2A36]/60 via-transparent to-transparent" />
            </div>

            {/* Overlapping Floating Experience Badge (Solarex Signature) */}
            <div className="absolute -bottom-6 -right-2 sm:bottom-8 sm:-left-8 bg-[#E31B23] text-white p-6 sm:p-8 rounded-xl shadow-2xl border-4 border-white max-w-[220px] sm:max-w-[250px] space-y-1">
              <div className="text-4xl sm:text-5xl font-extrabold tracking-tight font-display">
                25+
              </div>
              <div className="text-sm sm:text-base font-bold leading-snug">
                Years Of Battery <br className="hidden sm:inline" /> Excellence
              </div>
              <p className="text-[11px] text-white font-medium pt-1">
                ISO 9001:2015 Nelamangala Plant
              </p>
            </div>
          </div>

          {/* Right Column: About Content */}
          <div className="lg:col-span-6 space-y-7">
            
            <div className="space-y-3">
              <span className="text-[#c51020] font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-0.5 bg-[#E31B23] inline-block" />
                About Heltron Batteries India
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#253745] font-display leading-[1.18]">
                India&apos;s Heavy-Duty Tubular <span className="text-[#E31B23]">Energy Storage</span> Solutions
              </h2>
            </div>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Heltron Batteries India Pvt. Ltd. is Karnataka&apos;s premier manufacturer of high-durability tubular inverter batteries, UPS power systems, and heavy-duty energy storage. With tubular batteries engineered for extreme Indian grid conditions, we ensure long-lasting power, reliable backup, and a future where homes and businesses never stop moving forward.
            </p>

            {/* Two Key Feature Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              
              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F0F4F9] border border-gray-100">
                <div className="w-12 h-12 rounded-lg bg-white text-[#E31B23] shadow-sm flex items-center justify-center shrink-0">
                  <BatteryCharging className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#253745]">
                    Hadi 100-Bar Spine
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Ultra-dense lead spines resisting internal grid corrosion for 1500+ cycles.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-[#F0F4F9] border border-gray-100">
                <div className="w-12 h-12 rounded-lg bg-white text-[#E31B23] shadow-sm flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#253745]">
                    Ghar Ki Roshni
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Bina Rukavat power with ceramic micro-porous float vent indicators.
                  </p>
                </div>
              </div>

            </div>

            {/* Solarex Button & Factory Certifications */}
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                href="/about-us"
                className="group inline-flex items-center gap-3 bg-[#E31B23] hover:bg-[#C50014] text-white text-sm font-semibold px-7 py-4 rounded-md transition-all duration-300 shadow-lg shadow-red-950/15 hover:-translate-y-0.5"
              >
                <span>Discover Factory & Capabilities</span>
                <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-3.5 h-3.5 text-white" />
                </span>
              </Link>

              <div className="flex items-center gap-3 text-xs text-gray-600 font-medium">
                <ShieldCheck className="w-5 h-5 text-[#E31B23]" />
                <span>BIS Standard IS 13369:1992 Approved</span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
