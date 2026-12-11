"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { 
  MessageCircle, 
  PhoneCall, 
  Calendar, 
  X, 
  CheckCircle2, 
  ChevronUp, 
  Headphones,
  Send
} from "lucide-react";

export default function FloatingQuickActions() {
  const pathname = usePathname();
  const isPdp = pathname?.startsWith("/products/") && pathname !== "/products";
  const [isOpen, setIsOpen] = useState(false);
  const [callbackModalOpen, setCallbackModalOpen] = useState(false);
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [nameInput, setNameInput] = useState("");

  const handleWhatsAppClick = () => {
    const text = encodeURIComponent("Hello Heltron India! I am interested in Heltron Heavy-Duty Tubular Batteries and Solar Solutions.");
    window.open(`https://wa.me/917975319194?text=${text}`, "_blank");
  };

  const handleCallbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCallbackSubmitted(true);
    setTimeout(() => {
      setCallbackSubmitted(false);
      setCallbackModalOpen(false);
      setIsOpen(false);
    }, 3000);
  };

  return (
    <>
      {/* Backdrop for mobile to dismiss speed dial when clicking outside */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-[2px] transition-opacity md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Floating Speed Dial Anchor (Hidden on mobile to eliminate clutter with Bottom Nav & Screen Content) */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-40 font-sans flex-col items-end gap-3">
        
        {/* Expanded Speed-Dial Options */}
        {isOpen && (
          <div className="flex flex-col items-end gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-200">
            
            {/* 1. WhatsApp Button */}
            <button
              type="button"
              onClick={handleWhatsAppClick}
              className="bg-[#25D366] hover:bg-[#20bd5a] text-white px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 text-xs font-bold transition hover:scale-105 active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Chat on WhatsApp</span>
            </button>

            {/* 2. Request Callback */}
            <button
              type="button"
              onClick={() => { setCallbackModalOpen(true); setIsOpen(false); }}
              className="bg-[#0052CC] hover:bg-[#0747A6] text-white px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 text-xs font-bold transition hover:scale-105 active:scale-95"
            >
              <Calendar className="w-4 h-4" />
              <span>Instant Call Back</span>
            </button>

            {/* 3. Direct Phone Call */}
            <a
              href="tel:+917975319194"
              className="bg-gray-900 hover:bg-black text-white px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 text-xs font-bold transition hover:scale-105 active:scale-95"
            >
              <PhoneCall className="w-4 h-4 text-heltron-red" />
              <span>Call: +91 79753 19194</span>
            </a>

          </div>
        )}

        {/* Master Toggle Trigger */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Quick Support Menu"
          className="relative group bg-heltron-red hover:bg-heltron-red-hover text-white w-12 h-12 md:w-14 md:h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95"
        >
          {/* Subtle pulse ring */}
          <span className="absolute -inset-1 rounded-full bg-heltron-red/40 animate-ping opacity-75 pointer-events-none" />
          
          {isOpen ? (
            <X className="w-5 h-5 md:w-6 md:h-6 transition-transform rotate-90" />
          ) : (
            <Headphones className="w-5 h-5 md:w-6 md:h-6 transition-transform group-hover:scale-110" />
          )}
        </button>

      </div>

      {/* Callback Request Modal */}
      {callbackModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative space-y-6">
            <button
              type="button"
              onClick={() => setCallbackModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-700"
            >
              ✕
            </button>

            {callbackSubmitted ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-14 h-14 rounded-full bg-green-100 text-green-700 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Callback Confirmed!</h3>
                <p className="text-xs text-gray-600">
                  Our Nelamangala power backup engineer will call you at <strong>{phoneInput}</strong> within 15 minutes.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-heltron-red">
                    Nelamangala Priority Desk
                  </span>
                  <h3 className="text-xl font-bold text-gray-900">
                    Request an Instant Callback
                  </h3>
                  <p className="text-xs text-gray-500">
                    Get expert advice on battery sizing, solar subsidies, and dealer pricing.
                  </p>
                </div>

                <form onSubmit={handleCallbackSubmit} className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-1">Your Name *</label>
                    <input
                      required
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="e.g. Anand Kumar"
                      className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-heltron-red outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-1">Mobile Number *</label>
                    <input
                      required
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-heltron-red outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-700 block mb-1">Inquiry Topic</label>
                    <select className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-heltron-red outline-hidden bg-white">
                      <option>Home Inverter & Battery (150Ah / 200Ah)</option>
                      <option>PM Surya Ghar Rooftop Solar</option>
                      <option>Commercial Heavy UPS (3.5kVA - 10kVA)</option>
                      <option>E-Rickshaw Traction Batteries</option>
                      <option>Dealership & Distribution</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white py-3.5 rounded-xl font-bold text-xs transition shadow-md flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Call Me Now</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
