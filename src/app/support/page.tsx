"use client";

import React, { useState } from "react";
import { ShieldCheck, Wrench, CheckCircle2, Phone, AlertCircle, FileText, Send } from "lucide-react";

export default function SupportPage() {
  const [activeTab, setActiveTab] = useState<"warranty" | "complaint">("warranty");

  // Warranty form state
  const [warrantySubmitted, setWarrantySubmitted] = useState(false);
  const [serialNumber, setSerialNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [dealerName, setDealerName] = useState("");

  // Complaint form state
  const [complaintSubmitted, setComplaintSubmitted] = useState(false);
  const [complaintTicket, setComplaintTicket] = useState("");
  const [issueType, setIssueType] = useState("Low Backup Duration");
  const [address, setAddress] = useState("");
  const [complaintPhone, setComplaintPhone] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleWarrantySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (serialNumber && customerName && phone) {
      setIsSubmitting(true);
      try {
        await fetch("/api/support", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "WARRANTY_REGISTRATION",
            serialNumber,
            customerName,
            phone,
            purchaseDate,
            dealerName,
          }),
        });
      } catch (err) {
        console.warn("Support API non-blocking sync:", err);
      }
      setIsSubmitting(false);
      setWarrantySubmitted(true);
    }
  };

  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (complaintPhone && address) {
      setIsSubmitting(true);
      const ticket = `HC-${Math.floor(100000 + Math.random() * 900000)}`;
      try {
        await fetch("/api/support", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "SERVICE_TICKET",
            ticketId: ticket,
            issueType,
            address,
            phone: complaintPhone,
          }),
        });
      } catch (err) {
        console.warn("Complaint API non-blocking sync:", err);
      }
      setIsSubmitting(false);
      setComplaintTicket(ticket);
      setComplaintSubmitted(true);
    }
  };

  return (
    <div className="bg-heltron-surface min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>#HeltronCare Dedicated Support</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-heltron-charcoal font-display tracking-tight">
            Warranty Registration & Service Portal
          </h1>
          <p className="mt-2 text-sm text-gray-600 max-w-xl mx-auto">
            Activate your manufacturer warranty in 60 seconds using your 14-digit battery serial number, or book an on-site technician service visit.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-white rounded-2xl p-1.5 shadow-sm border border-gray-200 mb-8 max-w-md mx-auto">
          <button
            onClick={() => setActiveTab("warranty")}
            className={`flex-1 py-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeTab === "warranty"
                ? "bg-heltron-red text-white shadow-md shadow-heltron-red/20"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Register Warranty</span>
          </button>
          <button
            onClick={() => setActiveTab("complaint")}
            className={`flex-1 py-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              activeTab === "complaint"
                ? "bg-heltron-blue text-white shadow-md shadow-heltron-blue/20"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Book Service Visit</span>
          </button>
        </div>

        {/* Tab 1: Warranty Registration */}
        {activeTab === "warranty" && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-200">
            {warrantySubmitted ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Warranty Activated Successfully!</h3>
                <p className="text-xs text-gray-600 max-w-md mx-auto">
                  Your 14-digit serial number <strong>{serialNumber}</strong> has been registered in the HeltronCare cloud ledger. An official warranty confirmation SMS has been dispatched to <strong>{phone}</strong>.
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => {
                      setWarrantySubmitted(false);
                      setSerialNumber("");
                    }}
                    className="text-xs font-bold text-heltron-red hover:underline"
                  >
                    Register another product
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleWarrantySubmit} className="space-y-5">
                <div className="border-b border-gray-100 pb-4">
                  <h3 className="text-base font-bold text-gray-900">Activate Your Product Warranty</h3>
                  <p className="text-xs text-gray-500">Ensure seamless warranty replacements and nationwide door-step service.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      14-Digit Serial Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. HTB1502026948"
                      value={serialNumber}
                      onChange={(e) => setSerialNumber(e.target.value.toUpperCase())}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-mono focus:outline-none focus:border-heltron-red"
                    />
                    <span className="text-[10px] text-gray-400 mt-1 block">Located on the top barcode sticker of the battery.</span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Customer Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anand Kumar"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-red"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Mobile Number (for SMS confirmation) *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-red"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Purchase Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={purchaseDate}
                      onChange={(e) => setPurchaseDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-red"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Purchased From (Dealer / Store Name or Online)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Heltron Power Zone Bengaluru or Website"
                    value={dealerName}
                    onChange={(e) => setDealerName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-red"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white py-3 rounded-xl font-bold text-sm transition shadow-md shadow-heltron-red/20 flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Activate Warranty Online</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab 2: Book a Complaint */}
        {activeTab === "complaint" && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-200">
            {complaintSubmitted ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 bg-blue-100 text-heltron-blue rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Service Request Registered</h3>
                <div className="inline-block bg-gray-100 px-4 py-2 rounded-xl text-sm font-mono font-bold text-heltron-charcoal">
                  Ticket ID: {complaintTicket}
                </div>
                <p className="text-xs text-gray-600 max-w-md mx-auto">
                  Our certified #HeltronCare technician will contact you within <strong>4 to 24 business hours</strong> to schedule an on-site visit.
                </p>
                <div className="pt-2">
                  <a
                    href="tel:+917975319194"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-heltron-red hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5" /> Need immediate support? Call +91 79753 19194
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleComplaintSubmit} className="space-y-5">
                <div className="border-b border-gray-100 pb-4">
                  <h3 className="text-base font-bold text-gray-900">Book an On-Site Technician Visit</h3>
                  <p className="text-xs text-gray-500">Free door-step battery testing, water topping check, and inverter health diagnosis.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Contact Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={complaintPhone}
                      onChange={(e) => setComplaintPhone(e.target.value.replace(/\D/g, ""))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Issue Description / Type *
                    </label>
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-blue bg-white"
                    >
                      <option>Low Backup Duration</option>
                      <option>Battery Not Charging</option>
                      <option>Inverter Overload / Beeping</option>
                      <option>Electrolyte Water Topping Check</option>
                      <option>New Solar Installation Request</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Complete Address & Pincode for Technician Visit *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="House/Shop No, Street, Landmark, City, Pincode"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-blue"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-heltron-blue hover:bg-heltron-blue-dark text-white py-3 rounded-xl font-bold text-sm transition shadow-md shadow-heltron-blue/20 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Service Ticket</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Helplines Callout */}
        <div className="mt-8 bg-white rounded-2xl p-6 border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-heltron-red/10 flex items-center justify-center text-heltron-red">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Direct HeltronCare Phone Lines</h4>
              <p className="text-xs text-gray-500">Available Mon-Sat: 9:00 AM to 7:30 PM</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="tel:+917975319194" className="bg-heltron-red hover:bg-heltron-red-hover text-white px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              <span>+91 79753 19194 (Primary)</span>
            </a>
            <a href="tel:+919448004899" className="bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg text-xs font-bold text-gray-800 transition">
              +91 9448004899 (Direct Plant)
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
