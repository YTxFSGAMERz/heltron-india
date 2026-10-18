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
    <section className="bg-[#1A2A36] text-white font-sans py-20 lg:py-28 relative overflow-hidden">
      
      {/* Decorative Solarex Background Ambient Lights */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#32C36C]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#0048A8]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 relative z-10 space-y-16">
        
        {/* 1. Solarex 4-Box Counter Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-md flex items-center gap-4 hover:border-[#32C36C]/50 transition-colors">
            <div className="w-14 h-14 rounded-full bg-[#32C36C] text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-950/40">
              <Zap className="w-7 h-7" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                1,500+
              </div>
              <div className="text-xs text-gray-300 font-medium">
                Rooftops Commissioned
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-md flex items-center gap-4 hover:border-[#32C36C]/50 transition-colors">
            <div className="w-14 h-14 rounded-full bg-[#32C36C] text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-950/40">
              <PiggyBank className="w-7 h-7" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                ₹78,000
              </div>
              <div className="text-xs text-gray-300 font-medium">
                Direct DBT Subsidy
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-md flex items-center gap-4 hover:border-[#32C36C]/50 transition-colors">
            <div className="w-14 h-14 rounded-full bg-[#32C36C] text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-950/40">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                1,00,000+
              </div>
              <div className="text-xs text-gray-300 font-medium">
                Units Manufactured
              </div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-6 backdrop-blur-md flex items-center gap-4 hover:border-[#32C36C]/50 transition-colors">
            <div className="w-14 h-14 rounded-full bg-[#32C36C] text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-950/40">
              <ShieldCheck className="w-7 h-7" />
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
              <span className="text-[#32C36C] font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-0.5 bg-[#32C36C] inline-block" />
                Why Choose Us
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold text-white font-display leading-[1.18]">
                Energize Your Future <span className="text-[#32C36C]">With Guaranteed</span> Reliability
              </h2>
              <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
                We combine German Hadi 100-bar spine casting technology with turnkey solar EPC infrastructure, guaranteeing zero breakdown during Karnataka&apos;s peak summer load-shedding.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="flex items-start gap-4 p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition">
                <div className="w-12 h-12 rounded-lg bg-[#32C36C]/20 text-[#32C36C] flex items-center justify-center shrink-0">
                  <PiggyBank className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white font-display">
                    Save Your Money
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Cut monthly power bills by 90% and lock in 25 years of free solar energy.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition">
                <div className="w-12 h-12 rounded-lg bg-[#32C36C]/20 text-[#32C36C] flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white font-display">
                    Consult & Planning
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Certified solar engineers conduct free 3D drone shadow analysis on your roof.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition">
                <div className="w-12 h-12 rounded-lg bg-[#32C36C]/20 text-[#32C36C] flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white font-display">
                    Doorstep Support
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    HeltronCare guaranteed 48-hour response across Bengaluru and tier-2 districts.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition">
                <div className="w-12 h-12 rounded-lg bg-[#32C36C]/20 text-[#32C36C] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-white font-display">
                    Certified Engineers
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    100% DISCOM net-metering liaisoning with BESCOM, MESCOM, and GESCOM.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Right: Plant Aerial Visual with Play Button */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10 group">
              <img
                src="/images/corporate/nelamangala-plant-aerial.jpg"
                alt="Heltron Nelamangala Battery Manufacturing Plant"
                className="w-full h-[400px] sm:h-[480px] object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A2A36]/90 via-black/40 to-transparent" />

              {/* Pulsing Play Button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <Link
                  href="/about-us"
                  className="relative w-20 h-20 rounded-full bg-[#32C36C] text-white flex items-center justify-center shadow-2xl transition hover:scale-110"
                >
                  <span className="absolute -inset-2 rounded-full bg-[#32C36C]/40 animate-ping" />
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
