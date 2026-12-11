import React from "react";
import Link from "next/link";
import { ArrowRight, Sun, Zap, Building, Factory, ShieldCheck } from "lucide-react";

export default function LuminousSolutionSwitcher() {
  return (
    <section className="py-16 bg-white font-sans">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-16">
        
        {/* Section 1: 50/50 Dual Major Solution Cards (Exact Luminous Visual Hierarchy) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Card 1: Solar Solutions */}
          <div className="group relative rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col justify-between min-h-[440px] bg-gray-900">
            <img
              src="/images/solutions/solutions-solar.svg"
              alt="Heltron Solar Solutions"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/40 to-transparent" />
            
            <div className="relative z-10 p-8">
              <span className="inline-block bg-heltron-gold text-gray-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-sm">
                Sustainable Power
              </span>
            </div>

            <div className="relative z-10 p-8 space-y-3">
              <h3 className="text-2xl sm:text-3xl font-black text-white font-display">
                Solar Solutions
              </h3>
              <p className="text-xs sm:text-sm text-gray-200 leading-relaxed max-w-md">
                Generate your own clean electricity. Get up to ₹78,000 Central Government subsidy with Heltron Rooftop Solar systems and C10 deep-cycle storage batteries.
              </p>
              <div className="pt-2">
                <Link
                  href="/solar-solutions"
                  className="inline-flex items-center gap-2 text-xs font-bold text-white bg-heltron-red hover:bg-heltron-red-hover px-5 py-2.5 rounded-md transition shadow-sm"
                >
                  <span>Explore Solar Solutions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2: Energy Solutions */}
          <div className="group relative rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col justify-between min-h-[440px] bg-gray-900">
            <img
              src="/images/solutions/solutions-energy.svg"
              alt="Heltron Energy Solutions"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/40 to-transparent" />
            
            <div className="relative z-10 p-8">
              <span className="inline-block bg-heltron-red text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-sm">
                Heavy-Duty Backup
              </span>
            </div>

            <div className="relative z-10 p-8 space-y-3">
              <h3 className="text-2xl sm:text-3xl font-black text-white font-display">
                Energy Solutions
              </h3>
              <p className="text-xs sm:text-sm text-gray-200 leading-relaxed max-w-md">
                Industry-tested tall tubular batteries and pure sine wave inverters engineered in Bengaluru to endure erratic Indian voltage fluctuations and deliver 5+ hours of backup.
              </p>
              <div className="pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 text-xs font-bold text-white bg-[#0052CC] hover:bg-[#0747A6] px-5 py-2.5 rounded-md transition shadow-sm"
                >
                  <span>Explore Energy Solutions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

        </div>

        {/* Section 2: "Your One-Stop Energy Solution" (Exact Luminous Heading & B2B Cards with Images) */}
        <div className="space-y-8 pt-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
              Your One-Stop Energy Solution
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              End-to-end solar EPC and robust industrial power backup tailored for homes, retail establishments, and industrial enterprises.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Card 1: Solar Solution For Business */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-lg transition space-y-4">
              <div className="h-48 w-full overflow-hidden bg-gray-900">
                <img
                  src="/images/solutions/b2b-solar.svg"
                  alt="Solar Solution for Business"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6 sm:p-8 space-y-4 pt-0">
                <h3 className="text-xl font-bold text-gray-900">
                  Solar Solution For Business
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Slash operating expenses and meet ESG targets with custom turnkey rooftop installations (10kW to 250kW+). Accelerated depreciation and tax benefits with guaranteed ROI within 3–4 years.
                </p>
                <ul className="text-xs text-gray-700 space-y-2 pt-2 border-t border-gray-200">
                  <li className="flex items-center gap-2">✓ Tier-1 Mono PERC Bifacial Solar Modules</li>
                  <li className="flex items-center gap-2">✓ Certified Net-metering & DISCOM approvals</li>
                  <li className="flex items-center gap-2">✓ 25-Year Performance Warranty & O&M Support</li>
                </ul>
                <div className="pt-2">
                  <Link
                    href="/solar-solutions"
                    className="text-xs font-bold text-[#0052CC] hover:text-heltron-red hover:underline flex items-center gap-1.5"
                  >
                    <span>Request Commercial Solar Consultation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Card 2: Energy Solution For Business */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-lg transition space-y-4">
              <div className="h-48 w-full overflow-hidden bg-gray-900">
                <img
                  src="/images/solutions/b2b-energy.svg"
                  alt="Energy Solution for Business"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6 sm:p-8 space-y-4 pt-0">
                <h3 className="text-xl font-bold text-gray-900">
                  Energy Solution For Business
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Heavy-duty commercial pure sine wave UPS systems (3.5kVA – 10kVA) and 200Ah deep-discharge tubular battery banks engineered for server rooms, medical diagnostics, and petrol pumps.
                </p>
                <ul className="text-xs text-gray-700 space-y-2 pt-2 border-t border-gray-200">
                  <li className="flex items-center gap-2">✓ Zero changeover delay (&lt;10ms) for IT equipment</li>
                  <li className="flex items-center gap-2">✓ Microcontroller DSP Pure Sine Wave architecture</li>
                  <li className="flex items-center gap-2">✓ Direct Nelamangala manufacturing priority service</li>
                </ul>
                <div className="pt-2">
                  <Link
                    href="/inverters"
                    className="text-xs font-bold text-[#0052CC] hover:text-heltron-red hover:underline flex items-center gap-1.5"
                  >
                    <span>Explore High-Capacity Inverters & UPS</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
