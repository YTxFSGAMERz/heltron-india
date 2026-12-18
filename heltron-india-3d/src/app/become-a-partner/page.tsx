"use client";

import React, { useState } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { 
  Briefcase, 
  TrendingUp, 
  Truck, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  Send, 
  PhoneCall, 
  MapPin, 
  Building2, 
  Sparkles,
  ArrowRight
} from "lucide-react";
import SolarexPageHeader from "@/components/SolarexPageHeader";
import SolarexCallToAction from "@/components/SolarexCallToAction";

export default function BecomeAPartnerPage() {
  const [formData, setFormData] = useState({
    businessName: "",
    contactPerson: "",
    phone: "",
    email: "",
    city: "",
    state: "Karnataka",
    pincode: "",
    partnerType: "retail_dealer", // retail_dealer | city_distributor | solar_epc
    existingBrands: "",
    monthlyVolume: "25-50",
    shopAreaSqFt: "300-500",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!formData.businessName || !formData.contactPerson || !formData.phone || !formData.city) {
      setErrorMessage("Please fill in all mandatory fields marked with an asterisk (*).");
      return;
    }

    setIsSubmitting(true);

    const partnerPayload = {
      ...formData,
      createdAt: new Date().toISOString(),
      status: "NEW_INQUIRY",
    };

    try {
      await addDoc(collection(db, "partner_inquiries"), {
        ...partnerPayload,
        serverTimestamp: serverTimestamp(),
      });
    } catch (err) {
      setErrorMessage("We could not save your application. Please try again or contact Heltron.");
      setIsSubmitting(false);
      return;
    }

    try {
      localStorage.setItem("heltron_last_partner_inquiry", JSON.stringify(partnerPayload));
    } catch {
      // ignore
    }

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  return (
    <div className="bg-[#F0F4F9] min-h-screen font-sans pb-20">
      
      {/* Solarex Photographic Page Header */}
      <SolarexPageHeader
        tagline="DEALERSHIP & FRANCHISE INVITATION 2026"
        title="Grow Your Business with India's"
        highlight="High-Margin Battery Brand"
        description="Join Hetron's rapidly expanding distribution network across Karnataka and South India. Enjoy up to 35% gross dealer margins, zero security deposit, factory-direct dispatch within 48 hours, and 100% on-site warranty settlement."
        breadcrumbs={[{ label: "Become a Partner" }]}
        backgroundImage="/images/corporate/factory-automated-line.jpg"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 -mt-8 relative z-20">
        
        {/* Solarex Quick Stats Pill Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 solarex-shadow flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E31B23]/10 text-[#E31B23] flex items-center justify-center font-bold">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl font-bold text-gray-900 font-display">30-35% Margins</div>
              <div className="text-xs text-gray-500 font-medium">Industry-Leading Dealer Gross Returns</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 solarex-shadow flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1A2A36]/10 text-[#1A2A36] flex items-center justify-center font-bold">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl font-bold text-gray-900 font-display">48-Hour Supply</div>
              <div className="text-xs text-gray-500 font-medium">Direct Nelamangala Plant Logistics</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 solarex-shadow flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#E31B23]/10 text-[#E31B23] flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl font-bold text-gray-900 font-display">Zero Risk Policy</div>
              <div className="text-xs text-gray-500 font-medium">100% Doorstep Warranty Handled by Factory</div>
            </div>
          </div>
        </div>

        {/* 3 Partnership Tracks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-3">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-heltron-red font-bold">
              1
            </div>
            <h3 className="text-base font-bold text-gray-900">Authorised Retail Dealer</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Ideal for electrical shops, battery retailers, and inverter counters. Fast-moving tall tubular stock with attractive point-of-sale branding boards.
            </p>
            <ul className="text-xs text-gray-700 space-y-1.5 pt-2 border-t border-gray-100">
              <li className="flex items-center gap-2">✓ Low minimum order quantity (5 units)</li>
              <li className="flex items-center gap-2">✓ Free dealer shop signage & marketing kits</li>
              <li className="flex items-center gap-2">✓ Scrap battery buyback facilitation</li>
            </ul>
          </div>

          <div className="bg-white rounded-3xl p-6 border-2 border-heltron-red shadow-md space-y-3 relative">
            <span className="absolute -top-3 right-6 bg-heltron-red text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
              Highest Margin
            </span>
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-heltron-blue font-bold">
              2
            </div>
            <h3 className="text-base font-bold text-gray-900">District / City Distributor</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Exclusive territorial dealership for high-volume distributors with warehousing capacity and sub-dealer distribution routes.
            </p>
            <ul className="text-xs text-gray-700 space-y-1.5 pt-2 border-t border-gray-100">
              <li className="flex items-center gap-2">✓ Exclusive pin-code cluster protection</li>
              <li className="flex items-center gap-2">✓ Direct full-truckload factory pricing</li>
              <li className="flex items-center gap-2">✓ Dedicated Heltron Area Sales Manager</li>
            </ul>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-3">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-heltron-gold font-bold">
              3
            </div>
            <h3 className="text-base font-bold text-gray-900">Solar EPC & Installer Partner</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              For solar rooftop installation companies, electrical contractors, and PM Surya Ghar Muft Bijli Yojana implementers.
            </p>
            <ul className="text-xs text-gray-700 space-y-1.5 pt-2 border-t border-gray-100">
              <li className="flex items-center gap-2">✓ C10 Solar Tall Tubulars (100Ah - 200Ah)</li>
              <li className="flex items-center gap-2">✓ Subsidy documentation assistance</li>
              <li className="flex items-center gap-2">✓ Rooftop kit bundles (Panels + Inverters)</li>
            </ul>
          </div>
        </div>

        {/* Application Form & Contact Desk */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Form (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
            {isSubmitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-black text-gray-900">Dealership Inquiry Received!</h3>
                <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed">
                  Thank you, <strong>{formData.contactPerson}</strong>. Our Regional Channel Manager for {formData.city}, {formData.state} will contact you within 24 hours with dealer wholesale price lists and agreement terms.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="text-xs text-heltron-red font-bold underline"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="text-xl font-black text-gray-900 font-display">
                    Apply for Heltron Dealership / Distributorship
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Fill out the application below to receive our official wholesale catalog and margin schedule.
                  </p>
                </div>

                {errorMessage && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs font-bold">
                    {errorMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Business / Firm Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sri Balaji Battery World"
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:border-heltron-red"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Contact Person Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Gowda"
                      value={formData.contactPerson}
                      onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:border-heltron-red"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Mobile Number (WhatsApp) *</label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:border-heltron-red"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Email Address</label>
                    <input
                      type="email"
                      placeholder="ramesh@balajibatteries.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:border-heltron-red"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">City / District *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mysuru / Hubballi / Bengaluru"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:border-heltron-red"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">State *</label>
                    <select
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none focus:border-heltron-red"
                    >
                      <option value="Karnataka">Karnataka</option>
                      <option value="Tamil Nadu">Tamil Nadu</option>
                      <option value="Andhra Pradesh">Andhra Pradesh</option>
                      <option value="Telangana">Telangana</option>
                      <option value="Kerala">Kerala</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Delhi NCR">Delhi NCR</option>
                      <option value="Other">Other State</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Partnership Type Interested</label>
                    <select
                      value={formData.partnerType}
                      onChange={(e) => setFormData({ ...formData, partnerType: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none focus:border-heltron-red"
                    >
                      <option value="retail_dealer">Authorised Retail Dealer (Counter Sales)</option>
                      <option value="city_distributor">City / District Distributor (Wholesale)</option>
                      <option value="solar_epc">Solar EPC & Rooftop Installer</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700">Expected Monthly Volume (Units)</label>
                    <select
                      value={formData.monthlyVolume}
                      onChange={(e) => setFormData({ ...formData, monthlyVolume: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none focus:border-heltron-red"
                    >
                      <option value="5-20">5 - 20 Units / month</option>
                      <option value="25-50">25 - 50 Units / month</option>
                      <option value="50-100">50 - 100 Units / month</option>
                      <option value="100+">100+ Units / month (Bulk)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-gray-700">Current Brands Sold (if any)</label>
                    <input
                      type="text"
                      placeholder="e.g. Luminous, Exide, Microtek"
                      value={formData.existingBrands}
                      onChange={(e) => setFormData({ ...formData, existingBrands: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:border-heltron-red"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-gray-700">Questions / Special Requirements</label>
                    <textarea
                      rows={3}
                      placeholder="Tell us about your showroom, service infrastructure, or target sales territory..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:border-heltron-red"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white py-3.5 rounded-xl font-black text-xs transition shadow-md shadow-heltron-red/25 flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "Submitting Application..." : "Submit Dealership Application"}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Info Box (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
              <h3 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100">
                Heltron Dealer Support Desk
              </h3>

              <div className="space-y-4 text-xs text-gray-600">
                <div className="flex items-start gap-3">
                  <PhoneCall className="w-5 h-5 text-heltron-red shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-gray-900 block">Direct Channel Hotline:</span>
                    <a href="tel:+917975319194" className="text-heltron-blue font-bold text-sm hover:underline">
                      +91 79753 19194
                    </a>
                    <span className="block text-[11px] text-gray-400">Available Mon-Sat, 9:00 AM - 7:00 PM</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-heltron-blue shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-gray-900 block">Factory & Central Dispatch Plant:</span>
                    <p className="text-gray-600 leading-relaxed">
                      Heltron India Batteries Pvt. Ltd., KIADB Industrial Area, Nelamangala, Bengaluru, Karnataka - 562130
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Award className="w-5 h-5 text-heltron-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-gray-900 block">Fastest Warranty Resolution:</span>
                    <p className="text-gray-600 leading-relaxed">
                      Zero claims headache for dealers! When a customer reports an issue, a Heltron mobile technician visits the customer doorstep directly. You don&apos;t need to block your counter capital.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <a
                  href="https://wa.me/917975319194?text=Hello%20Heltron%20Team,%20I%20am%20interested%20in%20taking%20up%20a%20dealership"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <span>Chat on WhatsApp (+91 79753 19194)</span>
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Solarex Call To Action Banner */}
      <div className="mt-16">
        <SolarexCallToAction />
      </div>
    </div>
  );
}
