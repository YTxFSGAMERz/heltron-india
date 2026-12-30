import Image from "next/image";
import React from "react";
import Link from "next/link";
import { PhoneCall, ArrowRight, ShieldCheck, Battery, Zap } from "lucide-react";

export default function SolarexCallToAction() {
  return (
    <section className="relative py-20 lg:py-24 bg-[#1A2A36] text-white font-sans overflow-hidden">
      
      {/* Background Photograph with Dark Vignette */}
      <div className="absolute inset-0 z-0">
        <Image width={1440} height={1440}
          src="/images/corporate/nelamangala-automated-assembly.jpg"
          alt="Heltron Automated Battery Manufacturing Plant Nelamangala"
          className="w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A2A36] via-[#1A2A36]/95 to-[#1A2A36]/80" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 text-center space-y-8">
        
        <div className="inline-flex items-center gap-2 bg-[#E31B23]/20 text-[#FFC107] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border border-[#E31B23]/40">
          <Zap className="w-3.5 h-3.5 text-[#FFC107]" />
          <span>India&apos;s Heavy-Duty Tubular Battery Network</span>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-5xl lg:text-[50px] font-bold text-white font-display leading-[1.15]">
            Ghar ki Roshni, <span className="text-[#E31B23]">Bina Rukavat.</span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-gray-300 leading-relaxed max-w-2xl mx-auto">
            We&apos;re committed to transforming the way India stores energy. With heavy-duty tall tubular batteries, we ensure long-lasting power, reliable backup, and a future where homes and businesses never stop moving forward.
          </p>
        </div>

        {/* Dual Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-5 pt-2 max-w-xl mx-auto">
          <a
            href="tel:18004358766"
            className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#E31B23] hover:bg-[#C50014] text-white text-sm sm:text-base font-bold px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl transition-all duration-300 shadow-xl shadow-red-950/40 hover:-translate-y-0.5 text-center"
          >
            <PhoneCall className="w-4 h-4 shrink-0" />
            <span>Call Toll-Free: 1800-HELTRON</span>
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-1 transition-transform shrink-0">
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </span>
          </a>

          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white text-white hover:text-[#1A2A36] text-sm sm:text-base font-bold px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl transition-all duration-300 border border-white/25 hover:-translate-y-0.5 text-center"
          >
            <span>Explore 150Ah, 200Ah &amp; 220Ah Tubulars</span>
          </Link>
        </div>

        {/* Trust Badges Bar */}
        <div className="pt-6 sm:pt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-gray-400">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E31B23]" />
            <span>German Hadi High-Pressure Casting</span>
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E31B23]" />
            <span>Nelamangala Factory Direct Dispatch</span>
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E31B23]" />
            <span>100% Doorstep Replacement Guarantee</span>
          </span>
        </div>

      </div>
    </section>
  );
}
