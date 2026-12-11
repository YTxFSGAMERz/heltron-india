import React from "react";
import Link from "next/link";
import { 
  PiggyBank, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  Play, 
  Award, 
  Users, 
  Zap, 
  CheckCircle2,
  Building2
} from "lucide-react";

export default function SolarexWhyChooseUs() {
  return (
    <section className="bg-solarex-slateDark text-white font-sans py-20 lg:py-28 relative overflow-hidden">
      
      {/* Decorative Solarex Background Ambient Lights */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#E31B23]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-heltron-blue/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 relative z-10 space-y-16">
        
        {/* 1. Solarex 4-Box Counter Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-6 backdrop-blur-md flex items-center gap-3.5 sm:gap-4 hover:border-[#E31B23]/50 transition-colors">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#E31B23] text-white flex items-center justify-center shrink-0 shadow-lg shadow-red-950/40">
              <Zap className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                10,00,000+
              </div>
              <div className="text-xs text-gray-300 font-medium">
                Homes & Clinics Powered
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-6 backdrop-blur-md flex items-center gap-3.5 sm:gap-4 hover:border-[#E31B23]/50 transition-colors">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#E31B23] text-white flex items-center justify-center shrink-0 shadow-lg shadow-red-950/40">
              <Award className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                1,500+
              </div>
              <div className="text-xs text-gray-300 font-medium">
                Deep Discharge Cycles
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-6 backdrop-blur-md flex items-center gap-3.5 sm:gap-4 hover:border-[#E31B23]/50 transition-colors">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#E31B23] text-white flex items-center justify-center shrink-0 shadow-lg shadow-red-950/40">
              <Building2 className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                25+ Years
              </div>
              <div className="text-xs text-gray-300 font-medium">
                Manufacturing Legacy
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-6 backdrop-blur-md flex items-center gap-3.5 sm:gap-4 hover:border-[#E31B23]/50 transition-colors">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#E31B23] text-white flex items-center justify-center shrink-0 shadow-lg shadow-red-950/40">
              <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                60 Months
              </div>
              <div className="text-xs text-gray-300 font-medium">
                Warranty Guarantee
              </div>
            </div>
          </div>

        </div>

        {/* 2. Why Choose Us Content & Plant Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left: 4 Features */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <span className="text-[#E31B23] font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-0.5 bg-[#E31B23] inline-block" />
                Why Choose Heltron
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-white font-display leading-[1.18]">
                Heavy-Duty Engineering <span className="text-[#E31B23]">Guaranteed Power</span> Backup
              </h2>
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
                We combine German Hadi 100-bar spine casting technology with ultra-pure lead alloy grids, guaranteeing uninterrupted power backup during peak summer power cuts. Ghar ki Roshni, Bina Rukavat.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="flex items-start gap-4 p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition">
                <div className="w-12 h-12 rounded-lg bg-[#E31B23]/20 text-[#E31B23] flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white font-display">
                    Hadi 100-Bar Casting
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    High-pressure spine casting eliminates void pores and delivers unmatched corrosion resilience.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition">
                <div className="w-12 h-12 rounded-lg bg-[#E31B23]/20 text-[#E31B23] flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white font-display">
                    Ceramic Float Indicators
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Micro-porous ceramic filter vent plugs prevent acid fumes while monitoring electrolyte effortlessly.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition">
                <div className="w-12 h-12 rounded-lg bg-[#E31B23]/20 text-[#E31B23] flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white font-display">
                    Doorstep HeltronCare
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Guaranteed 48-hour service resolution across Bengaluru and tier-2 Karnataka districts.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition">
                <div className="w-12 h-12 rounded-lg bg-[#E31B23]/20 text-[#E31B23] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white font-display">
                    BIS IS 13369:1992
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Fully certified heavy-duty stationary battery manufacturing meeting stringent national standards.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Right: Plant Aerial Visual with Play Button */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10 group">
              <img
                src="/images/technology/heltron-hadi-spine-cutaway.jpg"
                alt="Heltron German Hadi 100-Bar Spine Internal Cutaway Engineering"
                className="w-full h-[400px] sm:h-[480px] object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#1A2A36]/90 via-black/40 to-transparent" />

              {/* Pulsing Play Button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <Link
                  href="/about-us"
                  className="relative w-20 h-20 rounded-full bg-[#E31B23] text-white flex items-center justify-center shadow-2xl transition hover:scale-110"
                >
                  <span className="absolute -inset-2 rounded-full bg-[#E31B23]/40 animate-ping" />
                  <Play className="w-8 h-8 fill-white ml-1" />
                </Link>
              </div>

              {/* Plant Info Pill */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-black/60 backdrop-blur-md border border-white/15">
                <h5 className="text-sm font-bold text-white font-display">
                  Nelamangala Manufacturing Facility
                </h5>
                <p className="text-xs text-gray-300">
                  KIADB Industrial Area, Bengaluru Rural • ISO 9001:2015 & BIS Certified
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
