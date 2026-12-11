"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Leaf,
  Recycle,
  ShieldCheck,
  Award,
  FileText,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  Building2,
  Download,
  Printer,
  TreePine,
  Zap,
  Factory,
  Scale,
  Truck,
  Sun,
  Flame,
  RefreshCw,
  AlertTriangle,
  Calendar,
  Sparkles,
  Share2,
  ExternalLink,
  Layers,
  Search,
  Check,
  Copy,
  Clock,
  Droplets,
  BadgeCheck
} from "lucide-react";
import { CORPORATE_MEDIA } from "@/data/mediaAssets";
import SolarexPageHeader from "@/components/SolarexPageHeader";
import SolarexCallToAction from "@/components/SolarexCallToAction";

// Scrap Battery Options for Interactive Buyback Calculator
interface ScrapBatteryType {
  id: string;
  name: string;
  category: string;
  scrapRebate: number;
  leadRecoveryKg: number;
  co2OffsetKg: number;
  treeEquivalent: number;
  acidNeutralizedLiters: number;
  weightEst: string;
  badge: string;
}

const SCRAP_BATTERIES: ScrapBatteryType[] = [
  {
    id: "150ah-tall-tubular",
    name: "150 Ah Tall Tubular Battery (Any Brand)",
    category: "Home Inverter",
    scrapRebate: 2500,
    leadRecoveryKg: 52,
    co2OffsetKg: 65,
    treeEquivalent: 3.2,
    acidNeutralizedLiters: 14,
    weightEst: "~50 - 55 kg",
    badge: "Most Common"
  },
  {
    id: "200ah-heavy-tubular",
    name: "200 Ah Heavy-Duty Tubular (Any Brand)",
    category: "Commercial / Heavy Inverter",
    scrapRebate: 3200,
    leadRecoveryKg: 64,
    co2OffsetKg: 82,
    treeEquivalent: 4.1,
    acidNeutralizedLiters: 18,
    weightEst: "~62 - 66 kg",
    badge: "High Value"
  },
  {
    id: "220ah-jumbo-tubular",
    name: "220 Ah Jumbo Tall Tubular (Any Brand)",
    category: "Industrial / Solar",
    scrapRebate: 3600,
    leadRecoveryKg: 70,
    co2OffsetKg: 94,
    treeEquivalent: 4.8,
    acidNeutralizedLiters: 20,
    weightEst: "~68 - 72 kg",
    badge: "Maximum Rebate"
  },
  {
    id: "100ah-compact-tubular",
    name: "100 Ah Compact Tubular / Flat Plate",
    category: "Small Inverter / Solar",
    scrapRebate: 1800,
    leadRecoveryKg: 40,
    co2OffsetKg: 48,
    treeEquivalent: 2.4,
    acidNeutralizedLiters: 10,
    weightEst: "~38 - 42 kg",
    badge: "Domestic"
  },
  {
    id: "automotive-car-battery",
    name: "Car / Automotive Battery (35 Ah – 65 Ah)",
    category: "Four-Wheeler / Commercial",
    scrapRebate: 800,
    leadRecoveryKg: 14,
    co2OffsetKg: 18,
    treeEquivalent: 1.0,
    acidNeutralizedLiters: 4,
    weightEst: "~12 - 16 kg",
    badge: "Automotive"
  },
  {
    id: "small-ups-battery",
    name: "Small UPS / Standby Battery (7 Ah – 42 Ah)",
    category: "Desktop UPS / Telecom",
    scrapRebate: 500,
    leadRecoveryKg: 10,
    co2OffsetKg: 12,
    treeEquivalent: 0.7,
    acidNeutralizedLiters: 2.5,
    weightEst: "~8 - 12 kg",
    badge: "VRLA / SMF"
  }
];

