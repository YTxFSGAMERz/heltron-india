"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, ShieldCheck, Truck } from "lucide-react";

export default function CartDrawer() {
  const { 
    items, 
    isCartDrawerOpen, 
    setIsCartDrawerOpen, 
    updateQuantity, 
    removeFromCart, 
    total, 
    subtotal, 
    discount 
  } = useCart();

  if (!isCartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartDrawerOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-full sm:w-[420px] bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          {/* iOS Mobile Top Handle Bar */}
          <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto my-2.5 sm:hidden" />
          
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-heltron-red" />
              <h2 className="text-base font-black text-gray-900 font-display">
                Your Heltron Cart ({items.length})
              </h2>
            </div>
            <button
              onClick={() => setIsCartDrawerOpen(false)}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-sm font-bold text-gray-900">Your cart is empty</h3>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">
                  Explore our flagship 150Ah tubular batteries and solar kits with flat 50% discount.
                </p>
                <div className="pt-2">
                  <Link
                    href="/products"
                    onClick={() => setIsCartDrawerOpen(false)}
                    className="inline-block bg-heltron-red text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md shadow-heltron-red/20"
                  >
                    Browse Factory Specials
                  </Link>
                </div>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.product.id}
                  className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex gap-4 items-start"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 bg-white border border-gray-200"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase text-heltron-blue block">
                      {item.product.capacity}
                    </span>
                    <h4 className="text-xs font-bold text-gray-900 truncate">
                      {item.product.name}
                    </h4>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-sm font-black text-gray-900">
                        ₹{(item.product.sellingPrice * item.quantity).toLocaleString()}
                      </span>
                      <span className="text-[11px] text-gray-400 line-through">
                        ₹{(item.product.mrp * item.quantity).toLocaleString()}
                      </span>
                    </div>

                    {/* Quantity Selector & Remove */}
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-200">
                      <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-gray-200">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-sm hover:bg-gray-100 flex items-center justify-center text-gray-600"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-1">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-sm hover:bg-gray-100 flex items-center justify-center text-gray-600"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-gray-400 hover:text-red-600 p-1 transition"
                        title="Remove Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {items.length > 0 && (
            <div className="p-5 sm:p-6 border-t border-gray-100 bg-gray-50/80 space-y-4 pb-safe">
              <div className="space-y-1.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal (MRP):</span>
                  <span className="line-through text-gray-400">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-green-700 font-bold">
                  <span>Factory Direct Discount:</span>
                  <span>-₹{discount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-gray-200">
                  <span className="text-sm font-bold text-gray-900">Total Payable:</span>
                  <span className="text-xl font-black text-heltron-red">₹{total.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500 pt-1">
                  <Truck className="w-3.5 h-3.5 text-heltron-red" />
                  <span>Free Delivery & Doorstep Installation Included</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  href="/cart"
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold py-3 rounded-xl transition text-center"
                >
                  View Full Cart
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="flex-1 bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold py-3 rounded-xl transition shadow-lg shadow-heltron-red/25 text-center flex items-center justify-center gap-1.5"
                >
                  <span>Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
