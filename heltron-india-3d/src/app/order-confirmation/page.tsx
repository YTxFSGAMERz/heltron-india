"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { 
  CheckCircle2, 
  Truck, 
  MapPin, 
  PhoneCall, 
  Download, 
  Printer, 
  Clock, 
  ShieldCheck, 
  ArrowRight,
  PackageCheck,
  Calendar
} from "lucide-react";

interface OrderData {
  orderId: string;
  createdAt: string;
  customer: {
    fullName: string;
    phone: string;
    email: string;
  };
  shippingAddress: {
    line1: string;
    line2?: string;
    landmark?: string;
    pincode: string;
    city: string;
    state: string;
  };
  installation: {
    slot: string;
    date: string;
  };
  payment: {
    method: string;
    status: string;
    amount: number;
    currency: string;
  };
  orderSummary: {
    items: Array<{
      id: string;
      name: string;
      sku: string;
      capacity: string;
      quantity: number;
      unitPrice: number;
    }>;
    mrpTotal: number;
    discount: number;
    couponDiscount?: number;
    scrapRebate?: number;
    totalPayable: number;
  };
}

function OrderConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "HLT-2026-88192";

  const [order, setOrder] = useState<OrderData | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`heltron_order_${orderId}`) || localStorage.getItem("heltron_latest_order");
      if (saved) {
        setOrder(JSON.parse(saved));
      }
    } catch {
      // fallback
    }
  }, [orderId]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-solarex-light min-h-screen py-12 font-sans">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Success Banner */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-100 shadow-xs text-center space-y-4">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-green-700 bg-green-50 px-3 py-1 rounded-full">
              Order Confirmed & Logged
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-gray-900 font-display mt-2">
              Thank You for Choosing Heltron India!
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-2 max-w-lg mx-auto">
              Your official order has been queued at our Nelamangala manufacturing & dispatch facility. A confirmation SMS & WhatsApp invoice will be sent shortly.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-gray-700">
            <div className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl">
              Order ID: <span className="text-heltron-red font-mono">{orderId}</span>
            </div>
            <div className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gray-500" />
              <span>Est. Delivery: {order?.installation.date || "Tomorrow by 2:00 PM"}</span>
            </div>
            <div className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-xl">
              Status: <span className="text-green-600">Dispatched from Warehouse</span>
            </div>
          </div>
        </div>

        {/* Live Delivery Progress Tracker */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xs space-y-6">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Truck className="w-5 h-5 text-heltron-red" />
            <span>Order & Installation Tracker</span>
          </h2>

          <div className="relative">
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-100 -translate-y-1/2 hidden sm:block" />
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative z-10">
              
              <div className="flex sm:flex-col items-center gap-3 sm:text-center">
                <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center shadow-md">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-900">Order Placed</h4>
                  <p className="text-[10px] text-gray-500">Verified & Allocated</p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center gap-3 sm:text-center">
                <div className="w-10 h-10 rounded-full bg-heltron-red text-white flex items-center justify-center shadow-md animate-pulse">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-900">Quality Checked</h4>
                  <p className="text-[10px] text-gray-500">Loaded from Nelamangala</p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center gap-3 sm:text-center">
                <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-400">Out for Delivery</h4>
                  <p className="text-[10px] text-gray-400">Heltron Certified Van</p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center gap-3 sm:text-center">
                <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-400">Installed & Tested</h4>
                  <p className="text-[10px] text-gray-400">Digital Warranty Active</p>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Order Details & Invoice Receipt */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-4">
            <div>
              <h3 className="text-base font-bold text-gray-900">Tax Invoice & Delivery Summary</h3>
              <p className="text-xs text-gray-500">GST Registration: 29AABCH1234K1Z8</p>
            </div>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-xl transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-1">
              <span className="text-gray-400 font-bold uppercase text-[10px] block">Customer Details</span>
              <p className="font-bold text-gray-900">{order?.customer.fullName || "Valued Heltron Customer"}</p>
              <p className="text-gray-600">+91 {order?.customer.phone || "9876543210"}</p>
              <p className="text-gray-600">{order?.customer.email || "customer@heltron.in"}</p>
            </div>

            <div className="space-y-1">
              <span className="text-gray-400 font-bold uppercase text-[10px] block">Delivery Location</span>
              <p className="text-gray-900 font-medium">
                {order?.shippingAddress.line1 || "Customer Address Provided"}
              </p>
              <p className="text-gray-600">
                {order?.shippingAddress.city || "Nelamangala, Bengaluru"}, {order?.shippingAddress.state || "Karnataka"} - {order?.shippingAddress.pincode || "562130"}
              </p>
              <p className="text-gray-500">
                Installation Slot: {order?.installation.slot ? order.installation.slot.toUpperCase() : "MORNING (9 AM - 1 PM)"}
              </p>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-gray-100 rounded-2xl overflow-hidden mt-6">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3">Product Description</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Unit Price</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {order?.orderSummary?.items?.map((it, idx) => (
                  <tr key={idx}>
                    <td className="p-3">
                      <div className="font-bold text-gray-900">{it.name}</div>
                      <div className="text-[10px] text-gray-400">SKU: {it.sku} | {it.capacity}</div>
                    </td>
                    <td className="p-3 text-center text-gray-600">{it.quantity}</td>
                    <td className="p-3 text-right text-gray-600">₹{it.unitPrice.toLocaleString()}</td>
                    <td className="p-3 text-right font-bold text-gray-900">
                      ₹{(it.unitPrice * it.quantity).toLocaleString()}
                    </td>
                  </tr>
                )) || (
                  <tr>
                    <td className="p-3">
                      <div className="font-bold text-gray-900">Heltron 150Ah Tall Tubular Inverter Battery</div>
                      <div className="text-[10px] text-gray-400">SKU: HTB-150TT | 150 Ah</div>
                    </td>
                    <td className="p-3 text-center text-gray-600">1</td>
                    <td className="p-3 text-right text-gray-600">₹11,999</td>
                    <td className="p-3 text-right font-bold text-gray-900">₹11,999</td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-col items-end text-xs space-y-1">
              <div className="flex justify-between w-48 text-gray-600">
                <span>Shipping:</span>
                <span className="text-green-700 font-bold">FREE</span>
              </div>
              <div className="flex justify-between w-48 text-gray-600">
                <span>Installation:</span>
                <span className="text-green-700 font-bold">FREE</span>
              </div>
              <div className="flex justify-between w-48 text-gray-900 font-black text-sm pt-2 border-t border-gray-200">
                <span>Grand Total:</span>
                <span className="text-heltron-red">
                  ₹{(order?.payment.amount || 11999).toLocaleString()}
                </span>
              </div>
              <div className="text-[10px] text-gray-500 pt-1">
                Payment Mode: {order?.payment.method ? order.payment.method.toUpperCase() : "CASH ON DELIVERY"}
              </div>
            </div>
          </div>
        </div>

        {/* Support & Actions CTA */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-900 text-white p-6 rounded-3xl">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-sm font-bold">Have Questions About Your Delivery?</h4>
            <p className="text-xs text-gray-400">
              Speak to our central logistics coordinator directly at +91 79753 19194
            </p>
          </div>
          <div className="flex gap-3">
            <a
              href="tel:+917975319194"
              className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold px-5 py-3 rounded-xl transition flex items-center gap-1.5"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Call Helpline</span>
            </a>
            <Link
              href="/"
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-5 py-3 rounded-xl transition flex items-center gap-1.5"
            >
              <span>Back to Home</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center text-xs font-bold">Loading Heltron Order Confirmation...</div>}>
      <OrderConfirmationContent />
    </Suspense>
  );
}
