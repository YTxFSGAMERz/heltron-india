"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Users, 
  Search, 
  User, 
  ShoppingCart, 
  ChevronDown, 
  ChevronRight,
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
      
      {/* 1. Desktop-Only Top Black Utility Strip */}
      <div className="hidden sm:flex bg-black text-white text-[11px] py-1.5 px-4 sm:px-12 items-center justify-between">
        <div className="flex items-center gap-4 text-gray-300">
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

        {/* Desktop View Links */}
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

      {/* 2. Mobile-Native App Bar (Visible on mobile only, replaces desktop header) */}
      <div className="sm:hidden px-3.5 py-2 bg-white border-b border-gray-100 flex flex-col gap-2 shadow-2xs">
        {/* Top Hyperlocal Delivery & Helpline Row */}
        <div className="flex items-center justify-between">
          <button
            onClick={onOpenPincodeModal}
            className="flex items-center gap-1.5 bg-gray-50 active:bg-gray-100 border border-gray-200/80 px-2.5 py-1 rounded-full text-[11px] font-bold text-gray-800 transition active:scale-95"
          >
            <MapPin className="w-3 h-3 text-[#E31B23] shrink-0" />
            <span className="truncate max-w-[170px]">Deliver to {currentPincode || "562130"}</span>
            <ChevronDown className="w-2.5 h-2.5 text-gray-400 shrink-0" />
          </button>

          <a
            href="tel:+917975319194"
            className="flex items-center gap-1 bg-red-50 text-[#E31B23] border border-red-100/80 px-2.5 py-1 rounded-full text-[11px] font-bold active:scale-95 transition"
          >
            <PhoneCall className="w-3 h-3 text-[#E31B23]" />
            <span>Call Expert</span>
          </a>
        </div>

        {/* Brand Logo, Search Bar, and Action Controls */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <Link href="/" className="flex items-center gap-1 shrink-0 group">
            <div className="w-6 h-6 rounded-md bg-linear-to-tr from-[#C50014] to-[#E31B23] flex items-center justify-center text-white font-black text-[11px] shadow-xs">
              H
            </div>
            <span className="text-lg font-black tracking-tight text-heltron-blue-dark font-display">
              HELTRON
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-heltron-red -ml-0.5 mt-1.5" />
          </Link>

          {/* Integrated App Search Pill */}
          <div
            onClick={() => setSearchOpen(true)}
            className="flex-1 min-w-0 mx-1 bg-gray-100/90 active:bg-gray-200/80 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 text-xs text-gray-400 cursor-pointer transition select-none overflow-hidden"
          >
            <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="truncate text-[11px] text-gray-500 font-medium">Search 150Ah, Solar...</span>
          </div>

          {/* Cart & Menu Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => setIsCartDrawerOpen(true)}
              className="w-8 h-8 rounded-xl bg-gray-50 active:bg-gray-100 flex items-center justify-center text-gray-700 relative active:scale-90 transition"
              aria-label={`Shopping cart with ${totalItems} items`}
            >
              <ShoppingCart className="w-4 h-4" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-heltron-red text-white text-[9px] font-black min-w-3.5 h-3.5 px-0.5 rounded-full flex items-center justify-center shadow-xs">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-8 h-8 rounded-xl bg-gray-50 active:bg-gray-100 flex items-center justify-center text-gray-800 active:scale-90 transition"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Desktop Main Navigation Bar */}
      <div className="hidden sm:block border-b border-gray-100 bg-white relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-[68px] flex items-center justify-between">
          
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="flex items-baseline tracking-tight">
              <span className="text-2xl sm:text-[26px] font-black tracking-tighter text-heltron-blue-dark font-display">
                HELTRON
              </span>
              <span className="w-2 h-2 rounded-full bg-heltron-red ml-0.5 mb-1 inline-block" />
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-7 text-[13px] font-medium text-gray-800 h-full">
            
            {/* 1. Tubular Batteries Mega Menu */}
            <div className="group/batteries h-full flex items-center">
              <Link
                href="/products"
                className="transition flex items-center gap-1 py-5 text-gray-800 group-hover/batteries:text-heltron-red group-focus-within/batteries:text-heltron-red font-semibold whitespace-nowrap"
              >
                <span>Tubular Batteries</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400 group-hover/batteries:text-heltron-red group-hover/batteries:rotate-180 group-focus-within/batteries:rotate-180 transition-transform duration-200" />
              </Link>

              <div className="invisible opacity-0 translate-y-1 group-hover/batteries:visible group-hover/batteries:opacity-100 group-hover/batteries:translate-y-0 group-focus-within/batteries:visible group-focus-within/batteries:opacity-100 group-focus-within/batteries:translate-y-0 transition-all duration-200 ease-out pointer-events-none group-hover/batteries:pointer-events-auto group-focus-within/batteries:pointer-events-auto absolute top-full left-0 right-0 w-full bg-white border-b border-gray-200 shadow-2xl py-8 z-50 before:content-[''] before:absolute before:-top-5 before:left-0 before:right-0 before:h-5 before:bg-transparent">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-12 gap-8 text-xs">
                    
                  {/* Featured Visual Card (3 Cols) */}
                  <div className="col-span-3 bg-linear-to-br from-red-500/10 via-red-50 to-rose-50 rounded-2xl p-5 border border-red-200 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="h-32 w-full rounded-xl overflow-hidden bg-white p-2 border border-red-200/60 shadow-xs flex items-center justify-center">
                        <img
                          src="/images/products/heltron-tubular-render.jpg"
                          alt="Heltron Tall Tubular Batteries"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-heltron-red text-white px-2 py-0.5 rounded-sm inline-block">
                        Heavy-Duty Tubular Storage
                      </span>
                      <h4 className="text-base font-black text-gray-950 font-display">
                        Heltron Tall Tubular Series
                      </h4>
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        Hadi 100-bar high-pressure spine casting &amp; 99.99% pure lead. Longest backup, zero humming, and 1,500+ deep cycles.
                      </p>
                    </div>
                    <Link
                      href="/products"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-heltron-red hover:underline"
                    >
                      <span>Explore Battery Models</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {/* Tubular Batteries By Wattage (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <BatteryCharging className="w-3.5 h-3.5 text-heltron-red" />
                      <span>Official Wattage Tiers</span>
                    </h5>
                    <ul className="space-y-2.5 text-gray-600">
                      <li>
                        <Link href="/products/heltron-150ah-tall-tubular" className="hover:text-heltron-red block group/item">
                          <strong className="text-gray-900 group-hover/item:text-heltron-red block font-bold">150AH Tall Tubular (Up to 800W)</strong>
                          <span className="text-[11px] text-gray-500">2-3 BHK homes • 1800Wh • 48-60M Warranty • ₹13,499</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/products/heltron-200ah-heavy-tubular" className="hover:text-heltron-red block group/item">
                          <strong className="text-gray-900 group-hover/item:text-heltron-red block font-bold">200AH Heavy-Duty (800W - 1500W)</strong>
                          <span className="text-[11px] text-gray-500">Best Seller • 2400Wh • Extended Outages • ₹15,999</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/products/heltron-220ah-jumbo-tubular" className="hover:text-heltron-red block group/item">
                          <strong className="text-gray-900 group-hover/item:text-heltron-red block font-bold">220AH Jumbo Tubular (1500W &amp; Above)</strong>
                          <span className="text-[11px] text-gray-500">Jumbo Capacity • 2640Wh • Air Conditioners &amp; Commercial • ₹17,999</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/e-ride" className="hover:text-heltron-red block group/item">
                          <strong className="text-gray-900 group-hover/item:text-heltron-red block font-bold">E-Ride Traction 120Ah Mobility</strong>
                          <span className="text-[11px] text-gray-500">Electric Rickshaws • 90-100 km per charge</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Pure Sine Wave Inverters & UPS (3 Cols) */}
                  <div className="col-span-3 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-heltron-red" />
                      <span>Inverters &amp; Backup Systems</span>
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
                          <strong className="text-gray-900 block">DSP Microcontroller Architecture</strong>
                          <span className="text-[11px] text-gray-500">Safe for laptops, smart TVs &amp; appliances</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/commercial-solutions" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">3-Phase Online Industrial UPS (10-50kVA)</strong>
                          <span className="text-[11px] text-gray-500">Double conversion • 0ms transfer time for ICU &amp; CNC</span>
                        </Link>
                      </li>
                      <li>
                        <Link href="/products" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">View All Battery &amp; Inverter Products</strong>
                          <span className="text-[11px] text-gray-500">Factory direct pricing &amp; doorstep setup</span>
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Battery Sizing Tools (3 Cols) */}
                  <div className="col-span-3 bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-3">
                    <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                      Battery Sizing &amp; Scrap Tools
                    </h5>
                    <div className="space-y-2">
                      <Link
                        href="/load-calculator"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <Calculator className="w-4 h-4 text-heltron-red shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">29-Appliance Load Wattage Sizer</span>
                          <span className="text-[10px] text-gray-500">Find 150AH, 200AH or 220AH requirement</span>
                        </div>
                      </Link>
                      <Link
                        href="/products"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <Recycle className="w-4 h-4 text-emerald-700 shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">Old Battery Scrap Valuation</span>
                          <span className="text-[10px] text-gray-500">Get up to ₹3,600 instant exchange bonus</span>
                        </div>
                      </Link>
                      <Link
                        href="/store-locator"
                        className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                      >
                        <MapPin className="w-4 h-4 text-heltron-red shrink-0" />
                        <div>
                          <span className="font-bold block text-xs">Find Battery Dealer Near You</span>
                          <span className="text-[10px] text-gray-500">45+ Karnataka hubs &amp; Nelamangala plant</span>
                        </div>
                      </Link>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* 2. Inverters Direct Link */}
            <Link
              href="/inverters"
              className="hover:text-heltron-red transition flex items-center gap-1 py-5 whitespace-nowrap"
            >
              <span>Inverters</span>
            </Link>

            {/* 3. Commercial & Industrial Direct Link */}
            <Link
              href="/commercial-solutions"
              className="hover:text-heltron-red transition flex items-center gap-1 py-5 whitespace-nowrap"
            >
              <span>Commercial &amp; Industrial</span>
            </Link>

            {/* 4. Solar Solutions Mega Menu */}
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
                  <div className="col-span-3 bg-linear-to-br from-amber-500/10 via-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-200 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="h-28 w-full rounded-xl overflow-hidden bg-white p-2 border border-amber-200/60 shadow-xs flex items-center justify-center">
                        <img
                          src="/images/products/heltron-solar-c10.jpg"
                          alt="PM Surya Ghar Solar C10 Battery"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-amber-500 text-gray-950 px-2 py-0.5 rounded-sm inline-block">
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
                      <Sun className="w-3.5 h-3.5 text-heltron-gold" />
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
                      <Building2 className="w-3.5 h-3.5 text-heltron-red" />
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
                        <Link href="/solar-solutions" className="hover:text-heltron-red block">
                          <strong className="text-gray-900 block">DISCOM Net-Metering Approvals</strong>
                          <span className="text-[11px] text-gray-500">End-to-end liaisoning across Karnataka &amp; India</span>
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
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* 5. Knowledge Hub */}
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
                  <div className="col-span-3 bg-linear-to-br from-blue-500/10 via-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-200 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="h-28 w-full rounded-xl overflow-hidden bg-white p-2 border border-blue-200/60 shadow-xs flex items-center justify-center">
                        <img
                          src="/images/badges/badge-iso.svg"
                          alt="ISO 9001:2015 Doorstep Warranty"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-[#0052CC] text-white px-2 py-0.5 rounded-sm inline-block">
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
                  <div className="col-span-3 bg-linear-to-br from-emerald-500/10 via-emerald-50 to-teal-50 rounded-2xl p-5 border border-emerald-200 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="h-28 w-full rounded-xl overflow-hidden bg-gray-900 border border-emerald-200/60 shadow-xs flex items-center justify-center">
                        <img
                          src="/images/corporate/nelamangala-automated-assembly.jpg"
                          alt="Nelamangala Mega Plant"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2 py-0.5 rounded-sm inline-block">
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
          <div className="flex items-center gap-2 sm:gap-4 md:gap-6">
            
            {/* Heltron Red Theme Button: "Explore Batteries" (hidden on phone to prevent overflow) */}
            <Link
              href="/products"
              className="hidden sm:inline-flex group bg-[#E31B23] hover:bg-[#C50014] text-white text-xs sm:text-[13px] font-bold px-4 sm:px-5 py-2.5 rounded-xl transition-all duration-300 shadow-md shadow-red-950/25 items-center gap-2 hover:-translate-y-0.5"
            >
              <span>Explore Batteries</span>
              <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-2.5 h-2.5 text-white" />
              </span>
            </Link>

            {/* Search Icon */}
            <div className="relative">
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-gray-700 hover:text-heltron-red transition rounded-lg hover:bg-gray-100"
                title="Search Products"
                aria-label="Search Products"
              >
                <Search className="w-5 h-5" />
              </button>

              {searchOpen && (
                <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto top-20 sm:top-10 sm:right-0 sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 p-3 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search 150Ah, solar, inverters..."
                      className="w-full text-xs p-2.5 border border-gray-200 rounded-xl outline-hidden focus:border-heltron-red bg-gray-50 text-gray-900"
                      autoFocus
                    />
                    <button
                      onClick={() => setSearchOpen(false)}
                      className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                      aria-label="Close search"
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
              className="p-2 text-gray-700 hover:text-heltron-red transition rounded-lg hover:bg-gray-100 hidden xs:inline-flex"
              title="Customer Login / Register Warranty"
              aria-label="Customer Login / Register Warranty"
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Cart Drawer Trigger */}
            <button
              onClick={() => setIsCartDrawerOpen(true)}
              className="p-2 text-gray-700 hover:text-heltron-red transition relative rounded-lg hover:bg-gray-100"
              title="Shopping Cart"
              aria-label={`Shopping Cart with ${totalItems} items`}
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-heltron-red text-white text-[10px] font-black min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 text-gray-800 hover:text-heltron-red transition rounded-lg hover:bg-gray-100"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>

        </div>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs xl:hidden animate-in fade-in"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile App Drawer (Slide-Over from Right) */}
      {mobileMenuOpen && (
        <div className="xl:hidden fixed inset-y-0 right-0 z-50 w-[88%] max-w-sm bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          
          {/* Drawer App Header */}
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-linear-to-r from-gray-950 via-gray-900 to-[#1A2A36] text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-[#C50014] to-[#E31B23] flex items-center justify-center font-bold text-white shadow-md">
                ⚡
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-white font-display">Heltron Power Hub</h3>
                <p className="text-[10px] text-gray-300">Nelamangala Mega Plant • Bengaluru</p>
              </div>
            </div>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white active:scale-90 transition"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Scrollable Content */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-6 pb-28">

            {/* Quick App Grid (8 Core Navigation Tiles) */}
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-2.5">
                Quick Access
              </span>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/products/heltron-150ah-tall-tubular"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-2xl bg-red-50/70 border border-red-100 flex flex-col justify-between active:scale-95 transition"
                >
                  <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm bg-[#E31B23] text-white self-start">50% OFF</span>
                  <div className="mt-2">
                    <h5 className="text-xs font-bold text-gray-900">150Ah Tubular</h5>
                    <p className="text-[10px] text-gray-500">₹11,999 • 2-3 BHK</p>
                  </div>
                </Link>

                <Link
                  href="/products/heltron-200ah-heavy-tubular"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100 flex flex-col justify-between active:scale-95 transition"
                >
                  <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm bg-amber-600 text-white self-start">Popular</span>
                  <div className="mt-2">
                    <h5 className="text-xs font-bold text-gray-900">200Ah Heavy</h5>
                    <p className="text-[10px] text-gray-500">₹15,999 • Long Backup</p>
                  </div>
                </Link>

                <Link
                  href="/load-calculator"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100 flex flex-col justify-between active:scale-95 transition"
                >
                  <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm bg-blue-600 text-white self-start">Smart Tool</span>
                  <div className="mt-2">
                    <h5 className="text-xs font-bold text-gray-900">Load Sizer</h5>
                    <p className="text-[10px] text-gray-500">29 Appliances</p>
                  </div>
                </Link>

                <Link
                  href="/solar-solutions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex flex-col justify-between active:scale-95 transition"
                >
                  <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm bg-emerald-600 text-white self-start">Subsidy</span>
                  <div className="mt-2">
                    <h5 className="text-xs font-bold text-gray-900">Solar Kits</h5>
                    <p className="text-[10px] text-gray-500">Rooftop On-Grid</p>
                  </div>
                </Link>

                <Link
                  href="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex flex-col justify-between active:scale-95 transition"
                >
                  <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm bg-emerald-700 text-white self-start">₹2,000 Off</span>
                  <div className="mt-2">
                    <h5 className="text-xs font-bold text-gray-900">Scrap Rebate</h5>
                    <p className="text-[10px] text-gray-500">Trade Old Battery</p>
                  </div>
                </Link>

                <Link
                  href="/store-locator"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-3 rounded-2xl bg-gray-100 border border-gray-200 flex flex-col justify-between active:scale-95 transition"
                >
                  <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm bg-gray-800 text-white self-start">Near You</span>
                  <div className="mt-2">
                    <h5 className="text-xs font-bold text-gray-900">Dealers</h5>
                    <p className="text-[10px] text-gray-500">45+ Karnataka</p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Direct Factory Assistance Card */}
            <div className="p-3.5 rounded-2xl bg-linear-to-r from-gray-950 to-[#1A2A36] text-white space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#E31B23] flex items-center justify-center text-white shrink-0">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <div>
                    <h6 className="text-xs font-bold">Factory Helpdesk</h6>
                    <p className="text-[10px] text-gray-300">Direct Engineering Support</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  Live Now
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href="tel:+917975319194"
                  className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-center text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#E31B23]" />
                  <span>Call Plant</span>
                </a>
                <a
                  href="https://wa.me/917975319194?text=Hello%20Heltron%20India%2C%20I%20need%20inverter%20battery%20advice"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-center text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Section 1: Tubular Batteries by Wattage */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                  Tubular Batteries (By Load)
                </span>
                <span className="text-[10px] font-bold text-heltron-red">Factory Direct</span>
              </div>

              <div className="space-y-2">
                <Link
                  href="/products/heltron-150ah-tall-tubular"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/80 hover:bg-gray-100 border border-gray-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-red-50 text-heltron-red flex items-center justify-center shrink-0">
                      <BatteryCharging className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h6 className="text-xs font-bold text-gray-900">150Ah Tall Tubular</h6>
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.2 bg-gray-200 text-gray-700 rounded-sm">Up to 800W</span>
                      </div>
                      <p className="text-[11px] text-gray-500">2-3 BHK • 1800Wh • ₹13,499</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>

                <Link
                  href="/products/heltron-200ah-heavy-tubular"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-red-50/40 hover:bg-red-50/70 border border-red-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-red-100 text-heltron-red flex items-center justify-center shrink-0">
                      <BatteryCharging className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h6 className="text-xs font-bold text-gray-900">200Ah Heavy-Duty</h6>
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.2 bg-heltron-red text-white rounded-sm">Best Seller</span>
                      </div>
                      <p className="text-[11px] text-gray-500">800W–1500W • 2400Wh • ₹15,999</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>

                <Link
                  href="/products/heltron-220ah-jumbo-tubular"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/80 hover:bg-gray-100 border border-gray-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h6 className="text-xs font-bold text-gray-900">220Ah Jumbo Tubular</h6>
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded-sm">1500W+</span>
                      </div>
                      <p className="text-[11px] text-gray-500">Air Conditioners • 2640Wh • ₹17,999</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>

                <Link
                  href="/inverters"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/80 hover:bg-gray-100 border border-gray-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-xs font-bold text-gray-900">Pure Sine Wave Inverters</h6>
                      <p className="text-[11px] text-gray-500">Smart DSP Microcontroller • 1100VA</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>

                <Link
                  href="/e-ride"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/80 hover:bg-gray-100 border border-gray-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-xs font-bold text-gray-900">E-Ride Traction Batteries</h6>
                      <p className="text-[11px] text-gray-500">120Ah Mobility • 90-100 km Range</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>
              </div>
            </div>

            {/* Section 2: Solar & Commercial */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block px-1">
                Solar &amp; Commercial Solutions
              </span>

              <div className="space-y-2">
                <Link
                  href="/solar-solutions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/80 hover:bg-gray-100 border border-gray-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Sun className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-xs font-bold text-gray-900">Home Rooftop Solar</h6>
                      <p className="text-[11px] text-gray-500">PM Surya Ghar Subsidy • Up to ₹78,000 Off</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>

                <Link
                  href="/commercial-solutions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/80 hover:bg-gray-100 border border-gray-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-xs font-bold text-gray-900">Commercial &amp; 3-Phase UPS</h6>
                      <p className="text-[11px] text-gray-500">10kVA–50kVA • 0ms Industrial Transfer</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>
              </div>
            </div>

            {/* Section 3: Smart Tools & Sizers */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block px-1">
                Interactive Smart Tools
              </span>

              <div className="space-y-2">
                <Link
                  href="/load-calculator"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-blue-50/40 hover:bg-blue-50/70 border border-blue-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                      <Calculator className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-xs font-bold text-gray-900">29-Appliance Load Wattage Sizer</h6>
                      <p className="text-[11px] text-gray-500">Calculate exact backup hours &amp; required Ah</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>

                <Link
                  href="/store-locator"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/80 hover:bg-gray-100 border border-gray-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gray-200 text-gray-700 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-xs font-bold text-gray-900">Store &amp; Dealer Locator</h6>
                      <p className="text-[11px] text-gray-500">45+ Authorized Karnataka outlets</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>
              </div>
            </div>

            {/* Section 4: HeltronCare & Factory Support */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block px-1">
                HeltronCare &amp; Engineering
              </span>

              <div className="space-y-2">
                <Link
                  href="/support?tab=warranty"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/80 hover:bg-gray-100 border border-gray-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-xs font-bold text-gray-900">Register Warranty Online</h6>
                      <p className="text-[11px] text-gray-500">14-Digit Serial • 48-60M Doorstep Coverage</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>

                <Link
                  href="/about-us"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/80 hover:bg-gray-100 border border-gray-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gray-100 text-gray-700 flex items-center justify-center shrink-0">
                      <Factory className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-xs font-bold text-gray-900">Nelamangala Mega Plant Tour</h6>
                      <p className="text-[11px] text-gray-500">German Hadi 100-Bar Spine Technology</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>

                <Link
                  href="/become-a-partner"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-red-50/40 hover:bg-red-50/70 border border-red-100 transition active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-red-100 text-heltron-red flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-xs font-bold text-gray-900">Become an Authorized Dealer</h6>
                      <p className="text-[11px] text-gray-500">35% Gross Margins • Direct Factory Allotment</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>
              </div>
            </div>

            {/* Statutory Policies & Links */}
            <div className="pt-2 border-t border-gray-100">
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-gray-500 px-1">
                <Link href="/privacy-policy" onClick={() => setMobileMenuOpen(false)} className="hover:text-heltron-red">
                  Privacy Policy
                </Link>
                <Link href="/terms-and-conditions" onClick={() => setMobileMenuOpen(false)} className="hover:text-heltron-red">
                  Terms &amp; Conditions
                </Link>
                <Link href="/cancellation-and-returns" onClick={() => setMobileMenuOpen(false)} className="hover:text-heltron-red">
                  Returns &amp; Refunds
                </Link>
                <Link href="/warranty-policy" onClick={() => setMobileMenuOpen(false)} className="hover:text-heltron-red">
                  Warranty Policy
                </Link>
              </div>
              <p className="text-[10px] text-gray-400 pt-3 px-1">
                © {new Date().getFullYear()} Heltron India (Sole Proprietorship Farhan). Nelamangala Plant, Bengaluru.
              </p>
            </div>

          </div>

          {/* Mobile Bottom Utility Strip */}
          <div className="p-3 border-t border-gray-100 bg-gray-50/80 flex items-center justify-between text-xs">
            <a href="tel:+917975319194" className="hover:text-heltron-red transition flex items-center gap-1.5 font-bold text-gray-800">
              <PhoneCall className="w-3.5 h-3.5 text-heltron-red" />
              <span>+91 79753 19194</span>
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPincodeModal();
              }}
              className="font-bold text-heltron-red flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-gray-200 shadow-2xs"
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
