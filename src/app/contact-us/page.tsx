"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Building2,
  Factory,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Send,
  Search,
  Filter,
  Copy,
  Check,
  Headphones,
  Truck,
  Sparkles,
  FileText,
  MessageCircle,
  ExternalLink,
  ChevronRight,
  AlertCircle,
  Briefcase,
  Users,
  Compass,
  ArrowRight,
  ShieldAlert,
  HelpCircle
} from "lucide-react";

interface RegionalDepot {
  id: string;
  name: string;
  region: "bengaluru" | "tier2" | "coastal_tn";
  regionLabel: string;
  badge: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  manager: string;
  phone: string;
  secondaryPhone?: string;
  email: string;
  serviceRadius: string;
  stockCapacity: string;
  specialization: string;
  operatingHours: string;
  status: "Active Depot" | "Express Hub";
}

const REGIONAL_DEPOTS: RegionalDepot[] = [
  {
    id: "depot-blr-north",
    name: "Bengaluru North Regional Depot",
    region: "bengaluru",
    regionLabel: "Bengaluru Metro",
    badge: "Mega Hub",
    address: "Plot 38, 1st Stage, Peenya Industrial Area",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560058",
    manager: "Mr. Anand K. Varma",
    phone: "+91 80 2839 4110",
    secondaryPhone: "+91 79753 19194",
    email: "depot.peenya@heltronindia.com",
    serviceRadius: "60 km radius (North Bengaluru, Tumakuru, Doddaballapura, Nelamangala belt)",
    stockCapacity: "3,500+ Units Buffer",
    specialization: "High-Capacity Inverter & Tubular Rapid Exchange",
    operatingHours: "Mon-Sat: 8:30 AM - 7:30 PM",
    status: "Express Hub",
  },
  {
    id: "depot-blr-south",
    name: "Bengaluru South & Tech Corridor Depot",
    region: "bengaluru",
    regionLabel: "Bengaluru Metro",
    badge: "Tech Corridor",
    address: "Phase II, Electronic City Industrial Sector",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560100",
    manager: "Ms. Priyanka Hegde",
    phone: "+91 80 2852 9044",
    secondaryPhone: "+91 79753 19194",
    email: "depot.ecity@heltronindia.com",
    serviceRadius: "50 km radius (Electronic City, Whitefield, Sarjapur, Hosur border)",
    stockCapacity: "2,800+ Units Buffer",
    specialization: "Commercial High-KVA UPS & Lithium Home Battery Stock",
    operatingHours: "Mon-Sat: 9:00 AM - 8:00 PM",
    status: "Active Depot",
  },
  {
    id: "depot-mysuru",
    name: "Mysuru Regional Logistics Hub",
    region: "tier2",
    regionLabel: "Karnataka Tier-2",
    badge: "Heritage Belt",
    address: "Plot 18-A, Hebbal Industrial Area",
    city: "Mysuru",
    state: "Karnataka",
    pincode: "570016",
    manager: "Mr. Rajeshwar N.",
    phone: "+91 821 241 8890",
    secondaryPhone: "+91 79753 19194",
    email: "depot.mysuru@heltronindia.com",
    serviceRadius: "120 km radius (Mysuru, Mandya, Chamarajanagar, Kodagu District)",
    stockCapacity: "2,200+ Units Buffer",
    specialization: "Solar Off-Grid & Agricultural Solar Deep-Cycle Reserve",
    operatingHours: "Mon-Sat: 8:30 AM - 7:00 PM",
    status: "Express Hub",
  },
  {
    id: "depot-hubballi",
    name: "Hubballi-Dharwad Supply Hub",
    region: "tier2",
    regionLabel: "Karnataka Tier-2",
    badge: "Central Gateway",
    address: "Plot 77, Tarihal Industrial Estate",
    city: "Hubballi",
    state: "Karnataka",
    pincode: "580026",
    manager: "Mr. Suresh Patil",
    phone: "+91 836 231 4452",
    secondaryPhone: "+91 79753 19194",
    email: "depot.hubballi@heltronindia.com",
    serviceRadius: "150 km radius (Hubballi, Dharwad, Gadag, Haveri, Davanagere)",
    stockCapacity: "2,600+ Units Buffer",
    specialization: "Heavy-Duty Commercial Inverter & Tractor / Traction Reserve",
    operatingHours: "Mon-Sat: 9:00 AM - 7:30 PM",
    status: "Active Depot",
  },
  {
    id: "depot-mangaluru",
    name: "Mangaluru Coastal Depot",
    region: "coastal_tn",
    regionLabel: "Coastal & TN",
    badge: "Coastal Bay",
    address: "Sub-division 4, Baikampady Industrial Area",
    city: "Mangaluru",
    state: "Karnataka",
    pincode: "575011",
    manager: "Mr. Dinesh Shenoy",
    phone: "+91 824 240 7731",
    secondaryPhone: "+91 79753 19194",
    email: "depot.mangaluru@heltronindia.com",
    serviceRadius: "100 km radius (Dakshina Kannada, Udupi, Kasaragod coastal belt)",
    stockCapacity: "1,800+ Units Buffer",
    specialization: "Marine Grade & High-Humidity Anti-Corrosion Tubular Stock",
    operatingHours: "Mon-Sat: 8:30 AM - 7:00 PM",
    status: "Active Depot",
  },
  {
    id: "depot-belagavi",
    name: "Belagavi Northern Depot",
    region: "tier2",
    regionLabel: "Karnataka Tier-2",
    badge: "North Frontier",
    address: "Shed 14, Auto Nagar Industrial Estate",
    city: "Belagavi",
    state: "Karnataka",
    pincode: "590016",
    manager: "Mr. Vinayak Kulkarni",
    phone: "+91 831 245 9210",
    secondaryPhone: "+91 79753 19194",
    email: "depot.belagavi@heltronindia.com",
    serviceRadius: "140 km radius (Belagavi, Bagalkote, Vijayapura, Kolhapur corridor)",
    stockCapacity: "1,900+ Units Buffer",
    specialization: "High-Temperature Resistant Inverter Batteries & Rural Sub-stations",
    operatingHours: "Mon-Sat: 9:00 AM - 7:00 PM",
    status: "Active Depot",
  },
  {
    id: "depot-chennai",
    name: "Chennai Regional Depot",
    region: "coastal_tn",
    regionLabel: "Coastal & TN",
    badge: "Interstate Hub",
    address: "Sector 3, Ambattur Industrial Estate",
    city: "Chennai",
    state: "Tamil Nadu",
    pincode: "600058",
    manager: "Mr. K. Murugan",
    phone: "+91 44 2625 3301",
    secondaryPhone: "+91 79753 19194",
    email: "depot.chennai@heltronindia.com",
    serviceRadius: "Greater Chennai Metropolitan Area, Kanchipuram, Thiruvallur, Vellore",
    stockCapacity: "3,200+ Units Buffer",
    specialization: "Institutional Commercial UPS, Data Center B2B Solutions",
    operatingHours: "Mon-Sat: 9:00 AM - 8:00 PM",
    status: "Express Hub",
  },
];

