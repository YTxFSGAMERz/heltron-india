"use client";

import React, { useState, useId } from "react";
import Link from "next/link";
import {
  Server,
  Hospital,
  Factory,
  Building2,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Download,
  FileText,
  Sliders,
  PhoneCall,
  Clock,
  Zap,
  Sun,
  Activity,
  Layers,
  Sparkles,
  ChevronRight,
  Send,
  Building,
  Check,
  Award,
  AlertCircle,
  HelpCircle,
  BarChart3,
  Cpu,
  RefreshCw,
  Printer,
  ChevronDown
} from "lucide-react";
import { CORPORATE_MEDIA } from "@/data/mediaAssets";
import { B2B_PRODUCTS, B2BEnterpriseProduct } from "@/data/products";

// Industry Verticals Data
interface IndustryVertical {
  id: string;
  name: string;
  shortTag: string;
  icon: React.ComponentType<{ className?: string }>;
  tagline: string;
  challenge: string;
  heltronSolution: string;
  slaMetric: string;
  criticalFeatures: { title: string; desc: string }[];
  equipmentServed: string[];
  recommendedTopology: string;
  recommendedSystem: string;
}

const INDUSTRY_VERTICALS: IndustryVertical[] = [
  {
    id: "data-centers",
    name: "Data Centers & Server Infrastructure",
    shortTag: "Data Centers",
    icon: Server,
    tagline: "Zero-Transfer Time, 0ms VFI True Double Conversion for Mission-Critical Compute",
    challenge:
      "Even a 5-millisecond voltage sag can trigger server reboots, corrupted enterprise databases, and catastrophic cloud SLA breaches costing up to ₹25 Lakhs per minute.",
    heltronSolution:
      "Heltron Titan Pro 3-Phase Online UPS provides continuous True Double Conversion (VFI-SS-111) with 0ms transfer time, unity power factor (0.99 PF), and N+1 modular parallel redundancy up to 4 units.",
    slaMetric: "99.999% Power Availability SLA (Tier III / IV Data Center Standards)",
    criticalFeatures: [
      {
        title: "Zero-Transfer Time (0 ms)",
        desc: "Mains to inverter and inverter to static bypass with absolute phase synchronization."
      },
      {
        title: "N+1 Modular Redundancy",
        desc: "Parallel up to 4 units (200kVA total) with distributed load sharing and hot-swap control."
      },
      {
        title: "SNMP & SCADA Remote Telemetry",
        desc: "Native Modbus RS485 and SNMP Web Cards for DCIM and building management systems."
      },
      {
        title: "High Power Factor (0.99 PF)",
        desc: "Unity/0.99 output power factor delivering 100% real active power (kW = kVA) for blade servers."
      }
    ],
    equipmentServed: [
      "High-Density Blade Servers & Rack Enclosures",
      "SAN & NAS Enterprise Storage Arrays",
      "Core Routing Switches & Optical Transceivers",
      "Data Center CRAC Precision Air Conditioning Chillers",
      "Network Operations Center (NOC) Video Walls"
    ],
    recommendedTopology: "3-Phase 415V In / 415V Out True Double Conversion with 360V DC Industrial Bus",
    recommendedSystem: "Heltron Titan Pro 30kVA / 50kVA N+1 Redundant Cluster + PowerVault 360V 200Ah Bank"
  },
  {
    id: "healthcare",
    name: "Healthcare & Diagnostic Imaging",
    shortTag: "Healthcare",
    icon: Hospital,
    tagline: "Clean Harmonic Distortion (THD < 2%) with Medical Galvanic Isolation",
    challenge:
      "Diagnostic imaging machines (MRI, CT, PET) and ICU life-support ventilators require ultra-pure sinusoidal waveform without electromagnetic noise, earth leakage, or voltage harmonic spikes.",
    heltronSolution:
      "Medical-grade online UPS systems integrated with ultra-low impedance galvanic isolation transformers, active harmonic mitigation (THDi < 2%), and shielded multi-stage filtering.",
    slaMetric: "100% Zero-Spike Medical Isolation Guarantee for Class-IIb & Class-III Devices",
    criticalFeatures: [
      {
        title: "Clean Harmonic Distortion (THD < 2%)",
        desc: "Ultra-pure sine wave output prevents image artifacts on 3 Tesla MRI and 128-slice CT scans."
      },
      {
        title: "Medical Isolation Transformers",
        desc: "Eliminates ground loops, common-mode line noise, and dangerous leakage currents in ICUs."
      },
      {
        title: "Zero Inrush Voltage Sag",
        desc: "Instantaneous dynamic response (< 20ms) when high-current X-ray tubes fire."
      },
      {
        title: "Silent Acoustic Profile (< 52 dBA)",
        desc: "Whisper-quiet operation suitable for hospital corridors, cleanrooms, and surgical theatres."
      }
    ],
    equipmentServed: [
      "1.5T & 3.0T Magnetic Resonance Imaging (MRI) Suites",
      "Multi-Slice Computed Tomography (CT) Scanners",
      "Cardiovascular Cath Labs & Fluoroscopy Units",
      "Intensive Care Unit (ICU) Invasive Ventilators",
      "Pathology Robotic Blood Analyzers & Cryo-Storage"
    ],
    recommendedTopology: "3-Phase 415V with Integrated Galvanic K-Factor Isolation Transformer & Shielded DC Bus",
    recommendedSystem: "Heltron Titan Pro 30kVA Medical Edition + PowerVault 240V C10 Deep-Cycle Array"
  },
  {
    id: "manufacturing",
    name: "Manufacturing & CNC Heavy Machinery",
    shortTag: "Manufacturing",
    icon: Factory,
    tagline: "High Surge Capacity (300% for 200ms) with 3-Phase 415V Rugged Industrial Tolerance",
    challenge:
      "High motor inrush currents from 5-axis CNC mills, laser cutters, robotic arms, and plastic injection machines cause severe brownouts, tripping production and ruining expensive toolheads.",
    heltronSolution:
      "Ruggedized 3-Phase 415V industrial tolerance UPS with 300% surge capacity for 200ms, conformal coated PCBs, and IP21/IP31 heavy-gauge dust-proof structural steel enclosures.",
    slaMetric: "Zero Toolhead Breakage & Uninterrupted Multi-Shift Precision Manufacturing",
    criticalFeatures: [
      {
        title: "High Surge Capacity (300% for 200ms)",
        desc: "Withstands brutal inductive motor starting currents without transferring to utility bypass."
      },
      {
        title: "3-Phase 415V Industrial Tolerance",
        desc: "Wide input window (208V to 478V) withstands dirty rural and industrial grid swings."
      },
      {
        title: "Dust-Proof IP21/IP31 Enclosures",
        desc: "Washable dust filters and anti-corrosive conformal coatings against shopfloor metallic grit."
      },
      {
        title: "Reverse Phase Rotation Immunity",
        desc: "Microcontroller auto-detects and corrects phase asymmetry and reverse phase sequences."
      }
    ],
    equipmentServed: [
      "5-Axis Multi-Spindle CNC Machining Centers",
      "Fiber Laser Cutting & Robotic Welding Cells",
      "Hydraulic & All-Electric Injection Molding Machines",
      "Automated SMT Electronics Assembly Pick-and-Place Lines",
      "Pharmaceutical Cleanroom Blister Packaging & Sterilization"
    ],
    recommendedTopology: "Heavy Industrial 3-Phase 415V Dual-Feed with Static Transfer Switch & 360V DC Bank",
    recommendedSystem: "Heltron Titan Pro 50kVA Heavy Industrial + PowerVault 360V 300Ah High-Rate Bank"
  },
  {
    id: "commercial-realty",
    name: "Commercial Real Estate & Retail Complexes",
    shortTag: "Commercial Real Estate",
    icon: Building2,
    tagline: "High-Efficiency Elevator & HVAC Backup with Peak Load Shaving Solar Hybrid Storage",
    challenge:
      "Malls, IT tech parks, and commercial towers burn thousands of litres of expensive diesel monthly while elevators stall during sudden DISCOM grid flickers.",
    heltronSolution:
      "High-efficiency emergency elevator and HVAC backup integrated with commercial rooftop bifacial solar arrays, smart AMF generator synchronization, and peak load shaving.",
    slaMetric: "Up to 70% Reduction in Commercial Diesel Fuel OPEX & Zero Elevator Entrapments",
    criticalFeatures: [
      {
        title: "Elevator & HVAC Regenerative Handling",
        desc: "Absorbs regenerative braking energy from high-speed passenger elevators safely."
      },
      {
        title: "Peak Load Shaving & Solar Integration",
        desc: "Supplies stored solar energy during peak evening commercial tariff slabs (ToD billing)."
      },
      {
        title: "Automated DG AMF Synchronization",
        desc: "Cuts out generator idling time by synchronizing instant transfer within milliseconds."
      },
      {
        title: "Centralized Multi-Tenant BMS",
        desc: "Modbus-RTU sub-metering for individual tenant billing and carbon footprint tracking."
      }
    ],
    equipmentServed: [
      "High-Speed Regenerative Commercial Elevators & Escalators",
      "Central HVAC VRF Compressors & Air Handling Units (AHUs)",
      "Basement Fire Sprinkler & Stormwater Drainage Pumps",
      "Perimeter Security, Access Control & Surveillance Servers",
      "Common Area Architectural LED Lighting & Retail POS Networks"
    ],
    recommendedTopology: "Centralized 3-Phase 415V Bus with Hybrid Rooftop Solar Tie-In & Smart AMF",
    recommendedSystem: "Heltron Megawatt 150kWp Solar EPC + Titan Pro 50kVA UPS + PowerVault C10 Array"
  }
];

