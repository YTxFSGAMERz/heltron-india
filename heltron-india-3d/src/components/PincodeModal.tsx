"use client";

import React, { useState } from "react";
import { MapPin, X, CheckCircle, AlertCircle, Truck, Clock } from "lucide-react";
import { lookupPincode, PincodeInfo } from "@/data/pincodes";

interface PincodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPincode: (pin: string, info: PincodeInfo) => void;
  currentPincode: string;
}

export default function PincodeModal({ isOpen, onClose, onSelectPincode, currentPincode }: PincodeModalProps) {
  const [inputPin, setInputPin] = useState(currentPincode || "");
  const [result, setResult] = useState<PincodeInfo | null>(currentPincode ? lookupPincode(currentPincode) : null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[1-9][0-9]{5}$/.test(inputPin.trim())) {
      setError("Please enter a valid 6-digit Indian Pincode (e.g. 562130, 560082, 110001)");
      setResult(null);
      return;
    }

    const info = lookupPincode(inputPin.trim());
    setResult(info);
  };

  const handleApply = () => {
    if (result && result.isServiceable) {
      onSelectPincode(result.pincode, result);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-gray-100 max-h-[90vh] overflow-y-auto pb-safe animate-in slide-in-from-bottom duration-300">
        {/* iOS Native Bottom Sheet Drag Handle */}
        <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto my-2.5 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-heltron-red/10 flex items-center justify-center text-heltron-red">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Check Delivery & Installation</h3>
              <p className="text-xs text-gray-500">Heltron battery delivery & doorstep technician availability</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <form onSubmit={handleCheck} className="space-y-3">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Enter 6-Digit Delivery Pincode
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={inputPin}
                onChange={(e) => setInputPin(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 560082"
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-hidden focus:ring-2 focus:ring-heltron-red/30 focus:border-heltron-red text-sm font-semibold tracking-wider"
              />
              <button
                type="submit"
                className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold px-5 py-2.5 rounded-xl transition shadow-md shadow-heltron-red/20"
              >
                Verify
              </button>
            </div>
            {error && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </p>
            )}
          </form>

          {/* Result Card */}
          {result && (
            <div className="rounded-xl p-4 border border-gray-100 bg-gray-50 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs text-gray-500 font-medium">Delivery Location</span>
                  <h4 className="text-sm font-bold text-gray-900">{result.district}, {result.state}</h4>
                  <span className="text-xs text-gray-500 font-mono">PIN: {result.pincode}</span>
                </div>
                {result.isServiceable ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-green-100 text-green-700">
                    <CheckCircle className="w-3 h-3" /> Serviceable
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-700">
                    <AlertCircle className="w-3 h-3" /> Unserviceable
                  </span>
                )}
              </div>

              {result.isServiceable && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-200 text-xs text-gray-700">
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-heltron-red" />
                    <span>Free Delivery ({result.deliveryDays} Day{result.deliveryDays > 1 ? 's' : ''})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-heltron-blue" />
                    <span>Free Doorstep Installation</span>
                  </div>
                </div>
              )}

              {result.isServiceable && (
                <button
                  onClick={handleApply}
                  className="w-full mt-2 bg-heltron-charcoal hover:bg-black text-white py-2.5 rounded-xl text-xs font-bold transition shadow-xs"
                >
                  Deliver to this Location
                </button>
              )}
            </div>
          )}

          {/* Quick Pincode presets */}
          <div>
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mb-2">
              Popular Cities:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Bengaluru HQ (562130)", pin: "562130" },
                { label: "Bengaluru South (560082)", pin: "560082" },
                { label: "Mysuru (570001)", pin: "570001" },
                { label: "Delhi NCR (110001)", pin: "110001" },
                { label: "Mumbai (400001)", pin: "400001" },
              ].map((c) => (
                <button
                  key={c.pin}
                  onClick={() => {
                    setInputPin(c.pin);
                    setResult(lookupPincode(c.pin));
                  }}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-lg transition"
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