type InquiryType =
  | "General Inquiry"
  | "B2B / Industrial Commercial UPS"
  | "Solar EPC Partnership"
  | "Become a Dealer"
  | "Warranty & Service Escalation"
  | "Media / Press";

export default function ContactUsPage() {
  // Depot Filter States
  const [depotSearch, setDepotSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [copiedInfo, setCopiedInfo] = useState<string | null>(null);

  // Inquiry Form States
  const [inquiryType, setInquiryType] = useState<InquiryType>("B2B / Industrial Commercial UPS");
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [cityPincode, setCityPincode] = useState("");
  const [message, setMessage] = useState("");
  const [preferredChannel, setPreferredChannel] = useState<"phone" | "email" | "whatsapp">("phone");

  // Form Submission Result
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<{
    ticketId: string;
    timestamp: string;
    routingDepartment: string;
    inquiryType: InquiryType;
    contactName: string;
    slaResponseHours: number;
  } | null>(null);

  // Filter Depots
  const filteredDepots = useMemo(() => {
    return REGIONAL_DEPOTS.filter((depot) => {
      const matchRegion = selectedRegion === "all" || depot.region === selectedRegion;
      const q = depotSearch.toLowerCase().trim();
      const matchSearch =
        q === "" ||
        depot.name.toLowerCase().includes(q) ||
        depot.city.toLowerCase().includes(q) ||
        depot.pincode.includes(q) ||
        depot.address.toLowerCase().includes(q) ||
        depot.manager.toLowerCase().includes(q);
      return matchRegion && matchSearch;
    });
  }, [selectedRegion, depotSearch]);

  const handleCopy = (text: string, label: string) => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(text);
      setCopiedInfo(label);
      setTimeout(() => setCopiedInfo(null), 2500);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const generatedTicketId = `HLT-INQ-2026-${randomNum}`;

    let dept = "Corporate Operations Desk";
    let slaHours = 4;

    switch (inquiryType) {
      case "B2B / Industrial Commercial UPS":
        dept = "Institutional Energy & Enterprise B2B Desk";
        slaHours = 2;
        break;
      case "Solar EPC Partnership":
        dept = "Renewable Energy & Solar EPC Alliances";
        slaHours = 4;
        break;
      case "Become a Dealer":
        dept = "Channel Development & Dealer Distribution Cell";
        slaHours = 4;
        break;
      case "Warranty & Service Escalation":
        dept = "Level-2 Field Support & Replacement Cell";
        slaHours = 2;
        break;
      case "Media / Press":
        dept = "Corporate Communications & Public Relations";
        slaHours = 4;
        break;
      default:
        dept = "Corporate Central Relations Desk";
        slaHours = 4;
        break;
    }

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedTicket({
        ticketId: generatedTicketId,
        timestamp: new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        routingDepartment: dept,
        inquiryType,
        contactName: fullName,
        slaResponseHours: slaHours,
      });
    }, 900);
  };

  const resetForm = () => {
    setSubmittedTicket(null);
    setFullName("");
    setOrganization("");
    setEmail("");
    setMobile("");
    setCityPincode("");
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 pb-24 font-sans">
      {/* Top Breadcrumb & Live Operational Badge */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-gray-500">
            <Link href="/" className="hover:text-heltron-red transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-800">Corporate Contact & Regional Depots</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-emerald-700 font-semibold tracking-wide uppercase text-[11px]">
              Active Customer Service & Regional Depots • Live Operational Status
            </span>
          </div>
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-br from-[#0B1B3D] via-[#0F234D] to-[#162B5E] text-white py-16 sm:py-20 overflow-hidden">
        {/* Subtle Ambient Background Grids */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-heltron-red/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider text-white mb-4">
              <Building2 className="w-3.5 h-3.5 text-heltron-red" />
              <span>Pan-India Energy Infrastructure</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-white leading-tight">
              Corporate Headquarters, Manufacturing Campus &amp; Regional Service Network
            </h1>
            <p className="mt-4 text-base sm:text-lg text-gray-300 font-normal leading-relaxed">
              Direct, enterprise-grade access to leadership, B2B procurement, dealer relations, and 24/7 technical support.
            </p>
          </div>

          {/* 4 Direct Helpline Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-10">
            {/* 1. Toll Free Consumer Care */}
            <div className="bg-white/95 text-gray-900 rounded-2xl p-5 border border-white/20 shadow-xl backdrop-blur flex flex-col justify-between hover:translate-y-[-2px] transition duration-200">
              <div>
                <div className="w-10 h-10 rounded-xl bg-heltron-red/10 text-heltron-red flex items-center justify-center mb-3">
                  <Headphones className="w-5 h-5" />
                </div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Consumer Helpline
                </div>
                <h2 className="text-base font-extrabold text-gray-900 mt-1">
                  Toll-Free Consumer Care
                </h2>
                <div className="mt-2 text-sm font-black text-heltron-red font-mono">
                  1800-HELTRON <span className="text-xs text-gray-500 font-normal">(1800-435-8766)</span>
                </div>
                <div className="text-xs font-semibold text-gray-700 mt-0.5">
                  Direct: +91 79753 19194
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-2">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span>Mon-Sat, 8:00 AM - 9:00 PM IST</span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2">
                <a
                  href="tel:18004358766"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold transition shadow-sm"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call 1800 Helpline</span>
                </a>
              </div>
            </div>

            {/* 2. Corporate Sales & B2B Inquiries */}
            <div className="bg-white/95 text-gray-900 rounded-2xl p-5 border border-white/20 shadow-xl backdrop-blur flex flex-col justify-between hover:translate-y-[-2px] transition duration-200">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0048A8] flex items-center justify-center mb-3">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Institutional Sales
                </div>
                <h2 className="text-base font-extrabold text-gray-900 mt-1">
                  Corporate Sales &amp; B2B
                </h2>
                <div className="mt-2 text-sm font-bold text-[#0048A8] break-all font-mono">
                  b2b@heltronindia.com
                </div>
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                  High-capacity commercial UPS, Solar EPC procurement, and bulk institutional contracts.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2">
                <a
                  href="mailto:b2b@heltronindia.com"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0048A8] hover:bg-[#0B1B3D] text-white text-xs font-bold transition shadow-sm"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email B2B Desk</span>
                </a>
              </div>
            </div>

            {/* 3. Dealer Network Support */}
            <div className="bg-white/95 text-gray-900 rounded-2xl p-5 border border-white/20 shadow-xl backdrop-blur flex flex-col justify-between hover:translate-y-[-2px] transition duration-200">
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3">
                  <Users className="w-5 h-5" />
                </div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Channel Partners
                </div>
                <h2 className="text-base font-extrabold text-gray-900 mt-1">
                  Dealer Network Support
                </h2>
                <div className="mt-2 text-sm font-bold text-amber-700 break-all font-mono">
                  dealers@heltronindia.com
                </div>
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                  Authorized dealership onboarding, regional inventory allocation, and billing desk.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2">
                <Link
                  href="/become-a-partner"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition shadow-sm"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Partner Portal</span>
                </Link>
              </div>
            </div>

            {/* 4. Official General Email & WhatsApp Support */}
            <div className="bg-white/95 text-gray-900 rounded-2xl p-5 border border-white/20 shadow-xl backdrop-blur flex flex-col justify-between hover:translate-y-[-2px] transition duration-200">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  General &amp; Instant Messaging
                </div>
                <h2 className="text-base font-extrabold text-gray-900 mt-1">
                  Official Inquiries &amp; Chat
                </h2>
                <div className="mt-2 text-sm font-bold text-gray-900 break-all font-mono">
                  connect@heltronindia.com
                </div>
                <div className="text-xs font-semibold text-emerald-700 mt-1 flex items-center gap-1">
                  <span>WhatsApp: +91 79753 19194</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Instant response for battery health checks, queries, and quick quotes.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2">
                <a
                  href="https://wa.me/917975319194?text=Hello%20Heltron%20India%20Corporate%20Support,%20I%20would%20like%20to%20inquire%20about%20your%20products%20and%20services."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Direct</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: PRIMARY CORPORATE LOCATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#0048A8] text-xs font-bold uppercase tracking-wider mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>Core Administrative &amp; Production Hubs</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Primary Corporate Locations
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Registered executive governance in central Bengaluru and precision heavy industrial manufacturing in Nelamangala.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-gray-500 bg-white border border-gray-200 px-3.5 py-2 rounded-xl shadow-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>ISO 9001:2015 &amp; ISO 14001:2015 Audited</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Card 1: Registered Corporate Headquarters */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full pointer-events-none -z-0" />
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#0B1B3D] text-white">
                  Corporate Headquarters
                </span>
                <span className="text-xs font-bold text-gray-400 font-mono">
                  PIN: 560078
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-gray-900">
                Heltron Batteries India Private Limited
              </h3>
              <p className="text-xs font-semibold text-[#0048A8] mt-0.5">
                Registered Office &amp; Strategic Command Center
              </p>

              <div className="mt-4 p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-heltron-red shrink-0 mt-0.5" />
                <div className="text-xs text-gray-700 leading-relaxed">
                  <strong className="text-gray-900 block text-sm mb-1">
                    No. 82, 10th Main, JP Nagar 2nd Phase,
                  </strong>
                  Bengaluru, Karnataka - 560078, India
                  <div className="mt-1 text-[11px] text-gray-500">
                    Landmark: Near Ring Road Junction, JP Nagar Cultural Center Corridor
                  </div>
                </div>
              </div>

              {/* Functions List */}
              <div className="mt-5 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Headquarter Functions &amp; Divisions
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Executive Board &amp; Strategy</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Corporate Sales &amp; Marketing</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Finance, Accounts &amp; Treasury</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Software &amp; IoT Inverter R&amp;D</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Legal, EPR &amp; Statutory Compliance</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>National Dealer Alliances</span>
                  </div>
                </div>
              </div>

              {/* Direct Contacts */}
              <div className="mt-5 pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-600">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-gray-500">Boardline Telephone:</span>
                  <div className="flex items-center gap-2 font-mono font-bold text-gray-900">
                    <a href="tel:+918026589194" className="hover:text-heltron-red transition">
                      +91 80 2658 9194
                    </a>
                    <span>/</span>
                    <a href="tel:+917975319194" className="hover:text-heltron-red transition">
                      +91 79753 19194
                    </a>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-gray-500">Official General Email:</span>
                  <a href="mailto:connect@heltronindia.com" className="font-mono font-bold text-[#0048A8] hover:underline">
                    connect@heltronindia.com
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-gray-500">Executive Hours:</span>
                  <span className="font-medium text-gray-800">Mon-Fri: 9:00 AM - 6:30 PM | Sat: 9:00 AM - 2:00 PM</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-gray-400">
                  <span>CIN: U31400KA2021PTC148920</span>
                  <span>GSTIN: 29AABCH8921K1Z4</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="relative z-10 mt-6 pt-4 border-t border-gray-100 flex flex-wrap items-center gap-3">
              <a
                href="https://maps.google.com/?q=No.+82,+10th+Main,+JP+Nagar+2nd+Phase,+Bengaluru,+Karnataka+560078"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition shadow-sm"
              >
                <Compass className="w-4 h-4 text-heltron-red" />
                <span>Open in Google Maps</span>
              </a>
              <button
                onClick={() => handleCopy("No. 82, 10th Main, JP Nagar 2nd Phase, Bengaluru, Karnataka - 560078", "jp-nagar")}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition"
              >
                {copiedInfo === "jp-nagar" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Card 2: Nelamangala Mega Manufacturing Complex */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-bl-full pointer-events-none -z-0" />
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-heltron-red text-white">
                  Manufacturing Campus &amp; Central Distribution
                </span>
                <span className="text-xs font-bold text-gray-400 font-mono">
                  PIN: 562130
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-gray-900">
                Nelamangala Mega Manufacturing Complex
              </h3>
              <p className="text-xs font-semibold text-heltron-red mt-0.5">
                Industrial KIADB Heavy Engineering &amp; Spine Casting Facility
              </p>

              <div className="mt-4 p-4 rounded-2xl bg-gray-50 border border-gray-100 flex items-start gap-3">
                <Factory className="w-5 h-5 text-heltron-red shrink-0 mt-0.5" />
                <div className="text-xs text-gray-700 leading-relaxed">
                  <strong className="text-gray-900 block text-sm mb-1">
                    Plot 42-B, KIADB Industrial Area, Phase II, Nelamangala,
                  </strong>
                  Bengaluru Rural, Karnataka - 562130, India
                  <div className="mt-1 text-[11px] text-gray-500">
                    Location: National Highway 48 Corridor (Bengaluru-Mangaluru Logistics Highway)
                  </div>
                </div>
              </div>

              {/* Manufacturing Capabilities */}
              <div className="mt-5 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Campus Facilities &amp; Heavy Capabilities
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-heltron-red shrink-0" />
                    <span>150,000 sq.ft Automated Assembly</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-heltron-red shrink-0" />
                    <span>Hadi 100-Bar Spine High-Pressure Casting</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-heltron-red shrink-0" />
                    <span>Electrochemical Testing &amp; Aging Lab</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-heltron-red shrink-0" />
                    <span>Central Heavy Distribution Warehouse</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-heltron-red shrink-0" />
                    <span>In-house Battery Acid Filling &amp; Formation</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-50 text-gray-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-heltron-red shrink-0" />
                    <span>Automated Heavy Fleet Loading Bays</span>
                  </div>
                </div>
              </div>

              {/* Plant Contacts */}
              <div className="mt-5 pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-600">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-gray-500">Factory Gate Helpline:</span>
                  <a href="tel:+917975319194" className="font-mono font-bold text-gray-900 hover:text-heltron-red transition">
                    +91 79753 19194
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-gray-500">Logistics &amp; Supply Inquiries:</span>
                  <a href="mailto:logistics@heltronindia.com" className="font-mono font-bold text-[#0048A8] hover:underline">
                    logistics@heltronindia.com
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-gray-500">Factory Operational Hours:</span>
                  <span className="font-medium text-gray-800">24/7 Manufacturing Shifts | Dispatch: 6:00 AM - 10:00 PM</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-gray-400">
                  <span>Factory License: BLR-R/FAC/19842</span>
                  <span>PCB Consent: KSPCB/NEL/IND/2026</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="relative z-10 mt-6 pt-4 border-t border-gray-100 flex flex-wrap items-center gap-3">
              <a
                href="https://maps.google.com/?q=Plot+42-B,+KIADB+Industrial+Area,+Phase+II,+Nelamangala,+Bengaluru+Rural,+Karnataka+562130"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold transition shadow-sm"
              >
                <Truck className="w-4 h-4 text-white" />
                <span>Logistics &amp; Supply Bay Directions</span>
              </a>
              <button
                onClick={() => handleCopy("Plot 42-B, KIADB Industrial Area, Phase II, Nelamangala, Bengaluru Rural, Karnataka - 562130", "nelamangala")}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition"
              >
                {copiedInfo === "nelamangala" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: REGIONAL DEPOTS & SERVICE HUBS NETWORK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Truck className="w-3.5 h-3.5" />
            <span>South India Strategic Fulfillment</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight font-display">
            Regional Depots &amp; Service Hubs Network
          </h2>
          <p className="mt-3 text-sm sm:text-base text-gray-600 leading-relaxed">
            Directly owned and managed Heltron regional inventory depots guaranteeing rapid 24-48 hour stock replenishments, dealer buffer support, and instantaneous warranty replacements across South India.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={depotSearch}
              onChange={(e) => setDepotSearch(e.target.value)}
              placeholder="Search by Depot, City, Pincode..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-heltron-red/20 focus:border-heltron-red text-xs sm:text-sm bg-gray-50 focus:bg-white transition"
            />
          </div>

          {/* Region Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            {[
              { id: "all", label: `All Regional Depots (${REGIONAL_DEPOTS.length})` },
              { id: "bengaluru", label: "Bengaluru Metro (2)" },
              { id: "tier2", label: "Karnataka Tier-2 (3)" },
              { id: "coastal_tn", label: "Coastal & TN (2)" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedRegion(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedRegion === tab.id
                    ? "bg-[#0B1B3D] text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Depots Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDepots.map((depot) => (
            <div
              key={depot.id}
              className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-[#0048A8] border border-blue-100">
                    {depot.badge}
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{depot.status}</span>
                  </div>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
                  {depot.name}
                </h3>
                <div className="text-xs font-mono text-gray-400 mt-0.5">
                  PIN: {depot.pincode} • {depot.regionLabel}
                </div>

                <div className="mt-3 text-xs text-gray-600 flex items-start gap-2 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <MapPin className="w-4 h-4 text-heltron-red shrink-0 mt-0.5" />
                  <span>
                    {depot.address}, {depot.city}, {depot.state} - {depot.pincode}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between py-1 border-b border-gray-100">
                    <span className="text-gray-500">Branch Incharge:</span>
                    <span className="font-semibold text-gray-900">{depot.manager}</span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-gray-100">
                    <span className="text-gray-500">Buffer Capacity:</span>
                    <span className="font-bold text-gray-900 text-heltron-red">{depot.stockCapacity}</span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-gray-100">
                    <span className="text-gray-500">Depot Direct Line:</span>
                    <a href={`tel:${depot.phone.replace(/\s+/g, '')}`} className="font-mono font-bold text-[#0048A8] hover:underline">
                      {depot.phone}
                    </a>
                  </div>
                  <div className="py-1">
                    <span className="text-gray-500 block mb-1">Service Radius:</span>
                    <span className="text-gray-700 font-medium leading-relaxed block bg-blue-50/60 p-2 rounded-lg text-[11px] border border-blue-100/60">
                      {depot.serviceRadius}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-500 pt-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span>{depot.operatingHours}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center gap-2">
                <a
                  href={`tel:${depot.phone.replace(/\s+/g, '')}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Depot</span>
                </a>
                <button
                  onClick={() => handleCopy(`${depot.address}, ${depot.city}, ${depot.state} - ${depot.pincode}`, depot.id)}
                  className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition text-xs font-bold"
                  title="Copy Address"
                >
                  {copiedInfo === depot.id ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredDepots.length === 0 && (
          <div className="bg-white rounded-2xl p-10 text-center border border-gray-200 max-w-md mx-auto">
            <Search className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <h4 className="text-base font-bold text-gray-900">No Regional Depots Found</h4>
            <p className="text-xs text-gray-500 mt-1">
              No matching branch depot was found for &quot;{depotSearch}&quot;. Please clear your filter or contact the central Nelamangala warehouse at +91 79753 19194.
            </p>
            <button
              onClick={() => { setDepotSearch(""); setSelectedRegion("all"); }}
              className="mt-4 px-4 py-2 rounded-xl bg-heltron-red text-white text-xs font-bold hover:bg-heltron-red-hover transition"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* SECTION 3: INTERACTIVE CORPORATE INQUIRY & SERVICE ROUTING FORM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            
            {/* Left Column: Form Briefing & Department Routing Matrix */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#0B1B3D] to-[#122752] text-white p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold uppercase tracking-wider mb-4 border border-white/20">
                  <Send className="w-3.5 h-3.5 text-heltron-red" />
                  <span>Enterprise Routing Engine</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white leading-tight">
                  Direct Corporate &amp; Technical Desk
                </h2>
                <p className="mt-3 text-xs sm:text-sm text-gray-300 leading-relaxed">
                  Your inquiry is automatically assigned a tracking reference and routed directly to the specialized desk at our JP Nagar Corporate HQ or Nelamangala Manufacturing Complex.
                </p>

                {/* Routing Matrix Previews */}
                <div className="mt-8 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Routing Desks &amp; Response Guarantees
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
                    <div className="flex items-center justify-between text-white font-bold mb-1">
                      <span>B2B &amp; Commercial UPS</span>
                      <span className="text-emerald-400 font-mono text-[11px]">&lt; 2h SLA</span>
                    </div>
                    <p className="text-[11px] text-gray-300">
                      Assigned to Senior Energy Solutions Engineers for load audit, sizing, and quotation.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
                    <div className="flex items-center justify-between text-white font-bold mb-1">
                      <span>Dealership &amp; Franchise</span>
                      <span className="text-emerald-400 font-mono text-[11px]">&lt; 4h SLA</span>
                    </div>
                    <p className="text-[11px] text-gray-300">
                      Assigned to State Territory Managers for commercial terms, territory exclusivity, and margin tables.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
                    <div className="flex items-center justify-between text-white font-bold mb-1">
                      <span>Warranty &amp; Service Escalation</span>
                      <span className="text-emerald-400 font-mono text-[11px]">&lt; 2h SLA</span>
                    </div>
                    <p className="text-[11px] text-gray-300">
                      Direct escalation to L2 Regional Service Engineers with dispatch authorization.
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct Support Hotline reminder */}
              <div className="mt-8 pt-6 border-t border-white/10 text-xs text-gray-300">
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-heltron-red shrink-0" />
                  <div>
                    <span className="font-semibold text-white">Need immediate resolution?</span> Call consumer helpline at{" "}
                    <strong className="text-white font-mono">1800-HELTRON (1800-435-8766)</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Form */}
            <div className="lg:col-span-7 p-8 sm:p-10">
              {submittedTicket ? (
                <div className="h-full flex flex-col justify-center py-6">
                  <div className="p-6 sm:p-8 rounded-3xl bg-emerald-50 border border-emerald-200">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-4 shadow-md">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <span className="text-[11px] uppercase tracking-wider font-black text-emerald-800">
                      Inquiry Dispatched &amp; Ticket Generated
                    </span>
                    <h3 className="text-2xl font-black text-gray-900 mt-1">
                      Ticket #{submittedTicket.ticketId}
                    </h3>
                    <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                      Thank you, <strong className="text-gray-900">{submittedTicket.contactName}</strong>. Your inquiry has been prioritized and routed to our specialist desk with an active service-level agreement.
                    </p>

                    <div className="mt-6 p-4 rounded-2xl bg-white border border-emerald-100 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between py-1 border-b border-gray-100">
                        <span className="text-gray-500">Ticket Reference:</span>
                        <div className="flex items-center gap-1.5 font-mono font-bold text-gray-900">
                          <span>{submittedTicket.ticketId}</span>
                          <button
                            onClick={() => handleCopy(submittedTicket.ticketId, "ticket-copy")}
                            className="p-1 hover:bg-gray-100 rounded text-gray-500"
                            title="Copy Ticket ID"
                          >
                            {copiedInfo === "ticket-copy" ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-gray-100">
                        <span className="text-gray-500">Assigned Routing Desk:</span>
                        <span className="font-bold text-[#0048A8]">{submittedTicket.routingDepartment}</span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-gray-100">
                        <span className="text-gray-500">Inquiry Classification:</span>
                        <span className="font-semibold text-gray-800">{submittedTicket.inquiryType}</span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-gray-100">
                        <span className="text-gray-500">Dispatch Timestamp:</span>
                        <span className="font-mono text-gray-600">{submittedTicket.timestamp}</span>
                      </div>
                      <div className="flex items-center justify-between py-1 text-emerald-800 font-bold">
                        <span>Guaranteed Response SLA:</span>
                        <span>Within {submittedTicket.slaResponseHours} Business Hours</span>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        onClick={resetForm}
                        className="flex-1 py-3 px-4 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition shadow-sm text-center"
                      >
                        Submit Another Inquiry
                      </button>
                      <a
                        href={`https://wa.me/917975319194?text=Hello%20Heltron,%20I%20have%20submitted%20inquiry%20ticket%20${submittedTicket.ticketId}%20and%20require%20assistance.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Track on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-5">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      Submit Corporate Inquiry or Service Request
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Fill out the fields below. A real-time tracking ticket with SLA guarantee will be generated immediately.
                    </p>
                  </div>

                  {/* Inquiry Type Radio / Pill Selector */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                      Inquiry Category *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {(
                        [
                          "General Inquiry",
                          "B2B / Industrial Commercial UPS",
                          "Solar EPC Partnership",
                          "Become a Dealer",
                          "Warranty & Service Escalation",
                          "Media / Press",
                        ] as InquiryType[]
                      ).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setInquiryType(type)}
                          className={`p-2.5 rounded-xl text-left text-xs font-semibold border transition ${
                            inquiryType === type
                              ? "bg-heltron-red text-white border-heltron-red shadow-sm"
                              : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Name & Organization */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Vikramaditya Rao"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-heltron-red/20 focus:border-heltron-red"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Organization / Enterprise Name
                      </label>
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="e.g. Apex Industrial Systems Ltd."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-heltron-red/20 focus:border-heltron-red"
                      />
                    </div>
                  </div>

                  {/* Email & Mobile */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Official Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-heltron-red/20 focus:border-heltron-red"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Mobile Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-heltron-red/20 focus:border-heltron-red"
                      />
                    </div>
                  </div>

                  {/* City / Pincode & Preferred Channel */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        City / Pincode *
                      </label>
                      <input
                        type="text"
                        required
                        value={cityPincode}
                        onChange={(e) => setCityPincode(e.target.value)}
                        placeholder="e.g. Bengaluru, 560078"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-heltron-red/20 focus:border-heltron-red"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Preferred Response Mode
                      </label>
                      <div className="flex items-center gap-2 pt-1">
                        {[
                          { id: "phone", label: "Phone Call" },
                          { id: "email", label: "Email" },
                          { id: "whatsapp", label: "WhatsApp" },
                        ].map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPreferredChannel(m.id as any)}
                            className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold border transition text-center ${
                              preferredChannel === m.id
                                ? "bg-gray-900 text-white border-gray-900"
                                : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Message / Specifications */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Inquiry Details &amp; Technical Specifications *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please describe your requirements, commercial power load capacity, solar backup sizing, or specific escalation details..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-heltron-red/20 focus:border-heltron-red"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 px-6 rounded-xl bg-heltron-red hover:bg-heltron-red-hover text-white text-sm font-extrabold transition shadow-md flex items-center justify-center gap-2 disabled:opacity-75 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Assigning Ticket &amp; Dispatching to Desk...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Generate Ticket &amp; Dispatch Inquiry</span>
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-gray-400 text-center mt-2">
                      Protected by Heltron Enterprise SLA • Response logged under ticket code format HLT-INQ-2026-XXXX
                    </p>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* SECTION 4: STATUTORY GRIEVANCE REDRESSAL & COMPLIANCE DESK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-24">
        <div className="bg-gradient-to-br from-gray-900 via-[#111827] to-gray-900 text-white rounded-3xl p-8 sm:p-12 border border-gray-800 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-heltron-red/10 rounded-bl-full pointer-events-none" />

          <div className="relative z-10">
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-800/60 text-red-400 text-xs font-bold uppercase tracking-wider mb-3">
                  <ShieldAlert className="w-3.5 h-3.5 text-heltron-red" />
                  <span>Statutory Redressal Desk</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
                  Statutory Grievance Redressal &amp; Compliance Desk
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 mt-2 max-w-3xl leading-relaxed">
                  In compliance with the <strong>Consumer Protection Act, 2019</strong>, the Consumer Protection (E-Commerce) Rules, 2020, and the <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong>, Heltron Batteries India Private Limited has instituted a mandatory, three-tier Grievance Redressal Mechanism to ensure transparent, timely, and lawful resolution of consumer and enterprise disputes.
                </p>
              </div>

              <div className="shrink-0 bg-white/5 border border-white/10 rounded-2xl p-4 text-xs">
                <div className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Statutory SLA Guarantee</div>
                <div className="text-emerald-400 font-extrabold text-sm mt-0.5">48h Acknowledgment</div>
                <div className="text-gray-300 text-[11px] mt-0.5">Max 7 Business Days Resolution</div>
              </div>
            </div>

            {/* Designated Grievance Officer Profile Card */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-7 backdrop-blur mb-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-heltron-red/20 border border-heltron-red/40 text-white flex items-center justify-center font-black text-xl font-display">
                    SR
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-red-400 bg-red-950/60 px-2 py-0.5 rounded border border-red-900/60">
                      Designated Statutory Officer
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-white mt-1">
                      Mr. S. Raghavan
                    </h3>
                    <p className="text-xs text-gray-300 font-medium">
                      Chief Legal &amp; Compliance Officer | Grievance Redressal Officer
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href="mailto:grievance@heltronindia.com"
                    className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold transition shadow-sm"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>grievance@heltronindia.com</span>
                  </a>
                </div>
              </div>

              {/* Officer Contact Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-6 text-xs text-gray-300">
                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-heltron-red shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block mb-0.5">Statutory Officer Chamber</strong>
                    <span>
                      Registered Office: No. 82, 10th Main, JP Nagar 2nd Phase, Bengaluru, Karnataka - 560078
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-heltron-red shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block mb-0.5">Direct Compliance Desk Phone</strong>
                    <span className="font-mono text-white">
                      +91 80 2658 9194 (Ext. 402) / +91 79753 19194
                    </span>
                    <div className="text-[11px] text-gray-400">Available Mon-Fri, 10:00 AM - 5:00 PM IST</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-heltron-red shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white block mb-0.5">Regulatory Reference</strong>
                    <span>Rule 5(9), Consumer Protection (E-Commerce) Rules, 2020</span>
                    <div className="text-[11px] text-gray-400">Section 12, DPDP Act 2023 DPO Oversight</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3-Tier Escalation Matrix */}
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>Statutory 3-Tier Escalation Matrix</span>
                <span className="text-xs text-gray-400 font-normal">
                  (Structured resolution timeline)
                </span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Level 1 */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        Level 1
                      </span>
                      <span className="text-emerald-400 text-xs font-mono font-bold">24 - 48 Hours</span>
                    </div>
                    <h4 className="text-base font-bold text-white">
                      Customer Care Desk
                    </h4>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                      First point of contact for standard warranty claims, battery replacements, inverter troubleshooting, and order discrepancies.
                    </p>
                    <div className="mt-4 p-2.5 rounded-xl bg-black/30 border border-white/5 space-y-1 text-xs">
                      <div className="text-gray-300">
                        <strong className="text-white">Helpline:</strong> 1800-HELTRON / +91 79753 19194
                      </div>
                      <div className="text-gray-300">
                        <strong className="text-white">Email:</strong> support@heltronindia.com
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-gray-400">
                    Resolution target: 24-48 business hours
                  </div>
                </div>

                {/* Level 2 */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Level 2
                      </span>
                      <span className="text-amber-400 text-xs font-mono font-bold">3 Business Days</span>
                    </div>
                    <h4 className="text-base font-bold text-white">
                      Regional Service Manager
                    </h4>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                      Escalation for unresolved Level 1 complaints, delayed depot dispatches, or disputed electrochemical testing lab reports.
                    </p>
                    <div className="mt-4 p-2.5 rounded-xl bg-black/30 border border-white/5 space-y-1 text-xs">
                      <div className="text-gray-300">
                        <strong className="text-white">Depot Network:</strong> Peenya / Nelamangala Hub
                      </div>
                      <div className="text-gray-300">
                        <strong className="text-white">Email:</strong> service.escalations@heltronindia.com
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-gray-400">
                    On-site physical inspection within 72 hours
                  </div>
                </div>

                {/* Level 3 */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col justify-between relative border-l-2 border-l-heltron-red">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/30">
                        Level 3 Statutory
                      </span>
                      <span className="text-red-400 text-xs font-mono font-bold">7 Working Days</span>
                    </div>
                    <h4 className="text-base font-bold text-white">
                      Chief Grievance Officer
                    </h4>
                    <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                      Executive final adjudication by Mr. S. Raghavan, Chief Legal Officer. Formal statutory determination issued with full legal recourse.
                    </p>
                    <div className="mt-4 p-2.5 rounded-xl bg-black/30 border border-white/5 space-y-1 text-xs">
                      <div className="text-gray-300">
                        <strong className="text-white">Officer:</strong> Mr. S. Raghavan
                      </div>
                      <div className="text-gray-300">
                        <strong className="text-white">Email:</strong> grievance@heltronindia.com
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-gray-400">
                    Statutory written closure report within 7 working days
                  </div>
                </div>
              </div>
            </div>

            {/* Legal Footnote & Consumer Portal Link */}
            <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-gray-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  National Consumer Helpline (NCH) Partner Portal: Convergence ID: HLT-CPGRAMS-2026
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/terms-and-conditions"
                  className="text-gray-300 hover:text-white underline transition"
                >
                  Terms &amp; Conditions
                </Link>
                <span>•</span>
                <Link
                  href="/warranty-policy"
                  className="text-gray-300 hover:text-white underline transition"
                >
                  Warranty Policy
                </Link>
                <span>•</span>
                <Link
                  href="/privacy-policy"
                  className="text-gray-300 hover:text-white underline transition"
                >
                  DPDP Privacy Notice
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FOOTER CALL-TO-ACTION BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 text-center">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-200 shadow-sm">
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Looking for Authorized Local Retailers &amp; Battery Experience Stores?
          </h3>
          <p className="text-sm text-gray-600 mt-2 max-w-2xl mx-auto">
            Find your nearest neighborhood Heltron dealer, authorized battery tester, and quick exchange point using our interactive store locator.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/store-locator"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-heltron-red hover:bg-heltron-red-hover text-white text-xs sm:text-sm font-bold transition shadow-sm"
            >
              <MapPin className="w-4 h-4" />
              <span>Explore 250+ Experience Centers &amp; Dealers</span>
            </Link>
            <Link
              href="/support"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-bold transition"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Customer Support &amp; FAQs</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