// Closed-loop Hydrometallurgical Recycling 4 Steps
const RECYCLING_STEPS = [
  {
    step: 1,
    title: "Spent Battery Collection via 1,200+ Authorised Drop-off Points & Doorstep Buyback",
    shortTitle: "Reverse Logistics & Collection",
    tagline: "Safe Custody & Transparent Traceability",
    icon: Truck,
    description:
      "Spent lead-acid batteries are collected through Heltron's network of over 1,200 authorized dealer touchpoints, regional warehouse hubs, and free doorstep scrap buyback services across Karnataka, Tamil Nadu, and Kerala. Batteries are placed in leak-proof, chemical-resistant polyethylene secondary containment tubs and logged into our digital EPR tracking ledger via QR-code manifests.",
    metrics: [
      { label: "Authorised Collection Points", value: "1,200+" },
      { label: "Doorstep Pickup Window", value: "24 – 48 Hours" },
      { label: "Hazardous Transport Fleet", value: "CMVR Class 8 Certified" },
      { label: "Digital Tracking", value: "100% QR Manifested" }
    ],
    technicalHighlights: [
      "Secondary containment tubs preventing accidental acid spillage during transit",
      "Doorstep buyback weighing on calibrated digital scales with instant cash rebate",
      "Strict compliance with Central Motor Vehicles Rules (CMVR) Class 8 hazardous goods carriage",
      "Chain-of-custody transfer records submitted directly to the CPCB centralized EPR portal"
    ],
    inputFlow: "End-of-life domestic, commercial, and automotive lead-acid batteries",
    outputFlow: "Secured scrap consignments with digital weighbridge certificates"
  },
  {
    step: 2,
    title: "Automated Crushing, Polypropylene Casing Separation & Acid Neutralization",
    shortTitle: "Crushing & Hydro-Separation",
    tagline: "Zero-Discharge Mechanical Separation",
    icon: Layers,
    description:
      "At our automated facility, scrap batteries are robotic de-capped and crushed in high-torque heavy-duty hydraulic hammer mills under sealed negative-pressure enclosures. The slurry flows into multi-stage hydrodynamic sink-float separation tanks where pure polypropylene (PP) casing plastic floats and metallic lead grids sink. Spent dilute sulfuric acid electrolyte is piped into our automated Effluent Treatment Plant (ETP), where it is neutralized with calcium hydroxide into non-hazardous industrial gypsum.",
    metrics: [
      { label: "Plastic Recovery Purity", value: ">99.5% PP" },
      { label: "ETP Neutralization", value: "Zero Liquid Discharge (ZLD)" },
      { label: "Fume Scrubber Efficiency", value: "99.9% Acid Mist Captured" },
      { label: "Byproduct Utility", value: "Commercial Gypsum for Cement" }
    ],
    technicalHighlights: [
      "Negative-pressure enclosed crushing chamber preventing fugitive airborne mist",
      "Sink-float density classification separating polypropylene casing from lead paste",
      "Closed-loop water recycling circuit reusing 100% of industrial wash water",
      "Chemical neutralization converting hazardous H₂SO₄ into non-toxic calcium sulfate (gypsum)"
    ],
    inputFlow: "Intact scrap batteries & hazardous sulfuric acid electrolyte",
    outputFlow: "Virgin-grade polypropylene chips, lead paste cake, dry metallic grid fractions"
  },
  {
    step: 3,
    title: "Low-Emission Rotary Smelting & Secondary Lead Refining (99.98% purity)",
    shortTitle: "Smelting & 99.98% Refining",
    tagline: "Eco-Friendly Pyro & Hydrometallurgical Smelting",
    icon: Flame,
    description:
      "Metallic lead grids and desulfurized lead paste cakes are smelted in computerized rotary reverberatory furnaces operating at 1,150°C with oxygen-enriched burners that slash thermal energy consumption by 35%. Flue gases pass through cyclone dust catchers, pulse-jet PTFE membrane baghouse filters, and multistage packed-bed alkali scrubbers to limit lead emissions to <2 mg/Nm³ (CPCB limit is 10 mg/Nm³). Crude lead bullion is subsequently pyrometallurgically and electrochemically refined to 99.98% purity.",
    metrics: [
      { label: "Lead Refining Purity", value: "99.98% Virgin-Grade" },
      { label: "Total Lead Recovery Rate", value: "99.2% Overall" },
      { label: "Stack Emission Benchmark", value: "< 2 mg/Nm³ (CPCB Limit: 10)" },
      { label: "Continuous Monitoring", value: "24/7 CAAQMS Live Stream" }
    ],
    technicalHighlights: [
      "Rotary smelting with automated fluxing agents (iron turnings, soda ash, and carbon)",
      "High-efficiency pulse-jet PTFE baghouse filtering 99.97% of sub-micron lead dust",
      "Electrochemical refining pots stripping bismuth, copper, arsenic, and antimony impurities",
      "24/7 Continuous Emission Monitoring System (CAAQMS) hooked directly to CPCB/KSPCB servers"
    ],
    inputFlow: "Desulfurized lead paste cakes & recovered grid fractions",
    outputFlow: "99.98% refined secondary lead ingots certified to BIS IS 13369"
  },
  {
    step: 4,
    title: "Transformation into Hadi 100-Bar Tubular Positive Spines at Nelamangala Plant",
    shortTitle: "Hadi 100-Bar Remanufacturing",
    tagline: "Complete Closed-Loop Lifecycle Rebirth",
    icon: Zap,
    description:
      "The ultra-pure 99.98% secondary lead ingots are dispatched to Heltron's 150,000 sq.ft Nelamangala mega-manufacturing facility in KIADB Industrial Area. Here, the lead is precision-alloyed with specialized micro-antimony and selenium grain refiners, then injected at 100 atmospheres of hydraulic force on our German Hadi casting lines. These dense, void-free tubular spines become the resilient backbone of new Heltron 150Ah and 200Ah tall tubular batteries engineered for 1,200+ deep discharge cycles.",
    metrics: [
      { label: "Spine Injection Pressure", value: "100 Bar (Hadi System)" },
      { label: "Cycle Life Rating", value: "1,200+ Cycles @ 80% DoD" },
      { label: "Warranty Coverage", value: "Up to 100 Months" },
      { label: "Circular Material Closed-Loop", value: "100% Completed" }
    ],
    technicalHighlights: [
      "100-Bar high hydraulic pressure eliminates microscopic voids, blowholes, and porosity",
      "Grain-refined selenium-lead crystalline structure dramatically curbs grid corrosion",
      "High-tenacity woven gauntlets mechanically prevent active material shedding",
      "Full circularity: discarded consumer batteries re-engineered into 10-year reliable power backups"
    ],
    inputFlow: "Refined 99.98% secondary lead ingots & recycled PP resin",
    outputFlow: "Brand-new, heavy-duty Heltron Tubular Inverter Batteries"
  }
];

// Drop-Off Centers & Reverse Logistics Network
interface DropOffDepot {
  id: string;
  city: string;
  state: string;
  name: string;
  facilityType: string;
  address: string;
  pincode: string;
  phone: string;
  hours: string;
  handlingTypes: string[];
  cpcbAuthorized: boolean;
}

