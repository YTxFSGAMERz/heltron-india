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
  FileText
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

      {/* 2. Main Slim Navigation Bar (Exact Luminous Header Height & Proportions) */}
      <div className="border-b border-gray-100 bg-white relative">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-[68px] flex items-center justify-between">
          
          {/* Brand Logo - Styled with Luminous precision & Heltron identity */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="flex items-baseline tracking-tight">
              <span className="text-2xl sm:text-[26px] font-black tracking-tighter text-[#0B1B3D] font-display">
                HELTRON
              </span>
              <span className="w-2 h-2 rounded-full bg-heltron-red ml-0.5 mb-1 inline-block" />
            </div>
          </Link>

          {/* Desktop Navigation Links with Luxurious Mega Menus */}
          <nav className="hidden xl:flex items-center gap-8 text-[13.5px] font-medium text-gray-800 h-full">
            
            {/* 1. Solar Solutions Mega Menu */}
            <div className="group/solar h-full flex items-center">
              <Link
                href="/solar-solutions"
                className="transition flex items-center gap-1 py-5 text-gray-800 group-hover/solar:text-heltron-red group-focus-within/solar:text-heltron-red font-medium"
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
                        href="/solar-solutions"
                        className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 hover:text-heltron-red"
                      >
                        <span>Calculate Your Subsidy</span>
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
                        <span>Commercial & Industrial Solar</span>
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
                            <strong className="text-gray-900 block">Accelerated Depreciation 40% Tax</strong>
                            <span className="text-[11px] text-gray-500">Huge tax write-offs for corporate enterprises</span>
                          </Link>
                        </li>
                        <li>
                          <Link href="/solar-solutions" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">DISCOM Net-Metering Approvals</strong>
                            <span className="text-[11px] text-gray-500">End-to-end liaisoning across Karnataka & India</span>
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
                            <span className="text-[10px] text-gray-500">Instant ROI & bill reduction sizing</span>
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
                className="transition flex items-center gap-1 py-5 text-gray-800 group-hover/energy:text-heltron-red group-focus-within/energy:text-heltron-red font-medium"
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
                          Tested 5.0 hours continuous household backup with 100-bar Hadi spine casting & 48-month warranty.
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
                            <span className="text-[11px] text-gray-500">Ideal for 1 BHK & small space trolleys</span>
                          </Link>
                        </li>
                        <li>
                          <Link href="/e-ride" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">E-Ride Traction 120Ah Packs</strong>
                            <span className="text-[11px] text-gray-500">Electric Rickshaws • 90-100 km per charge</span>
                          </Link>
                        </li>
                      </ul>
                    </div>

                    {/* Pure Sine Wave Inverters (3 Cols) */}
                    <div className="col-span-3 space-y-3">
                      <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-[#0052CC]" />
                        <span>Pure Sine Wave Inverters & UPS</span>
                      </h5>
                      <ul className="space-y-2.5 text-gray-600">
                        <li>
                          <Link href="/inverters" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">Smart Pure Sine Wave 1100VA / 12V</strong>
                            <span className="text-[11px] text-gray-500">Digital LCD display • Zero fan humming</span>
                          </Link>
                        </li>
                        <li>
                          <Link href="/commercial-solutions" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">3-Phase Online UPS (10kVA - 50kVA)</strong>
                            <span className="text-[11px] text-gray-500">True Double Conversion • 0ms transfer time</span>
                          </Link>
                        </li>
                        <li>
                          <Link href="/inverters" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">Microcontroller DSP Architecture</strong>
                            <span className="text-[11px] text-gray-500">Safe for laptops, smart TVs, and routers</span>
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
                            <span className="text-[10px] text-gray-500">Calculate exact watt demand & battery hours</span>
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

            {/* 3. Shop Direct Link */}
            <Link
              href="/products"
              className="hover:text-heltron-red transition flex items-center gap-1 py-5"
            >
              <span>Shop</span>
            </Link>

            {/* 4. Support Mega Menu */}
            <div className="group/support h-full flex items-center">
              <Link
                href="/support"
                className="transition flex items-center gap-1 py-5 text-gray-800 group-hover/support:text-heltron-red group-focus-within/support:text-heltron-red font-medium"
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
                        href="/support"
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
                        <span>Warranty & Services</span>
                      </h5>
                      <ul className="space-y-2.5 text-gray-600">
                        <li>
                          <Link href="/support" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">Register 14-Digit Serial Number</strong>
                            <span className="text-[11px] text-gray-500">Instant digital warranty certificate in 60s</span>
                          </Link>
                        </li>
                        <li>
                          <Link href="/support" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">Book Free Battery Health Inspection</strong>
                            <span className="text-[11px] text-gray-500">Specific gravity & load capacity testing</span>
                          </Link>
                        </li>
                        <li>
                          <Link href="/support" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">Track Active Service Ticket</strong>
                            <span className="text-[11px] text-gray-500">Real-time status of technician visit</span>
                          </Link>
                        </li>
                      </ul>
                    </div>

                    {/* Experience Centers (3 Cols) */}
                    <div className="col-span-3 space-y-3">
                      <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] border-b border-gray-100 pb-2 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-heltron-red" />
                        <span>Authorized Hubs & Centers</span>
                      </h5>
                      <ul className="space-y-2.5 text-gray-600">
                        <li>
                          <Link href="/store-locator" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">Nelamangala Mega Plant (PIN 562130)</strong>
                            <span className="text-[11px] text-gray-500">Central factory showroom & testing lab</span>
                          </Link>
                        </li>
                        <li>
                          <Link href="/store-locator" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">JP Nagar South Bengaluru Hub</strong>
                            <span className="text-[11px] text-gray-500">Retail experience & quick exchange point</span>
                          </Link>
                        </li>
                        <li>
                          <Link href="/store-locator" className="hover:text-heltron-red block">
                            <strong className="text-gray-900 block">Mysuru & Hubballi Distribution</strong>
                            <span className="text-[11px] text-gray-500">Regional parts and service stockrooms</span>
                          </Link>
                        </li>
                      </ul>
                    </div>

                    {/* Contact Desk (3 Cols) */}
                    <div className="col-span-3 bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-3">
                      <h5 className="font-bold text-gray-900 uppercase tracking-wider text-[11px]">
                        Factory Customer Desk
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
                        <a
                          href="mailto:connect@heltronindia.com"
                          className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-200 hover:border-heltron-red text-gray-800 transition"
                        >
                          <FileText className="w-4 h-4 text-[#0052CC] shrink-0" />
                          <div>
                            <span className="font-bold block text-xs">connect@heltronindia.com</span>
                            <span className="text-[10px] text-gray-500">Response within 2 hours</span>
                          </div>
                        </a>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

            {/* 5. About Us */}
            <Link
              href="/store-locator"
              className="hover:text-heltron-red transition flex items-center gap-1 py-5"
            >
              <span>About Us</span>
            </Link>

          </nav>

          {/* Right Header Action Icons & Luminous "Enquire Now" CTA */}
          <div className="flex items-center gap-4 sm:gap-6">
            
            {/* Luminous Exact Primary Button: "Enquire Now" */}
            <Link
              href="/become-a-partner"
              className="bg-[#0052CC] hover:bg-[#0747A6] text-white text-xs sm:text-[13px] font-semibold px-4 sm:px-5 py-2.5 rounded-md transition shadow-sm hover:shadow"
            >
              Enquire Now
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
              href="/support"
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

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-gray-200 px-6 py-6 space-y-4 shadow-xl animate-in slide-in-from-top-4 duration-200">
          <div className="space-y-3 text-sm font-semibold text-gray-800">
            <Link
              href="/solar-solutions"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 border-b border-gray-100 hover:text-heltron-red"
            >
              ☀️ Solar Solutions (PM Surya Ghar)
            </Link>
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 border-b border-gray-100 hover:text-heltron-red"
            >
              🔋 Energy Solutions & Batteries
            </Link>
            <Link
              href="/load-calculator"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 border-b border-gray-100 hover:text-heltron-red"
            >
              🧮 29-Appliance Load Calculator
            </Link>
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 border-b border-gray-100 hover:text-heltron-red"
            >
              🛍️ Shop Online Catalog
            </Link>
            <Link
              href="/support"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 border-b border-gray-100 hover:text-heltron-red"
            >
              🛡️ Support & Warranty Registration
            </Link>
            <Link
              href="/store-locator"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 border-b border-gray-100 hover:text-heltron-red"
            >
              📍 Experience Centers & Dealers
            </Link>
            <Link
              href="/become-a-partner"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 border-b border-gray-100 text-heltron-red"
            >
              🤝 Become a Partner (35% Margin)
            </Link>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-gray-500">
            <a href="tel:+917975319194" className="hover:text-heltron-red transition">
              <span>Direct Desk: +91 79753 19194</span>
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPincodeModal();
              }}
              className="font-bold text-heltron-red"
            >
              PIN: {currentPincode || "562130"}
            </button>
          </div>
        </div>
      )}

    </header>
  );
}
