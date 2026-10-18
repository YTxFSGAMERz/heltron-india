import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Zap, ExternalLink } from "lucide-react";

const PROJECTS = [
  {
    id: 1,
    title: "50kW Industrial Rooftop EPC",
    category: "Commercial",
    location: "KIADB Industrial Area, Nelamangala",
    capacity: "50 kW On-Grid",
    annualSavings: "₹6,80,000 / year",
    image: "/images/corporate/solar-rooftop-commercial.jpg",
  },
  {
    id: 2,
    title: "3kW Residential PM Surya Ghar",
    category: "Residential",
    location: "Sadashivanagar, Bengaluru",
    capacity: "3 kW System",
    annualSavings: "₹38,400 / year",
    image: "/images/corporate/solar-rooftop-residential.jpg",
  },
  {
    id: 3,
    title: "Nelamangala Battery Manufacturing Plant",
    category: "Manufacturing",
    location: "Nelamangala, Bengaluru Rural",
    capacity: "100-Bar Hadi Spine Plant",
    annualSavings: "Automated Assembly Line",
    image: "/images/corporate/factory-automated-line.jpg",
  },
  {
    id: 4,
    title: "20kW Healthcare Emergency Backup",
    category: "Healthcare",
    location: "Super Speciality Hospital, Mysuru",
    capacity: "20 kW Hybrid + Storage",
    annualSavings: "Zero Outage Risk",
    image: "/images/corporate/datacenter-ups-rack.jpg",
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
            <span className="text-[#32C36C] font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2">
              <span className="w-6 h-0.5 bg-[#32C36C] inline-block" />
              Featured Projects
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#253745] font-display">
              Our Recent <span className="text-[#32C36C]">Installations</span>
            </h2>
            <p className="text-sm text-gray-500 max-w-xl">
              Over 1,500 commissioned solar rooftops and industrial battery installations across Karnataka and India.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-2 bg-[#F0F4F9] p-1.5 rounded-lg border border-gray-200">
            {["All", "Residential", "Commercial", "Healthcare"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${
                  activeTab === tab
                    ? "bg-[#32C36C] text-white shadow-sm"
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
              <img
                src={project.image}
                alt={project.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A2A36] via-[#1A2A36]/40 to-transparent" />

              {/* Top Category Badge */}
              <div className="relative z-10 p-5 flex items-center justify-between">
                <span className="bg-[#32C36C] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded shadow">
                  {project.category}
                </span>
                <span className="text-[11px] font-bold text-white bg-black/40 backdrop-blur-md px-2.5 py-1 rounded border border-white/20">
                  {project.capacity}
                </span>
              </div>

              {/* Bottom Card Content */}
              <div className="relative z-10 p-5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs text-emerald-300 font-medium">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{project.location}</span>
                </div>

                <h3 className="text-base font-bold text-white group-hover:text-[#32C36C] transition-colors font-display">
                  {project.title}
                </h3>

                <div className="pt-2 flex items-center justify-between border-t border-white/15 text-xs text-gray-200">
                  <span>Savings: {project.annualSavings}</span>
                  <div className="w-7 h-7 rounded-full bg-white/20 group-hover:bg-[#32C36C] group-hover:text-white flex items-center justify-center transition-colors">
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