export default function CommercialSolutionsPage() {
  const compId = useId();

  // Active industry vertical tab
  const [activeVertical, setActiveVertical] = useState<string>("data-centers");

  // Dynamic RFQ & Load Sizing State
  const [sector, setSector] = useState<string>("Data Centers & Server Infrastructure");
  const [loadKVA, setLoadKVA] = useState<number>(30);
  const [backupHours, setBackupHours] = useState<number>(1);
  const [powerArchitecture, setPowerArchitecture] = useState<"3-Phase" | "Single-Phase">("3-Phase");
  
  // Scope checkboxes
  const [needSnmp, setNeedSnmp] = useState<boolean>(true);
  const [needIsolation, setNeedIsolation] = useState<boolean>(false);
  const [needDgSync, setNeedDgSync] = useState<boolean>(true);
  const [needSolarTieIn, setNeedSolarTieIn] = useState<boolean>(false);

  // Corporate procurement form state
  const [companyName, setCompanyName] = useState<string>("");
  const [gstin, setGstin] = useState<string>("");
  const [contactPerson, setContactPerson] = useState<string>("");
  const [designation, setDesignation] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [cityPincode, setCityPincode] = useState<string>("");
  const [projectNotes, setProjectNotes] = useState<string>("");

  // Submission State
  const [formSubmitted, setFormSubmitted] = useState<boolean>(false);
  const [generatedRfqId, setGeneratedRfqId] = useState<string>("");
  const [rfqTimestamp, setRfqTimestamp] = useState<string>("");

  // Datasheet Modal State
  const [activeDatasheetProduct, setActiveDatasheetProduct] = useState<B2BEnterpriseProduct | null>(null);

  // Auto recommend 3-Phase if load > 15 kVA
  const handleLoadChange = (val: number) => {
    setLoadKVA(val);
    if (val > 15 && powerArchitecture !== "3-Phase") {
      setPowerArchitecture("3-Phase");
    }
  };

  // Calculations for live load sizing
  // Effective kW assuming 0.85 power factor
  const effectiveKW = Math.round(loadKVA * 0.85);

  // Recommended UPS capacity (with 25% headroom for reliability)
  const recommendedUpsRating = loadKVA <= 10 ? 10 : loadKVA <= 20 ? 20 : loadKVA <= 30 ? 30 : loadKVA <= 50 ? 50 : Math.ceil(loadKVA / 50) * 50;

  // DC Bus Voltage based on rating and architecture
  const busVoltage = powerArchitecture === "Single-Phase" ? 120 : recommendedUpsRating <= 20 ? 240 : 360;

  // Energy required in kWh considering 85% inverter & battery efficiency
  const requiredEnergyKWh = Number(((effectiveKW * backupHours) / 0.85).toFixed(1));

  // Required battery bank Ah at selected DC Bus
  const requiredBatteryAh = Math.max(100, Math.round((requiredEnergyKWh * 1000) / busVoltage));

  // Number of 12V 200Ah or equivalent battery units in series string
  const batteriesInString = busVoltage / 12;
  const parallelStrings = Math.max(1, Math.ceil(requiredBatteryAh / 200));
  const totalBatteryUnits = batteriesInString * parallelStrings;

  // Estimated Capex range (in Lakhs INR)
  const baseUpsCost = loadKVA * 32000;
  const batteryCost = totalBatteryUnits * 16500;
  const balanceOfSystem = 45000 + (needIsolation ? 65000 : 0) + (needSnmp ? 18000 : 0) + (needDgSync ? 35000 : 0);
  const estimatedMinLakhs = Number(((baseUpsCost + batteryCost + balanceOfSystem) * 0.95 / 100000).toFixed(2));
  const estimatedMaxLakhs = Number(((baseUpsCost + batteryCost + balanceOfSystem) * 1.15 / 100000).toFixed(2));

  // Estimated Monthly Diesel Generator Fuel Savings (assuming ₹95/L diesel, 3.5 kWh per litre, 40 hrs outage/month)
  const monthlyOutageHours = 35;
  const monthlyLitresSaved = Math.round((effectiveKW * monthlyOutageHours) / 3.5);
  const monthlyFuelSavingsINR = Math.round(monthlyLitresSaved * 95);
  const annualCO2Tons = Number(((monthlyLitresSaved * 2.68 * 12) / 1000).toFixed(1));

  // Handle RFQ Submission
  const handleRfqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const rfqId = `HLT-RFQ-2026-${randomCode}`;
    setGeneratedRfqId(rfqId);
    setRfqTimestamp(new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }));
    setFormSubmitted(true);
  };

  const handleResetRfq = () => {
    setFormSubmitted(false);
  };

  // Trigger simulated technical datasheet download
  const handleDownloadDatasheet = (product: B2BEnterpriseProduct) => {
    const dummyContent = `================================================================================
HELTRON INDIA ENGINEERING DATASHEET: ${product.name.toUpperCase()}
Document Ref: ${product.datasheetTitle}
ISO 9001:2015 | IEC 62040-1 / IEC 62040-2 | BIS IS 13369:1992
================================================================================

SERIES: ${product.series}
CAPACITY: ${product.capacityRange}
VOLTAGE ARCHITECTURE: ${product.voltageBus}
HOUSING: ${product.formFactor}
WARRANTY SLA: ${product.warranty}

TECHNICAL SPECIFICATIONS MATRIX:
--------------------------------------------------------------------------------
${Object.entries(product.specs).map(([k, v]) => `${k.padEnd(30, " ")}: ${v}`).join("\n")}

MODELS & PERFORMANCE CURVES:
--------------------------------------------------------------------------------
${product.models.map(m => `Model SKU: ${m.sku} | Rating: ${m.rating} (${m.outputKW})
Battery Bus: ${m.batteryBus} | Efficiency: ${m.efficiency}
Dimensions: ${m.dimensions} | Net Weight: ${m.weight}
`).join("\n")}

THERMAL & ENVIRONMENTAL PARAMETERS:
- Operating Temperature: -10°C to +50°C (Forced Air Cooling with PWM Redundant Fans)
- Relative Humidity: 0 - 95% non-condensing
- Acoustic Noise: < 55 dBA at 1 meter
- Protection Standards: Surge withstand IEEE 587 / ANSI C62.41 Cat A & B

MANUFACTURER:
Heltron Energy Private Limited
KIADB Industrial Area, Nelamangala, Bengaluru, Karnataka - 562123
Website: https://heltronindia.com | Direct B2B Line: 1800-425-7890
================================================================================`;

    const blob = new Blob([dummyContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${product.id}-datasheet.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeVerticalData = INDUSTRY_VERTICALS.find((v) => v.id === activeVertical) || INDUSTRY_VERTICALS[0];

  return (
    <div className="bg-[#FAFBFD] min-h-screen font-sans text-gray-900 pb-24">
      
      {/* ========================================================================= */}
      {/* HERO SECTION: MISSION-CRITICAL POWER BACKUP & INDUSTRIAL CLEAN ENERGY     */}
      {/* ========================================================================= */}
      <section className="bg-gradient-to-br from-[#071329] via-[#0B1E3D] to-[#030914] text-white pt-16 pb-20 px-4 sm:px-8 border-b border-white/10 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-32 -right-32 w-[550px] h-[550px] bg-heltron-red/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-[550px] h-[550px] bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1440px] mx-auto relative z-10">
          {/* Breadcrumb / Top Tag */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400 mb-6">
            <Link href="/" className="hover:text-white transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-white font-medium">Commercial & Heavy Industrial Energy Solutions</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Heading & Enterprise Value Prop */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-heltron-red/20 text-heltron-red text-xs font-black uppercase tracking-wider border border-heltron-red/30">
                <ShieldCheck className="w-4 h-4" />
                <span>Heavy Industrial Energy Engineering • 3-Phase 415V Architecture</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black font-display tracking-tight leading-[1.1] text-white">
                Mission-Critical Power Backup &amp; Industrial Clean Energy Engineering
              </h1>

              <p className="text-base sm:text-lg text-gray-300 font-light leading-relaxed max-w-2xl">
                Engineered for Tier-III Data Centers, tertiary diagnostic healthcare, robotic CNC manufacturing plants, and high-footfall commercial towers. Delivering uninterrupted power availability, active harmonic filtering, and zero-downtime double-conversion online UPS systems.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#rfq-sizing-engine"
                  className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs sm:text-sm font-black uppercase tracking-wider px-7 py-4 rounded-xl shadow-xl transition-all flex items-center gap-2 group hover:scale-[1.02]"
                >
                  <span>Request for Quote (RFQ)</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>

                <a
                  href="#enterprise-matrix"
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-bold px-6 py-4 rounded-xl transition flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Download Engineering Datasheets</span>
                </a>

                <a
                  href="#industry-verticals"
                  className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 py-2 px-3 underline decoration-gray-600 underline-offset-4"
                >
                  <span>View Industry Verticals</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right Column: Dual Authentic Media Feature Showcase */}
            <div className="lg:col-span-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                
                {/* Photo 1: Data Center Online UPS Rack */}
                <div className="group relative rounded-2xl overflow-hidden border border-white/15 bg-black/40 shadow-2xl">
                  <img
                    src={CORPORATE_MEDIA.dataCenterUps.src}
                    alt={CORPORATE_MEDIA.dataCenterUps.alt}
                    className="w-full h-48 sm:h-52 object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-left">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#0052CC] text-white uppercase tracking-wider mb-1">
                      Online UPS High-Density Rack
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">
                      {CORPORATE_MEDIA.dataCenterUps.caption}
                    </h4>
                  </div>
                </div>

                {/* Photo 2: Commercial Solar Rooftop Installation */}
                <div className="group relative rounded-2xl overflow-hidden border border-white/15 bg-black/40 shadow-2xl">
                  <img
                    src={CORPORATE_MEDIA.solarCommercial.src}
                    alt={CORPORATE_MEDIA.solarCommercial.alt}
                    className="w-full h-48 sm:h-52 object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-left">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-600 text-white uppercase tracking-wider mb-1">
                      Commercial Solar EPC
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">
                      {CORPORATE_MEDIA.solarCommercial.caption}
                    </h4>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Trust Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-8 border-t border-white/10">
            <div className="bg-white/5 backdrop-blur border border-white/10 p-5 rounded-2xl hover:border-heltron-red/40 transition">
              <div className="flex items-center gap-2 text-heltron-red text-xs font-black uppercase tracking-wider mb-1">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Availability SLA</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-display">
                99.999% Power Availability SLA
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Zero downtime for critical mission compute</p>
            </div>

            <div className="bg-white/5 backdrop-blur border border-white/10 p-5 rounded-2xl hover:border-heltron-red/40 transition">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-black uppercase tracking-wider mb-1">
                <Zap className="w-4 h-4 shrink-0" />
                <span>3-Phase Topology</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-display">
                10kVA - 50kVA True Double Conversion Online UPS
              </div>
              <p className="text-[11px] text-gray-400 mt-1">N+1 parallel modular scalable architecture</p>
            </div>

            <div className="bg-white/5 backdrop-blur border border-white/10 p-5 rounded-2xl hover:border-heltron-red/40 transition">
              <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-wider mb-1">
                <Sun className="w-4 h-4 shrink-0" />
                <span>Solar C&I Turnkey</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-display">
                50kWp - 1MWp Industrial Solar EPC
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Bifacial Tier-1 arrays with CAPEX & OPEX models</p>
            </div>

            <div className="bg-white/5 backdrop-blur border border-white/10 p-5 rounded-2xl hover:border-heltron-red/40 transition">
              <div className="flex items-center gap-2 text-blue-400 text-xs font-black uppercase tracking-wider mb-1">
                <Cpu className="w-4 h-4 shrink-0" />
                <span>Telemetry Control</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-white font-display">
                24/7 Dedicated SCADA Telemetry Support
              </div>
              <p className="text-[11px] text-gray-400 mt-1">Real-time IoT cloud monitoring & proactive dispatch</p>
            </div>
          </div>

        </div>
      </section>


      {/* ========================================================================= */}
      {/* SECTION 1: INDUSTRY VERTICALS SERVED (INTERACTIVE TAB/SWITCHER)           */}
      {/* ========================================================================= */}
      <section id="industry-verticals" className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-20">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#0052CC] text-xs font-black uppercase tracking-wider border border-blue-100">
            <Building className="w-3.5 h-3.5" />
            <span>Target Industry Sectors</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight font-display">
            Engineered Specifically for Demanding Industrial Verticals
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Different industrial and commercial environments have unique power dynamics. Select your vertical below to view our tailored electrical architecture, surge tolerances, and certifications.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 p-1.5 bg-gray-100/80 rounded-2xl border border-gray-200 max-w-4xl mx-auto mb-10">
          {INDUSTRY_VERTICALS.map((vertical) => {
            const Icon = vertical.icon;
            const isSelected = activeVertical === vertical.id;
            return (
              <button
                key={vertical.id}
                onClick={() => setActiveVertical(vertical.id)}
                className={`flex items-center gap-2.5 px-4 sm:px-6 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  isSelected
                    ? "bg-[#0B1E3D] text-white shadow-lg scale-[1.02]"
                    : "text-gray-600 hover:text-gray-900 hover:bg-white/60"
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? "text-heltron-red" : "text-gray-500"}`} />
                <span>{vertical.shortTag}</span>
              </button>
            );
          })}
        </div>

        {/* Active Vertical Content Card */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden transition-all duration-300">
          
          {/* Top Banner of Selected Vertical */}
          <div className="bg-gradient-to-r from-[#0B1E3D] via-[#11294F] to-[#0B1E3D] text-white p-6 sm:p-10 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-md border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{activeVerticalData.slaMetric}</span>
              </div>
              <h3 className="text-xl sm:text-3xl font-black font-display text-white">
                {activeVerticalData.name}
              </h3>
              <p className="text-sm sm:text-base text-gray-300 font-light">
                {activeVerticalData.tagline}
              </p>
            </div>

            <a
              href="#rfq-sizing-engine"
              onClick={() => {
                setSector(activeVerticalData.name);
                if (activeVerticalData.id === "healthcare") setNeedIsolation(true);
                if (activeVerticalData.id === "data-centers") setNeedSnmp(true);
              }}
              className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-black uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-md transition flex items-center gap-2 self-start md:self-auto shrink-0"
            >
              <span>Size for this Vertical</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="p-6 sm:p-10 space-y-10">
            
            {/* Challenge vs Solution Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-red-50/60 border border-red-100 rounded-2xl p-6 space-y-2">
                <div className="flex items-center gap-2 text-red-700 text-xs font-bold uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4" />
                  <span>The Engineering Vulnerability</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed font-normal">
                  {activeVerticalData.challenge}
                </p>
              </div>

              <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-6 space-y-2">
                <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Heltron Industrial Architectural Countermeasure</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed font-normal">
                  {activeVerticalData.heltronSolution}
                </p>
              </div>
            </div>

            {/* Critical Features 4-Box Grid */}
            <div>
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider mb-4">
                Core Engineering Capabilities For {activeVerticalData.shortTag}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {activeVerticalData.criticalFeatures.map((feat, idx) => (
                  <div key={idx} className="bg-gray-50 border border-gray-200/80 rounded-2xl p-5 space-y-2 hover:border-[#0052CC]/40 transition">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-[#0052CC] flex items-center justify-center font-bold text-xs">
                      0{idx + 1}
                    </div>
                    <h5 className="font-bold text-sm text-gray-900">{feat.title}</h5>
                    <p className="text-xs text-gray-600 leading-relaxed">{feat.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Equipment Protected & Recommended Configuration */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 border-t border-gray-100">
              
              {/* Equipment Protected */}
              <div className="lg:col-span-6 space-y-3">
                <h5 className="text-xs font-black text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-heltron-red" />
                  <span>Certified Critical Loads Protected</span>
                </h5>
                <ul className="space-y-2.5">
                  {activeVerticalData.equipmentServed.map((eq, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs text-gray-700">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{eq}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Architecture Box */}
              <div className="lg:col-span-6 bg-slate-900 text-white rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider">Recommended Topology</span>
                  <span className="text-[10px] px-2 py-0.5 bg-white/10 rounded text-gray-300">BIS IS 13369 / IEC 62040</span>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-gray-400">Power Architecture:</div>
                  <div className="text-sm font-bold text-white font-mono">{activeVerticalData.recommendedTopology}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-gray-400">Target Heltron Hardware Setup:</div>
                  <div className="text-sm font-bold text-amber-400">{activeVerticalData.recommendedSystem}</div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ========================================================================= */}
      {/* SECTION 2: ENTERPRISE PRODUCT ARCHITECTURE MATRIX                         */}
      {/* ========================================================================= */}
      <section id="enterprise-matrix" className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-24">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider border border-emerald-200">
              <Cpu className="w-3.5 h-3.5" />
              <span>Enterprise Product Architecture Matrix</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight font-display">
              Heavy-Duty Hardware Built for Extreme Indian Industrial Grids
            </h2>
            <p className="text-sm sm:text-base text-gray-600 font-normal">
              High-frequency True Double Conversion Online UPS, high-voltage C10 deep-cycle tubular battery banks, and megawatt-scale bifacial commercial solar EPC. All specifications open and ungated for enterprise engineering procurement audits.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-gray-900">Direct Engineering Line</div>
              <div className="text-xs text-gray-500">Free B2B Consultations</div>
            </div>
            <a
              href="tel:18004257890"
              className="bg-white border border-gray-300 hover:border-heltron-red text-gray-900 hover:text-heltron-red px-4 py-3 rounded-xl font-bold text-xs flex items-center gap-2 shadow-sm transition"
            >
              <PhoneCall className="w-4 h-4 text-heltron-red" />
              <span>1800-425-7890</span>
            </a>
          </div>
        </div>

        {/* 3 Main Product Architecture Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {B2B_PRODUCTS.map((prod) => (
            <div
              key={prod.id}
              className="bg-white rounded-3xl border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between overflow-hidden group"
            >
              <div>
                {/* Product Header */}
                <div className="p-6 sm:p-7 border-b border-gray-100 bg-gradient-to-b from-gray-50 to-white">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded bg-[#0B1E3D] text-white">
                      {prod.series}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {prod.warranty}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-black text-gray-900 font-display leading-tight group-hover:text-heltron-red transition-colors">
                    {prod.name}
                  </h3>
                  
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-2 font-mono">
                    <span>⚡ {prod.capacityRange}</span>
                    <span>•</span>
                    <span>{prod.voltageBus}</span>
                  </div>
                </div>

                {/* Key Features */}
                <div className="p-6 sm:p-7 space-y-5">
                  <p className="text-xs text-gray-600 leading-relaxed font-light">
                    {prod.description}
                  </p>

                  <div className="space-y-2.5">
                    <h5 className="text-[11px] font-black text-gray-400 uppercase tracking-wider">
                      Engineering Highlights
                    </h5>
                    <ul className="space-y-2">
                      {prod.keyFeatures.slice(0, 4).map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-heltron-red shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Standard Matrix Table Snippet */}
                  <div className="border border-gray-100 rounded-xl overflow-hidden bg-gray-50">
                    <div className="bg-gray-100 px-3 py-1.5 text-[10px] font-bold text-gray-600 uppercase tracking-wider">
                      Standard Models &amp; Footprint
                    </div>
                    <div className="divide-y divide-gray-100 text-[11px]">
                      {prod.models.slice(0, 3).map((m, idx) => (
                        <div key={idx} className="p-2.5 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-gray-900">{m.rating}</span>
                            <span className="text-[10px] text-gray-500 ml-1.5">({m.outputKW})</span>
                          </div>
                          <div className="text-[10px] font-mono text-gray-600">{m.dimensions}</div>
                          <div className="text-[10px] font-bold text-emerald-600">{m.efficiency}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Datasheet Download & Action Bar */}
              <div className="p-6 sm:p-7 pt-0 space-y-3">
                <button
                  onClick={() => handleDownloadDatasheet(prod)}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3.5 px-4 rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Download Engineering Datasheet (PDF)</span>
                </button>

                <button
                  onClick={() => setActiveDatasheetProduct(prod)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-gray-600" />
                  <span>Inspect Technical Specs On-Screen</span>
                </button>
              </div>

            </div>
          ))}
        </div>

      </section>


      {/* ========================================================================= */}
      {/* SECTION 3: INTERACTIVE DYNAMIC B2B RFQ & LOAD SIZING ENGINE               */}
      {/* ========================================================================= */}
      <section id="rfq-sizing-engine" className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-24">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-heltron-red/10 text-heltron-red text-xs font-black uppercase tracking-wider border border-heltron-red/20">
            <Sliders className="w-3.5 h-3.5" />
            <span>Live Engineering Quotation Engine</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight font-display">
            Interactive Dynamic B2B RFQ &amp; Load Sizing Engine
          </h2>
          <p className="text-sm sm:text-base text-gray-600 font-normal">
            Configure your facility connected load, required autonomy hours, and phase architecture. Receive an instantaneous engineered sizing schematic and official quotation docket.
          </p>
        </div>

        {/* Main Grid: Interactive Sizing Left, Live Results & Form Right */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Column: Sizing Controls (5 cols) */}
          <div className="lg:col-span-5 p-6 sm:p-10 bg-slate-50 border-r border-gray-200 space-y-8">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-gray-900 font-display flex items-center gap-2">
                <Sliders className="w-5 h-5 text-heltron-red" />
                <span>1. Configure Facility Load Parameters</span>
              </h3>
              <p className="text-xs text-gray-500">
                Adjust sliders to simulate your specific commercial or industrial installation.
              </p>
            </div>

            {/* 1. Industry Sector Selector */}
            <div className="space-y-2">
              <label htmlFor={`${compId}-sector-select`} className="text-xs font-black text-gray-700 uppercase tracking-wider block">
                Target Industry Sector:
              </label>
              <select
                id={`${compId}-sector-select`}
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] shadow-sm"
              >
                <option>Data Centers & Server Infrastructure</option>
                <option>Healthcare & Diagnostic Imaging</option>
                <option>Manufacturing & CNC Heavy Machinery</option>
                <option>Commercial Real Estate & Retail Complexes</option>
                <option>Cold Chain Logistics & Deep Freezing</option>
                <option>Educational Campuses & Universities</option>
                <option>Government & Defense Installations</option>
              </select>
            </div>

            {/* 2. Facility Connected Load Slider (10 kVA to 250 kVA) */}
            <div className="space-y-3 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <label htmlFor={`${compId}-load-slider`} className="text-xs font-black text-gray-700 uppercase tracking-wider">
                  Facility Connected Load:
                </label>
                <div className="text-right">
                  <span className="text-2xl font-black text-[#0052CC] font-mono">{loadKVA}</span>
                  <span className="text-xs font-bold text-gray-500 ml-1">kVA</span>
                  <div className="text-[10px] text-gray-400">({effectiveKW} kW @ 0.85 PF)</div>
                </div>
              </div>

              <input
                id={`${compId}-load-slider`}
                type="range"
                min="10"
                max="250"
                step="5"
                value={loadKVA}
                onChange={(e) => handleLoadChange(Number(e.target.value))}
                className="w-full h-2.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-heltron-red"
              />

              <div className="flex justify-between text-[10px] font-mono text-gray-400">
                <span>10 kVA (Lab/Clinic)</span>
                <span>100 kVA (Mid-Plant)</span>
                <span>250 kVA (Heavy Facility)</span>
              </div>
            </div>

            {/* 3. Backup Duration Required */}
            <div className="space-y-2">
              <label className="text-xs font-black text-gray-700 uppercase tracking-wider block">
                Backup Autonomy Required:
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {[
                  { label: "15 Min", val: 0.25, sub: "DG Switch" },
                  { label: "30 Min", val: 0.5, sub: "Buffer" },
                  { label: "1 Hour", val: 1, sub: "Standard" },
                  { label: "2 Hours", val: 2, sub: "Extended" },
                  { label: "4 Hours", val: 4, sub: "Half-Shift" },
                  { label: "8 Hours", val: 8, sub: "Full-Shift" }
                ].map((item) => (
                  <button
                    key={item.val}
                    type="button"
                    onClick={() => setBackupHours(item.val)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      backupHours === item.val
                        ? "bg-[#0B1E3D] text-white border-[#0B1E3D] shadow-md scale-105"
                        : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className={`text-[9px] ${backupHours === item.val ? "text-gray-300" : "text-gray-400"}`}>
                      {item.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Power Architecture Selector */}
            <div className="space-y-2">
              <label className="text-xs font-black text-gray-700 uppercase tracking-wider block">
                Electrical Power Architecture:
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPowerArchitecture("3-Phase")}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    powerArchitecture === "3-Phase"
                      ? "bg-[#0052CC] text-white border-[#0052CC] shadow-md"
                      : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">3-Phase 415V AC</span>
                    {loadKVA > 15 && (
                      <span className="text-[9px] bg-emerald-500 text-white font-bold px-1.5 py-0.5 rounded">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className={`text-[10px] mt-1 ${powerArchitecture === "3-Phase" ? "text-blue-100" : "text-gray-400"}`}>
                    3Ph + N + PE • Industrial Standard
                  </div>
                </button>

                <button
                  type="button"
                  disabled={loadKVA > 20}
                  onClick={() => setPowerArchitecture("Single-Phase")}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    loadKVA > 20
                      ? "opacity-50 cursor-not-allowed bg-gray-100 border-gray-200 text-gray-400"
                      : powerArchitecture === "Single-Phase"
                      ? "bg-[#0052CC] text-white border-[#0052CC] shadow-md"
                      : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="text-xs font-bold">Single Phase 230V AC</div>
                  <div className={`text-[10px] mt-1 ${powerArchitecture === "Single-Phase" ? "text-blue-100" : "text-gray-400"}`}>
                    {loadKVA > 20 ? "Exceeds 20kVA Phase Limit" : "Light Commercial Sub-distribution"}
                  </div>
                </button>
              </div>
            </div>

            {/* 5. Additional Engineering Scope Requirements */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-black text-gray-700 uppercase tracking-wider block">
                Additional Modular Features:
              </label>
              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-gray-200 cursor-pointer hover:border-gray-300">
                  <input
                    type="checkbox"
                    checked={needSnmp}
                    onChange={(e) => setNeedSnmp(e.target.checked)}
                    className="rounded text-heltron-red focus:ring-heltron-red"
                  />
                  <div>
                    <span className="font-bold text-gray-800">SNMP Web Card &amp; Modbus BMS Telemetry</span>
                    <span className="text-[10px] text-gray-500 block">Cloud DCIM monitoring &amp; automated email alerts</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-gray-200 cursor-pointer hover:border-gray-300">
                  <input
                    type="checkbox"
                    checked={needIsolation}
                    onChange={(e) => setNeedIsolation(e.target.checked)}
                    className="rounded text-heltron-red focus:ring-heltron-red"
                  />
                  <div>
                    <span className="font-bold text-gray-800">Built-in Galvanic Medical Isolation Transformer</span>
                    <span className="text-[10px] text-gray-500 block">Zero neutral earth leakages for MRI/CT scanner suites</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-gray-200 cursor-pointer hover:border-gray-300">
                  <input
                    type="checkbox"
                    checked={needDgSync}
                    onChange={(e) => setNeedDgSync(e.target.checked)}
                    className="rounded text-heltron-red focus:ring-heltron-red"
                  />
                  <div>
                    <span className="font-bold text-gray-800">Automated Diesel Generator AMF Synchronizer</span>
                    <span className="text-[10px] text-gray-500 block">Seamless auto-start/stop eliminating generator idling</span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-gray-200 cursor-pointer hover:border-gray-300">
                  <input
                    type="checkbox"
                    checked={needSolarTieIn}
                    onChange={(e) => setNeedSolarTieIn(e.target.checked)}
                    className="rounded text-heltron-red focus:ring-heltron-red"
                  />
                  <div>
                    <span className="font-bold text-gray-800">Commercial Solar DC Bus Hybrid Integration</span>
                    <span className="text-[10px] text-gray-500 block">Priority green solar charging during sunny daytime hours</span>
                  </div>
                </label>
              </div>
            </div>

          </div>

          {/* Right Column: Live Sizing Output & Procurement RFQ Submission (7 cols) */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-8 bg-white">
            
            {/* Live Calculated Engineering Matrix */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-heltron-red">
                    Simulated Output
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-gray-900 font-display">
                    Engineered System Specification
                  </h4>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-gray-400">Standard: </span>
                  <span className="text-xs font-bold text-emerald-600 font-mono">IEC 62040-1 / BIS IS 13369</span>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Online UPS Sizing</div>
                  <div className="text-base font-black text-gray-900 font-mono mt-1">
                    {recommendedUpsRating} kVA
                  </div>
                  <div className="text-[10px] text-emerald-600 font-medium">True Double Conversion</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <div className="text-[10px] text-gray-500 uppercase font-bold">DC Bus Voltage</div>
                  <div className="text-base font-black text-gray-900 font-mono mt-1">
                    {busVoltage} V DC
                  </div>
                  <div className="text-[10px] text-gray-500 font-medium">{batteriesInString} Blocks / String</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Bank Capacity</div>
                  <div className="text-base font-black text-gray-900 font-mono mt-1">
                    {requiredBatteryAh} Ah
                  </div>
                  <div className="text-[10px] text-blue-600 font-medium">{requiredEnergyKWh} kWh Stored</div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                  <div className="text-[10px] text-gray-500 uppercase font-bold">Total Cells</div>
                  <div className="text-base font-black text-gray-900 font-mono mt-1">
                    {totalBatteryUnits} Units
                  </div>
                  <div className="text-[10px] text-gray-500 font-medium">{parallelStrings} String(s) x {batteriesInString}</div>
                </div>
              </div>

              {/* Financial & Environmental ROI Banner */}
              <div className="bg-gradient-to-r from-emerald-900 to-slate-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[10px] text-emerald-400 uppercase font-black tracking-wider">
                    Estimated Budget Investment
                  </div>
                  <div className="text-xl sm:text-2xl font-black font-mono text-white">
                    ₹{estimatedMinLakhs} – ₹{estimatedMaxLakhs} Lakhs
                  </div>
                  <div className="text-[10px] text-gray-300">
                    Includes Online UPS, C10 Tubular Array, Racks, Isolation &amp; Transit
                  </div>
                </div>

                <div className="sm:border-l sm:border-white/20 sm:pl-4 space-y-0.5">
                  <div className="text-[10px] text-gray-300">Est. Diesel Fuel Saved:</div>
                  <div className="text-sm font-bold text-amber-300">~₹{monthlyFuelSavingsINR.toLocaleString("en-IN")}/month</div>
                  <div className="text-[10px] text-emerald-400">Slashing ~{annualCO2Tons} Tons CO₂ / yr</div>
                </div>
              </div>
            </div>

            {/* Submission Form or Success Confirmation Card */}
            {!formSubmitted ? (
              <form onSubmit={handleRfqSubmit} className="space-y-4 pt-4 border-t border-gray-100">
                <div className="space-y-1">
                  <h4 className="text-sm font-black text-gray-900 font-display flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-[#0052CC]" />
                    <span>2. Corporate Procurement Request for Quote Submission</span>
                  </h4>
                  <p className="text-xs text-gray-500">
                    Submit your enterprise credentials to receive an unpriced/priced technical quotation docket.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label htmlFor={`${compId}-company-name`} className="block font-bold text-gray-700 mb-1">Company / Organization Name *</label>
                    <input
                      id={`${compId}-company-name`}
                      type="text"
                      required
                      placeholder="e.g. Wipro Infrastructure Ltd."
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>

                  <div>
                    <label htmlFor={`${compId}-gstin`} className="block font-bold text-gray-700 mb-1">Corporate GSTIN (15 Digits) *</label>
                    <input
                      id={`${compId}-gstin`}
                      type="text"
                      required
                      placeholder="e.g. 29AAAAA0000A1Z5"
                      pattern="^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$"
                      title="Enter a valid 15-character Indian GSTIN"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 font-mono uppercase focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>

                  <div>
                    <label htmlFor={`${compId}-contact-person`} className="block font-bold text-gray-700 mb-1">Contact Person *</label>
                    <input
                      id={`${compId}-contact-person`}
                      type="text"
                      required
                      placeholder="e.g. Rajesh Nair"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>

                  <div>
                    <label htmlFor={`${compId}-designation`} className="block font-bold text-gray-700 mb-1">Designation / Role</label>
                    <input
                      id={`${compId}-designation`}
                      type="text"
                      placeholder="e.g. Chief Electrical Engineer / GM Projects"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>

                  <div>
                    <label htmlFor={`${compId}-email`} className="block font-bold text-gray-700 mb-1">Official Corporate Email *</label>
                    <input
                      id={`${compId}-email`}
                      type="email"
                      required
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>

                  <div>
                    <label htmlFor={`${compId}-phone`} className="block font-bold text-gray-700 mb-1">Direct Phone / Mobile *</label>
                    <input
                      id={`${compId}-phone`}
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label htmlFor={`${compId}-location`} className="block font-bold text-gray-700 mb-1">Plant / Facility Location (City &amp; Pincode) *</label>
                    <input
                      id={`${compId}-location`}
                      type="text"
                      required
                      placeholder="e.g. Peenya, Bengaluru - 560058"
                      value={cityPincode}
                      onChange={(e) => setCityPincode(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>

                  <div>
                    <label htmlFor={`${compId}-notes`} className="block font-bold text-gray-700 mb-1">Additional Project Specifications</label>
                    <input
                      id={`${compId}-notes`}
                      type="text"
                      placeholder="e.g. Existing 125kVA Kirloskar DG sync required"
                      value={projectNotes}
                      onChange={(e) => setProjectNotes(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0052CC]"
                    />
                  </div>
                </div>

                {/* Direct Callback Guarantee Callout */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-3 text-amber-900 text-xs">
                  <Clock className="w-5 h-5 text-amber-700 shrink-0" />
                  <div>
                    <strong className="block font-bold">Direct callback guarantee from Senior B2B Energy Systems Architect within 2 business hours.</strong>
                    <span className="text-[11px] text-amber-800">Your requirement will be assigned directly to our Nelamangala Engineering Design Desk.</span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white font-black uppercase tracking-wider text-xs sm:text-sm py-4 px-6 rounded-xl shadow-lg transition flex items-center justify-center gap-2 group"
                >
                  <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  <span>Submit Request for Quote (RFQ)</span>
                </button>
              </form>
            ) : (
              /* Success Confirmation Card */
              <div className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-emerald-600 text-white text-[11px] font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>RFQ Successfully Registered</span>
                    </div>
                    <h4 className="text-xl font-black text-gray-900 font-display">
                      Engineering Quotation Docket Generated
                    </h4>
                    <p className="text-xs text-gray-600">
                      Docket Ref: <span className="font-mono font-bold text-gray-900">{generatedRfqId}</span> | Generated: {rfqTimestamp}
                    </p>
                  </div>

                  <button
                    onClick={() => window.print()}
                    className="p-2.5 rounded-xl border border-gray-300 hover:border-gray-400 bg-white text-gray-700 flex items-center gap-1 text-xs font-bold shrink-0 shadow-sm"
                    title="Print Docket"
                  >
                    <Printer className="w-4 h-4" />
                    <span className="hidden sm:inline">Print</span>
                  </button>
                </div>

                {/* Specification Ledger */}
                <div className="bg-white rounded-xl border border-emerald-200 p-4 text-xs space-y-2.5">
                  <div className="font-bold text-gray-900 border-b border-gray-100 pb-1.5 flex justify-between">
                    <span>Client: {companyName}</span>
                    <span className="font-mono text-gray-600">GST: {gstin}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-gray-600 text-[11px]">
                    <div><strong>Target Sector:</strong> {sector}</div>
                    <div><strong>Connected Load:</strong> {loadKVA} kVA ({effectiveKW} kW)</div>
                    <div><strong>Autonomy Time:</strong> {backupHours} Hours</div>
                    <div><strong>Architecture:</strong> {powerArchitecture}</div>
                    <div><strong>Recommended UPS:</strong> {recommendedUpsRating} kVA Online UPS</div>
                    <div><strong>Battery Array:</strong> {busVoltage}V DC ({requiredBatteryAh} Ah)</div>
                  </div>
                </div>

                {/* SLA Notice */}
                <div className="bg-amber-100/70 border border-amber-300 rounded-xl p-3.5 text-xs text-amber-950 flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Direct callback guarantee from Senior B2B Energy Systems Architect within 2 business hours.</span>
                    <span>An engineer is reviewing your single-line diagram (SLD) requirements for {cityPincode}.</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    onClick={handleResetRfq}
                    className="text-xs text-gray-600 hover:text-gray-900 font-bold flex items-center gap-1 underline underline-offset-4"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Configure Another Sizing RFQ</span>
                  </button>

                  <a
                    href="tel:18004257890"
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center gap-2 transition"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Emergency Priority Desk: 1800-425-7890</span>
                  </a>
                </div>
              </div>
            )}

          </div>

        </div>

      </section>


      {/* ========================================================================= */}
      {/* SECTION 4: INDUSTRIAL COMPLIANCE & MANUFACTURING CREDENTIALS              */}
      {/* ========================================================================= */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 mt-24">
        <div className="bg-gradient-to-r from-slate-900 via-[#0B1E3D] to-slate-900 text-white rounded-3xl p-8 sm:p-12 border border-white/10 shadow-2xl space-y-8">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">Manufacturing Quality Standards</span>
            <h3 className="text-2xl sm:text-3xl font-black font-display text-white">
              Built at our Nelamangala 150,000 sq.ft Manufacturing Plant
            </h3>
            <p className="text-xs sm:text-sm text-gray-300 font-light leading-relaxed">
              Every Heltron industrial online UPS and PowerVault tubular array is manufactured under rigorous ISO 9001:2015 quality processes with German Hadi 100-bar spine casting technology and multi-stage electrochemical QA.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-1">
              <div className="font-bold text-white text-sm">BIS IS 13369:1992</div>
              <div className="text-gray-400 text-[11px]">Bureau of Indian Standards stationary lead-acid tubular certification.</div>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-1">
              <div className="font-bold text-white text-sm">IEC 62040-1 &amp; -2</div>
              <div className="text-gray-400 text-[11px]">International electrotechnical standard for static uninterruptible power systems.</div>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-1">
              <div className="font-bold text-white text-sm">CEIG &amp; DISCOM Approved</div>
              <div className="text-gray-400 text-[11px]">Pre-cleared for Chief Electrical Inspectorate Govt approval across Indian states.</div>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-1">
              <div className="font-bold text-white text-sm">CPCB EPR Compliant</div>
              <div className="text-gray-400 text-[11px]">Central Pollution Control Board authorized zero-landfill closed-loop recycling.</div>
            </div>
          </div>
        </div>
      </section>


      {/* ========================================================================= */}
      {/* TECHNICAL DATASHEET MODAL (ON-SCREEN INSPECTOR)                            */}
      {/* ========================================================================= */}
      {activeDatasheetProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 p-6 sm:p-8 space-y-6">
            
            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-heltron-red">
                  {activeDatasheetProduct.series}
                </span>
                <h3 className="text-xl font-black text-gray-900 font-display">
                  {activeDatasheetProduct.name}
                </h3>
                <p className="text-xs text-gray-500 font-mono mt-0.5">
                  Ref: {activeDatasheetProduct.datasheetTitle}
                </p>
              </div>

              <button
                onClick={() => setActiveDatasheetProduct(null)}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg border border-gray-200"
              >
                ✕
              </button>
            </div>

            {/* Specs Table */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-gray-700 uppercase tracking-wider">
                Full Technical Parameter Specifications
              </h4>
              <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100 text-xs">
                {Object.entries(activeDatasheetProduct.specs).map(([key, val]) => (
                  <div key={key} className="grid grid-cols-1 sm:grid-cols-3 p-2.5 bg-white hover:bg-gray-50">
                    <span className="font-bold text-gray-800">{key}</span>
                    <span className="sm:col-span-2 text-gray-600 font-mono">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Models Table */}
            <div className="space-y-3">
              <h4 className="text-xs font-black text-gray-700 uppercase tracking-wider">
                Model Portfolio &amp; Physical Dimensions
              </h4>
              <div className="border border-gray-200 rounded-xl overflow-x-auto text-xs">
                <table className="w-full text-left divide-y divide-gray-200">
                  <thead className="bg-gray-50 font-bold text-gray-700 text-[11px]">
                    <tr>
                      <th className="p-2.5">SKU</th>
                      <th className="p-2.5">Rating</th>
                      <th className="p-2.5">DC Bus</th>
                      <th className="p-2.5">Dimensions (W x D x H)</th>
                      <th className="p-2.5">Weight</th>
                      <th className="p-2.5">Efficiency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-mono text-[11px] text-gray-700">
                    {activeDatasheetProduct.models.map((m) => (
                      <tr key={m.sku} className="hover:bg-gray-50">
                        <td className="p-2.5 font-bold text-gray-900">{m.sku}</td>
                        <td className="p-2.5">{m.rating}</td>
                        <td className="p-2.5">{m.batteryBus}</td>
                        <td className="p-2.5">{m.dimensions}</td>
                        <td className="p-2.5">{m.weight}</td>
                        <td className="p-2.5 font-bold text-emerald-600">{m.efficiency}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <button
                onClick={() => setActiveDatasheetProduct(null)}
                className="text-xs font-bold text-gray-600 hover:text-gray-900 px-4 py-2"
              >
                Close Inspector
              </button>

              <button
                onClick={() => {
                  handleDownloadDatasheet(activeDatasheetProduct);
                }}
                className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-bold py-2.5 px-5 rounded-xl flex items-center gap-2 shadow-md transition"
              >
                <Download className="w-4 h-4" />
                <span>Download as Text/PDF</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
