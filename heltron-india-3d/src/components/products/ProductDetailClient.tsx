"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PRODUCTS, Product } from "@/data/products";
import { PINCODE_DIRECTORY } from "@/data/pincodes";
import { useCart } from "@/context/CartContext";
import { 
  Zap, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  CheckCircle2, 
  ShoppingBag, 
  PhoneCall, 
  ArrowRight, 
  Sliders, 
  Sparkles, 
  ChevronRight, 
  MapPin 
} from "lucide-react";
import SolarexCallToAction from "@/components/SolarexCallToAction";

interface ProductDetailClientProps {
  initialProduct: Product;
}

export default function ProductDetailClient({ initialProduct }: ProductDetailClientProps) {
  const router = useRouter();
  const product = initialProduct;
  const { addToCart } = useCart();

  // Local interactive states
  const [exchangeScrap, setExchangeScrap] = useState(false);
  const scrapDiscount = 2000;
  const effectivePrice = exchangeScrap ? Math.max(0, product.sellingPrice - scrapDiscount) : product.sellingPrice;

  // Real-time Backup Simulation Slider
  const [simulateLoadWatts, setSimulateLoadWatts] = useState<number>(365); // Heltron standard benchmark load
  const isBattery = product.category === "tubular_batteries" || product.slug.includes("150ah") || product.slug.includes("200ah") || product.slug.includes("220ah") || product.slug.includes("100ah");
  
  // Calculate backup hours for this specific battery
  const backupHours = useMemo(() => {
    if (!isBattery || !product.capacityValue) return "0.0";
    // Ah * 12V * 0.8 efficiency factor
    const wattHours = product.capacityValue * (product.voltage || 12) * 0.8;
    return (wattHours / Math.max(50, simulateLoadWatts)).toFixed(1);
  }, [isBattery, product.capacityValue, product.voltage, simulateLoadWatts]);

  // Pincode validation state
  const [pinInput, setPinInput] = useState("562130");
  const [pinResult, setPinResult] = useState<string | null>("Delivery within 24 Hours • Free Installation Available");

  const checkPin = (e: React.FormEvent) => {
    e.preventDefault();
    const found = PINCODE_DIRECTORY[pinInput.trim()];
    if (found) {
      setPinResult(`Serviceable! Delivery to ${found.city}, ${found.state} in ${found.deliveryDays} day(s). Installation included.`);
    } else if (pinInput.trim().length === 6) {
      setPinResult(`Standard Delivery available to PIN ${pinInput} within 2-3 business days.`);
    } else {
      setPinResult("Please enter a valid 6-digit Indian PIN code.");
    }
  };

  const handleBuyNow = () => {
    addToCart(product, 1);
    router.push("/checkout");
  };

  return (
    <div className="bg-solarex-light min-h-screen py-8 pb-32 md:pb-8 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 mb-6 font-medium">
          <Link href="/" className="hover:text-heltron-red transition">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <Link href="/products" className="hover:text-heltron-red transition">Products</Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-gray-900 font-bold truncate">{product.name}</span>
        </nav>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Media Showcase (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xs relative group overflow-hidden">
              {product.badge && (
                <span className="absolute top-4 left-4 bg-heltron-red text-white text-[10px] font-black uppercase px-3 py-1 rounded-full shadow-md z-10">
                  {product.badge}
                </span>
              )}
              <div className="aspect-square relative flex items-center justify-center p-4">
                <img
                  src={product.image}
                  alt={`Heltron ${product.name} - Front View`}
                  width={450}
                  height={450}
                  className="max-h-full max-w-full object-contain rounded-2xl group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="text-center pt-4 border-t border-gray-100 flex items-center justify-center gap-6 text-xs text-gray-500 font-semibold">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-green-600" /> {product.warranty}
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-heltron-red" /> Factory Charged
                </span>
              </div>
            </div>

            {/* Value Trust Strip */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl p-3 border border-gray-100 text-center">
                <Truck className="w-5 h-5 text-heltron-blue mx-auto mb-1" />
                <div className="text-[11px] font-bold text-gray-900">Free Express Delivery</div>
                <div className="text-[10px] text-gray-500">Pan-India Network</div>
              </div>
              <div className="bg-white rounded-2xl p-3 border border-gray-100 text-center">
                <ShieldCheck className="w-5 h-5 text-green-600 mx-auto mb-1" />
                <div className="text-[11px] font-bold text-gray-900">Doorstep Replacement</div>
                <div className="text-[10px] text-gray-500">Zero-Hassle Claim</div>
              </div>
              <div className="bg-white rounded-2xl p-3 border border-gray-100 text-center">
                <RotateCcw className="w-5 h-5 text-heltron-gold mx-auto mb-1" />
                <div className="text-[11px] font-bold text-gray-900">Scrap Buyback</div>
                <div className="text-[10px] text-gray-500">Get up to ₹2,500 off</div>
              </div>
            </div>

          </div>

          {/* Right Column: Buying Information & Configurators (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Header info */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-heltron-blue-dark text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-sm">
                  {product.category.replace("_", " ")}
                </span>
                <span className="text-xs text-gray-400 font-medium">SKU: {product.sku}</span>
                <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-sm">
                  In Stock & Ready to Dispatch
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 font-display">
                {product.name}
              </h1>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                {product.shortDescription}
              </p>
            </div>

            {/* Price Box & Scrap Battery Exchange */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 solarex-shadow space-y-4">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-black text-solarex-slateDark">
                  ₹{effectivePrice.toLocaleString()}
                </span>
                <span className="text-sm text-gray-400 line-through">
                  ₹{product.mrp.toLocaleString()}
                </span>
                <span className="bg-[#E31B23]/10 text-[#E31B23] text-xs font-black px-2.5 py-1 rounded-md">
                  {product.discountPercent}% OFF (Factory Direct)
                </span>
                <span className="text-[11px] text-gray-500 block w-full">
                  Inclusive of all taxes & 18% GST • Free Installation Included
                </span>
              </div>

              {/* Scrap Battery Exchange Toggle */}
              {isBattery && (
                <div className="border border-[#E31B23]/30 bg-[#E31B23]/5 rounded-2xl p-4 transition">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exchangeScrap}
                      onChange={(e) => setExchangeScrap(e.target.checked)}
                      className="mt-1 w-4 h-4 text-[#E31B23] rounded-sm border-gray-300 focus:ring-[#E31B23]"
                    />
                    <div>
                      <div className="text-xs font-bold text-solarex-slateDark flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#E31B23] fill-[#E31B23]" />
                        <span>Exchange any old inverter battery (Any Brand) and save an extra ₹{scrapDiscount.toLocaleString()}!</span>
                      </div>
                      <p className="text-[11px] text-gray-600 mt-0.5">
                        Our Heltron delivery technician will safely collect your spent battery during delivery and recycle safely under EPR norms.
                      </p>
                    </div>
                  </label>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => addToCart(product, 1)}
                  className="flex-1 bg-solarex-slateDark hover:bg-[#253949] text-white py-3.5 px-6 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-xs"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  onClick={handleBuyNow}
                  className="flex-1 bg-[#E31B23] hover:bg-[#C50014] text-white py-3.5 px-6 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-[#E31B23]/25"
                >
                  <span>Buy Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="tel:+917975319194"
                  className="w-full sm:w-auto bg-gray-100 hover:bg-gray-200 text-gray-800 py-3.5 px-4 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2"
                  title="Speak to Heltron Battery Expert"
                >
                  <PhoneCall className="w-4 h-4 text-[#E31B23]" />
                  <span>Talk to Battery Expert</span>
                </a>
              </div>
            </div>

            {/* Interactive Live Backup Simulator Widget (for batteries) */}
            {isBattery && (
              <div className="bg-linear-to-br from-heltron-blue-dark to-[#0f2854] text-white rounded-3xl p-6 shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-heltron-red/10 rounded-full blur-3xl" />
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-heltron-gold" />
                      <h3 className="text-sm font-bold tracking-tight">
                        Live Backup Simulator for {product.capacity}
                      </h3>
                    </div>
                    <span className="text-[10px] bg-white/10 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider text-heltron-gold">
                      Heltron Benchmark Sizer
                    </span>
                  </div>

                  <div className="bg-white/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-md">
                    <div>
                      <div className="text-[11px] text-gray-300">Simulated Household Load:</div>
                      <div className="text-xl font-black text-white">{simulateLoadWatts} Watts</div>
                      <div className="text-[10px] text-gray-400">
                        {simulateLoadWatts === 365 
                          ? "(1 Ceiling Fan 75W + 1 LED Tube 40W + 1 LED TV 100W + 1 Inverter Refrigerator 150W)"
                          : `(Approx ${Math.round(simulateLoadWatts / 75)} fans or appliances running simultaneously)`}
                      </div>
                    </div>

                    <div className="bg-white text-gray-900 rounded-xl px-5 py-3 text-center shrink-0 shadow-lg">
                      <div className="text-[10px] uppercase font-bold text-heltron-blue">Estimated Backup</div>
                      <div className="text-3xl font-black text-heltron-red font-display">{backupHours} hrs</div>
                      <div className="text-[9px] text-gray-500 font-semibold">Continuous Run</div>
                    </div>
                  </div>

                  {/* Load Slider & Presets */}
                  <div className="space-y-2">
                    <input
                      type="range"
                      min={100}
                      max={700}
                      step={25}
                      value={simulateLoadWatts}
                      onChange={(e) => setSimulateLoadWatts(Number(e.target.value))}
                      className="w-full accent-heltron-red cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-gray-300">
                      <button onClick={() => setSimulateLoadWatts(150)} className="hover:text-white underline">
                        Light Load (150W)
                      </button>
                      <button onClick={() => setSimulateLoadWatts(365)} className="text-heltron-gold font-bold underline">
                        Heltron Benchmark (365W)
                      </button>
                      <button onClick={() => setSimulateLoadWatts(600)} className="hover:text-white underline">
                        Heavy Load (600W)
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Pincode Availability Checker */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-heltron-red" />
                <span>Check Delivery & Installation to Your Pincode</span>
              </h3>
              <form onSubmit={checkPin} className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit PIN (e.g. 562130, 560078)"
                  className="flex-1 px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold text-gray-800 focus:outline-hidden focus:border-heltron-red"
                />
                <button
                  type="submit"
                  className="bg-heltron-blue-dark hover:bg-black text-white text-xs font-bold px-5 py-2.5 rounded-xl transition"
                >
                  Verify PIN
                </button>
              </form>
              {pinResult && (
                <div className="text-xs font-semibold text-green-700 bg-green-50 p-3 rounded-xl border border-green-100 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                  <span>{pinResult}</span>
                </div>
              )}
            </div>

            {/* Key Features Bullet List */}
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs">
              <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-heltron-red" />
                <span>Why Choose Heltron {product.name}?</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.keyFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Detailed Technical Specifications Table */}
        <div className="mt-16 bg-white rounded-3xl p-8 border border-gray-100 shadow-xs">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-widest text-heltron-blue">
              Engineered for Indian Power Conditions
            </span>
            <h2 className="text-2xl font-black text-gray-900 mt-1 mb-6 font-display">
              Technical Specifications
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {Object.entries(product.specs).map(([specKey, specVal]) => (
              <div
                key={specKey}
                className="flex items-center justify-between py-3 border-b border-gray-100 text-xs"
              >
                <span className="text-gray-500 font-medium">{specKey}</span>
                <span className="text-gray-900 font-bold text-right">{specVal}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Heltron Care & Warranty Direct Replacement Banner */}
        <div className="mt-12 bg-linear-to-r from-gray-900 via-heltron-blue-dark to-gray-900 text-white rounded-3xl p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-green-400" />
              <span className="text-xs font-black uppercase tracking-wider text-green-400">
                100% Genuine Heltron Guarantee
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black">
              Doorstep Replacement Warranty • Free In-Home Technician
            </h3>
            <p className="text-xs text-gray-300 max-w-2xl">
              Every Heltron battery comes with our 14-digit verifiable barcode. Simply register your serial number on HeltronCare portal for instant digital warranty certificate and priority service.
            </p>
          </div>
          <Link
            href="/support"
            className="bg-white text-gray-900 hover:bg-gray-100 px-6 py-3.5 rounded-2xl font-bold text-xs shrink-0 transition shadow-lg"
          >
            Register Warranty
          </Link>
        </div>

        {/* Related Products Recommendation */}
        <div className="mt-16">
          <div className="flex justify-between items-end mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-heltron-red">
                Complete Power Solution
              </span>
              <h2 className="text-2xl font-black text-gray-900 font-display">
                Pair with Compatible Heltron Inverters
              </h2>
            </div>
            <Link href="/products" className="text-xs font-bold text-heltron-blue hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4).map((rel) => (
              <div
                key={rel.id}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-square bg-gray-50 rounded-xl mb-4 overflow-hidden p-3 flex items-center justify-center">
                    <img src={rel.image} alt={rel.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <span className="text-[10px] font-black uppercase text-heltron-blue block mb-1">
                    {rel.capacity}
                  </span>
                  <h4 className="text-xs font-bold text-gray-900 line-clamp-2">
                    {rel.name}
                  </h4>
                </div>
                <div className="pt-4 border-t border-gray-100 mt-4 flex items-baseline justify-between">
                  <div>
                    <span className="text-xs font-black text-gray-900">
                      ₹{rel.sellingPrice.toLocaleString()}
                    </span>
                  </div>
                  <Link
                    href={`/products/${rel.slug}`}
                    className="text-xs font-bold text-heltron-red hover:underline"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Solarex Call To Action Banner */}
      <div className="mt-20">
        <SolarexCallToAction />
      </div>

      {/* Native Mobile Sticky Buy Bar */}
      <div className="fixed bottom-16 left-0 right-0 z-30 md:hidden bg-white/95 backdrop-blur-xl border-t border-gray-200/80 px-4 py-2.5 flex items-center justify-between shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-gray-400 font-medium line-through">
              MRP ₹{product.mrp.toLocaleString()}
            </span>
            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded-sm bg-green-100 text-green-800">
              {product.discountPercent}% OFF
            </span>
          </div>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-lg font-black text-gray-950 font-display">
              ₹{effectivePrice.toLocaleString()}
            </span>
            <span className="text-[9px] font-semibold text-gray-500">
              • Free Install
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => addToCart(product, 1)}
            className="w-10 h-10 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-900 border border-gray-200 flex items-center justify-center active:scale-90 transition shadow-2xs"
            aria-label="Add to cart"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
          <button
            onClick={handleBuyNow}
            className="bg-linear-to-tr from-[#C50014] to-[#E31B23] hover:from-[#A80010] hover:to-[#C50014] text-white px-5 py-2.5 rounded-2xl font-black text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-red-950/25 active:scale-95"
          >
            <span>Buy Now</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
