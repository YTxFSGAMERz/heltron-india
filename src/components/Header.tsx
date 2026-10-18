"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Users, 
  Search, 
  User, 
  ShoppingCart, 
  ChevronDown, 
  Menu, 
  X,
  PhoneCall,
  MapPin,
  Sun,
  BatteryCharging,
  Zap,
  Calculator,
  ShieldCheck,
  Building2,
  Cpu,
  ArrowRight,
  Sparkles,
  Recycle,
  Wrench,
  FileText,
  BookOpen,
  Briefcase,
  Newspaper,
  Award,
  Factory
} from "lucide-react";
import { useCart } from "@/context/CartContext";

interface HeaderProps {
  onOpenPincodeModal: () => void;
  currentPincode: string;
}

export default function Header({ onOpenPincodeModal, currentPincode }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { totalItems, setIsCartDrawerOpen } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full bg-white font-sans">
      
      {/* 1. Luminous-style Top Black Utility Strip */}
      <div className="bg-black text-white text-[11px] py-1.5 px-4 sm:px-12 flex items-center justify-between">
        <div className="hidden sm:flex items-center gap-4 text-gray-300">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
            ISO 9001:2015 Certified Factory • Nelamangala, Bengaluru
          </span>
          <span>|</span>
          <a href="tel:+917975319194" className="hover:text-white flex items-center gap-1 transition">
            <PhoneCall className="w-3 h-3 text-heltron-red" />
            <span>+91 79753 19194</span>
          </a>
        </div>

        <div className="flex items-center gap-4 ml-auto text-gray-200">
          <Link
            href="/contact-us"
            className="flex items-center gap-1 hover:text-white transition font-medium"
          >
            <Building2 className="w-3 h-3 text-heltron-red" />
            <span>Corporate HQ</span>
          </Link>
          <span>|</span>
          <button
            onClick={onOpenPincodeModal}
            className="flex items-center gap-1 hover:text-white transition cursor-pointer"
          >
            <MapPin className="w-3 h-3 text-heltron-red" />
            <span>PIN: {currentPincode || "562130"}</span>
          </button>
          <span>|</span>
          <Link
            href="/become-a-partner"
            className="flex items-center gap-1 hover:text-white transition font-medium"
          >
            <Users className="w-3 h-3" />
            <span>Become a Partner</span>
          </Link>
        </div>
      </div>

      {/* 2. Main Slim Navigation Bar */}
      <div className="border-b border-gray-100 bg-white relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-[68px] flex items-center justify-between">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="flex items-baseline tracking-tight">
              <span className="text-2xl sm:text-[26px] font-black tracking-tighter text-[#0B1B3D] font-display">
                HELTRON
              </span>
              <span className="w-2 h-2 rounded-full bg-heltron-red ml-0.5 mb-1 inline-block" />
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-7 text-[13px] font-medium text-gray-800 h-full">
            
            {/* 1. Solar Solutions Mega Menu */}
            <div className="group/solar h-full flex items-center">
              <Link
                href="/solar-solutions"
                className="transition flex items-center gap-1 py-5 text-gray-800 group-hover/solar:text-heltron-red group-focus-within/solar:text-heltron-red font-medium whitespace-nowrap"
              >
                <span>Solar Solutions</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover/solar:text-heltron-red group-hover/solar:rotate-180 group-focus-within/solar:rotate-180 transition-transform duration-200" />
              </Link>

              <div className="invisible opacity-0 translate-y-1 group-hover/solar:visible group-hover/solar:opacity-100 group-hover/solar:translate-y-0 group-focus-within/solar:visible group-focus-within/solar:opacity-100 group-focus-within/solar:translate-y-0 transition-all duration-200 ease-out pointer-events-none group-hover/solar:pointer-events-auto group-focus-within/solar:pointer-events-auto absolute top-full left-0 right-0 w-full bg-white border-b border-gray-200 shadow-2xl py-8 z-50 before:content-[''] before:absolute before:-top-5 before:left-0 before:right-0 before:h-5 before:bg-transparent">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-12 gap-8 text-xs">
                    
                  {/* Featured Visual Card (3 Cols) */}
                  <div className="col-span-3 bg-gradient-to-br from-amber-500/10 via-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-200 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="h-28 w-full rounded-xl overflow-hidden bg-gray-900 border border-amber-200/60 shadow-sm">
                        <img
                          src="/images/solutions/solutions-solar.svg"
                          alt="PM Surya Ghar Solar"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-amber-500 text-gray-950 px-2 py-0.5 rounded inline-block">
                        Govt Subsidy 2026
                      </span>
                      <h4 className="text-base font-black text-gray-950 font-display">
                        PM Surya Ghar Muft Bijli Yojana
                      </h4>
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        Get up to ₹78,000 direct bank transfer subsidy for residential rooftop solar installation.
                      </p>
                    </div>
                    <Link
                      href="/blogs/pm-surya-ghar-subsidy-guide-2026"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 hover:text-heltron-red"
                    >
                      <span>Read Subsidy 2026 Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Residential Solar (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-[#F59E0B]" />
                      <span>Residential Rooftop Systems</span>
                    </h5>
                    <ul className="space-y-2.5 text-gray-600">
                      <li>
                        <Link href="/solar-solutions" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Home Solar Rooftop Solutions</strong>
                          <span className="text-[11px] text-gray-500">Tier-1 monocrystalline panels with 25-yr output guarantee</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/products/heltron-rooftop-solar-3kw" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">3kW On-Grid Solar Package</strong>
                          <span className="text-[11px] text-gray-500">For 2-3 BHK • Slashing bills by ~90%</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/solar-solutions" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">5kW Hybrid Storage System</strong>
                          <span className="text-[11px] text-gray-500">Includes C10 battery bank for 24/7 backup</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/products/heltron-solar-150ah-c10" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Heltron Solar C10 150Ah Batteries</strong>
                          <span className="text-[11px] text-gray-500">Deep-cycle tubular • 60M warranty</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Commercial Solar (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#0052CC]" />
                      <span>Commercial &amp; Industrial Solar</span>
                    </h5>
                    <ul className="space-y-2.5 text-gray-600">
                      <li>
                        <Link href="/commercial-solutions" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Commercial &amp; Industrial Solutions</strong>
                          <span className="text-[11px] text-gray-500">Data centers, hospitals &amp; CNC plants (10-250kVA)</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/commercial-solutions" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Accelerated Depreciation 40% Tax</strong>
                          <span className="text-[11px] text-gray-500">Huge tax write-offs for corporate enterprises</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/solar-solutions" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">DISCOM Net-Metering Approvals</strong>
                          <span className="text-[11px] text-gray-500">End-to-end liaisoning across Karnataka &amp; India</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/blogs/pm-surya-ghar-subsidy-guide-2026" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">PM Surya Ghar Subsidy Guide</strong>
                          <span className="text-[11px] text-gray-500">Step-by-step portal registration &amp; disbursement</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Interactive Solar Tools (3 Cols) */}
                  <div className="col-span-3 bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                      Interactive Solar Tools
                    </h5>
                    <div className="space-y-2">
                      <Link
                        href="/solar-solutions"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <Calculator className="w-4 h-4 text-heltron-red shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">Solar Subsidy Calculator</span>
                          <span className="text-[10px] text-gray-500">Instant ROI &amp; bill reduction sizing</span>
                        </div>
                      </Link>
                      <Link
                        href="/store-locator"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <MapPin className="w-4 h-4 text-[#0052CC] shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">Book Free Drone Site Survey</span>
                          <span className="text-[10px] text-gray-500">Certified engineer rooftop visit</span>
                        </div>
                      </Link>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* 2. Energy Solutions Mega Menu */}
            <div className="group/energy h-full flex items-center">
              <Link
                href="/products"
                className="transition flex items-center gap-1 py-5 text-gray-800 group-hover/energy:text-heltron-red group-focus-within/energy:text-heltron-red font-medium whitespace-nowrap"
              >
                <span>Energy Solutions</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover/energy:text-heltron-red group-hover/energy:rotate-180 group-focus-within/energy:rotate-180 transition-transform duration-200" />
              </Link>

              <div className="invisible opacity-0 translate-y-1 group-hover/energy:visible group-hover/energy:opacity-100 group-hover/energy:translate-y-0 group-focus-within/energy:visible group-focus-within/energy:opacity-100 group-focus-within/energy:translate-y-0 transition-all duration-200 ease-out pointer-events-none group-hover/energy:pointer-events-auto group-focus-within/energy:pointer-events-auto absolute top-full left-0 right-0 w-full bg-white border-b border-gray-200 shadow-2xl py-8 z-50 before:content-[''] before:absolute before:-top-5 before:left-0 before:right-0 before:h-5 before:bg-transparent">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-12 gap-8 text-xs">
                    
                  {/* Featured Visual Card (3 Cols) */}
                  <div className="col-span-3 bg-gradient-to-br from-red-500/10 via-red-50 to-rose-50 rounded-2xl p-5 border border-red-200 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="h-28 w-full rounded-xl overflow-hidden bg-white p-2 border border-red-200/60 shadow-sm flex items-center justify-center">
                        <img
                          src="/images/products/heltron-tubular-150.svg"
                          alt="Heltron 150Ah Tall Tubular"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-heltron-red text-white px-2 py-0.5 rounded inline-block">
                        Flagship Inverter Battery
                      </span>
                      <h4 className="text-base font-black text-gray-950 font-display">
                        Heltron 150Ah Tall Tubular
                      </h4>
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        Tested 5.0 hours continuous household backup with 100-bar Hadi spine casting &amp; 48-month warranty.
                      </p>
                    </div>
                    <Link
                      href="/products/heltron-150ah-tall-tubular"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-heltron-red hover:underline"
                    >
                      <span>Explore Flagship 150Ah</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Tubular Batteries (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <BatteryCharging className="w-3.5 h-3.5 text-heltron-red" />
                      <span>Tall Tubular Battery Series</span>
                    </h5>
                    <ul className="space-y-2.5 text-gray-600">
                      <li>
                        <Link href="/products/heltron-150ah-tall-tubular" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">150Ah Tall Tubular (Flagship 1800Wh)</strong>
                          <span className="text-[11px] text-gray-500">Most popular for Indian 2-3 BHK homes</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/products/heltron-200ah-heavy-tubular" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">200Ah Heavy-Duty Tubular (2400Wh)</strong>
                          <span className="text-[11px] text-gray-500">7+ hours backup • 60 Months warranty</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/products/heltron-100ah-compact-tubular" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">100Ah Compact Apartment Battery</strong>
                          <span className="text-[11px] text-gray-500">Ideal for 1 BHK &amp; small space trolleys</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/e-ride" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">E-Ride Traction 120Ah Mobility</strong>
                          <span className="text-[11px] text-gray-500">Electric Rickshaws • 90-100 km per charge</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Pure Sine Wave Inverters & Industrial UPS (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-[#0052CC]" />
                      <span>Pure Sine Wave Inverters &amp; UPS</span>
                    </h5>
                    <ul className="space-y-2.5 text-gray-600">
                      <li>
                        <Link href="/inverters" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Smart Pure Sine Wave 1100VA / 12V</strong>
                          <span className="text-[11px] text-gray-500">Digital LCD display • Zero fan humming</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/inverters" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Microcontroller DSP Architecture</strong>
                          <span className="text-[11px] text-gray-500">Safe for laptops, smart TVs, and routers</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/commercial-solutions" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">3-Phase Online Industrial UPS (10kVA - 50kVA)</strong>
                          <span className="text-[11px] text-gray-500">True Double Conversion • 0ms transfer time</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/products" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">View All Energy &amp; Battery Products</strong>
                          <span className="text-[11px] text-gray-500">Factory direct pricing &amp; scrap exchange</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Interactive Tools (3 Cols) */}
                  <div className="col-span-3 bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                      Backup Calculation Tools
                    </h5>
                    <div className="space-y-2">
                      <Link
                        href="/load-calculator"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <Calculator className="w-4 h-4 text-heltron-red shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">29-Appliance Load Sizer</span>
                          <span className="text-[10px] text-gray-500">Calculate exact watt demand &amp; battery hours</span>
                        </div>
                      </Link>
                      <Link
                        href="/products"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <Recycle className="w-4 h-4 text-emerald-700 shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">Old Battery Scrap Valuation</span>
                          <span className="text-[10px] text-gray-500">Get up to ₹3,600 instant trade-in bonus</span>
                        </div>
                      </Link>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* 3. Commercial & Industrial Direct Link */}
            <Link
              href="/commercial-solutions"
              className="hover:text-heltron-red transition flex items-center gap-1 py-5 whitespace-nowrap"
            >
              <span>Commercial &amp; Industrial</span>
            </Link>

            {/* 4. Knowledge Hub */}
            <Link
              href="/blogs"
              className="hover:text-heltron-red transition flex items-center gap-1 py-5 whitespace-nowrap"
            >
              <span>Knowledge Hub</span>
            </Link>

            {/* 5. Support Mega Menu */}
            <div className="group/support h-full flex items-center">
              <Link
                href="/support"
                className="transition flex items-center gap-1 py-5 text-gray-800 group-hover/support:text-heltron-red group-focus-within/support:text-heltron-red font-medium whitespace-nowrap"
              >
                <span>Support</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover/support:text-heltron-red group-hover/support:rotate-180 group-focus-within/support:rotate-180 transition-transform duration-200" />
              </Link>

              <div className="invisible opacity-0 translate-y-1 group-hover/support:visible group-hover/support:opacity-100 group-hover/support:translate-y-0 group-focus-within/support:visible group-focus-within/support:opacity-100 group-focus-within/support:translate-y-0 transition-all duration-200 ease-out pointer-events-none group-hover/support:pointer-events-auto group-focus-within/support:pointer-events-auto absolute top-full left-0 right-0 w-full bg-white border-b border-gray-200 shadow-2xl py-8 z-50 before:content-[''] before:absolute before:-top-5 before:left-0 before:right-0 before:h-5 before:bg-transparent">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-12 gap-8 text-xs">
                    
                  {/* Featured #HeltronCare Card (3 Cols) */}
                  <div className="col-span-3 bg-gradient-to-br from-blue-500/10 via-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-200 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="h-28 w-full rounded-xl overflow-hidden bg-white p-2 border border-blue-200/60 shadow-sm flex items-center justify-center">
                        <img
                          src="/images/badges/badge-iso.svg"
                          alt="ISO 9001:2015 Doorstep Warranty"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-[#0052CC] text-white px-2 py-0.5 rounded inline-block">
                        #HeltronCare Priority
                      </span>
                      <h4 className="text-base font-black text-gray-950 font-display">
                        100% Doorstep Warranty
                      </h4>
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        Certified mobile technicians arrive at your home within 24 hours for inspection and immediate replacement.
                      </p>
                    </div>
                    <Link
                      href="/support?tab=warranty"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#0052CC] hover:underline"
                    >
                      <span>Register Warranty Online</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Warranty & Services (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Warranty &amp; Service Desk</span>
                    </h5>
                    <ul className="space-y-2.5 text-gray-600">
                      <li>
                        <Link href="/support" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Help &amp; Support Hub</strong>
                          <span className="text-[11px] text-gray-500">Central customer portal &amp; ticketing</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/support?tab=warranty" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Register Warranty (14-Digit Serial)</strong>
                          <span className="text-[11px] text-gray-500">Instant digital warranty certificate in 60s</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/warranty-policy" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Warranty Policy &amp; Claims</strong>
                          <span className="text-[11px] text-gray-500">Pro-rata schedules &amp; doorstep terms</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/support?tab=service" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Book Service Engineer Visit</strong>
                          <span className="text-[11px] text-gray-500">Specific gravity &amp; load capacity diagnostic</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Support Tools & Centres (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-heltron-red" />
                      <span>Hubs &amp; Calculation Tools</span>
                    </h5>
                    <ul className="space-y-2.5 text-gray-600">
                      <li>
                        <Link href="/store-locator" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Service Centre &amp; Dealer Locator</strong>
                          <span className="text-[11px] text-gray-500">Nelamangala plant &amp; 45+ Karnataka hubs</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/load-calculator" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Load Calculator</strong>
                          <span className="text-[11px] text-gray-500">Accurate VA and battery Ah recommendations</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/contact-us" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Contact Us &amp; Depots</strong>
                          <span className="text-[11px] text-gray-500">Direct phone, email, and plant addresses</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Factory Contact & Legal Policies (3 Cols) */}
                  <div className="col-span-3 bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                      Helpline &amp; Customer Policies
                    </h5>
                    <div className="space-y-2 text-xs">
                      <a
                        href="tel:+917975319194"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <PhoneCall className="w-4 h-4 text-heltron-red shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">+91 79753 19194</span>
                          <span className="text-[10px] text-gray-500">Mon-Sat: 9:00 AM - 7:30 PM</span>
                        </div>
                      </a>
                    </div>
                    <div className="pt-2 border-t border-gray-200 space-y-1.5 text-[11px]">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                        Statutory Consumer Policies
                      </span>
                      <div className="grid grid-cols-1 gap-1 text-gray-600">
                        <Link href="/cancellation-and-returns" className="hover:text-heltron-red hover:underline">
                          • Cancellation and Returns
                        </Link>
                        <Link href="/privacy-policy" className="hover:text-heltron-red hover:underline">
                          • Privacy Policy
                        </Link>
                        <Link href="/terms-and-conditions" className="hover:text-heltron-red hover:underline">
                          • Terms &amp; Conditions
                        </Link>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* 6. About Us Mega Menu */}
            <div className="group/about h-full flex items-center">
              <Link
                href="/about-us"
                className="transition flex items-center gap-1 py-5 text-gray-800 group-hover/about:text-heltron-red group-focus-within/about:text-heltron-red font-medium whitespace-nowrap"
              >
                <span>About Us</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover/about:text-heltron-red group-hover/about:rotate-180 group-focus-within/about:rotate-180 transition-transform duration-200" />
              </Link>

              <div className="invisible opacity-0 translate-y-1 group-hover/about:visible group-hover/about:opacity-100 group-hover/about:translate-y-0 group-focus-within/about:visible group-focus-within/about:opacity-100 group-focus-within/about:translate-y-0 transition-all duration-200 ease-out pointer-events-none group-hover/about:pointer-events-auto group-focus-within/about:pointer-events-auto absolute top-full left-0 right-0 w-full bg-white border-b border-gray-200 shadow-2xl py-8 z-50 before:content-[''] before:absolute before:-top-5 before:left-0 before:right-0 before:h-5 before:bg-transparent">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-12 gap-8 text-xs">
                    
                  {/* Featured Plant Card (3 Cols) */}
                  <div className="col-span-3 bg-gradient-to-br from-emerald-500/10 via-emerald-50 to-teal-50 rounded-2xl p-5 border border-emerald-200 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="h-28 w-full rounded-xl overflow-hidden bg-gray-900 border border-emerald-200/60 shadow-sm flex items-center justify-center">
                        <img
                          src="/images/plant/nelamangala-plant.svg"
                          alt="Nelamangala Mega Plant"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2 py-0.5 rounded inline-block">
                        Manufacturing Hub
                      </span>
                      <h4 className="text-base font-black text-gray-950 font-display">
                        Nelamangala Mega Plant
                      </h4>
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        40,000 sq.ft state-of-the-art facility featuring 100-bar Hadi high-pressure spine casting &amp; automated acid chilling.
                      </p>
                    </div>
                    <Link
                      href="/about-us#manufacturing"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:underline"
                    >
                      <span>Explore Nelamangala Plant</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Company & Heritage (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-heltron-red" />
                      <span>Company &amp; Leadership</span>
                    </h5>
                    <ul className="space-y-2.5 text-gray-600">
                      <li>
                        <Link href="/about-us" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Our Story &amp; Heritage</strong>
                          <span className="text-[11px] text-gray-500">20+ years of heavy-duty power engineering in India</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/about-us#manufacturing" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Nelamangala Mega Plant</strong>
                          <span className="text-[11px] text-gray-500">Bengaluru industrial hub, high-pressure die casting</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/about-us#governance" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Corporate Governance</strong>
                          <span className="text-[11px] text-gray-500">Transparency, board leadership, and statutory compliance</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/about-us#certifications" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Statutory Accreditations</strong>
                          <span className="text-[11px] text-gray-500">BIS IS 13369, ISO 9001:2015 &amp; ISO 14001:2015</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Sustainability & Careers (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <Recycle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Sustainability &amp; Careers</span>
                    </h5>
                    <ul className="space-y-2.5 text-gray-600">
                      <li>
                        <Link href="/sustainability-and-epr" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Sustainability &amp; CPCB EPR</strong>
                          <span className="text-[11px] text-gray-500">CPCB certified green lead recycling &amp; circular ecology</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/careers" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Careers @ Heltron</strong>
                          <span className="text-[11px] text-gray-500">Join India&apos;s fastest growing energy innovator</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/careers" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">Life @ Heltron</strong>
                          <span className="text-[11px] text-gray-500">Engineering excellence, factory culture &amp; growth</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Press, Partner & Contact (3 Cols) */}
                  <div className="col-span-3 bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                      Media &amp; Corporate Relations
                    </h5>
                    <div className="space-y-2">
                      <Link
                        href="/media-room"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <Newspaper className="w-4 h-4 text-[#0052CC] shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">Media Room &amp; Press</span>
                          <span className="text-[10px] text-gray-500">Official press kits, news releases &amp; brand assets</span>
                        </div>
                      </Link>
                      <Link
                        href="/become-a-partner"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <Users className="w-4 h-4 text-heltron-red shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">Become an Authorized Partner</span>
                          <span className="text-[10px] text-gray-500">Distributorships &amp; dealerships across India</span>
                        </div>
                      </Link>
                      <Link
                        href="/contact-us"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">Contact Us &amp; Depots</span>
                          <span className="text-[10px] text-gray-500">Nelamangala plant &amp; JP Nagar head office</span>
                        </div>
                      </Link>
                    </div>
                  </div>

                </div>
              </div>
            </div>

          </nav>

          {/* Right Header Action Icons & CTA */}
          <div className="flex items-center gap-4 sm:gap-6">
            
            {/* Solarex Theme Button: "Get A Quote" */}
            <Link
              href="/solar-solutions"
              className="group bg-[#32C36C] hover:bg-[#28A75A] text-white text-xs sm:text-[13px] font-bold px-4 sm:px-5 py-2.5 rounded-md transition-all duration-300 shadow-md shadow-emerald-950/20 flex items-center gap-2 hover:-translate-y-0.5"
            >
              <span>Get A Quote</span>
              <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-2.5 h-2.5 text-white" />
              </span>
            </Link>

            {/* Search Icon */}
            <div className="relative">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-1.5 text-gray-700 hover:text-heltron-red transition"
                title="Search Products"
              >
                <Search className="w-5 h-5" />
              </button>

              {searchOpen && (
                <div className="absolute right-0 top-10 w-72 bg-white rounded-xl shadow-xl border border-gray-200 p-2 z-50">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search 150Ah, solar, inverters..."
                      className="w-full text-xs p-2 border border-gray-200 rounded-lg outline-none focus:border-heltron-red"
                      autoFocus
                    />
                    <button
                      onClick={() => setSearchOpen(false)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Account */}
            <Link
              href="/support?tab=warranty"
              className="p-1.5 text-gray-700 hover:text-heltron-red transition"
              title="Customer Login / Register Warranty"
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Cart Drawer Trigger */}
            <button
              onClick={() => setIsCartDrawerOpen(true)}
              className="p-1.5 text-gray-700 hover:text-heltron-red transition relative"
              title="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-heltron-red text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-1.5 text-gray-700 hover:text-heltron-red transition"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>

        </div>
      </div>

      {/* Mobile Drawer Navigation with 100% Feature Parity */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-gray-200 px-6 py-6 space-y-5 shadow-xl animate-in slide-in-from-top-4 duration-200 max-h-[85vh] overflow-y-auto">
          
          {/* Section 1: Solar Solutions */}
          <div className="space-y-2 border-b border-gray-100 pb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              ☀️ Solar Solutions
            </span>
            <div className="space-y-1.5 pl-1 text-sm font-medium text-gray-800">
              <Link
                href="/solar-solutions"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Home Rooftop Solar Systems
              </Link>
              <Link
                href="/commercial-solutions"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Commercial &amp; Industrial Solar
              </Link>
              <Link
                href="/blogs/pm-surya-ghar-subsidy-guide-2026"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 text-amber-700 hover:text-heltron-red font-semibold"
              >
                PM Surya Ghar Subsidy Guide 2026
              </Link>
            </div>
          </div>

          {/* Section 2: Energy Solutions */}
          <div className="space-y-2 border-b border-gray-100 pb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              🔋 Energy Solutions &amp; Storage
            </span>
            <div className="space-y-1.5 pl-1 text-sm font-medium text-gray-800">
              <Link
                href="/products"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Tubular Inverter Batteries (100Ah - 200Ah)
              </Link>
              <Link
                href="/inverters"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Pure Sine Wave Inverters
              </Link>
              <Link
                href="/e-ride"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                E-Ride Mobility Batteries
              </Link>
              <Link
                href="/commercial-solutions"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                3-Phase Online Industrial UPS
              </Link>
              <Link
                href="/load-calculator"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red text-[#0052CC] font-semibold"
              >
                🧮 29-Appliance Load Calculator
              </Link>
            </div>
          </div>

          {/* Section 3: Commercial Solutions & Knowledge */}
          <div className="space-y-2 border-b border-gray-100 pb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              🏢 Commercial &amp; Knowledge Hub
            </span>
            <div className="space-y-1.5 pl-1 text-sm font-medium text-gray-800">
              <Link
                href="/commercial-solutions"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Commercial Solutions &amp; RFQ
              </Link>
              <Link
                href="/blogs"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Knowledge Hub &amp; Engineering Blogs
              </Link>
              <Link
                href="/media-room"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Media Room &amp; Press Releases
              </Link>
            </div>
          </div>

          {/* Section 4: Support & Warranty */}
          <div className="space-y-2 border-b border-gray-100 pb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              🛡️ Customer Support &amp; Service
            </span>
            <div className="space-y-1.5 pl-1 text-sm font-medium text-gray-800">
              <Link
                href="/support"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Help &amp; Support Portal
              </Link>
              <Link
                href="/support?tab=warranty"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Register Warranty (14-Digit Serial)
              </Link>
              <Link
                href="/warranty-policy"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Warranty Policy &amp; Terms
              </Link>
              <Link
                href="/support?tab=service"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Book a Service Engineer Visit
              </Link>
              <Link
                href="/store-locator"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Service Centre &amp; Dealer Locator
              </Link>
              <Link
                href="/contact-us"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Contact Us &amp; Depots
              </Link>
            </div>
          </div>

          {/* Section 5: Company & About Us */}
          <div className="space-y-2 border-b border-gray-100 pb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              🏛️ Company &amp; Heritage
            </span>
            <div className="space-y-1.5 pl-1 text-sm font-medium text-gray-800">
              <Link
                href="/about-us"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Our Story &amp; Heritage
              </Link>
              <Link
                href="/about-us#manufacturing"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Nelamangala Mega Plant
              </Link>
              <Link
                href="/sustainability-and-epr"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red text-emerald-700 font-semibold"
              >
                Sustainability &amp; CPCB EPR
              </Link>
              <Link
                href="/careers"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 hover:text-heltron-red"
              >
                Careers @ Heltron
              </Link>
              <Link
                href="/become-a-partner"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1 text-heltron-red font-semibold"
              >
                🤝 Become an Authorized Partner (35% Margin)
              </Link>
            </div>
          </div>

          {/* Section 6: Statutory Policies */}
          <div className="space-y-2 border-b border-gray-100 pb-3">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 block">
              📜 Consumer Policies &amp; Legal
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
              <Link
                href="/privacy-policy"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-heltron-red"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-and-conditions"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-heltron-red"
              >
                Terms &amp; Conditions
              </Link>
              <Link
                href="/cancellation-and-returns"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-heltron-red"
              >
                Cancellation &amp; Returns
              </Link>
              <Link
                href="/warranty-policy"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-heltron-red"
              >
                Warranty Schedule
              </Link>
            </div>
          </div>

          {/* Mobile Bottom Utility Strip */}
          <div className="pt-2 flex items-center justify-between text-xs text-gray-500">
            <a href="tel:+917975319194" className="hover:text-heltron-red transition flex items-center gap-1 font-semibold text-gray-800">
              <PhoneCall className="w-3.5 h-3.5 text-heltron-red" />
              <span>+91 79753 19194</span>
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPincodeModal();
              }}
              className="font-bold text-heltron-red flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>PIN: {currentPincode || "562130"}</span>
            </button>
          </div>

        </div>
      )}

    </header>
  );
}
