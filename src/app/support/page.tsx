"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Wrench,
  CheckCircle2,
  Phone,
  AlertCircle,
  FileText,
  Send,
  Search,
  HelpCircle,
  Calendar,
  Clock,
  MapPin,
  Upload,
  Download,
  Printer,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Sparkles,
  QrCode,
  Check,
  RefreshCw,
  ExternalLink,
  Layers,
  ArrowRight,
  BatteryCharging,
  Sun,
  Zap,
  RotateCcw
} from "lucide-react";

type SupportTab = "warranty" | "service" | "track" | "faq";

function SupportContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState<SupportTab>("warranty");

  useEffect(() => {
    if (tabParam === "service" || tabParam === "complaint") {
      setActiveTab("service");
    } else if (tabParam === "track") {
      setActiveTab("track");
    } else if (tabParam === "faq") {
      setActiveTab("faq");
    } else if (tabParam === "warranty") {
      setActiveTab("warranty");
    }
  }, [tabParam]);

  // Tab 1: Warranty Registration State
  const [warrantySubmitted, setWarrantySubmitted] = useState(false);
  const [warrantyCertificateId, setWarrantyCertificateId] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [productModel, setProductModel] = useState("HTB-150TT Tall Tubular 150Ah");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [dealerName, setDealerName] = useState("");
  const [fileName, setFileName] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  // Tab 2: Service Engineer Booking State
  const [serviceSubmitted, setServiceSubmitted] = useState(false);
  const [serviceTicketId, setServiceTicketId] = useState("");
  const [servicePincode, setServicePincode] = useState("");
  const [issueType, setIssueType] = useState("Backup dropping / Low duration");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState("09:00 AM – 01:00 PM");
  const [serviceCustomerName, setServiceCustomerName] = useState("");
  const [servicePhone, setServicePhone] = useState("");
  const [serviceAddress, setServiceAddress] = useState("");
  const [serviceNotes, setServiceNotes] = useState("");
  const [isBookingService, setIsBookingService] = useState(false);

  // Tab 3: Track Service Request State
  const [searchTicketQuery, setSearchTicketQuery] = useState("");
  const [trackedTicket, setTrackedTicket] = useState<{
    id: string;
    type: string;
    product: string;
    customer: string;
    status: "LOGGED" | "ASSIGNED" | "INSPECTION" | "RESOLVED";
    date: string;
    engineerName?: string;
    engineerContact?: string;
    eta?: string;
    diagnosticNotes?: string;
  } | null>(null);
  const [isSearchingTrack, setIsSearchingTrack] = useState(false);
  const [trackNotFound, setTrackNotFound] = useState(false);

  // Tab 4: FAQ State
  const [faqCategory, setFaqCategory] = useState<"battery" | "inverter" | "solar" | "recycling">("battery");
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(0);

  // Warranty Submission Handler
  const handleWarrantySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serialNumber || !customerName || !phone) return;

    setIsRegistering(true);
    const certId = `HC-WRN-${Date.now().toString().slice(-6)}`;

    try {
      await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "WARRANTY_REGISTRATION",
          certificateId: certId,
          serialNumber: serialNumber.toUpperCase(),
          customerName,
          phone,
          email,
          productModel,
          purchaseDate: purchaseDate || new Date().toISOString().split("T")[0],
          dealerName,
        }),
      });
    } catch (err) {
      console.warn("Support API non-blocking sync:", err);
    }

    setIsRegistering(false);
    setWarrantyCertificateId(certId);
    setWarrantySubmitted(true);
  };

  // Service Engineer Booking Handler
  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!servicePhone || !serviceAddress || !servicePincode) return;

    setIsBookingService(true);
    const ticketId = `HC-ENG-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "SERVICE_TICKET",
          ticketId,
          issueType,
          customerName: serviceCustomerName,
          phone: servicePhone,
          address: serviceAddress,
          pincode: servicePincode,
          preferredDate,
          preferredTimeSlot,
          notes: serviceNotes,
        }),
      });
    } catch (err) {
      console.warn("Complaint API non-blocking sync:", err);
    }

    setIsBookingService(false);
    setServiceTicketId(ticketId);
    setServiceSubmitted(true);
  };

  // Tracking Lookup Handler
  const handleTrackLookup = (queryToSearch?: string) => {
    const q = (queryToSearch || searchTicketQuery).trim().toUpperCase();
    if (!q) return;

    setIsSearchingTrack(true);
    setTrackNotFound(false);

    // Mock realistic database lookup
    setTimeout(() => {
      setIsSearchingTrack(false);
      if (q.includes("HC-") || q.length >= 6) {
        setTrackedTicket({
          id: q.startsWith("HC-") ? q : `HC-ENG-${q}`,
          type: "Doorstep On-Site Service & Diagnostics",
          product: "HTB-150TT Tall Tubular 150Ah",
          customer: "Anand Kumar",
          status: "ASSIGNED",
          date: "18 Oct 2026",
          engineerName: "Ramesh M. Gowda (Senior Diagnostics Specialist)",
          engineerContact: "+91 79753 19194 (Ext. 204)",
          eta: "Within 24 Hours (Next Day 10:30 AM)",
          diagnosticNotes: "Dispatched with optical hydrometer & 100A high-rate discharge tester for 6-cell specific gravity profiling.",
        });
      } else {
        setTrackNotFound(true);
        setTrackedTicket(null);
      }
    }, 400);
  };

  const handlePrintCertificate = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  // FAQ data
  const faqs = {
    battery: [
      {
        q: "How frequently should I check and top up the electrolyte in my Heltron battery?",
        a: "Check electrolyte level indicators once every 60–90 days. Always replenish exclusively with pure battery-grade demineralized distilled water (TDS < 10 ppm). Never use tap water, borewell water, or bottled drinking mineral water, as dissolved calcium and chlorine permanently poison the lead plates.",
      },
      {
        q: "What should be the specific gravity of a fully charged Heltron tall tubular cell?",
        a: "At 27°C, a fully charged Heltron tall tubular battery cell exhibits an electrolyte specific gravity of 1.245 ± 0.005 g/cm³. If any cell reads below 1.180 g/cm³ while others are full, book an on-site service engineer for cell balance equalizing charge.",
      },
      {
        q: "How do I safely clean white or greenish powder buildup on battery terminals?",
        a: "Terminal corrosion is lead-sulphate oxidation. Disconnect leads, clean terminals with a wire brush soaked in warm water mixed with baking soda, dry thoroughly, and coat the brass lugs with pure petroleum jelly (Vaseline). Never use engine grease.",
      },
      {
        q: "What is the difference between Free Replacement and Pro-Rata warranty?",
        a: "Under the Free Replacement tenure, defective units are replaced with 100% zero cost to the customer. Under the Pro-rata period, you receive a substantial discount against the prevailing MRP of a fresh replacement unit according to months elapsed.",
      },
    ],
    inverter: [
      {
        q: "Why is my pure sine wave inverter beeping continuously with an Overload indication?",
        a: "Continuous beeping indicates current draw exceeds rated VA capacity (e.g. running high-surge inductive loads like heavy water pumps or geysers concurrently). Switch off heavy appliances and press the reset switch on the rear panel.",
      },
      {
        q: "When should I activate the Inverter Bypass switch?",
        a: "If the inverter logic board develops a fault and stops supplying mains AC power to connected household loads, switch the manual Bypass Switch on the rear panel to 'BYPASS' mode to restore direct grid power while awaiting a service engineer visit.",
      },
      {
        q: "What is the optimal charging voltage setting for tubular batteries?",
        a: "Heltron pure sine wave inverters feature an automated 3-stage adaptive charging algorithm: Bulk charge at 14.4V ± 0.2V, Absorption at 14.2V, and Float charge at 13.6V ± 0.1V per 12V block. Ensure the battery chemistry switch is set to 'TUBULAR' rather than 'FLAT' or 'SMF'.",
      },
    ],
    solar: [
      {
        q: "How does bi-directional net-metering work with rooftop solar systems?",
        a: "A DISCOM-approved bi-directional net meter records both electricity imported from the utility grid during nights and surplus solar units exported during peak daytime sunshine. Your monthly bill reflects net energy consumed.",
      },
      {
        q: "What warranties protect Heltron 550Wp Mono-PERC Bifacial panels?",
        a: "Heltron solar modules carry a 10-Year Comprehensive Workmanship & Product Warranty plus a 25-Year Linear Performance Guarantee ensuring minimum 84.8% power output at Year 25, protected by dual anti-reflective tempered glass.",
      },
      {
        q: "Can I claim the PM Surya Ghar Muft Bijli Yojana subsidy on Heltron solar installations?",
        a: "Yes! Heltron India works with certified EPC vendors registered on the national rooftop solar portal. Eligible residential systems receive direct bank subsidies up to ₹78,000 for 3kW setups.",
      },
    ],
    recycling: [
      {
        q: "How does the Heltron EPR Old Battery Buyback scheme work?",
        a: "Under the Ministry of Environment, Forest & Climate Change Battery Waste Management Rules 2022, lead acid batteries must be responsibly returned. Heltron offers immediate scrap buyback rebates up to ₹2,500 – ₹4,000 for old batteries.",
      },
      {
        q: "Why is it illegal to sell scrap lead batteries to unauthorized scrap dealers (kabadiwalas)?",
        a: "Unregulated informal smelting releases toxic lead fumes into urban air and dumps spent sulphuric acid into groundwater tables. Heltron channels 100% of collected cores into CPCB-certified closed-loop green smelters.",
      },
    ],
  };

  return (
    <div className="bg-[#F8F9FA] min-h-screen text-gray-800 font-sans pb-16">
      
      {/* Top Banner & Helplines */}
      <div className="bg-[#0B1B3D] text-white border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center space-x-2 text-gray-300">
              <Link href="/" className="hover:text-white transition">Home</Link>
              <span>/</span>
              <span className="text-gray-400">Customer Support</span>
              <span>/</span>
              <span className="text-red-400 font-semibold">Service Hub</span>
            </div>
            
            <div className="flex items-center gap-4 text-gray-300">
              <a
                href="tel:1800HELTRON"
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-white font-bold transition"
              >
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <span>Toll-Free: 1800-HELTRON</span>
              </a>
              <span className="text-gray-600 hidden sm:inline">|</span>
              <a
                href="https://wa.me/917975319194?text=Hi%20HeltronCare,%20I%20need%20assistance%20with%20my%20battery/inverter"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold transition"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-b from-[#0B1B3D] via-[#10244F] to-[#162D63] text-white py-12 lg:py-14 border-b border-blue-900/40 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#DF041A_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-red-300 text-xs font-bold mb-3 tracking-wider uppercase">
            <ShieldCheck className="w-4 h-4 text-heltron-red" />
            <span>#HeltronCare Enterprise Support Grid</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-3 font-display">
            HeltronCare™ Digital Warranty & On-Site Service Hub
          </h1>
          <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Activate your manufacturer digital warranty in 60 seconds, book a certified doorstep service engineer, or track active repair tickets across India.
          </p>

          <div className="mt-6 flex flex-wrap justify-center items-center gap-4 text-xs text-gray-300">
            <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
              <Clock className="w-3.5 h-3.5 text-amber-400" /> 24–48h Doorstep Resolution SLA
            </span>
            <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 100% Genuine Factory Spares
            </span>
            <Link
              href="/warranty-policy"
              className="inline-flex items-center gap-1 text-red-300 hover:text-white underline font-bold"
            >
              <FileText className="w-3.5 h-3.5" /> Read Full Warranty Policy & Schedule
            </Link>
          </div>
        </div>
      </section>

      {/* Main Tabs Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        
        {/* Navigation Tabs Bar */}
        <div className="bg-white rounded-2xl p-1.5 shadow-card border border-gray-200/90 mb-8 grid grid-cols-2 md:grid-cols-4 gap-1.5">
          <button
            onClick={() => setActiveTab("warranty")}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === "warranty"
                ? "bg-heltron-red text-white shadow-md shadow-heltron-red/20"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">Digital Warranty Registration</span>
          </button>

          <button
            onClick={() => setActiveTab("service")}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === "service"
                ? "bg-heltron-blue text-white shadow-md shadow-heltron-blue/20"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <Wrench className="w-4 h-4 shrink-0" />
            <span className="truncate">Book a Service Engineer</span>
          </button>

          <button
            onClick={() => setActiveTab("track")}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === "track"
                ? "bg-[#0B1B3D] text-white shadow-md"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <Search className="w-4 h-4 shrink-0" />
            <span className="truncate">Track Service Request</span>
          </button>

          <button
            onClick={() => setActiveTab("faq")}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === "faq"
                ? "bg-emerald-700 text-white shadow-md"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">Frequently Asked Questions</span>
          </button>
        </div>

        {/* TAB 1: Digital Warranty Registration */}
        {activeTab === "warranty" && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-200">
            {warrantySubmitted ? (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 mb-1">
                    Registration Verified in HeltronCare Cloud Ledger
                  </span>
                  <h3 className="text-2xl font-black text-gray-900">
                    Digital Warranty Registration Activated!
                  </h3>
                  <p className="text-xs text-gray-600 max-w-md mx-auto mt-1">
                    Your product has been registered with 100% on-site doorstep coverage. An official confirmation SMS and certificate link have been sent to <strong>{phone}</strong>.
                  </p>
                </div>

                {/* Digital Warranty Certificate Card with QR Code */}
                <div className="bg-gradient-to-br from-[#0B1B3D] via-[#10244F] to-[#162D63] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-blue-900/50 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-60 h-60 bg-red-600/10 rounded-full blur-3xl pointer-events-none"></div>
                  
                  {/* Certificate Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/15 gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-red-500 font-black text-xl tracking-wider">HELTRON</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-red-600/30 border border-red-500/40 text-red-300 uppercase">
                          Official Certificate
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-300 mt-1">
                        Government & BIS Compliant Digital Warranty Endorsement
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-mono">Certificate ID</span>
                      <span className="text-sm font-mono font-black text-amber-400">{warrantyCertificateId}</span>
                    </div>
                  </div>

                  {/* Certificate Body */}
                  <div className="py-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="md:col-span-2 space-y-3.5 text-xs">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="text-gray-400 text-[10px] uppercase font-bold block">Customer Name</span>
                          <span className="font-bold text-white text-sm">{customerName}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 text-[10px] uppercase font-bold block">Registered Mobile</span>
                          <span className="font-mono text-white text-sm">+91 {phone}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <span className="text-gray-400 text-[10px] uppercase font-bold block">Product Model</span>
                          <span className="font-bold text-white">{productModel}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 text-[10px] uppercase font-bold block">Serial Number</span>
                          <span className="font-mono font-bold text-amber-300 text-sm">{serialNumber}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-1 border-t border-white/10">
                        <div>
                          <span className="text-gray-400 text-[10px] uppercase font-bold block">Purchase Date</span>
                          <span className="text-white">{purchaseDate || new Date().toISOString().split("T")[0]}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 text-[10px] uppercase font-bold block">Coverage Status</span>
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> 100% Free Replacement Active
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* QR Code Graphic Box */}
                    <div className="bg-white p-4 rounded-2xl flex flex-col items-center justify-center text-center shadow-md">
                      <div className="w-28 h-28 bg-gray-50 border-2 border-gray-900 rounded-xl p-2 relative flex items-center justify-center">
                        <svg className="w-full h-full text-gray-900" viewBox="0 0 100 100" fill="currentColor">
                          <rect x="0" y="0" width="30" height="30" rx="3" fill="#1F2428" />
                          <rect x="6" y="6" width="18" height="18" fill="white" />
                          <rect x="10" y="10" width="10" height="10" fill="#DF041A" />
                          <rect x="70" y="0" width="30" height="30" rx="3" fill="#1F2428" />
                          <rect x="76" y="6" width="18" height="18" fill="white" />
                          <rect x="80" y="10" width="10" height="10" fill="#DF041A" />
                          <rect x="0" y="70" width="30" height="30" rx="3" fill="#1F2428" />
                          <rect x="6" y="76" width="18" height="18" fill="white" />
                          <rect x="10" y="80" width="10" height="10" fill="#DF041A" />
                          <rect x="40" y="10" width="10" height="10" />
                          <rect x="55" y="10" width="8" height="8" />
                          <rect x="40" y="25" width="8" height="15" />
                          <rect x="52" y="30" width="12" height="8" />
                          <rect x="35" y="50" width="30" height="10" />
                          <rect x="75" y="55" width="15" height="15" />
                          <rect x="40" y="75" width="15" height="15" />
                          <rect x="60" y="80" width="15" height="10" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <span className="bg-white px-1.5 py-0.5 rounded text-[8px] font-black text-heltron-red border border-heltron-red">
                            HELTRON
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-gray-700 mt-2 block">
                        SCAN TO VERIFY
                      </span>
                      <span className="text-[9px] text-gray-400 block">
                        UID: {serialNumber}
                      </span>
                    </div>
                  </div>

                  {/* Certificate Footer */}
                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between text-[11px] text-gray-400 gap-2">
                    <span>Authorized by Heltron India Power Systems Technical Grievance Council</span>
                    <span className="text-gray-300 font-mono">Standard IS 13369:2020 Verified</span>
                  </div>
                </div>

                {/* Certificate Action Buttons */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={handlePrintCertificate}
                    className="bg-heltron-red hover:bg-heltron-red-hover text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print / Save Warranty Card</span>
                  </button>
                  <button
                    onClick={() => {
                      setWarrantySubmitted(false);
                      setSerialNumber("");
                    }}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-5 py-2.5 rounded-xl text-xs font-bold transition inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Register Another Battery / Product</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleWarrantySubmit} className="space-y-6">
                <div className="border-b border-gray-100 pb-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-heltron-red uppercase tracking-wider mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Manufacturer Direct Ledger</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display">
                    Digital Warranty Registration
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Input your 14-digit serial number (`HTB-XXXX-XXXX`) to activate your Free Replacement and Pro-rata on-site warranty in 60 seconds.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      14-Digit Serial Number *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. HTB-150-2026-9842"
                      value={serialNumber}
                      onChange={(e) => setSerialNumber(e.target.value.toUpperCase())}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-mono font-bold focus:outline-none focus:border-heltron-red uppercase"
                    />
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      Printed on the top barcode label of your battery container or inverter rear panel.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Product Model / Category *
                    </label>
                    <select
                      value={productModel}
                      onChange={(e) => setProductModel(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:outline-none focus:border-heltron-red bg-white"
                    >
                      <option value="HTB-150TT Tall Tubular 150Ah">HTB-150TT Tall Tubular 150Ah (48M Warranty: 24 Free + 24 Pro-rata)</option>
                      <option value="HTB-200TT Heavy Tubular 200Ah">HTB-200TT Heavy Tubular 200Ah (60M Warranty: 36 Free + 24 Pro-rata)</option>
                      <option value="HTB-100TT Compact Tubular 100Ah">HTB-100TT Compact Tubular 100Ah (36M Warranty: 18 Free + 18 Pro-rata)</option>
                      <option value="Pure Sine Wave Inverter 1100VA">Pure Sine Wave Inverter 1100VA / 12V (24M On-Site)</option>
                      <option value="Pure Sine Wave Inverter 1650VA">Pure Sine Wave Inverter 1650VA / 24V (24M On-Site)</option>
                      <option value="Pure Sine Wave Inverter 3500VA">Pure Sine Wave Inverter 3500VA / 48V (24M On-Site)</option>
                      <option value="Solar Mono-PERC Bifacial 550Wp">Solar Mono-PERC Bifacial 550Wp (25Y Linear Warranty)</option>
                      <option value="E-Ride Traction Battery 120Ah">E-Ride Traction Battery 120Ah (12M 100% Free)</option>
                    </select>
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
                      Customer Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-red"
                    />
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      Digital warranty card and SMS confirmation will be sent here.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. anand@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Purchased From (Dealer / Store or Online Portal) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sri Balaji Battery World, Bengaluru or Heltron Official"
                      value={dealerName}
                      onChange={(e) => setDealerName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-red"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Upload Purchase Invoice / Cash Bill (Optional)
                    </label>
                    <div className="flex items-center gap-3">
                      <label className="cursor-pointer flex-1 border border-dashed border-gray-300 rounded-xl px-4 py-2.5 text-xs text-gray-600 hover:border-heltron-red transition flex items-center gap-2">
                        <Upload className="w-4 h-4 text-gray-400" />
                        <span className="truncate">{fileName || "Choose PDF / JPG / PNG"}</span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setFileName(e.target.files[0].name);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isRegistering}
                  className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white py-3.5 rounded-xl font-bold text-sm transition shadow-md shadow-heltron-red/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                >
                  {isRegistering ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Generating Digital Warranty Card...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Complete Digital Warranty Registration & Generate Card</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 2: Book a Service Engineer */}
        {activeTab === "service" && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-200">
            {serviceSubmitted ? (
              <div className="text-center py-6 space-y-5">
                <div className="w-16 h-16 bg-blue-100 text-heltron-blue rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 mb-2">
                    Service Engineer Dispatched
                  </span>
                  <h3 className="text-2xl font-black text-gray-900">
                    Service Ticket Booked Successfully!
                  </h3>
                  <div className="inline-block bg-gray-100 px-5 py-2.5 rounded-xl text-base font-mono font-black text-[#0B1B3D] mt-3 border border-gray-200">
                    Booking Ticket ID: {serviceTicketId}
                  </div>
                </div>

                <div className="bg-gray-50 rounded-2xl p-6 max-w-lg mx-auto text-left border border-gray-200/80 space-y-3 text-xs">
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-500 font-medium">Issue Description:</span>
                    <strong className="text-gray-900">{issueType}</strong>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-500 font-medium">Preferred Time Slot:</span>
                    <strong className="text-gray-900">{preferredDate || "Earliest Slot"} ({preferredTimeSlot})</strong>
                  </div>
                  <div className="flex justify-between border-b border-gray-200 pb-2">
                    <span className="text-gray-500 font-medium">Service SLA:</span>
                    <strong className="text-emerald-700">24–48 Business Hours Doorstep SLA</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Doorstep Testing Toolkit:</span>
                    <span className="text-gray-700 font-medium">Optical Hydrometer, Cell Voltage Meter & 100A Load Tester</span>
                  </div>
                </div>

                <p className="text-xs text-gray-600 max-w-md mx-auto">
                  Our certified #HeltronCare engineer will contact you on <strong>{servicePhone}</strong> 1 hour prior to arrival.
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      setActiveTab("track");
                      setSearchTicketQuery(serviceTicketId);
                      handleTrackLookup(serviceTicketId);
                    }}
                    className="bg-heltron-blue hover:bg-heltron-blue-dark text-white px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                    <span>Track Service Status Live</span>
                  </button>
                  <a
                    href="tel:+917975319194"
                    className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4 text-heltron-red" />
                    <span>Helpline: +91 79753 19194</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleServiceSubmit} className="space-y-6">
                <div className="border-b border-gray-100 pb-4">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-heltron-blue uppercase tracking-wider mb-1">
                    <Wrench className="w-4 h-4" />
                    <span>Doorstep Technical Assistance</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display">
                    Book a Service Engineer
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Request a certified #HeltronCare engineer for doorstep hydrometer gravity testing, battery backup diagnosis, water topping, or inverter maintenance.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Service Pincode *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 560001 (6 digits)"
                      maxLength={6}
                      value={servicePincode}
                      onChange={(e) => setServicePincode(e.target.value.replace(/\D/g, ""))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-mono focus:outline-none focus:border-heltron-blue"
                    />
                    <span className="text-[10px] text-emerald-600 font-medium mt-1 block">
                      ✓ Pan-India Coverage: 24–48 Hours Doorstep SLA
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Issue Description / Type *
                    </label>
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:outline-none focus:border-heltron-blue bg-white"
                    >
                      <option value="Backup dropping / Low duration">Backup dropping / Low duration</option>
                      <option value="Inverter beep/fault code">Inverter beep/fault code</option>
                      <option value="Water topping request">Water topping request</option>
                      <option value="Annual health checkup">Annual health checkup</option>
                      <option value="Battery overheating / Acid odor">Battery overheating / Acid odor</option>
                      <option value="Solar generation degradation">Solar generation degradation</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Customer Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anand Kumar"
                      value={serviceCustomerName}
                      onChange={(e) => setServiceCustomerName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Contact Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={servicePhone}
                      onChange={(e) => setServicePhone(e.target.value.replace(/\D/g, ""))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-blue"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                      Preferred Time Slot
                    </label>
                    <select
                      value={preferredTimeSlot}
                      onChange={(e) => setPreferredTimeSlot(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:outline-none focus:border-heltron-blue bg-white"
                    >
                      <option value="09:00 AM – 01:00 PM">Morning (09:00 AM – 01:00 PM)</option>
                      <option value="01:00 PM – 05:00 PM">Afternoon (01:00 PM – 05:00 PM)</option>
                      <option value="05:00 PM – 08:00 PM">Evening (05:00 PM – 08:00 PM)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Complete Doorstep Address & Landmark *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="House/Flat No, Apartment/Building Name, Street, Landmark, City, State"
                    value={serviceAddress}
                    onChange={(e) => setServiceAddress(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-blue"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Additional Symptoms / Observations (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Battery backup dropped from 4 hours to 30 mins after mains failure"
                    value={serviceNotes}
                    onChange={(e) => setServiceNotes(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-heltron-blue"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isBookingService}
                  className="w-full bg-heltron-blue hover:bg-heltron-blue-dark text-white py-3.5 rounded-xl font-bold text-sm transition shadow-md shadow-heltron-blue/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                >
                  {isBookingService ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Scheduling Technician Dispatch...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Confirm & Book a Service Engineer</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: Track Service Request */}
        {activeTab === "track" && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-200">
            <div className="border-b border-gray-100 pb-4 mb-6">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1B3D] uppercase tracking-wider mb-1">
                <Search className="w-4 h-4" />
                <span>Live Status Tracker</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display">
                Track Service Request & Claim Progression
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Enter your Ticket ID (e.g. `HC-ENG-748921`) or registered mobile number to review real-time dispatch status and technician assignments.
              </p>
            </div>

            {/* Search Input Bar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
                <input
                  type="text"
                  placeholder="Enter Ticket ID (e.g. HC-ENG-294810) or 10-Digit Mobile"
                  value={searchTicketQuery}
                  onChange={(e) => setSearchTicketQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleTrackLookup();
                  }}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:outline-none focus:border-heltron-blue"
                />
              </div>
              <button
                onClick={() => handleTrackLookup()}
                disabled={isSearchingTrack}
                className="bg-[#0B1B3D] hover:bg-black text-white px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-75"
              >
                {isSearchingTrack ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                <span>Track Status</span>
              </button>
            </div>

            {/* Quick Demo Pre-fill Buttons */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-8">
              <span className="font-medium">Try quick sample:</span>
              <button
                type="button"
                onClick={() => {
                  setSearchTicketQuery("HC-ENG-294810");
                  handleTrackLookup("HC-ENG-294810");
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold transition"
              >
                HC-ENG-294810 (Active Dispatch)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchTicketQuery("HC-WRN-482019");
                  handleTrackLookup("HC-WRN-482019");
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold transition"
              >
                HC-WRN-482019 (Warranty Verified)
              </button>
            </div>

            {/* Tracking Result View */}
            {trackedTicket && (
              <div className="border border-gray-200 rounded-2xl p-6 bg-gray-50/50 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                      {trackedTicket.type}
                    </span>
                    <h3 className="text-lg font-black text-gray-900 mt-1">
                      Ticket {trackedTicket.id}
                    </h3>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-gray-500">Logged on: <strong>{trackedTicket.date}</strong></span>
                    <div className="text-xs font-bold text-emerald-700 mt-0.5">
                      ✓ SLA Target: Within 24-48 Hours
                    </div>
                  </div>
                </div>

                {/* Visual Step Timeline */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
                  
                  {/* Step 1 */}
                  <div className="bg-white rounded-xl p-4 border border-emerald-200 shadow-xs">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">
                        ✓
                      </div>
                      <span className="text-xs font-bold text-gray-900">1. Ticket Logged</span>
                    </div>
                    <p className="text-[11px] text-gray-500">Customer details and symptom verified in central cloud system.</p>
                  </div>

                  {/* Step 2 */}
                  <div className="bg-white rounded-xl p-4 border border-blue-400 shadow-sm relative ring-2 ring-blue-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold animate-pulse">
                        2
                      </div>
                      <span className="text-xs font-bold text-blue-900">2. Engineer Assigned</span>
                    </div>
                    <p className="text-[11px] text-gray-600 font-medium">{trackedTicket.engineerName}</p>
                    <p className="text-[10px] text-blue-600 font-mono mt-1">{trackedTicket.engineerContact}</p>
                  </div>

                  {/* Step 3 */}
                  <div className="bg-white rounded-xl p-4 border border-gray-200 opacity-70">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-xs font-bold">
                        3
                      </div>
                      <span className="text-xs font-bold text-gray-700">3. Doorstep Testing</span>
                    </div>
                    <p className="text-[11px] text-gray-400">Specific gravity optical test & 100A load profiling.</p>
                  </div>

                  {/* Step 4 */}
                  <div className="bg-white rounded-xl p-4 border border-gray-200 opacity-70">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-xs font-bold">
                        4
                      </div>
                      <span className="text-xs font-bold text-gray-700">4. Resolution / Replacement</span>
                    </div>
                    <p className="text-[11px] text-gray-400">Fresh unit endorsement or cell equalizing recovery.</p>
                  </div>

                </div>

                {/* Details Footer */}
                <div className="bg-white rounded-xl p-4 border border-gray-200 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Customer:</span>
                    <strong className="text-gray-800">{trackedTicket.customer}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Equipped Diagnostics:</span>
                    <span className="text-gray-700">{trackedTicket.diagnosticNotes}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Expected Arrival Window:</span>
                    <strong className="text-amber-700">{trackedTicket.eta}</strong>
                  </div>
                </div>
              </div>
            )}

            {trackNotFound && (
              <div className="text-center py-8 bg-red-50/50 rounded-2xl border border-red-200 text-xs text-red-700">
                <AlertCircle className="w-6 h-6 mx-auto mb-2 text-red-500" />
                <p className="font-bold">No active service ticket found for that query.</p>
                <p className="mt-1 text-gray-500">
                  Please verify your 10-digit mobile number or Ticket ID format (`HC-ENG-XXXXXX`).
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Frequently Asked Questions */}
        {activeTab === "faq" && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-gray-200">
            <div className="border-b border-gray-100 pb-4 mb-6">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 uppercase tracking-wider mb-1">
                <HelpCircle className="w-4 h-4" />
                <span>Knowledge Base & Diagnostics</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-display">
                Frequently Asked Questions
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Expert technical guidance on tubular battery maintenance, pure sine wave inverter troubleshooting, solar net-metering, and green recycling.
              </p>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2 mb-8">
              <button
                onClick={() => {
                  setFaqCategory("battery");
                  setExpandedFaqIndex(0);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  faqCategory === "battery"
                    ? "bg-heltron-red text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <BatteryCharging className="w-3.5 h-3.5" />
                <span>Battery Maintenance</span>
              </button>

              <button
                onClick={() => {
                  setFaqCategory("inverter");
                  setExpandedFaqIndex(0);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  faqCategory === "inverter"
                    ? "bg-heltron-blue text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Inverter Troubleshooting</span>
              </button>

              <button
                onClick={() => {
                  setFaqCategory("solar");
                  setExpandedFaqIndex(0);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  faqCategory === "solar"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Solar Net-Metering</span>
              </button>

              <button
                onClick={() => {
                  setFaqCategory("recycling");
                  setExpandedFaqIndex(0);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  faqCategory === "recycling"
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Recycling & Buyback</span>
              </button>
            </div>

            {/* Accordion Questions */}
            <div className="space-y-3">
              {faqs[faqCategory].map((faq, index) => {
                const isOpen = expandedFaqIndex === index;
                return (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-2xl overflow-hidden transition"
                  >
                    <button
                      onClick={() => setExpandedFaqIndex(isOpen ? null : index)}
                      className="w-full text-left px-5 py-4 bg-white hover:bg-gray-50 flex items-center justify-between gap-4 font-bold text-sm text-gray-900 cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-heltron-red shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-xs text-gray-600 leading-relaxed bg-gray-50/50 border-t border-gray-100">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Helplines Callout & Contact Grid */}
        <div className="mt-10 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-heltron-red flex items-center justify-center shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Dedicated HeltronCare Customer Support</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Technical desk available Monday–Saturday: 09:00 AM to 07:30 PM (IST)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="tel:1800HELTRON"
              className="bg-heltron-red hover:bg-heltron-red-hover text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-heltron-red/20 transition flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>1800-HELTRON (Toll-Free)</span>
            </a>
            <a
              href="tel:+917975319194"
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-heltron-blue" />
              <span>+91 79753 19194</span>
            </a>
            <a
              href="https://wa.me/917975319194?text=Hi%20HeltronCare%20Support"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function SupportPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center text-sm font-bold text-gray-500">Loading HeltronCare Support...</div>}>
      <SupportContent />
    </Suspense>
  );
}
