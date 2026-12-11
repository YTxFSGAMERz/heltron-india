"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { 
  X, 
  ArrowRight, 
  Check, 
  Zap, 
  ShieldCheck, 
  ShoppingBag, 
  Layers, 
  Scale, 
  Sparkles 
} from "lucide-react";

interface ProductCompareBarProps {
  selectedProducts: Product[];
  onRemoveProduct: (productId: string) => void;
  onClearAll: () => void;
}

export default function ProductCompareBar({
  selectedProducts,
  onRemoveProduct,
  onClearAll,
}: ProductCompareBarProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { addToCart } = useCart();

  if (selectedProducts.length === 0) return null;

  return (
    <>
      {/* Sticky Bottom Comparison Floating Bar (Offset above Mobile Bottom Nav on small screens) */}
      <aside aria-label="Product comparison toolbar" className="fixed bottom-14 md:bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-2xl py-2 sm:py-3 px-3 sm:px-8 font-sans transition-all duration-300">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4">
          
          {/* Left: Selected count & items preview */}
          <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            <div className="shrink-0">
              <span className="text-[9px] font-black uppercase tracking-wider text-heltron-red block">
                Side-by-Side
              </span>
              <p className="text-xs font-bold text-gray-900 whitespace-nowrap">
                Compare ({selectedProducts.length}/3)
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {selectedProducts.map((p) => (
                <div
                  key={p.id}
                  className="relative group bg-gray-50 border border-gray-200 rounded-lg p-1.5 flex items-center gap-2 pr-3 shrink-0"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-10 h-10 object-contain bg-white rounded-sm p-0.5 border border-gray-100"
                  />
                  <div className="max-w-[120px]">
                    <p className="text-[11px] font-bold text-gray-900 truncate">{p.name}</p>
                    <p className="text-[10px] font-black text-heltron-red">₹{p.sellingPrice.toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => onRemoveProduct(p.id)}
                    className="text-gray-400 hover:text-red-600 ml-1 p-0.5 rounded-full hover:bg-gray-200 transition"
                    title="Remove from comparison"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {Array.from({ length: 3 - selectedProducts.length }).map((_, i) => (
                <div
                  key={i}
                  className="hidden md:flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg w-28 h-12 text-[10px] font-semibold text-gray-400"
                >
                  + Add Product
                </div>
              ))}
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={onClearAll}
              className="text-xs font-semibold text-gray-500 hover:text-gray-900 px-3 py-2"
            >
              Clear All
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-black uppercase tracking-wider px-5 py-2.5 rounded-lg shadow-md transition flex items-center gap-2"
            >
              <span>Compare Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </aside>

      {/* Full Comparison Matrix Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-5xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-6 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-heltron-red">
                  Engineering Benchmark
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display">
                  Technical Specification Comparison
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Comparison Grid */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider w-1/4">
                      Specification
                    </th>
                    {selectedProducts.map((p) => (
                      <th key={p.id} className="p-4 w-1/4 align-top">
                        <div className="space-y-2">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-24 h-24 object-contain mx-auto bg-gray-50 rounded-xl p-2 border border-gray-100"
                          />
                          <h4 className="text-xs font-bold text-gray-900 text-center line-clamp-2">
                            {p.name}
                          </h4>
                          <div className="text-center">
                            <span className="text-base font-black text-gray-900">
                              ₹{p.sellingPrice.toLocaleString()}
                            </span>
                            <span className="text-[10px] text-gray-400 line-through ml-1.5">
                              ₹{p.mrp.toLocaleString()}
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              addToCart(p, 1);
                              setIsModalOpen(false);
                            }}
                            className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white text-[11px] font-bold py-2 rounded-md shadow-sm transition flex items-center justify-center gap-1.5"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>Add to Cart</span>
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {/* Category */}
                  <tr>
                    <td className="p-4 font-bold text-gray-600 bg-gray-50/50">Category</td>
                    {selectedProducts.map((p) => (
                      <td key={p.id} className="p-4 capitalize text-gray-800">
                        {p.category.replace(/_/g, " ")}
                      </td>
                    ))}
                  </tr>

                  {/* Capacity */}
                  <tr>
                    <td className="p-4 font-bold text-gray-600 bg-gray-50/50">Capacity / Rating</td>
                    {selectedProducts.map((p) => (
                      <td key={p.id} className="p-4 font-bold text-gray-900">
                        {p.capacity}
                      </td>
                    ))}
                  </tr>

                  {/* Warranty */}
                  <tr>
                    <td className="p-4 font-bold text-gray-600 bg-gray-50/50">Warranty Support</td>
                    {selectedProducts.map((p) => (
                      <td key={p.id} className="p-4">
                        <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-sm text-[11px] border border-emerald-200">
                          {p.warranty}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Core Technology */}
                  <tr>
                    <td className="p-4 font-bold text-gray-600 bg-gray-50/50">Alloy / Technology</td>
                    {selectedProducts.map((p) => (
                      <td key={p.id} className="p-4 text-gray-700">
                        {p.category === "tubular_batteries" 
                          ? "Hadi 100-Bar High Pressure Spine Casting"
                          : p.category === "inverters_ups"
                          ? "Microcontroller Pure Sine Wave DSP"
                          : "Monocrystalline Tier-1 High Efficiency"}
                      </td>
                    ))}
                  </tr>

                  {/* Cycle Life */}
                  <tr>
                    <td className="p-4 font-bold text-gray-600 bg-gray-50/50">Expected Cycle Life</td>
                    {selectedProducts.map((p) => (
                      <td key={p.id} className="p-4 font-bold text-gray-800">
                        {p.category === "tubular_batteries" ? "1,500+ Deep Cycles @ 80% DoD" : "15+ Years Service Life"}
                      </td>
                    ))}
                  </tr>

                  {/* Factory Origin */}
                  <tr>
                    <td className="p-4 font-bold text-gray-600 bg-gray-50/50">Manufacturing Plant</td>
                    {selectedProducts.map((p) => (
                      <td key={p.id} className="p-4 text-gray-700">
                        Nelamangala, Bengaluru HQ
                      </td>
                    ))}
                  </tr>

                  {/* Key Highlights */}
                  <tr>
                    <td className="p-4 font-bold text-gray-600 bg-gray-50/50">Top Highlights</td>
                    {selectedProducts.map((p) => (
                      <td key={p.id} className="p-4">
                        <ul className="space-y-1.5 text-[11px] text-gray-600">
                          {p.keyFeatures?.slice(0, 3).map((f, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <Check className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Modal Bottom CTA */}
            <div className="mt-8 pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>All Heltron products include factory-sealed transit & doorstep installation.</span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs px-5 py-2.5 rounded-lg"
              >
                Close Comparison
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
