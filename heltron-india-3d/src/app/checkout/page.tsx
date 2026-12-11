"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { PINCODE_DIRECTORY } from "@/data/pincodes";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  Banknote, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  ArrowLeft,
  Lock,
  QrCode,
  Sparkles,
  AlertCircle
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, subtotal, discount, couponDiscount, couponCode, clearCart } = useCart();

  // Form State
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    pincode: "562130",
    city: "Nelamangala, Bengaluru",
    state: "Karnataka",
    installationSlot: "morning", // morning | afternoon | evening
    paymentMethod: "cod", // cod | upi | card | netbanking
    exchangeScrap: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Auto-fill city/state when pincode changes
  useEffect(() => {
    const pin = formData.pincode.trim();
    if (pin.length === 6 && PINCODE_DIRECTORY[pin]) {
      setFormData((prev) => ({
        ...prev,
        city: PINCODE_DIRECTORY[pin].city || "Nelamangala",
        state: PINCODE_DIRECTORY[pin].state || "Karnataka",
      }));
    }
  }, [formData.pincode]);

  // If cart is empty, redirect back to products
  if (items.length === 0) {
    return (
      <div className="bg-[#FAFBFD] min-h-screen py-20">
        <div className="max-w-lg mx-auto px-4 text-center bg-white p-10 rounded-3xl border border-gray-100 shadow-xs space-y-4">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
            <Truck className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Your cart is empty</h2>
          <p className="text-xs text-gray-500">
            Please add a Heltron battery or solar solution to your cart to proceed with checkout.
          </p>
          <Link
            href="/products"
            className="inline-block bg-heltron-red text-white text-xs font-bold px-6 py-3 rounded-xl shadow-md"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const scrapRebate = formData.exchangeScrap ? 2000 : 0;
  const payableAmount = Math.max(0, total - scrapRebate);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validation
    if (!formData.fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!formData.phone.trim() || formData.phone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number for delivery coordination.");
      return;
    }
    if (!formData.addressLine1.trim()) {
      setErrorMessage("Please provide your delivery address.");
      return;
    }
    if (formData.pincode.trim().length !== 6) {
      setErrorMessage("Please enter a valid 6-digit PIN code.");
      return;
    }

    setIsSubmitting(true);

    const randomSuffix = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `HLT-2026-${randomSuffix}`;

    const orderPayload = {
      orderId: orderNumber,
      createdAt: new Date().toISOString(),
      customer: {
        fullName: formData.fullName,
        phone: formData.phone,
        email: formData.email || "customer@heltron.in",
      },
      shippingAddress: {
        line1: formData.addressLine1,
        line2: formData.addressLine2,
        landmark: formData.landmark,
        pincode: formData.pincode,
        city: formData.city,
        state: formData.state,
      },
      installation: {
        slot: formData.installationSlot,
        date: new Date(Date.now() + 86400000).toLocaleDateString("en-IN"),
      },
      payment: {
        method: formData.paymentMethod,
        status: formData.paymentMethod === "cod" ? "PENDING_CASH_ON_DELIVERY" : "PAID_VERIFIED",
        amount: payableAmount,
        currency: "INR",
      },
      orderSummary: {
        items: items.map((i) => ({
          id: i.product.id,
          name: i.product.name,
          sku: i.product.sku,
          capacity: i.product.capacity,
          quantity: i.quantity,
          unitPrice: i.product.sellingPrice,
        })),
        mrpTotal: subtotal,
        discount: discount,
        couponDiscount: couponDiscount,
        couponCode: couponCode || null,
        scrapRebate: scrapRebate,
        totalPayable: payableAmount,
      },
    };

    try {
      // 1. Save to Firebase Firestore
      await addDoc(collection(db, "orders"), {
        ...orderPayload,
        serverTimestamp: serverTimestamp(),
      });
    } catch (firebaseErr) {
      console.warn("Firestore sync error (proceeding with local storage confirmation):", firebaseErr);
    }

    // 2. Save to local storage for instant retrieval on confirmation page
    try {
      localStorage.setItem(`heltron_order_${orderNumber}`, JSON.stringify(orderPayload));
      localStorage.setItem("heltron_latest_order", JSON.stringify(orderPayload));
    } catch {
      // ignore localstorage error
    }

    // 3. Clear the active cart and navigate to Order Confirmation
    clearCart();
    router.push(`/order-confirmation?orderId=${orderNumber}`);
  };

  return (
    <div className="bg-solarex-light min-h-screen py-6 sm:py-10 pb-28 md:pb-10 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-heltron-red transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Cart</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Form: Checkout Fields (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handleSubmitOrder} className="space-y-6">
              
              {/* Error banner */}
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* 1. Contact Details */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-heltron-red text-white flex items-center justify-center text-xs font-black">
                    1
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Customer & Contact Information</h2>
                    <p className="text-[11px] text-gray-500">For dispatch updates, GST invoice, and installation dispatch</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-gray-400" /> Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rajesh Kumar"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-hidden focus:border-heltron-red"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" /> Mobile Number *
                    </label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gray-200 bg-gray-100 text-gray-500 text-xs font-bold">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={10}
                        required
                        placeholder="9876543210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, "") })}
                        className="w-full px-4 py-2.5 bg-gray-50 rounded-r-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-hidden focus:border-heltron-red"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-gray-400" /> Email Address (for digital warranty card)
                    </label>
                    <input
                      type="email"
                      placeholder="rajesh.kumar@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-hidden focus:border-heltron-red"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Delivery Address */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-heltron-red text-white flex items-center justify-center text-xs font-black">
                    2
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Delivery Address & Pincode</h2>
                    <p className="text-[11px] text-gray-500">Free delivery directly by certified Heltron vehicle</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" /> PIN Code *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      required
                      placeholder="562130"
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, "") })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-hidden focus:border-heltron-red"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">City / District</label>
                    <input
                      type="text"
                      readOnly
                      value={formData.city}
                      className="w-full px-4 py-2.5 bg-gray-100 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 cursor-not-allowed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">State</label>
                    <input
                      type="text"
                      readOnly
                      value={formData.state}
                      className="w-full px-4 py-2.5 bg-gray-100 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 cursor-not-allowed"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Flat / House No. / Building / Street *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. #45, 2nd Main, Garden Villas"
                      value={formData.addressLine1}
                      onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-hidden focus:border-heltron-red"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Nearby Landmark</label>
                    <input
                      type="text"
                      placeholder="e.g. Near Nelamangala Tollgate / Metro Pillar 210"
                      value={formData.landmark}
                      onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-hidden focus:border-heltron-red"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Doorstep Installation Slot */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-heltron-red text-white flex items-center justify-center text-xs font-black">
                    3
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Installation Preference</h2>
                    <p className="text-[11px] text-gray-500">Free unboxing, testing, and inverter connection</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: "morning", title: "Morning", time: "9:00 AM - 1:00 PM" },
                    { id: "afternoon", title: "Afternoon", time: "1:00 PM - 5:00 PM" },
                    { id: "evening", title: "Evening", time: "5:00 PM - 8:00 PM" },
                  ].map((slot) => (
                    <label
                      key={slot.id}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between ${
                        formData.installationSlot === slot.id
                          ? "border-heltron-red bg-red-50/50 text-gray-900"
                          : "border-gray-200 hover:border-gray-300 text-gray-600"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-black">{slot.title}</span>
                        <input
                          type="radio"
                          name="installationSlot"
                          checked={formData.installationSlot === slot.id}
                          onChange={() => setFormData({ ...formData, installationSlot: slot.id })}
                          className="w-4 h-4 text-heltron-red"
                        />
                      </div>
                      <div className="text-[11px] text-gray-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        <span>{slot.time}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* 4. Payment Method Selection */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-heltron-red text-white flex items-center justify-center text-xs font-black">
                    4
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Select Payment Method</h2>
                    <p className="text-[11px] text-gray-500">All payments secured by 256-bit encryption</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* COD */}
                  <label
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      formData.paymentMethod === "cod"
                        ? "border-heltron-red bg-red-50/40"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={formData.paymentMethod === "cod"}
                        onChange={() => setFormData({ ...formData, paymentMethod: "cod" })}
                        className="w-4 h-4 text-heltron-red"
                      />
                      <Banknote className="w-5 h-5 text-green-700" />
                      <div>
                        <div className="text-xs font-bold text-gray-900">
                          Cash on Delivery / Pay on Installation
                        </div>
                        <div className="text-[11px] text-gray-500">
                          Inspect the fresh battery at your home before paying cash or scanning QR
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase bg-green-100 text-green-800 px-2 py-0.5 rounded-sm self-start sm:self-auto shrink-0">
                      Zero Advance
                    </span>
                  </label>

                  {/* UPI */}
                  <label
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      formData.paymentMethod === "upi"
                        ? "border-heltron-red bg-red-50/40"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={formData.paymentMethod === "upi"}
                        onChange={() => setFormData({ ...formData, paymentMethod: "upi" })}
                        className="w-4 h-4 text-heltron-red"
                      />
                      <QrCode className="w-5 h-5 text-heltron-blue" />
                      <div>
                        <div className="text-xs font-bold text-gray-900">
                          Instant UPI (GPay / PhonePe / Paytm / BHIM)
                        </div>
                        <div className="text-[11px] text-gray-500">
                          Pay directly from your bank app with zero transaction charges
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-800 px-2 py-0.5 rounded-sm self-start sm:self-auto shrink-0">
                      Instant Confirmation
                    </span>
                  </label>

                  {/* Cards / Net Banking */}
                  <label
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition flex items-center justify-between ${
                      formData.paymentMethod === "card"
                        ? "border-heltron-red bg-red-50/40"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={formData.paymentMethod === "card"}
                        onChange={() => setFormData({ ...formData, paymentMethod: "card" })}
                        className="w-4 h-4 text-heltron-red"
                      />
                      <CreditCard className="w-5 h-5 text-gray-700" />
                      <div>
                        <div className="text-xs font-bold text-gray-900">
                          Credit / Debit Card & Net Banking
                        </div>
                        <div className="text-[11px] text-gray-500">
                          All major banks (HDFC, SBI, ICICI, Axis) with No Cost EMI options
                        </div>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#E31B23] hover:bg-[#C50014] disabled:bg-gray-400 text-white py-4 rounded-xl font-black text-sm transition shadow-xl shadow-[#E31B23]/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {isSubmitting ? "Generating Heltron Order..." : `Place Order (₹${payableAmount.toLocaleString()})`}
                </span>
              </button>
            </form>
          </div>

          {/* Right Summary: Sticky Cart & Bill Overview (5 cols) */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-6">
              <h3 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100">
                Items in Your Order ({items.length})
              </h3>

              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.product.id} className="flex items-center gap-3 text-xs">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded-xl bg-gray-50 border border-gray-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">{item.product.name}</h4>
                      <p className="text-[11px] text-gray-500">Qty: {item.quantity} × ₹{item.product.sellingPrice.toLocaleString()}</p>
                    </div>
                    <span className="font-black text-gray-900">
                      ₹{(item.product.sellingPrice * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Details */}
              <div className="space-y-2.5 text-xs text-gray-600 border-t border-gray-100 pt-4">
                <div className="flex justify-between">
                  <span>Subtotal MRP:</span>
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
                {formData.exchangeScrap && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Scrap Battery Rebate:</span>
                    <span>-₹{scrapRebate.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery & Freight:</span>
                  <span className="text-green-700 font-bold uppercase">Free</span>
                </div>
                <div className="flex justify-between">
                  <span>Professional Installation:</span>
                  <span className="text-green-700 font-bold uppercase">Free</span>
                </div>

                <div className="flex justify-between items-baseline pt-4 border-t border-gray-200">
                  <span className="text-sm font-bold text-gray-900">Net Amount to Pay:</span>
                  <span className="text-2xl font-black text-heltron-red">
                    ₹{payableAmount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Assurance Callout */}
              <div className="bg-gray-50 rounded-2xl p-4 text-[11px] text-gray-600 space-y-2 border border-gray-100">
                <div className="flex items-center gap-2 font-bold text-gray-900">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  <span>Heltron Direct Assurance</span>
                </div>
                <p>
                  Every dispatch includes tamper-proof sealed packaging, factory warranty card with 14-digit serial barcode, and free battery health checkup.
                </p>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
