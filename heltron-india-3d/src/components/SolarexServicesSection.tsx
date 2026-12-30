import Image from "next/image";
import React from "react";
import Link from "next/link";
import { ArrowRight, Sun, Factory, BatteryCharging, Zap, ArrowUpRight } from "lucide-react";

const SERVICES = [
  {
    id: 1,
    tag: "Hadi 100-Bar Spines",
    title: "Tall Tubular Inverter Batteries",
    description: "Flagship 150AH, 200AH, and 220AH Jumbo tall tubular batteries. High-pressure spine casting resisting deep discharge cycles with up to 60-month warranty.",
    image: "/images/products/heltron-tubular-render.jpg",
    icon: BatteryCharging,
    link: "/products",
  },
  {
    id: 2,
    tag: "Pure Sine Wave DSP",
    title: "DSP Microcontroller Inverters",
    description: "Intelligent pure sine wave inverters from 900VA to 5kVA with adaptive battery charging, zero hum, and instant switchover protection for delicate appliances.",
    image: "/images/products/heltron-inverter-1100.jpg",
    icon: Zap,
    link: "/inverters",
  },
  {
    id: 3,
    tag: "High Mileage Cycles",
    title: "E-Ride & Traction Batteries",
    description: "Heavy-duty deep cycle batteries designed specifically for commercial electric rickshaws and industrial material handling with robust vibration resistance.",
    image: "/images/products/heltron-eride-120.jpg",
    icon: Factory,
    link: "/e-ride",
  },
  {
    id: 4,
    tag: "Heavy-Duty Storage",
    title: "Commercial & Solar Energy Storage",
    description: "High-capacity C10 rated tubular battery banks for hospital ICU backups, bank ATMs, telecom towers, and off-grid solar storage installations.",
    image: "/images/corporate/heltron-commercial-ups-room.jpg",
    icon: Sun,
    link: "/commercial-solutions",
  },
];

export default function SolarexServicesSection() {
  return (
    <section className="py-20 lg:py-28 bg-[#F0F4F9] font-sans">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        
        {/* Section Header (Exact Solarex Header Format) */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-[#c51020] font-bold text-xs sm:text-sm uppercase tracking-widest inline-block">
            Our Core Solutions
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#253745] font-display">
            Engineered Power <span className="text-[#E31B23]">Solutions</span>
          </h2>
          <div className="w-14 h-1 bg-[#E31B23] mx-auto rounded-full" />
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed pt-2">
            Manufactured in our automated Nelamangala plant. Providing uninterrupted power backup across homes, commercial clinics, and industrial facilities.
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
                  <Image width={480} height={480}
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  
                  {/* Floating Tag */}
                  <span className="absolute top-4 left-4 bg-white/90 text-[#253745] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded shadow">
                    {service.tag}
                  </span>

                  {/* Circular Icon Overlapping Photo */}
                  <div className="absolute -bottom-5 right-6 w-12 h-12 rounded-full bg-[#E31B23] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 pt-8 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#253745] group-hover:text-[#E31B23] transition-colors font-display">
                      <Link href={service.link}>{service.title}</Link>
                    </h3>
                    <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  {/* Read More / Arrow Action */}
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <Link
                      href={service.link}
                      className="min-h-8 text-xs font-bold text-[#253745] group-hover:text-[#E31B23] transition-colors flex items-center gap-1.5"
                    >
                      <span>Explore Solution</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <div className="w-8 h-8 rounded-full bg-[#F0F4F9] group-hover:bg-[#E31B23] group-hover:text-white text-[#253745] flex items-center justify-center transition-all duration-300">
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
