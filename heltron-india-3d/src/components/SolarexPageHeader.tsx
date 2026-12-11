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
  backgroundImage = "/images/hero/heltron-hero-dark-stage.jpg",
}: SolarexPageHeaderProps) {
  return (
    <section className="relative w-full py-16 sm:py-20 lg:py-24 bg-solarex-slateDark text-white font-sans overflow-hidden">
      
      {/* Background Photographic Atmosphere with Dark Gradient */}
      <div className="absolute inset-0 z-0">
        <img
          src={backgroundImage}
          alt={title}
          className="w-full h-full object-cover opacity-25 object-center"
        />
        <div className="absolute inset-0 bg-linear-to-r from-[#1A2A36] via-[#1A2A36]/90 to-[#1A2A36]/60" />
        <div className="absolute inset-0 bg-linear-to-t from-[#1A2A36] via-transparent to-black/30" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
        
        {/* Title & Tagline */}
        <div className="max-w-3xl space-y-4">
          {tagline && (
            <div className="inline-flex items-center gap-2 bg-[#E31B23]/20 text-[#FFC107] px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest border border-[#E31B23]/40 backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-[#E31B23] inline-block animate-pulse" />
              <span>{tagline}</span>
            </div>
          )}

          <h1 className="text-3xl sm:text-5xl lg:text-5xl font-bold text-white font-display tracking-tight leading-tight">
            {title}{" "}
            {highlight && <span className="text-[#E31B23]">{highlight}</span>}{" "}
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
            <Home className="w-3.5 h-3.5 text-[#E31B23]" />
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
                <span className="text-[#E31B23] font-semibold">{b.label}</span>
              )}
            </React.Fragment>
          ))}
        </div>

      </div>
    </section>
  );
}
