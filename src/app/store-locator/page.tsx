"use client";

import React, { useState } from "react";
import { MapPin, Phone, Search, Clock, ShieldCheck, Navigation } from "lucide-react";
import { DEALERS } from "@/data/dealers";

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
    <div className="bg-heltron-surface min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-heltron-blue/10 text-heltron-blue text-xs font-bold uppercase tracking-wider mb-3">
            <MapPin className="w-3.5 h-3.5" />
            <span>Pan-India Network</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-heltron-charcoal font-display tracking-tight">
            Find an Authorized Heltron Experience Center
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600">
            Locate verified Heltron dealers, battery health check centers, warranty replacement hubs, and solar advisors near you.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 mb-8 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by City, Pincode (e.g. 562130), or State..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-heltron-red/20 focus:border-heltron-red text-sm"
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
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  filterType === f.id
                    ? "bg-heltron-charcoal text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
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
              className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md border border-gray-200 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-heltron-blue/10 text-heltron-blue">
                    {d.type === "both" ? "Sales & Service Hub" : d.type === "dealer" ? "Authorized Dealer" : "Service Center"}
                  </span>
                  <span className="text-xs font-mono font-bold text-gray-400">PIN: {d.pincode}</span>
                </div>

                <h3 className="text-base font-bold text-gray-900 leading-snug">{d.name}</h3>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-heltron-red shrink-0 mt-0.5" />
                  <span>{d.address}, {d.city}, {d.state}</span>
                </p>

                <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>{d.timing}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
                    <span>{d.services.join(" • ")}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 pt-4 border-t border-gray-100 flex gap-2">
                <a
                  href={`tel:${d.phone.replace(/\s+/g, "")}`}
                  className="flex-1 bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold py-2.5 rounded-xl transition text-center flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call {d.phone}</span>
                </a>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(`${d.name} ${d.address} ${d.city}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl flex items-center justify-center transition"
                  title="Directions"
                >
                  <Navigation className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
