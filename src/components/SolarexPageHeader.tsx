import React from "react";
import Link from "next/link";
import { ChevronRight, Home, Sun } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface SolarexPageHeaderProps {
  tagline?: string;
  title: string;
  highlight?: string;
  titleSuffix?: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
  backgroundImage?: string;
}

export default function SolarexPageHeader({
  tagline,
  title,
  highlight,
  titleSuffix,
  description,
  breadcrumbs,
  backgroundImage = "/images/corporate/solar-rooftop-commercial.jpg",
}: SolarexPageHeaderProps) {
  return (
    <section className="relative w-full py-16 sm:py-20 lg:py-24 bg-[#1A2A36] text-white font-sans overflow-hidden">
      
      {/* Background Photographic Atmosphere with Dark Gradient */}
      <div className="absolute inset-0 z-0">
        <img
          src={backgroundImage}
          alt={title}
          className="w-full h-full object-cover opacity-25 object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A2A36] via-[#1A2A36]/90 to-[#1A2A36]/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A2A36] via-transparent to-black/30" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
        
        {/* Title & Tagline */}
        <div className="max-w-3xl space-y-4">
          {tagline && (
            <div className="inline-flex items-center gap-2 bg-[#32C36C]/20 text-[#32C36C] px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest border border-[#32C36C]/30 backdrop-blur-sm">
              <Sun className="w-3.5 h-3.5 text-[#32C36C]" />
              <span>{tagline}</span>
            </div>
          )}

          <h1 className="text-3xl sm:text-5xl lg:text-5xl font-bold text-white font-display tracking-tight leading-tight">
            {title}{" "}
            {highlight && <span className="text-[#32C36C]">{highlight}</span>}{" "}
            {titleSuffix}
          </h1>

          {description && (
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl font-normal">
              {description}
            </p>
          )}
        </div>

        {/* Solarex Clean Breadcrumb Box */}
        <div className="bg-black/40 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/10 text-xs text-gray-300 flex items-center gap-2 shrink-0">
          <Link href="/" className="hover:text-white flex items-center gap-1 transition">
            <Home className="w-3.5 h-3.5 text-[#32C36C]" />
            <span>Home</span>
          </Link>

          {breadcrumbs.map((b, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight className="w-3 h-3 text-gray-500" />
              {b.href && idx < breadcrumbs.length - 1 ? (
                <Link href={b.href} className="hover:text-white transition">
                  {b.label}
                </Link>
              ) : (
                <span className="text-[#32C36C] font-semibold">{b.label}</span>
              )}
            </React.Fragment>
          ))}
        </div>

      </div>
    </section>
  );
}