const DROP_OFF_DEPOTS: DropOffDepot[] = [
  {
    id: "blr-nelamangala",
    city: "Bengaluru",
    state: "Karnataka",
    name: "Heltron Nelamangala Mega Plant & Central Recycling Hub",
    facilityType: "Central Smelting & Reverse Logistics Hub",
    address: "Plot 42, KIADB Industrial Area, Phase II, NH 48, Nelamangala, Bengaluru Rural",
    pincode: "562123",
    phone: "+91 79753 19194",
    hours: "Mon – Sat: 8:30 AM – 7:00 PM",
    handlingTypes: ["Bulk Industrial Scrap", "Domestic Inverters", "Automotive", "VRLA / SMF"],
    cpcbAuthorized: true
  },
  {
    id: "blr-peenya",
    city: "Bengaluru",
    state: "Karnataka",
    name: "Peenya Industrial Reverse Logistics Depot",
    facilityType: "Industrial Scrap Collection & Weighbridge Depot",
    address: "Plot 18, 2nd Stage, Peenya Industrial Estate, Near TVS Cross, Bengaluru",
    pincode: "560058",
    phone: "+91 79753 19194",
    hours: "Mon – Sat: 9:00 AM – 7:30 PM",
    handlingTypes: ["Heavy Tubular Batteries", "Industrial UPS Banks", "Immediate Cash Rebate"],
    cpcbAuthorized: true
  },
  {
    id: "blr-jpnagar",
    city: "Bengaluru",
    state: "Karnataka",
    name: "JP Nagar Heltron Power Zone & Drop-off Point",
    facilityType: "Retail Consumer Exchange & Drop-off Depot",
    address: "24th Main, JP Nagar 6th Phase, Near Ring Road Junction, Bengaluru",
    pincode: "560078",
    phone: "+91 79753 19194",
    hours: "Mon – Sun: 9:30 AM – 8:00 PM",
    handlingTypes: ["Domestic Inverter Batteries", "Green Certificate Counter", "Doorstep Dispatch"],
    cpcbAuthorized: true
  },
  {
    id: "mys-hebbal",
    city: "Mysuru",
    state: "Karnataka",
    name: "Mysuru Regional EPR Collection Depot",
    facilityType: "Regional Scrap Aggregation Hub",
    address: "Plot 9, Hebbal Industrial Area, Near KSRTC Depot, Mysuru",
    pincode: "570016",
    phone: "+91 79753 19194",
    hours: "Mon – Sat: 9:30 AM – 6:30 PM",
    handlingTypes: ["Agricultural Solar Batteries", "Domestic Inverters", "Automotive Batteries"],
    cpcbAuthorized: true
  },
  {
    id: "hub-tarihal",
    city: "Hubballi",
    state: "Karnataka",
    name: "Hubballi North Karnataka Reverse Logistics Depot",
    facilityType: "North Karnataka Regional Consolidation Hub",
    address: "Plot 54, Tarihal Industrial Estate, Old PB Road, Hubballi-Dharwad",
    pincode: "580026",
    phone: "+91 79753 19194",
    hours: "Mon – Sat: 9:00 AM – 7:00 PM",
    handlingTypes: ["Commercial Fleet Batteries", "Industrial UPS Banks", "Agricultural Tubulars"],
    cpcbAuthorized: true
  },
  {
    id: "mng-baikampady",
    city: "Mangaluru",
    state: "Karnataka",
    name: "Mangaluru Coastal Marine & Battery Recycling Depot",
    facilityType: "Coastal Logistics & Hazardous Waste Center",
    address: "Baikampady Industrial Area, New Mangalore Port Corridor, Mangaluru",
    pincode: "575011",
    phone: "+91 79753 19194",
    hours: "Mon – Sat: 9:00 AM – 6:30 PM",
    handlingTypes: ["Marine Tubular Batteries", "Deep Cycle Solar", "Automotive Scrap"],
    cpcbAuthorized: true
  },
  {
    id: "bel-udyambag",
    city: "Belagavi",
    state: "Karnataka",
    name: "Belagavi Industrial Scrap & EPR Return Depot",
    facilityType: "Industrial Return & Weighing Station",
    address: "Plot 31, Udyambag Industrial Estate, Belagavi",
    pincode: "590008",
    phone: "+91 79753 19194",
    hours: "Mon – Sat: 9:00 AM – 6:30 PM",
    handlingTypes: ["Foundry UPS Scrap", "Commercial Tubulars", "Automotive Lead"],
    cpcbAuthorized: true
  },
  {
    id: "chn-ambattur",
    city: "Chennai",
    state: "Tamil Nadu",
    name: "Chennai State EPR Consolidation Depot",
    facilityType: "Tamil Nadu Regional Hazardous Logistics Hub",
    address: "Plot 77, Ambattur Industrial Estate, South Phase, Chennai, Tamil Nadu",
    pincode: "600058",
    phone: "+91 79753 19194",
    hours: "Mon – Sat: 9:00 AM – 7:00 PM",
    handlingTypes: ["Data Center UPS Batteries", "Commercial Fleet Scrap", "Doorstep Exchange"],
    cpcbAuthorized: true
  },
  {
    id: "cbe-sidco",
    city: "Coimbatore",
    state: "Tamil Nadu",
    name: "Coimbatore Western Tamil Nadu EPR Hub",
    facilityType: "Industrial & Domestic Battery Return Center",
    address: "SIDCO Industrial Estate, Kurichi, Pollachi Road, Coimbatore, Tamil Nadu",
    pincode: "641021",
    phone: "+91 79753 19194",
    hours: "Mon – Sat: 9:30 AM – 6:30 PM",
    handlingTypes: ["Textile Mill UPS Banks", "Solar Tubular Batteries", "Instant Scrap Rebates"],
    cpcbAuthorized: true
  }
];

