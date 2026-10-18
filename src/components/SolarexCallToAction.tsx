import React from "react";
import Link from "next/link";
import { PhoneCall, ArrowRight, ShieldCheck, Sun } from "lucide-react";

export default function SolarexCallToAction() {
  return (
    <section className="relative py-20 lg:py-24 bg-[#1A2A36] text-white font-sans overflow-hidden">
      
      {/* Background Photograph with Dark Vignette */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/corporate/solar-rooftop-commercial.jpg"
          alt="Heltron Solar Infrastructure"
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A2A36] via-[#1A2A36]/95 to-[#1A2A36]/80" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 text-center space-y-8">
        
        <div className="inline-flex items-center gap-2 bg-[#32C36C]/20 text-[#32C36C] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border border-[#32C36C]/30">
          <Sun className="w-3.5 h-3.5 text-[#32C36C]" />
          <span>Unlock Central Govt Subsidy 2026</span>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-5xl lg:text-[52px] font-bold text-white font-display leading-[1.14]">
            Energize Your Home & Enterprise <span className="text-[#32C36C]">With Solar Power</span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-gray-300 leading-relaxed max-w-2xl mx-auto">
            Speak directly with our senior renewable energy engineers in Bengaluru. Get your doorstep drone survey scheduled and lock in ₹78,000 direct bank transfer subsidy.
          </p>
        </div>

        {/* Dual Actions */}
        <div className="flex flex-wrap items-center justify-center gap-5 pt-2">
          <a
            href="tel:+917975319194"
            className="group inline-flex items-center gap-3 bg-[#32C36C] hover:bg-[#28A75A] text-white text-sm sm:text-base font-semibold px-8 py-4 rounded-md transition-all duration-300 shadow-xl shadow-emerald-950/40 hover:-translate-y-0.5"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Call +91 79753 19194</span>
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </span>
          </a>

          <Link
            href="/solar-solutions"
            className="inline-flex items-center gap-2.5 bg-white/10 hover:bg-white text-white hover:text-[#1A2A36] text-sm sm:text-base font-semibold px-8 py-4 rounded-md transition-all duration-300 border border-white/25 backdrop-blur-sm hover:-translate-y-0.5"
          >
            <span>Book Free Drone Site Survey</span>
          </Link>
        </div>

        {/* Trust Badges Bar */}
        <div className="pt-8 flex flex-wrap items-center justify-center gap-8 text-xs text-gray-400">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#32C36C]" />
            <span>100% DISCOM Net-Metering Compliance</span>
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#32C36C]" />
            <span>Nelamangala Factory Direct Dispatch</span>
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#32C36C]" />
            <span>Doorstep Warranty Support</span>
          </span>
        </div>

      </div>
    </section>
  );
}
