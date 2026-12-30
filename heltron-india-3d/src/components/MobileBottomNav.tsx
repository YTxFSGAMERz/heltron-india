"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { Home, BatteryCharging, Calculator, ShoppingBag, Headphones } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems } = useCart();

  const isHome = pathname === "/";
  const isBatteries = pathname.startsWith("/products") || pathname === "/inverters";
  const isCalculator = pathname === "/load-calculator";
  const isSupport = pathname.startsWith("/support") || pathname === "/contact-us";

  return (
    <nav
      aria-label="Mobile Bottom App Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-2xl border-t border-gray-200/80 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] pb-safe transition-transform duration-300 select-none"
    >
      <div className="grid grid-cols-5 h-16 max-w-md mx-auto items-center px-2 relative">
        
        {/* 1. Home Tab */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 ${
            isHome ? "text-[#E31B23]" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <div className={`p-1 rounded-xl transition-colors ${isHome ? "bg-red-50" : ""}`}>
            <Home className={`w-5 h-5 ${isHome ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          </div>
          <span className={`text-[10px] mt-0.5 tracking-tight ${isHome ? "font-bold text-[#E31B23]" : "font-medium"}`}>
            Home
          </span>
          {isHome && <span className="w-1 h-1 bg-[#E31B23] rounded-full mt-0.5" />}
        </Link>

        {/* 2. Batteries Tab */}
        <Link
          href="/products"
          className={`flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 ${
            isBatteries ? "text-[#E31B23]" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <div className={`p-1 rounded-xl transition-colors ${isBatteries ? "bg-red-50" : ""}`}>
            <BatteryCharging className={`w-5 h-5 ${isBatteries ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          </div>
          <span className={`text-[10px] mt-0.5 tracking-tight ${isBatteries ? "font-bold text-[#E31B23]" : "font-medium"}`}>
            Batteries
          </span>
          {isBatteries && <span className="w-1 h-1 bg-[#E31B23] rounded-full mt-0.5" />}
        </Link>

        {/* 3. Center Hero Action: Elevated Smart Load Sizer */}
        <Link
          href="/load-calculator"
          className="flex flex-col items-center justify-center relative -top-3.5 group active:scale-95 transition-transform"
          aria-label="Interactive 29-Appliance Load Sizer"
        >
          <div className={`w-13 h-13 rounded-full flex items-center justify-center shadow-[0_8px_20px_rgba(227,27,35,0.35)] border-[3.5px] border-white transition-all ${
            isCalculator
              ? "bg-gradient-to-tr from-[#99000F] to-[#E31B23] ring-2 ring-[#E31B23]"
              : "bg-gradient-to-tr from-[#C50014] to-[#E31B23] group-hover:scale-105"
          }`}>
            <Calculator className="w-6 h-6 text-white stroke-[2.2]" />
          </div>
          <span className={`text-[10px] mt-1 tracking-tight font-extrabold ${
            isCalculator ? "text-[#E31B23]" : "text-gray-800"
          }`}>
            Load Sizer
          </span>
        </Link>

        {/* 4. Support Tab */}
        <Link
          href="/support"
          className={`flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 ${
            isSupport ? "text-[#E31B23]" : "text-gray-500 hover:text-gray-900"
          }`}
        >
          <div className={`p-1 rounded-xl transition-colors ${isSupport ? "bg-red-50" : ""}`}>
            <Headphones className={`w-5 h-5 ${isSupport ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          </div>
          <span className={`text-[10px] mt-0.5 tracking-tight ${isSupport ? "font-bold text-[#E31B23]" : "font-medium"}`}>
            Support
          </span>
          {isSupport && <span className="w-1 h-1 bg-[#E31B23] rounded-full mt-0.5" />}
        </Link>

        {/* 5. Cart Tab (Drawer Trigger) */}
        <button
          type="button"
          onClick={() => router.push("/cart")}
          className="flex flex-col items-center justify-center py-1 transition-all duration-150 active:scale-90 text-gray-500 hover:text-[#E31B23] relative"
          aria-label={`Shopping cart with ${totalItems} items`}
        >
          <div className="p-1 rounded-xl relative">
            <ShoppingBag className="w-5 h-5 stroke-[1.8]" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#E31B23] text-white text-[9px] font-black min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-sm animate-in zoom-in-75">
                {totalItems > 99 ? "99+" : totalItems}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5 tracking-tight font-medium">
            Cart
          </span>
        </button>

      </div>
    </nav>
  );
}
