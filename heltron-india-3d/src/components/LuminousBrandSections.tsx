import React from "react";
import Link from "next/link";
import { 
  Award, 
  ShieldCheck, 
  Factory, 
  Truck, 
  ArrowRight, 
  Newspaper, 
  TrendingUp, 
  Users, 
  ExternalLink,
  MapPin,
  CheckCircle2,
  Sparkles
} from "lucide-react";

export default function LuminousBrandSections() {
  return (
    <div className="space-y-24 font-sans pb-16">
      
      {/* 1. "What Sets Us Apart" & Official Government / ISO Quality Badges */}
      <section className="bg-white py-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-heltron-red">
              Certified Standards
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
              What Sets Us Apart
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Precision engineering, uncompromising quality standards, and deep customer commitment driving India&apos;s clean energy future.
            </p>
          </div>

          {/* 4 Core Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#FAFBFD] p-6 rounded-2xl border border-gray-100 hover:border-gray-300 transition space-y-3">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-heltron-red flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Product Quality & Innovation</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Automated high-pressure spine matrix casting with 99.98% pure lead oxide ensuring 1800 Wh energy density and 1500+ deep discharge cycles.
              </p>
            </div>

            <div className="bg-[#FAFBFD] p-6 rounded-2xl border border-gray-100 hover:border-gray-300 transition space-y-3">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0052CC] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Customer Centricity</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                #HeltronCare guarantees 100% doorstep warranty service. Our certified mobile technicians handle in-home inspection and zero-hassle replacements.
              </p>
            </div>

            <div className="bg-[#FAFBFD] p-6 rounded-2xl border border-gray-100 hover:border-gray-300 transition space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Factory className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Advanced Manufacturing</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                State-of-the-art Nelamangala plant spanning 100,000+ sq. ft. equipped with robotic assembly lines and automated acid-filling temperature control.
              </p>
            </div>

            <div className="bg-[#FAFBFD] p-6 rounded-2xl border border-gray-100 hover:border-gray-300 transition space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Pan-India Fulfillment</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Direct factory dispatch within 24–48 hours across Karnataka and major Indian logistics hubs with zero damage transit packaging.
              </p>
            </div>
          </div>

          {/* 6 Official Quality Certifications Image Strip */}
          <div className="pt-6 border-t border-gray-100 space-y-6">
            <h4 className="text-xs font-black uppercase tracking-wider text-center text-gray-400">
              Government Standards &amp; Quality Certifications
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { img: "/images/badges/badge-iso.svg", title: "ISO 9001:2015", desc: "Quality Certified" },
                { img: "/images/badges/badge-bis.svg", title: "BIS IS 13369", desc: "Indian Standard" },
                { img: "/images/badges/badge-mnre.svg", title: "MNRE Approved", desc: "Solar EPC Govt" },
                { img: "/images/badges/badge-makeinindia.svg", title: "Make in India", desc: "Nelamangala Plant" },
                { img: "/images/badges/badge-c10.svg", title: "C10 Solar Rated", desc: "1500+ Cycles" },
                { img: "/images/badges/badge-epr.svg", title: "CPCB EPR", desc: "Eco Lead Recycled" },
              ].map((badge, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-gray-200/80 p-3 flex flex-col items-center text-center shadow-xs hover:shadow-md transition">
                  <img src={badge.img} alt={badge.title} className="w-16 h-16 object-contain mb-2" />
                  <span className="text-[11px] font-black text-gray-900">{badge.title}</span>
                  <span className="text-[9px] text-gray-500">{badge.desc}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 2. Real Customer Installations Showcase ("Heltron Across Karnataka & India") */}
      <section className="bg-[#FAFBFD] py-16 border-y border-gray-200/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-heltron-red">
                Verified Deployments
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-gray-900 font-display mt-1">
                Heltron In Action: Live Rooftop &amp; Backup Sites
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Explore real residential, commercial, and healthcare installations operating with zero downtime.
              </p>
            </div>
            <Link
              href="/solar-solutions"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0052CC] hover:text-heltron-red transition shrink-0"
            >
              <span>Explore All Solar Blueprints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                img: "/images/installations/install-indiranagar.svg",
                city: "Indiranagar, Bengaluru",
                type: "5kW Hybrid Rooftop Solar",
                detail: "4-BHK Luxury Villa with 48V C10 Solar Battery Bank. 100% zero monthly electricity bills.",
              },
              {
                img: "/images/installations/install-whitefield.svg",
                city: "Whitefield, Bengaluru",
                type: "150Ah Tubular + 1100VA UPS",
                detail: "High-rise apartment unit. Uninterrupted power for Work-From-Home setup, Wi-Fi, and refrigerator.",
              },
              {
                img: "/images/installations/install-jayanagar.svg",
                city: "Jayanagar, Bengaluru",
                type: "3.5kVA Heavy Commercial UPS",
                detail: "Cardiology & ultrasound clinic. Zero changeover delay (<10ms) safeguarding medical diagnostics.",
              },
              {
                img: "/images/installations/install-nelamangala.svg",
                city: "Nelamangala Industrial Area",
                type: "25kW Turnkey Industrial Solar",
                detail: "Manufacturing warehouse shed. High-efficiency Bifacial PV modules with DISCOM net-metering.",
              },
              {
                img: "/images/installations/install-mysuru.svg",
                city: "Gokulam, Mysuru",
                type: "3kW PM Surya Ghar Yojana",
                detail: "Residential bungalow. Direct ₹78,000 Central subsidy received with fast DISCOM net-meter approval.",
              },
              {
                img: "/images/installations/install-hassan.svg",
                city: "Agricultural Estate, Hassan",
                type: "200Ah Inverter Backup System",
                detail: "Coffee processing & estate bungalow backup during frequent rural monsoon grid load shedding.",
              },
            ].map((inst, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl overflow-hidden border border-gray-200/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="h-52 w-full overflow-hidden bg-gray-900 relative">
                    <img
                      src={inst.img}
                      alt={inst.city}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-white flex items-center gap-1.5 border border-white/20">
                      <MapPin className="w-3 h-3 text-heltron-red" />
                      <span>{inst.city}</span>
                    </div>
                  </div>
                  <div className="p-6 space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-sm border border-emerald-200 inline-block">
                      {inst.type}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900">
                      {inst.city} Installation
                    </h3>
                    <p className="text-xs text-gray-500 leading-relaxed">
                      {inst.detail}
                    </p>
                  </div>
                </div>
                <div className="p-6 pt-0 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-gray-600 mt-2">
                  <div className="flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified Operational</span>
                  </div>
                  <Link href="/solar-solutions" className="text-heltron-red hover:underline text-[11px]">
                    View Case Study →
                  </Link>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 3. Nelamangala Mega-Factory Visual Tour (4-Step Advanced Production) */}
      <section className="bg-white py-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-heltron-red">
              100,000 Sq. Ft. Manufacturing Plant
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
              Nelamangala Mega-Factory Tour
            </h2>
            <p className="text-xs sm:text-sm text-gray-500">
              Take an inside look at our automated robotics, Hadi 100-bar spine casting, and computerized acid recirculation facilities in Bengaluru.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                img: "/images/factory/factory-hadi.svg",
                step: "01",
                title: "Hadi 100-Bar Casting",
                desc: "High-pressure molten lead injection creating void-free spines that resist corrosion for 5+ years.",
              },
              {
                img: "/images/factory/factory-gauntlet.svg",
                step: "02",
                title: "Automated Gauntlet Packing",
                desc: "Woven polyester tubes filled with dense active material oxide, eliminating plate shedding.",
              },
              {
                img: "/images/factory/factory-acid.svg",
                step: "03",
                title: "Acid Formation Baths",
                desc: "Computerized electrolyte recirculation tanks ensuring uniform specific gravity and zero thermal runaway.",
              },
              {
                img: "/images/factory/factory-testing.svg",
                step: "04",
                title: "Quality Endurance Lab",
                desc: "High-rate discharge and extreme vibration shake tests guaranteeing transit safety across India.",
              },
            ].map((fac, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-gray-200/80 overflow-hidden shadow-xs hover:shadow-lg transition space-y-4">
                <div className="h-44 w-full overflow-hidden bg-gray-950">
                  <img src={fac.img} alt={fac.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-5 pt-0 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black bg-heltron-red text-white px-2 py-0.5 rounded-sm">
                      STEP {fac.step}
                    </span>
                    <h3 className="text-xs font-bold text-gray-900">{fac.title}</h3>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {fac.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 4. "Partner With Heltron" Dealership Opportunity Banner */}
      <section className="bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="bg-linear-to-r from-gray-900 via-[#0B1B3D] to-gray-900 rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
            <div className="space-y-3 max-w-2xl text-center md:text-left">
              <span className="inline-block bg-heltron-gold text-gray-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-sm">
                Dealership Opportunity 2026
              </span>
              <h3 className="text-2xl sm:text-3xl font-black font-display">
                Partner With Heltron: Up to 35% Dealer Gross Margins
              </h3>
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                Expand your retail business with India&apos;s highest dealer margins. Enjoy zero security deposit, factory-direct inventory replenishment from Nelamangala within 48 hours, and dedicated regional support.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/become-a-partner"
                className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs sm:text-sm font-semibold px-6 py-3.5 rounded-md transition shadow-md text-center"
              >
                Apply for Dealership
              </Link>
              <a
                href="tel:+917975319194"
                className="bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold px-6 py-3.5 rounded-md transition border border-white/20 text-center"
              >
                Call: +91 79753 19194
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. "Heltron In The News" Media Releases */}
      <section className="bg-white py-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
                Heltron In The News
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Latest media releases, industry updates, and green energy innovations.
              </p>
            </div>
            <Link
              href="/support"
              className="text-xs font-bold text-[#0052CC] hover:underline flex items-center gap-1"
            >
              <span>View All News</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-200/80 flex flex-col justify-between hover:shadow-md transition">
              <div className="aspect-video bg-gray-900 overflow-hidden">
                <img
                  src="/images/installations/install-mysuru.svg"
                  alt="News 1"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-5 space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Solar Innovations</span>
                <h4 className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug">
                  Heltron Accelerates Karnataka Rooftop Solar Adoption Under PM Surya Ghar Yojana
                </h4>
                <p className="text-[11px] text-gray-500 line-clamp-2">
                  Heltron Solar commissions over 5,000 residential rooftop systems across Bengaluru and Mysuru.
                </p>
              </div>
              <div className="px-5 pb-5">
                <span className="text-[10px] font-bold text-[#0052CC] hover:underline">Read Article →</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden border border-gray-200/80 flex flex-col justify-between hover:shadow-md transition">
              <div className="aspect-video bg-gray-900 overflow-hidden">
                <img
                  src="/images/factory/factory-hadi.svg"
                  alt="News 2"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-5 space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Manufacturing</span>
                <h4 className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug">
                  Heltron Inaugurates Expanded Automated Plant in Nelamangala Industrial Corridor
                </h4>
                <p className="text-[11px] text-gray-500 line-clamp-2">
                  New robotic spine matrix casting lines double monthly tubular battery output to meet rising summer demand.
                </p>
              </div>
              <div className="px-5 pb-5">
                <span className="text-[10px] font-bold text-[#0052CC] hover:underline">Read Article →</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden border border-gray-200/80 flex flex-col justify-between hover:shadow-md transition">
              <div className="aspect-video bg-gray-900 overflow-hidden">
                <img
                  src="/images/technology/spine-cutaway-diagram.svg"
                  alt="News 3"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-5 space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Product Review</span>
                <h4 className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug">
                  Benchmark Test: How Heltron 150Ah Delivers Continuous 5-Hour Household Backup
                </h4>
                <p className="text-[11px] text-gray-500 line-clamp-2">
                  Independent testing validates Heltron&apos;s low antimony alloy against high ambient temperatures.
                </p>
              </div>
              <div className="px-5 pb-5">
                <span className="text-[10px] font-bold text-[#0052CC] hover:underline">Read Article →</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden border border-gray-200/80 flex flex-col justify-between hover:shadow-md transition">
              <div className="aspect-video bg-gray-900 overflow-hidden">
                <img
                  src="/images/hero/hero-nelamangala-plant.svg"
                  alt="News 4"
                  className="w-full h-full object-cover hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-5 space-y-2">
                <span className="text-[10px] text-gray-400 font-bold uppercase">Distribution</span>
                <h4 className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug">
                  Heltron Onboards 150+ Authorized Retail Partners Across South India
                </h4>
                <p className="text-[11px] text-gray-500 line-clamp-2">
                  Dealerships praise direct Nelamangala factory logistics and rapid doorstep customer replacement.
                </p>
              </div>
              <div className="px-5 pb-5">
                <span className="text-[10px] font-bold text-[#0052CC] hover:underline">Read Article →</span>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
