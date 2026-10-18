import React from "react";
import Link from "next/link";
import { ArrowRight, Sun, Factory, BatteryCharging, Zap, ArrowUpRight } from "lucide-react";

const SERVICES = [
  {
    id: 1,
    tag: "Govt Subsidy 2026",
    title: "Residential Rooftop Solar",
    description: "Custom-sized 1kW to 10kW on-grid solar packages under PM Surya Ghar. Slashing household electricity bills by up to 90% with ₹78,000 direct DBT subsidy.",
    image: "/images/corporate/solar-rooftop-residential.jpg",
    icon: Sun,
    link: "/solar-solutions",
  },
  {
    id: 2,
    tag: "40% Tax Write-Off",
    title: "Commercial & Industrial EPC",
    description: "Turnkey 10kW to 250kW rooftop solar plants for factories, hospitals, and business complexes. Includes end-to-end DISCOM net-metering approvals.",
    image: "/images/corporate/solar-rooftop-commercial.jpg",
    icon: Factory,
    link: "/commercial-solutions",
  },
  {
    id: 3,
    tag: "Hadi 100-Bar Spines",
    title: "Tall Tubular Batteries",
    description: "Flagship 150Ah & 200Ah heavy-duty tall tubular batteries built in Bengaluru. 5+ hours of full backup during peak load shedding with 60-month warranty.",
    image: "/images/corporate/home-inverter-livingroom.jpg",
    icon: BatteryCharging,
    link: "/products/heltron-150ah-tall-tubular",
  },
  {
    id: 4,
    tag: "Zero Switchover Time",
    title: "Pure Sine Wave Hybrid UPS",
    description: "Advanced DSP microcontroller inverters engineered to shield sensitive home appliances and hospital medical equipment from voltage spikes.",
    image: "/images/corporate/datacenter-ups-rack.jpg",
    icon: Zap,
    link: "/products/heltron-inverter-pure-sine-1100va",
  },
];

export default function SolarexServicesSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#F0F4F9] font-sans">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Section Header (Exact Solarex Header Format) */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-[#32C36C] font-bold text-xs sm:text-sm uppercase tracking-widest inline-block">
            Services & Solutions
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#253745] font-display">
            What We <span className="text-[#32C36C]">Offer</span>
          </h2>
          <div className="w-14 h-1 bg-[#32C36C] mx-auto rounded-full" />
          <p className="text-sm sm:text-base text-gray-500 leading-relaxed pt-2">
            Engineered in Bengaluru for enduring Indian climates. From residential rooftop solar to industrial heavy-duty backup power.
          </p>
        </div>

        {/* 4 Service Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.id}
                className="group relative bg-white rounded-xl overflow-hidden solarex-shadow solarex-card-hover border border-gray-100 flex flex-col justify-between"
              >
                {/* Photo Thumbnail */}
                <div className="relative h-52 w-full overflow-hidden bg-gray-900">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Floating Tag */}
                  <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-[#253745] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded shadow">
                    {service.tag}
                  </span>

                  {/* Circular Icon Overlapping Photo */}
                  <div className="absolute -bottom-5 right-6 w-12 h-12 rounded-full bg-[#32C36C] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 pt-8 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#253745] group-hover:text-[#32C36C] transition-colors font-display">
                      <Link href={service.link}>{service.title}</Link>
                    </h3>
                    <p className="text-xs sm:text-[13px] text-gray-500 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  {/* Read More / Arrow Action */}
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <Link
                      href={service.link}
                      className="text-xs font-bold text-[#253745] group-hover:text-[#32C36C] transition-colors flex items-center gap-1.5"
                    >
                      <span>Explore Solution</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <div className="w-8 h-8 rounded-full bg-[#F0F4F9] group-hover:bg-[#32C36C] group-hover:text-white text-[#253745] flex items-center justify-center transition-all duration-300">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
