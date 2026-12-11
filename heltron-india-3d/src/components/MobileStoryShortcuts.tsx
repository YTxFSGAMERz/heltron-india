"use client";

import React from "react";
import Link from "next/link";
import { 
  BatteryCharging, 
  Zap, 
  Calculator, 
  Sun, 
  RotateCcw, 
  MapPin, 
  ShieldCheck, 
  Sparkles 
} from "lucide-react";

interface StoryItem {
  id: string;
  label: string;
  badge: string;
  badgeColor: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  href: string;
}

const SHORTCUTS: StoryItem[] = [
  {
    id: "150ah",
    label: "150Ah Flagship",
    badge: "50% OFF",
    badgeColor: "bg-[#E31B23] text-white",
    icon: Zap,
    iconBg: "bg-red-50 border-red-200",
    iconColor: "text-[#E31B23]",
    href: "/products/heltron-150ah-tall-tubular",
  },
  {
    id: "200ah",
    label: "200Ah Heavy",
    badge: "Popular",
    badgeColor: "bg-amber-500 text-white",
    icon: BatteryCharging,
    iconBg: "bg-amber-50 border-amber-200",
    iconColor: "text-amber-600",
    href: "/products/heltron-200ah-heavy-tubular",
  },
  {
    id: "sizer",
    label: "Load Sizer",
    badge: "Smart",
    badgeColor: "bg-blue-600 text-white",
    icon: Calculator,
    iconBg: "bg-blue-50 border-blue-200",
    iconColor: "text-blue-600",
    href: "/load-calculator",
  },
  {
    id: "solar",
    label: "Solar Kits",
    badge: "Govt Subsidy",
    badgeColor: "bg-emerald-600 text-white",
    icon: Sun,
    iconBg: "bg-emerald-50 border-emerald-200",
    iconColor: "text-emerald-600",
    href: "/solar-solutions",
  },
  {
    id: "scrap",
    label: "Old Battery",
    badge: "₹2,000 Off",
    badgeColor: "bg-emerald-700 text-white",
    icon: RotateCcw,
    iconBg: "bg-emerald-50 border-emerald-200",
    iconColor: "text-emerald-700",
    href: "/products",
  },
  {
    id: "locator",
    label: "Karnataka Hubs",
    badge: "45+ Dealers",
    badgeColor: "bg-gray-800 text-white",
    icon: MapPin,
    iconBg: "bg-gray-100 border-gray-200",
    iconColor: "text-gray-800",
    href: "/store-locator",
  },
  {
    id: "support",
    label: "HeltronCare",
    badge: "24/7 SLA",
    badgeColor: "bg-purple-600 text-white",
    icon: ShieldCheck,
    iconBg: "bg-purple-50 border-purple-200",
    iconColor: "text-purple-600",
    href: "/support",
  },
];

export default function MobileStoryShortcuts() {
  return (
    <div className="sm:hidden w-full bg-white border-b border-gray-100 py-2.5 px-2 select-none">
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar scroll-smooth px-2 pt-2 pb-1">
        {SHORTCUTS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              className="flex flex-col items-center shrink-0 w-[72px] text-center group active:scale-90 transition-transform"
            >
              {/* Squircle Avatar Container with Top Badge */}
              <div className="relative pt-1">
                <span className={`absolute -top-1 left-1/2 -translate-x-1/2 text-[8px] font-black uppercase px-1.5 py-0.2 rounded-full shadow-2xs whitespace-nowrap z-10 ${item.badgeColor}`}>
                  {item.badge}
                </span>
                <div className={`w-13 h-13 rounded-2xl border flex items-center justify-center transition-all shadow-2xs group-hover:scale-105 ${item.iconBg}`}>
                  <Icon className={`w-6 h-6 ${item.iconColor} stroke-[2.2]`} />
                </div>
              </div>

              {/* Label */}
              <span className="text-[10px] font-bold text-gray-800 mt-1.5 truncate w-full tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