export default function SustainabilityAndEprPage() {
  // Cycle step active state (0 to 3)
  const [activeCycleStep, setActiveCycleStep] = useState(0);

  // Buyback calculator state
  const [selectedBatteryId, setSelectedBatteryId] = useState<string>("150ah-tall-tubular");
  const [batteryQty, setBatteryQty] = useState<number>(1);
  const [citizenName, setCitizenName] = useState<string>("Eco-Conscious Citizen");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [customerCity, setCustomerCity] = useState<string>("Bengaluru");
  const [customerAddress, setCustomerAddress] = useState<string>("");
  const [showCertificate, setShowCertificate] = useState<boolean>(false);
  const [pickupRequested, setPickupRequested] = useState<boolean>(false);
  const [pickupFormOpen, setPickupFormOpen] = useState<boolean>(false);

  // Depot Filter state
  const [depotCityFilter, setDepotCityFilter] = useState<string>("All");
  const [depotSearchQuery, setDepotSearchQuery] = useState<string>("");

  // Solar offset simulation state
  const [solarSystemKw, setSolarSystemKw] = useState<number>(3);

  // Selected battery calculations
  const selectedBattery = useMemo(() => {
    return SCRAP_BATTERIES.find((b) => b.id === selectedBatteryId) || SCRAP_BATTERIES[0];
  }, [selectedBatteryId]);

  const totalRebate = selectedBattery.scrapRebate * batteryQty;
  const totalLeadKg = selectedBattery.leadRecoveryKg * batteryQty;
  const totalCo2Kg = selectedBattery.co2OffsetKg * batteryQty;
  const totalTrees = Number((selectedBattery.treeEquivalent * batteryQty).toFixed(1));
  const totalAcidLiters = selectedBattery.acidNeutralizedLiters * batteryQty;

  // Filtered Depots
  const filteredDepots = useMemo(() => {
    return DROP_OFF_DEPOTS.filter((depot) => {
      const matchesCity =
        depotCityFilter === "All" || depot.city.toLowerCase() === depotCityFilter.toLowerCase();
      const matchesQuery =
        depot.name.toLowerCase().includes(depotSearchQuery.toLowerCase()) ||
        depot.address.toLowerCase().includes(depotSearchQuery.toLowerCase()) ||
        depot.city.toLowerCase().includes(depotSearchQuery.toLowerCase()) ||
        depot.pincode.includes(depotSearchQuery);
      return matchesCity && matchesQuery;
    });
  }, [depotCityFilter, depotSearchQuery]);

  const handlePrintCertificate = () => {
    window.print();
  };

  const handleBookPickupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPickupRequested(true);
    setPickupFormOpen(false);
  };

  return (
    <div className="bg-[#FAFBFD] min-h-screen font-sans text-gray-900 pb-24">
      
      {/* Solarex Photographic Page Header */}
      <SolarexPageHeader
        tagline="BWMR 2022 & CPCB COMPLIANT"
        title="Zero-Landfill Circular Battery Economy &"
        highlight="CPCB EPR Stewardship"
        description="At Hetron India, environmental responsibility is engineered into every ampere-hour. Under India's Battery Waste Management Rules 2022, we execute a closed-loop hydrometallurgical recycling infrastructure that recovers 99.2% of spent secondary lead with Zero Liquid Discharge (ZLD)."
        breadcrumbs={[{ label: "Sustainability & EPR" }]}
        backgroundImage="/images/corporate/recycling-lead-facility.jpg"
      />

      {/* Compliance Strip */}
      <div className="bg-solarex-slateDark text-white border-b border-white/10 py-3.5 px-4 sm:px-8 text-xs">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#E31B23] animate-pulse" />
            <span className="font-bold text-white uppercase tracking-wider">CPCB Registered Producer:</span>
            <code className="bg-black/40 px-2.5 py-1 rounded-sm text-[#E31B23] font-mono text-xs font-bold border border-[#E31B23]/30">
              CPCB/EPR-B/2024/HLT-0982
            </code>
          </div>
          <div className="flex items-center gap-4 text-gray-300 text-xs">
            <span className="hidden sm:inline">MoEFCC Battery Waste Management Rules, 2022 (BWMR 2022)</span>
            <span className="hidden md:inline">•</span>
            <span className="font-bold text-[#E31B23]">Zero Liquid Discharge (ZLD) Certified</span>
          </div>
        </div>
      </div>

      {/* Hero Overview Strip */}
      <section className="bg-white py-12 px-4 sm:px-8 border-b border-gray-100 solarex-shadow">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Left Hero Content (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#E31B23]/10 border border-[#E31B23]/30 text-[#E31B23] text-xs font-bold uppercase tracking-wider">
                <Recycle className="w-4 h-4 text-[#E31B23]" />
                <span>Statutory Extended Producer Responsibility (EPR) Hub</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 font-display tracking-tight leading-tight">
                99.2% Closed-Loop Lead Recovery &amp; Ethical Consumer Buyback
              </h2>

              <p className="text-sm sm:text-base text-gray-600 leading-relaxed font-normal">
                At Hetron India, we execute a closed-loop hydrometallurgical recycling infrastructure that recovers 
                <strong className="text-gray-900 font-semibold"> 99.2% of spent secondary lead</strong>, refining it to 99.98% virgin metallurgical purity while preventing toxic soil contamination across South India.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#buyback-calculator"
                  className="px-6 py-3.5 rounded-xl bg-[#E31B23] hover:bg-[#C50014] text-white font-bold text-sm shadow-md transition inline-flex items-center gap-2"
                >
                  <Scale className="w-4 h-4" />
                  <span>Instant Scrap Buyback Calculator</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href="#regulatory-framework"
                  className="px-6 py-3.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-sm transition inline-flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-[#E31B23]" />
                </a>
              </div>

              {/* Compliance Highlights */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10 text-xs text-gray-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>100% CPCB Quota Fulfilled</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Doorstep Buyback Rebates</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Green Citizen Certificates</span>
                </div>
              </div>
            </div>

            {/* Right Hero Image Card (5 Cols) */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-gray-900 group">
                <img
                  src={CORPORATE_MEDIA.recyclingFacility.src}
                  alt={CORPORATE_MEDIA.recyclingFacility.alt}
                  className="w-full h-80 sm:h-96 object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-linear-to-t from-gray-950 via-gray-950/40 to-transparent" />
                
                <div className="absolute bottom-0 left-0 right-0 p-6 space-y-2">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-500/90 text-white text-[10px] font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>CPCB Authorized Refining Complex</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Closed-Loop Hydrometallurgical Lead Recycling Facility
                  </h3>
                  <p className="text-xs text-gray-300 leading-snug">
                    Zero-emission rotary smelting and secondary lead refining center recovering 99.98% pure lead ingots for Hadi 100-bar spine casting.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Core ESG Metrics Strip (4 Prominent Cards) */}
      <section className="-mt-10 relative z-20 max-w-[1240px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          
          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-card hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                <Award className="w-6 h-6" />
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100/70 text-emerald-800">
                Audited & Verified
              </span>
            </div>
            <div className="text-3xl font-black text-gray-950 font-display tracking-tight">100%</div>
            <div className="text-xs font-bold text-gray-800 mt-1">CPCB EPR Target Achieved</div>
            <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
              Fulfilling statutory Extended Producer Responsibility collection quotas under MoEFCC rules without default.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-card hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <Sparkles className="w-6 h-6" />
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100/70 text-blue-800">
                99.98% Purity
              </span>
            </div>
            <div className="text-3xl font-black text-gray-950 font-display tracking-tight">99.2%</div>
            <div className="text-xs font-bold text-gray-800 mt-1">Secondary Lead Recovery Rate</div>
            <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
              Refined to 99.98% metallurgical purity, exceeding national benchmarks and fed directly into spine casting lines.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-card hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
                <ShieldCheck className="w-6 h-6" />
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100/70 text-amber-800">
                Soil Safeguard
              </span>
            </div>
            <div className="text-3xl font-black text-gray-950 font-display tracking-tight">18,400+ MT</div>
            <div className="text-xs font-bold text-gray-800 mt-1">Lead Safely Diverted from Landfills</div>
            <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
              Preventing hazardous heavy metal leakage and toxic groundwater contamination across Karnataka, TN, and Kerala.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-card hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-3">
              <span className="p-2.5 rounded-xl bg-rose-50 text-heltron-red">
                <Sun className="w-6 h-6" />
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100/70 text-heltron-red-dark">
                Clean Generation
              </span>
            </div>
            <div className="text-3xl font-black text-gray-950 font-display tracking-tight">45,000+ MWh</div>
            <div className="text-xs font-bold text-gray-800 mt-1">Clean Solar Power Generated Annually</div>
            <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
              Coupling circular batteries with PM Surya Ghar residential and industrial rooftop solar generation.
            </p>
          </div>

        </div>
      </section>

      {/* SECTION 1: Statutory Regulatory Framework */}
      <section id="regulatory-framework" className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-24">
        <div className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Statutory Regulatory Framework & MoEFCC Compliance</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-950 font-display tracking-tight">
            Accreditation under Battery Waste Management Rules, 2022
          </h2>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            The Government of India notified the <strong className="text-gray-900 font-semibold">Battery Waste Management Rules, 2022 (BWMR 2022)</strong> on August 24, 2022, superseding the Batteries (Management and Handling) Rules, 2001. Under these statutory provisions, Heltron India operates as an authorized registered producer fulfilling 100% of its Extended Producer Responsibility (EPR) mandates through transparent CPCB portal filing.
          </p>
        </div>

        {/* Official Statutory Dossier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-xs space-y-4 hover:border-emerald-300 transition">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
                Central Authority Registration
              </span>
              <h3 className="text-lg font-bold text-gray-900 mt-0.5">
                CPCB Producer Registration
              </h3>
            </div>
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Registration No:</span>
                <span className="font-mono font-bold text-gray-900">CPCB/EPR-B/2024/HLT-0982</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Statutory Act:</span>
                <span className="font-semibold text-gray-800">BWMR 2022 / EPA 1986</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Status:</span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                  <Check className="w-3.5 h-3.5" /> Active & Verified
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Mandatory national producer registration authorizing Heltron India to manufacture, distribute, and execute closed-loop collection of lead-acid battery chemistries across India.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-xs space-y-4 hover:border-blue-300 transition">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 block">
                Statutory Reporting
              </span>
              <h3 className="text-lg font-bold text-gray-900 mt-0.5">
                Annual EPR Returns & CoD Audit
              </h3>
            </div>
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Annual Return Filing:</span>
                <span className="font-semibold text-emerald-700">Form 1(A) Compliant</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Certificate of Destruction:</span>
                <span className="font-semibold text-gray-900">100% Third-Party Audited</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Auditor Agency:</span>
                <span className="font-semibold text-gray-800">NABL Accredited Lab</span>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Every metric ton of scrap lead processed produces an audited Certificate of Destruction (CoD), logged on the Central Pollution Control Board (CPCB) portal for full transparency.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-xs space-y-4 hover:border-amber-300 transition">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">
                State Environmental Clearance
              </span>
              <h3 className="text-lg font-bold text-gray-900 mt-0.5">
                KSPCB Zero Liquid Discharge
              </h3>
            </div>
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Consent to Operate:</span>
                <span className="font-mono font-bold text-gray-900">KSPCB/ZLD/CTE-CTO/449</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Industrial Category:</span>
                <span className="font-semibold text-gray-800">Green Category ZLD Facility</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Effluent Discharge:</span>
                <span className="font-bold text-emerald-700">0.0 Liters to Outside</span>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Nelamangala plant operations operate under Karnataka State Pollution Control Board (KSPCB) Consent to Operate (CTO) with advanced multiple effect evaporators and reverse osmosis.
            </p>
          </div>

        </div>

        {/* Detailed Statutory Commitments Table */}
        <div className="mt-8 bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="p-6 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-base sm:text-lg">Statutory EPR Compliance Obligations & Heltron Operational Implementation</h3>
              <p className="text-xs text-gray-300">Detailed benchmarking against the Battery Waste Management Rules, 2022</p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/30">
              <BadgeCheck className="w-4 h-4 text-emerald-400" />
              <span>Full Statutory Conformance</span>
            </div>
          </div>

          <div className="divide-y divide-gray-100 text-xs sm:text-sm">
            <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start hover:bg-gray-50/60 transition">
              <div className="md:col-span-4 font-bold text-gray-900">
                Rule 4: Producer Collection Obligations
              </div>
              <div className="md:col-span-5 text-gray-600">
                Mandates 70% to 100% recovery of battery tonnage introduced into the domestic market within past sales cycles.
              </div>
              <div className="md:col-span-3 font-semibold text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>100% quota achieved via 1,200+ dealer drop-off points & doorstep buyback</span>
              </div>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start hover:bg-gray-50/60 transition">
              <div className="md:col-span-4 font-bold text-gray-900">
                Rule 8: Minimum Recovery Rate (Secondary Lead)
              </div>
              <div className="md:col-span-5 text-gray-600">
                Requires minimum 90% recovery of lead content from spent batteries by weight from 2024 onwards.
              </div>
              <div className="md:col-span-3 font-semibold text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>99.2% recovery efficiency achieved in reverberatory rotary smelters</span>
              </div>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start hover:bg-gray-50/60 transition">
              <div className="md:col-span-4 font-bold text-gray-900">
                Rule 10: Mandatory Recycled Content in New Cells
              </div>
              <div className="md:col-span-5 text-gray-600">
                Demands progressive incorporation of secondary recycled lead into positive and negative tubular plates.
              </div>
              <div className="md:col-span-3 font-semibold text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Secondary refined lead (99.98% purity) powers our Hadi 100-bar spine casting</span>
              </div>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-start hover:bg-gray-50/60 transition">
              <div className="md:col-span-4 font-bold text-gray-900">
                Rule 14: Centralized EPR Portal Audits
              </div>
              <div className="md:col-span-5 text-gray-600">
                Registration, filing of returns, EPR certificates generation, and exchange of EPR credits on CPCB portal.
              </div>
              <div className="md:col-span-3 font-semibold text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Quarterly returns audited by certified environmental chartered accountants</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Closed-Loop Hydrometallurgical Recycling Cycle */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-24">
        <div className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold uppercase tracking-wider">
            <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
            <span>Circular Economy in Action</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-950 font-display tracking-tight">
            Closed-Loop Hydrometallurgical Recycling Cycle
          </h2>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            Click through our 4-stage industrial process that takes an end-of-life battery and reconstitutes its raw materials into high-performance Hadi 100-bar tubular inverter batteries.
          </p>
        </div>

        {/* 4 Interactive Steps Selector */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-8">
          {RECYCLING_STEPS.map((s, idx) => {
            const Icon = s.icon;
            const isActive = activeCycleStep === idx;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveCycleStep(idx)}
                className={`p-4 sm:p-5 rounded-2xl border text-left transition-all relative overflow-hidden ${
                  isActive
                    ? "bg-slate-900 border-slate-900 text-white shadow-lg ring-2 ring-emerald-500/50"
                    : "bg-white border-gray-200 text-gray-800 hover:border-gray-300 hover:bg-gray-50/50"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                      isActive ? "bg-emerald-500 text-white" : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    0{s.step}
                  </span>
                  <Icon className={`w-5 h-5 ${isActive ? "text-emerald-400" : "text-gray-400"}`} />
                </div>
                <div className={`text-xs font-bold leading-tight ${isActive ? "text-white" : "text-gray-900"}`}>
                  {s.shortTitle}
                </div>
                <div className={`text-[11px] mt-1 line-clamp-1 ${isActive ? "text-emerald-300" : "text-gray-500"}`}>
                  {s.tagline}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Step Deep-Dive Card */}
        {(() => {
          const current = RECYCLING_STEPS[activeCycleStep];
          const Icon = current.icon;
          return (
            <div className="mt-6 bg-white rounded-3xl border border-gray-200/90 shadow-xs p-6 sm:p-10 space-y-8">
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    <span>Phase 0{current.step} of 04</span>
                    <span>•</span>
                    <span>{current.tagline}</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-gray-900 font-display">
                    {current.title}
                  </h3>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <span className="p-3 rounded-2xl bg-emerald-50 text-emerald-700">
                    <Icon className="w-6 h-6" />
                  </span>
                </div>
              </div>

              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                {current.description}
              </p>

              {/* 4 Metric Chips */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {current.metrics.map((m, i) => (
                  <div key={i} className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <span className="text-[10px] uppercase font-bold text-gray-500 block">
                      {m.label}
                    </span>
                    <span className="text-base sm:text-lg font-black text-gray-900 font-display mt-0.5 block">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Technical Highlights & Safeguards */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Engineering Safeguards & Process Safeguards:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {current.technicalHighlights.map((th, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-gray-700 bg-emerald-50/40 p-3 rounded-xl border border-emerald-100/60">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{th}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Input & Output Flow */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100 text-xs">
                <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/60">
                  <span className="font-bold uppercase tracking-wider text-amber-900 block mb-1">
                    Feedstock Input:
                  </span>
                  <span className="text-gray-700 font-medium">{current.inputFlow}</span>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/60">
                  <span className="font-bold uppercase tracking-wider text-emerald-900 block mb-1">
                    Certified Output:
                  </span>
                  <span className="text-gray-700 font-medium">{current.outputFlow}</span>
                </div>
              </div>

            </div>
          );
        })()}
      </section>

      {/* SECTION 3: Interactive Scrap Buyback & Green Certificate Engine */}
      <section id="buyback-calculator" className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-24">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <Recycle className="w-3.5 h-3.5 text-emerald-600" />
            <span>Guaranteed CPCB Value Valuation</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-950 font-display tracking-tight">
            Scrap Buyback Valuation & Green Citizen Certificate Engine
          </h2>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            Trade in your spent battery of any brand (Exide, Luminous, Amaron, Okaya, Microtek) to receive a guaranteed cash rebate of up to ₹3,600 and generate your official <strong className="text-emerald-700 font-semibold">Heltron Green Citizen Certificate</strong> recognizing your contribution to hazardous waste diversion.
          </p>
        </div>

        {/* The Calculator & Certificate Workspace */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Battery Selector & Details (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-8 shadow-xs space-y-6">
            
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-3">
                1. Select Your Spent Battery Type (Any Brand Accepted)
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SCRAP_BATTERIES.map((battery) => {
                  const isSelected = selectedBatteryId === battery.id;
                  return (
                    <button
                      key={battery.id}
                      type="button"
                      onClick={() => {
                        setSelectedBatteryId(battery.id);
                        setShowCertificate(false);
                      }}
                      className={`p-4 rounded-2xl border text-left transition relative flex flex-col justify-between ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-500/40 shadow-xs"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                          {battery.badge}
                        </span>
                        <span className="text-sm font-black text-emerald-700 font-display">
                          ₹{battery.scrapRebate.toLocaleString()}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-gray-900 leading-snug">
                        {battery.name}
                      </div>

                      <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                        <span>Lead: ~{battery.leadRecoveryKg} kg</span>
                        <span>CO₂: -{battery.co2OffsetKg} kg</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity and Citizen Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-2">
                  Number of Batteries
                </label>
                <div className="flex items-center gap-3">
                  {[1, 2, 3, 4, 5].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => {
                        setBatteryQty(qty);
                        setShowCertificate(false);
                      }}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                        batteryQty === qty
                          ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                          : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      {qty}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block mb-2">
                  Name for Green Certificate
                </label>
                <input
                  type="text"
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Guaranteed Impact Banner */}
            <div className="bg-linear-to-r from-emerald-950 to-slate-900 rounded-2xl p-5 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Total Scrap Buyback Valuation:
                </span>
                <span className="text-2xl sm:text-3xl font-black font-display text-white">
                  ₹{totalRebate.toLocaleString()}
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center text-xs">
                <div>
                  <span className="text-gray-400 text-[10px] block">Lead Diverted:</span>
                  <span className="font-bold text-emerald-300">{totalLeadKg} kg</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Carbon Avoidance:</span>
                  <span className="font-bold text-emerald-300">{totalCo2Kg} kg CO₂</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Tree Equivalent:</span>
                  <span className="font-bold text-emerald-300">~{totalTrees} Trees</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCertificate(true)}
                className="flex-1 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-xs"
              >
                <Award className="w-4 h-4" />
                <span>Generate Green Certificate</span>
              </button>

              <button
                type="button"
                onClick={() => setPickupFormOpen(true)}
                className="flex-1 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2"
              >
                <Truck className="w-4 h-4 text-emerald-400" />
                <span>Book Doorstep Pickup</span>
              </button>
            </div>

            {pickupRequested && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <strong className="block font-bold">Doorstep Pickup Requested!</strong>
                  Our authorized hazardous logistics team will contact you within 24 hours to schedule pickup and provide your instant cash rebate.
                </div>
              </div>
            )}

          </div>

          {/* Right: Green Citizen Certificate Preview (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            {showCertificate ? (
              <div className="bg-white rounded-3xl border-4 border-emerald-900 p-6 sm:p-8 shadow-xl relative overflow-hidden print:m-0 print:border-2">
                {/* Certificate Background Watermark */}
                <div className="absolute inset-0 opacity-5 flex items-center justify-center pointer-events-none">
                  <Recycle className="w-80 h-80 text-emerald-900" />
                </div>

                <div className="relative z-10 space-y-5 text-center">
                  
                  {/* Top Seal & Crest */}
                  <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                    <div className="text-left">
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-900 block font-display">
                        HELTRON INDIA
                      </span>
                      <span className="text-[9px] text-gray-500 font-mono">CPCB/EPR-B/2024/HLT-0982</span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-emerald-100 border-2 border-emerald-800 flex items-center justify-center text-emerald-900 font-bold">
                      <Award className="w-5 h-5 text-emerald-800" />
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 block">
                      OFFICIAL ENVIRONMENTAL COMMENDATION
                    </span>
                    <h3 className="text-lg sm:text-xl font-black text-gray-950 font-display tracking-tight mt-1">
                      Heltron Green Citizen Certificate
                    </h3>
                    <p className="text-[11px] text-gray-500 mt-1">
                      Statutory Accreditation under the Battery Waste Management Rules, 2022
                    </p>
                  </div>

                  {/* Citizen Name */}
                  <div className="py-2 border-y border-dashed border-emerald-200 bg-emerald-50/40 rounded-xl">
                    <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Awarded to:</span>
                    <div className="text-lg sm:text-xl font-black text-emerald-950 font-display">
                      {citizenName || "Eco-Conscious Citizen"}
                    </div>
                    <span className="text-[10px] text-gray-600 block mt-0.5">
                      For responsible disposal & closed-loop circular recycling of {batteryQty} spent battery unit(s)
                    </span>
                  </div>

                  {/* Quantified Ecological Contributions */}
                  <div className="grid grid-cols-2 gap-2 text-left text-xs bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <div>
                      <span className="text-[10px] text-gray-500 block">Secondary Lead Recovered:</span>
                      <span className="font-bold text-gray-900">{totalLeadKg} kg (99.98% purity)</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 block">Greenhouse Gas Avoided:</span>
                      <span className="font-bold text-emerald-700">{totalCo2Kg} kg CO₂</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 block">Tree Equivalent Sequestration:</span>
                      <span className="font-bold text-emerald-700">~{totalTrees} mature trees</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 block">Acid Neutralized (ETP):</span>
                      <span className="font-bold text-gray-900">{totalAcidLiters} L neutralized</span>
                    </div>
                  </div>

                  {/* Signature and Verification */}
                  <div className="pt-4 flex items-center justify-between text-left text-[10px] border-t border-gray-200">
                    <div>
                      <div className="font-bold text-gray-900">Dr. B. N. Venkatesh</div>
                      <div className="text-gray-500">Managing Director & CEO</div>
                      <div className="text-gray-400">Heltron India</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-800">CPCB EPR Verified</div>
                      <div className="text-gray-500">Cert ID: HLT-EPR-2026-{(totalLeadKg * 173).toString().slice(0, 6)}</div>
                      <div className="text-gray-400">{new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
                    </div>
                  </div>

                </div>

                {/* Print button */}
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] text-gray-500">Official digital certificate</span>
                  <button
                    type="button"
                    onClick={handlePrintCertificate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-bold hover:bg-gray-800 transition"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-gray-200/90 p-8 shadow-xs text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                  <Award className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">
                  Heltron Green Citizen Certificate
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed max-w-sm mx-auto">
                  Select your spent battery model and enter your name to generate your personalized, verifiable certificate of environmental stewardship accredited under CPCB rules.
                </p>
                <button
                  type="button"
                  onClick={() => setShowCertificate(true)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition inline-flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  <span>Preview Certificate Now</span>
                </button>
              </div>
            )}

            {/* Quick Buyback Guarantee FAQ */}
            <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200/70 text-xs space-y-3">
              <span className="font-bold uppercase tracking-wider text-gray-700 block text-[11px]">
                Why Trade In With Heltron?
              </span>
              <div className="space-y-2 text-gray-600">
                <div className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>100% Guaranteed Cash Rebate:</strong> Up to ₹3,600 paid instantly upon collection.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Free Doorstep Collection:</strong> No heavy lifting. Technicians arrive with spill-safe totes.</span>
                </div>
                <div className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span><strong>Zero Landfill Guarantee:</strong> All components hydro-separated & smelted responsibly.</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Modal for Booking Doorstep Pickup */}
        {pickupFormOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 shadow-2xl relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
                  <Truck className="w-4 h-4" />
                  <span>Doorstep Scrap Buyback</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPickupFormOpen(false)}
                  className="text-gray-400 hover:text-gray-600 text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Schedule Free Scrap Collection
                </h3>
                <p className="text-xs text-gray-600 mt-1">
                  Guaranteed rebate of <strong className="text-emerald-700">₹{totalRebate.toLocaleString()}</strong> for {batteryQty} unit(s) of {selectedBattery.name}.
                </p>
              </div>

              <form onSubmit={handleBookPickupSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Phone Number (for SMS & technician call)</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">City</label>
                    <select
                      value={customerCity}
                      onChange={(e) => setCustomerCity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Bengaluru">Bengaluru</option>
                      <option value="Mysuru">Mysuru</option>
                      <option value="Hubballi">Hubballi</option>
                      <option value="Mangaluru">Mangaluru</option>
                      <option value="Belagavi">Belagavi</option>
                      <option value="Chennai">Chennai</option>
                      <option value="Coimbatore">Coimbatore</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-gray-700 block mb-1">Pincode</label>
                    <input
                      type="text"
                      required
                      placeholder="560078"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Complete Address</label>
                  <textarea
                    rows={2}
                    required
                    placeholder="House/Flat No., Street, Landmark"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPickupFormOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition"
                  >
                    Confirm Pickup
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 4: Authorized Drop-off Depots & Reverse Logistics Network */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5 text-slate-700" />
              <span>Reverse Logistics Network</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-950 font-display tracking-tight">
              Authorized Drop-Off Depots & Recycling Collection Points
            </h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Drop off your spent batteries at any of our CPCB-accredited reverse logistics facilities across Karnataka and Tamil Nadu. All depots are equipped with calibrated digital scales, secondary containment acid sumps, and instant receipt issuance.
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search depot or pincode..."
                value={depotSearchQuery}
                onChange={(e) => setDepotSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-emerald-500 w-full sm:w-60"
              />
            </div>

            <select
              value={depotCityFilter}
              onChange={(e) => setDepotCityFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Cities ({DROP_OFF_DEPOTS.length})</option>
              <option value="Bengaluru">Bengaluru (3 Depots)</option>
              <option value="Mysuru">Mysuru</option>
              <option value="Hubballi">Hubballi</option>
              <option value="Mangaluru">Mangaluru</option>
              <option value="Belagavi">Belagavi</option>
              <option value="Chennai">Chennai</option>
              <option value="Coimbatore">Coimbatore</option>
            </select>
          </div>
        </div>

        {/* Depots Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
          {filteredDepots.map((depot) => (
            <div
              key={depot.id}
              className="bg-white rounded-3xl p-6 border border-gray-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100">
                    {depot.city}, {depot.state}
                  </span>
                  {depot.cpcbAuthorized && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>CPCB Certified</span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-gray-900 leading-snug">
                    {depot.name}
                  </h3>
                  <span className="text-[11px] text-emerald-700 font-semibold block mt-0.5">
                    {depot.facilityType}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-gray-600">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                    <span>{depot.address} – <strong className="text-gray-800">{depot.pincode}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="font-mono text-gray-800">{depot.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                    <span>{depot.hours}</span>
                  </div>
                </div>

                {/* Accepted Chemistries */}
                <div className="pt-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                    Accepted Chemistries:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {depot.handlingTypes.map((ht, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-medium">
                        {ht}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5" /> Instant Weighing
                </span>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(depot.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-heltron-red hover:underline"
                >
                  <span>Directions</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>

        {filteredDepots.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-gray-200 mt-6">
            <MapPin className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-gray-700">No drop-off depots found for &quot;{depotSearchQuery}&quot;</p>
            <button
              onClick={() => {
                setDepotSearchQuery("");
                setDepotCityFilter("All");
              }}
              className="mt-3 text-xs font-bold text-heltron-red hover:underline"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* SECTION 5: Corporate Carbon Offset & Solar Alignment */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-24">
        <div className="bg-linear-to-br from-slate-950 via-slate-900 to-gray-950 rounded-3xl text-white p-8 sm:p-12 lg:p-16 border border-white/10 shadow-2xl space-y-12">
          
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Sun className="w-3.5 h-3.5" />
              <span>National Clean Energy Synergies</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white font-display tracking-tight">
              Corporate Carbon Abatement & PM Surya Ghar Solar Synergy
            </h2>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Heltron pairs closed-loop secondary lead battery circularity with rooftop solar power generation under Prime Minister Narendra Modi&apos;s <strong className="text-white font-semibold">PM Surya Ghar: Muft Bijli Yojana</strong>. By substituting carbon-heavy virgin lead mining with 99.2% recycled lead, we slash the lifecycle carbon footprint of every energy storage system by 65%.
            </p>
          </div>

          {/* 3 Green Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                <Recycle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">65% Lower Embodied Energy</h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Refining secondary battery lead consumes approximately 65% less thermal energy than extracting primary virgin lead from galena ore, saving over 1,200 kWh per metric ton.
              </p>
            </div>

            <div className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                <Sun className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Solar Storage Self-Reliance</h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Over 12,000 residential rooftops equipped with Heltron solar tubular batteries generate 45,000+ MWh of zero-emission clean electricity each year, displacing diesel generator pollution.
              </p>
            </div>

            <div className="bg-white/5 rounded-2xl p-6 border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                <TreePine className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Net-Zero 2030 Roadmap</h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Our Nelamangala manufacturing operations are on track to achieve Net-Zero Scope 1 & 2 carbon status by 2030 through on-site captive rooftop solar and zero-liquid-discharge water recycling.
              </p>
            </div>

          </div>

          {/* Interactive Solar Offset Calculator Strip */}
          <div className="bg-white/10 rounded-2xl p-6 sm:p-8 border border-white/15 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">
                  Interactive Sustainability Simulator
                </span>
                <h4 className="text-lg font-bold text-white mt-0.5">
                  Simulate Household Carbon Offset with Heltron Solar + Battery Storage
                </h4>
              </div>

              {/* kW Buttons */}
              <div className="flex items-center gap-2">
                {[1, 2, 3, 5, 10].map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => setSolarSystemKw(kw)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      solarSystemKw === kw
                        ? "bg-emerald-500 text-slate-950 font-black shadow-glow"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {kw} kWp
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Impact Values */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                <span className="text-[11px] text-gray-400 block">Annual Solar Units:</span>
                <span className="text-xl sm:text-2xl font-black text-white font-display">
                  {(solarSystemKw * 1460).toLocaleString()} kWh
                </span>
              </div>
              <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                <span className="text-[11px] text-gray-400 block">Annual CO₂ Abated:</span>
                <span className="text-xl sm:text-2xl font-black text-emerald-400 font-display">
                  {(solarSystemKw * 1.2).toFixed(1)} MT
                </span>
              </div>
              <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                <span className="text-[11px] text-gray-400 block">Coal Consumption Avoided:</span>
                <span className="text-xl sm:text-2xl font-black text-amber-300 font-display">
                  {(solarSystemKw * 0.73).toFixed(1)} MT
                </span>
              </div>
              <div className="bg-black/30 rounded-xl p-4 border border-white/5">
                <span className="text-[11px] text-gray-400 block">25-Year Tree Equivalent:</span>
                <span className="text-xl sm:text-2xl font-black text-emerald-300 font-display">
                  {solarSystemKw * 48} Trees
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Corporate Compliance Contact & Bulk Enterprise Disposal */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-8 pt-20">
        <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5 text-slate-700" />
              <span>Bulk Institutional Disposal & B2B EPR Contracts</span>
            </div>
            <h3 className="text-xl sm:text-3xl font-black text-gray-950 font-display">
              Corporate Telecom, IT Parks & Data Center Battery Decommissioning
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Are you an IT enterprise, telecom infrastructure provider, hospital, or commercial facility with bulk UPS batteries to decommission? Heltron India provides end-to-end statutory CPCB Form 10 manifests, hazardous transport trailers, and certified Certificates of Destruction for auditable ESG compliance.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-semibold text-gray-800">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-600" />
                <span>epr-compliance@heltronindia.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-600" />
                <span>+91 79753 19194 (Toll-Free EPR Helpline)</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3">
            <a
              href="mailto:epr-compliance@heltronindia.com?subject=Bulk%20Enterprise%20Battery%20Scrap%20Disposal%20Inquiry"
              className="w-full px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm text-center transition shadow-xs flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Request Corporate EPR Proposal</span>
            </a>
            <Link
              href="/store-locator"
              className="w-full px-6 py-3.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold text-xs sm:text-sm text-center transition flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4 text-gray-600" />
              <span>Locate Nearest Dealer Depot</span>
            </Link>
          </div>

        </div>
      </section>

      {/* Solarex Call To Action Banner */}
      <SolarexCallToAction />

    </div>
  );
}
