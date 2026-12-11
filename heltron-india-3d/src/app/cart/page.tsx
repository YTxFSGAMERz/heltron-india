"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  Tag, 
  CheckCircle2, 
  Sparkles,
  RotateCcw,
  AlertCircle
} from "lucide-react";

export default function CartPage() {
  const { 
    items, 
    updateQuantity, 
    removeFromCart, 
    clearCart,
    subtotal, 
    discount, 
    total,
    couponCode,
    applyCoupon,
    couponDiscount
  } = useCart();

  const [inputCoupon, setInputCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ text: string; error: boolean } | null>(null);
  const [hasScrapExchange, setHasScrapExchange] = useState(false);
  const scrapExchangeValue = hasScrapExchange ? 2000 : 0;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    const success = applyCoupon(inputCoupon);
    if (success) {
      setCouponMsg({ text: `Coupon ${inputCoupon.toUpperCase()} applied! ₹500 extra discount saved.`, error: false });
    } else {
      setCouponMsg({ text: "Invalid promo code. Try 'HELTRON50' or 'POWER500'.", error: true });
    }
  };

  const finalPayable = Math.max(0, total - scrapExchangeValue);

  return (
    <div className="bg-solarex-light min-h-screen py-6 sm:py-10 pb-28 md:pb-10 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-gray-200 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-solarex-slateDark font-display flex items-center gap-3">
              <ShoppingBag className="w-8 h-8 text-[#E31B23]" />
              <span>Your Shopping Cart</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Direct from Heltron Factory • 100% Genuine Tall Tubular & Solar Products
            </p>
          </div>
          {items.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs text-red-600 hover:text-red-800 font-bold self-start sm:self-auto"
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center max-w-xl mx-auto border border-gray-100 shadow-xs space-y-4">
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-heltron-red">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Your cart is currently empty</h2>
            <p className="text-xs text-gray-500 leading-relaxed max-w-md mx-auto">
              Upgrade your home backup with India&apos;s leading 150Ah Tall Tubular batteries with Flat 50% discount and free installation.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/products"
                className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold px-6 py-3.5 rounded-xl transition shadow-md shadow-heltron-red/20"
              >
                Explore Tubular Batteries
              </Link>
              <Link
                href="/load-calculator"
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold px-6 py-3.5 rounded-xl transition"
              >
                Use Load Calculator
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Items Column (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="bg-white rounded-3xl p-4 sm:p-6 border border-gray-100 shadow-xs flex flex-col sm:flex-row items-center gap-4 sm:gap-6"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-24 h-24 object-cover rounded-2xl bg-gray-50 shrink-0 border border-gray-100"
                  />

                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <span className="text-[10px] font-black uppercase tracking-wider text-heltron-blue block">
                      {item.product.capacity} • {item.product.category.replace("_", " ")}
                    </span>
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="text-base font-bold text-gray-900 hover:text-heltron-red transition line-clamp-1 mt-0.5"
                    >
                      {item.product.name}
                    </Link>
                    <div className="text-xs text-gray-500 mt-1 flex items-center justify-center sm:justify-start gap-3">
                      <span>Warranty: {item.product.warrantyMonths} Months</span>
                      <span>•</span>
                      <span className="text-green-600 font-bold">In Stock</span>
                    </div>

                    <div className="flex items-baseline justify-center sm:justify-start gap-3 mt-3">
                      <span className="text-lg font-black text-gray-900">
                        ₹{(item.product.sellingPrice * item.quantity).toLocaleString()}
                      </span>
                      <span className="text-xs text-gray-400 line-through">
                        ₹{(item.product.mrp * item.quantity).toLocaleString()}
                      </span>
                      <span className="text-[11px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-sm">
                        50% OFF
                      </span>
                    </div>
                  </div>

                  {/* Quantity & Remove Buttons */}
                  <div className="flex sm:flex-col items-center justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100 gap-4 shrink-0">
                    <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-1.5 border border-gray-200">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-lg hover:bg-white flex items-center justify-center text-gray-700 transition"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold px-2">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-lg hover:bg-white flex items-center justify-center text-gray-700 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-xs text-gray-400 hover:text-red-600 font-medium flex items-center gap-1 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}

              {/* Scrap Battery Buyback Offer Box */}
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-3xl p-6 transition">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasScrapExchange}
                    onChange={(e) => setHasScrapExchange(e.target.checked)}
                    className="mt-1 w-5 h-5 text-emerald-600 rounded-sm border-gray-300 focus:ring-emerald-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <RotateCcw className="w-4 h-4 text-emerald-700" />
                      <h4 className="text-sm font-bold text-emerald-950">
                        Exchange an Old Inverter Battery & Get ₹2,000 Instant Buyback Rebate
                      </h4>
                    </div>
                    <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                      Got an old battery of any brand (Luminous, Exide, Amaron, etc.)? Our delivery technician will pick it up at the time of delivery and discount ₹2,000 from your bill.
                    </p>
                  </div>
                </label>
              </div>

              {/* Trust Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                <div className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center gap-3">
                  <Truck className="w-6 h-6 text-heltron-blue shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-gray-900">Zero Delivery Fee</h5>
                    <p className="text-[11px] text-gray-500">Free delivery within 24-48 hrs</p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-green-600 shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-gray-900">Free Expert Setup</h5>
                    <p className="text-[11px] text-gray-500">Doorstep installation included</p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-4 border border-gray-100 flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-heltron-gold shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-gray-900">100% Genuine</h5>
                    <p className="text-[11px] text-gray-500">Direct from Nelamangala plant</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Order Summary Column (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-6">
                <h3 className="text-base font-bold text-gray-900 pb-4 border-b border-gray-100">
                  Order Summary
                </h3>

                {/* Promo Code Input */}
                <form onSubmit={handleApplyCoupon} className="space-y-2">
                  <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-heltron-red" />
                    <span>Have a Promo Coupon?</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. HELTRON50"
                      value={inputCoupon}
                      onChange={(e) => setInputCoupon(e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold uppercase text-gray-800 focus:outline-hidden focus:border-heltron-red"
                    />
                    <button
                      type="submit"
                      className="bg-gray-900 hover:bg-black text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                    >
                      Apply
                    </button>
                  </div>
                  {couponMsg && (
                    <div className={`text-xs font-semibold p-2.5 rounded-lg flex items-center gap-1.5 ${
                      couponMsg.error ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
                    }`}>
                      {couponMsg.error ? <AlertCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{couponMsg.text}</span>
                    </div>
                  )}
                </form>

                {/* Price Breakdown */}
                <div className="space-y-2.5 text-xs text-gray-600 border-t border-gray-100 pt-4">
                  <div className="flex justify-between">
                    <span>Total MRP:</span>
                    <span className="line-through text-gray-400">₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-green-700 font-bold">
                    <span>Factory Direct Discount:</span>
                    <span>-₹{discount.toLocaleString()}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-green-700 font-bold">
                      <span>Promo Coupon ({couponCode}):</span>
                      <span>-₹{couponDiscount.toLocaleString()}</span>
                    </div>
                  )}
                  {hasScrapExchange && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>Old Battery Scrap Buyback:</span>
                      <span>-₹{scrapExchangeValue.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping & Delivery:</span>
                    <span className="text-green-700 font-bold uppercase">Free</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Doorstep Installation:</span>
                    <span className="text-green-700 font-bold uppercase">Free</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18% Included):</span>
                    <span className="text-gray-500">₹{Math.round(finalPayable * 0.18 / 1.18).toLocaleString()}</span>
                  </div>

                  {/* Final Total */}
                  <div className="flex justify-between items-baseline pt-4 border-t border-gray-200">
                    <span className="text-sm font-bold text-gray-900">Total Payable:</span>
                    <span className="text-2xl font-black text-solarex-slateDark">
                      ₹{finalPayable.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Checkout CTA */}
                <Link
                  href="/checkout"
                  className="w-full bg-[#E31B23] hover:bg-[#C50014] text-white py-4 rounded-xl font-bold text-sm transition shadow-lg shadow-[#E31B23]/25 flex items-center justify-center gap-2 text-center"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="text-center">
                  <span className="text-[11px] text-gray-400">
                    Safe & Secure Checkout • Cash on Delivery / UPI Available
                  </span>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
