"use client";

import Image from "next/image";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Zap, ExternalLink } from "lucide-react";

const PROJECTS = [
  {
    id: 1,
    title: "220AH Jumbo Hospital ICU Power Bank",
    category: "Commercial UPS",
    location: "Super Speciality Hospital, Mysuru",
    capacity: "20x 220AH Jumbo Banks",
    metric: "Zero Outage Tolerant",
    image: "/images/corporate/datacenter-ups-rack.jpg",
  },
  {
    id: 2,
    title: "150AH Residential Inverter Setup",
    category: "Residential Backup",
    location: "Sadashivanagar, Bengaluru",
    capacity: "150AH Tall Tubular",
    metric: "6+ Hours Continuous Backup",
    image: "/images/corporate/home-inverter-livingroom.jpg",
  },
  {
    id: 3,
    title: "Nelamangala Automated Robotics Plant",
    category: "Manufacturing",
    location: "Nelamangala, Bengaluru Rural",
    capacity: "100-Bar Hadi Spine Plant",
    metric: "ISO 9001:2015 Facility",
    image: "/images/corporate/nelamangala-automated-assembly.jpg",
  },
  {
    id: 4,
    title: "200AH Diagnostic Lab Power Protection",
    category: "Commercial UPS",
    location: "Indiranagar, Bengaluru",
    capacity: "4x 200AH Heavy-Duty",
    metric: "Shields Delicate Analyzers",
    image: "/images/corporate/heltron-commercial-ups-room.jpg",
  },
];

export default function SolarexProjectsSection() {
  const [activeTab, setActiveTab] = useState("All");

  const filteredProjects = activeTab === "All" 
    ? PROJECTS 
    : PROJECTS.filter(p => p.category === activeTab);

  return (
    <section className="py-20 lg:py-28 bg-white font-sans overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-12">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <span className="text-[#E31B23] font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2">
              <span className="w-6 h-0.5 bg-[#E31B23] inline-block" />
              Field Deployments
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#253745] font-display">
              Proven Power <span className="text-[#E31B23]">Installations</span>
            </h2>
            <p className="text-sm text-gray-500 max-w-xl">
              Powering over 10,00,000 Indian households, retail businesses, and hospitals with unbroken backup energy.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 bg-[#F0F4F9] p-1.5 rounded-lg border border-gray-200">
            {["All", "Residential Backup", "Commercial UPS", "Manufacturing"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${
                  activeTab === tab
                    ? "bg-[#E31B23] text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="group relative rounded-xl overflow-hidden bg-gray-900 shadow-md hover:shadow-2xl transition-all duration-500 flex flex-col justify-between min-h-[380px]"
            >
              {/* Background Photo */}
              <Image width={640} height={640}
                src={project.image}
                alt={project.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A2A36] via-[#1A2A36]/40 to-transparent" />

              {/* Top Category Badge */}
              <div className="relative z-10 p-5 flex items-center justify-between">
                <span className="bg-[#E31B23] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded shadow">
                  {project.category}
                </span>
                <span className="text-[11px] font-bold text-white bg-black/40 px-2.5 py-1 rounded border border-white/20">
                  {project.capacity}
                </span>
              </div>

              {/* Bottom Card Content */}
              <div className="relative z-10 p-5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs text-red-300 font-medium">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{project.location}</span>
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-[#E31B23] transition-colors font-display">
                  {project.title}
                </h3>

                <div className="pt-2 flex items-center justify-between border-t border-white/15 text-xs text-gray-200">
                  <span>Performance: {project.metric}</span>
                  <div className="w-7 h-7 rounded-full bg-white/20 group-hover:bg-[#E31B23] group-hover:text-white flex items-center justify-center transition-colors">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
