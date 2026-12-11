"use client";

import React, { useState } from "react";
import { MapPin, Phone, Search, Clock, ShieldCheck, Navigation } from "lucide-react";
import { DEALERS } from "@/data/dealers";
import SolarexPageHeader from "@/components/SolarexPageHeader";
import SolarexCallToAction from "@/components/SolarexCallToAction";

export default function StoreLocatorPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"all" | "dealer" | "service_center">("all");

  const filteredDealers = DEALERS.filter((d) => {
    const matchesSearch = 
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.state.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.pincode.includes(searchTerm);
    
    const matchesType = 
      filterType === "all" || 
      d.type === filterType || 
      d.type === "both";

    return matchesSearch && matchesType;
  });

  return (
    <div className="bg-solarex-light min-h-screen font-sans pb-16">
      
      {/* Solarex Photographic Page Header */}
      <SolarexPageHeader
        tagline="PAN-INDIA RETAIL & SERVICE NETWORK"
        title="Find an Authorized"
        highlight="Experience Center"
        description="Locate verified Hetron dealers, battery health check centers, warranty replacement hubs, and solar advisors near you."
        breadcrumbs={[{ label: "Store Locator" }]}
        backgroundImage="/images/corporate/nelamangala-plant-aerial.jpg"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-8">
        
        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 solarex-shadow border border-gray-100 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by City, Pincode (e.g. 562130), or State..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-[#E31B23]/20 focus:border-[#E31B23] text-sm"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {[
              { id: "all", label: "All Hubs" },
              { id: "dealer", label: "Dealers" },
              { id: "service_center", label: "Service Centers" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  filterType === f.id
                    ? "bg-solarex-slateDark text-white shadow-xs"
                    : "bg-solarex-light text-gray-700 hover:bg-gray-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Store Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDealers.map((d) => (
            <div
              key={d.id}
              className="bg-white rounded-2xl p-6 solarex-shadow hover:border-[#E31B23]/40 border border-gray-100 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-sm bg-[#E31B23]/10 text-[#E31B23] border border-[#E31B23]/20">
                    {d.type === "both" ? "Sales & Service Hub" : d.type === "dealer" ? "Authorized Dealer" : "Service Center"}
                  </span>
                  <span className="text-xs font-mono font-bold text-gray-400">PIN: {d.pincode}</span>
                </div>

                <h3 className="text-base font-bold text-gray-900 leading-snug">{d.name}</h3>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E31B23] shrink-0 mt-0.5" />
                  <span>{d.address}, {d.city}, {d.state}</span>
                </p>

                <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>{d.timing}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#E31B23]" />
                    <span>{d.services.join(" • ")}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 pt-4 border-t border-gray-100 flex gap-2">
                <a
                  href={`tel:${d.phone.replace(/\s+/g, "")}`}
                  className="flex-1 bg-[#E31B23] hover:bg-[#C50014] text-white text-xs font-bold py-2.5 rounded-xl transition text-center flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call {d.phone}</span>
                </a>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(`${d.name} ${d.address} ${d.city}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 bg-solarex-slateDark hover:bg-black text-white rounded-xl flex items-center justify-center transition"
                  title="Directions"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#E31B23]" />
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Solarex Call To Action Banner */}
      <div className="mt-16">
        <SolarexCallToAction />
      </div>
    </div>
  );
}
