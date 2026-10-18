"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Factory,
  ShieldCheck,
  Award,
  Cpu,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Calendar,
  Users,
  Sparkles,
  Layers,
  Zap,
  PhoneCall,
  Mail,
  FileCheck,
  Activity,
  Leaf,
  Building2,
  ChevronRight,
  ExternalLink,
  Target,
  Flame,
  Check,
  Send,
  Clock,
  Briefcase
} from "lucide-react";
import { CORPORATE_MEDIA } from "@/data/mediaAssets";

export default function AboutUsPage() {
  // State for interactive plant walkthrough station
  const [activeStationIndex, setActiveStationIndex] = useState(0);

  // State for interactive milestone selection
  const [activeMilestoneYear, setActiveMilestoneYear] = useState<number | null>(null);

  // State for plant visit / B2B form
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [visitType, setVisitType] = useState<"plant_visit" | "b2b_inquiry">("plant_visit");
  const [formData, setFormData] = useState({
    name: "",
    organization: "",
    email: "",
    phone: "",
    preferredDate: "",
    city: "",
    message: "",
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  // Manufacturing Stations for Nelamangala Walk-Through
  const plantStations = [
    {
      id: "spine-casting",
      name: "German Hadi 100-Bar Spine Casting",
      tagline: "High-Pressure Hydraulic Spine Density",
      media: CORPORATE_MEDIA.factorySpineCasting,
      description:
        "Spines are cast under 100 atmospheres of high hydraulic pressure utilizing 99.98% pure virgin lead alloyed with specialized antimony and selenium. This extreme pressure eliminates microscopic gas bubbles and porosity.",
      highlights: [
        "100-Bar hydraulic injection eliminates blowholes",
        "Fine-grain selenium-antimony molecular matrix",
        "Void-free spines preventing deep corrosion fracture",
        "Continuous 24/7 automated casting cycle"
      ]
    },
    {
      id: "gauntlet-insertion",
      name: "Robotic Gauntlet Spine Insertion",
      tagline: "Precision Automated Tube Packing",
      media: CORPORATE_MEDIA.factoryAutomatedLine,
      description:
        "High-tenacity woven polyester gauntlets are automatically fed and aligned with multi-spine combs before high-density lead dioxide active material is compacted under calibrated acoustic vibration.",
      highlights: [
        "Robotic alignment with ±0.05mm tolerance",
        "Multi-tube polyester weave resisting shedding",
        "Compacted active material density of 4.2 g/cm³",
        "Bottom bar ultrasonic plastic sealing"
      ]
    },
    {
      id: "vacuum-acid",
      name: "Computer-Controlled Vacuum Acid Filling",
      tagline: "Homogeneous Electrolyte Penetration",
      media: CORPORATE_MEDIA.factoryCleanroom,
      description:
        "Chilled dilute sulfuric acid is injected under pulsed vacuum chambers, ensuring complete active plate wetting without trapped air pockets, guaranteeing consistent specific gravity across all six cells.",
      highlights: [
        "Pulsed negative pressure vacuum chamber",
        "Zero air entrapment in tubular micropores",
        "Computerized volumetric acid dispensing",
        "Constant 1.280 specific gravity stabilization"
      ]
    },
    {
      id: "chilled-formation",
      name: "High-Precision Chilling Formation Tanks",
      tagline: "Water-Cooled Electrochemical Conversion",
      media: CORPORATE_MEDIA.qualityTesting,
      description:
        "Batteries undergo a 48-hour programmatic constant-current formation in circulating chilled water baths maintained at 28°C to prevent thermal stress and preserve active lead dioxide crystal morphology.",
      highlights: [
        "Continuous closed-loop chilled water heat dissipation",
        "Programmable multi-step current density profiling",
        "Prevention of grid softening from thermal spikes",
        "100% automated voltage & impedance screening"
      ]
    }
  ];

  // Leadership Team Profiles
  const leadershipMembers = [
    {
      name: "Dr. B. N. Venkatesh",
      role: "Managing Director & Founder",
      credentials: "B.Tech IIT Madras, Ph.D. Electrochemical Storage",
      experience: "30+ years energy storage leadership",
      bio: "An industry pioneer who led heavy-duty tubular battery engineering in India. Dr. Venkatesh founded Heltron in 2008 with a vision to build an indigenous manufacturing powerhouse delivering uncompromised power independence.",
      focus: "Electrochemical R&D, corporate governance, and long-term energy transition strategy."
    },
    {
      name: "Rajeshwari Sharma",
      role: "Chief Operating Officer",
      credentials: "M.Tech Industrial Engineering, Six Sigma Black Belt",
      experience: "Former VP Manufacturing Exide/Schneider",
      bio: "With over 22 years of elite industrial operations leadership, Rajeshwari commands Heltron's 150,000 sq.ft Nelamangala facility, driving zero-defect automation, lean manufacturing, and world-class supply chain logistics.",
      focus: "Robotic assembly automation, quality assurance protocols, and operational scaling."
    },
    {
      name: "Dr. Arun K. Sundaram",
      role: "Chief Technology Officer & Head of R&D",
      credentials: "Ph.D. Electrochemistry, CECRI Fellow",
      experience: "Former Scientist at CECRI Karaikudi",
      bio: "Renowned electrochemical scientist specialized in lead-acid and lithium hybrid systems. Dr. Sundaram holds 8 patents in grid alloy formulation and advanced battery management algorithms for extreme tropical climates.",
      focus: "Alloy metallurgy, cyclic efficiency, and hybrid lithium-inverter architecture."
    },
    {
      name: "P. Manjunath",
      role: "Director of Solar EPC & B2B Solutions",
      credentials: "B.E. Electrical & Electronics, MBA Infrastructure Management",
      experience: "Leading MW-scale solar execution across Karnataka & South India",
      bio: "Manjunath oversees Heltron's expansive commercial solar and utility EPC vertical. He has spearheaded over 120 MW of rooftop and ground-mount installations for industrial complexes, educational campuses, and microgrids.",
      focus: "PM Surya Ghar national execution, C&I turnkey projects, and institutional partnerships."
    }
  ];

  // Strategic Milestones (2008 - 2026)
  const milestones = [
    {
      year: 2008,
      title: "Founding in Bengaluru",
      desc: "Founded in Bengaluru as a specialized industrial battery assembly workshop catering to telecom towers and industrial UPS systems.",
      badge: "Inception"
    },
    {
      year: 2014,
      title: "Nelamangala Mega Plant Commissioned",
      desc: "Commissioning of the 150,000 sq.ft state-of-the-art automated plant at KIADB Nelamangala, scaling production fivefold.",
      badge: "Infrastructure"
    },
    {
      year: 2018,
      title: "German Hadi 100-Bar Casting Integration",
      desc: "Full integration of German Hadi 100-Bar high-pressure spine casting technology, establishing benchmark longevity and corrosion resistance.",
      badge: "Tech Breakthrough"
    },
    {
      year: 2021,
      title: "Dual ISO Statutory Certifications",
      desc: "Achieved ISO 9001:2015 & ISO 14001:2015 statutory quality & environmental certifications with zero-liquid-discharge infrastructure.",
      badge: "Compliance"
    },
    {
      year: 2024,
      title: "CPCB 100% EPR Green Recycling",
      desc: "100% CPCB EPR compliance certification for closed-loop battery recycling, establishing Heltron as an environmentally responsible green brand.",
      badge: "Sustainability"
    },
    {
      year: 2026,
      title: "PM Surya Ghar & Next-Gen Lithium ESS",
      desc: "Expansion into PM Surya Ghar national solar solutions & next-gen lithium ESS systems, empowering 250,000+ homes with green self-reliance.",
      badge: "Future Vision"
    }
  ];

  // Quality Benchmarks & Accreditations
  const certifications = [
    {
      code: "IS 13369",
      standard: "BIS IS 13369",
      title: "Stationary Lead-Acid Tubular Batteries",
      agency: "Bureau of Indian Standards",
      badgeImg: "/images/badges/badge-bis.svg",
      details: "Mandatory rigorous certification for deep-discharge stationary lead-acid batteries with tubular positive plates, validating capacity retention and cycle endurance."
    },
    {
      code: "IS 16046",
      standard: "BIS IS 16046",
      title: "Secondary Cells & Energy Storage Safety",
      agency: "Bureau of Indian Standards",
      badgeImg: "/images/badges/badge-bis.svg",
      details: "Comprehensive safety verification covering mechanical shock, thermal runaway prevention, overcharge tolerance, and short-circuit protection."
    },
    {
      code: "ISO 9001:2015",
      standard: "ISO 9001:2015",
      title: "Quality Management System",
      agency: "International Organization for Standardization",
      badgeImg: "/images/badges/badge-iso.svg",
      details: "Statutory certified operational framework governing raw material purity (99.98% lead), robotic assembly calibration, and statistical process controls."
    },
    {
      code: "ISO 14001:2015",
      standard: "ISO 14001:2015",
      title: "Environmental Management System",
      agency: "International Organization for Standardization",
      badgeImg: "/images/badges/badge-iso.svg",
      details: "Stringent ecological compliance guaranteeing Zero Liquid Discharge (ZLD), acid neutralization scrubbing, and energy-efficient manufacturing."
    },
    {
      code: "MNRE Approved",
      standard: "MNRE Empanelled",
      title: "Ministry of New and Renewable Energy",
      agency: "Government of India",
      badgeImg: "/images/badges/badge-mnre.svg",
      details: "Official empanelled equipment for PM Surya Ghar Muft Bijli Yojana, eligible for central DBT capital subsidies up to ₹78,000 per rooftop installation."
    },
    {
      code: "Make in India",
      standard: "Make in India Certified",
      title: "Indigenous Manufacturing Facility",
      agency: "Department for Promotion of Industry and Internal Trade",
      badgeImg: "/images/badges/badge-makeinindia.svg",
      details: "100% locally engineered, cast, formed, and tested at the Nelamangala industrial complex in Bengaluru, supporting national self-reliance."
    }
  ];

  return (
    <div className="bg-[#FAFBFD] min-h-screen font-sans text-gray-900 pb-20 selection:bg-heltron-red selection:text-white">
      
      {/* ---------------------------------------------------- */}
      {/* 1. EDITORIAL HERO SECTION */}
      {/* ---------------------------------------------------- */}
      <section className="relative bg-gradient-to-br from-[#0B1B3D] via-[#091530] to-black text-white pt-12 pb-24 px-4 sm:px-8 lg:px-12 overflow-hidden border-b border-white/10">
        {/* Ambient lighting glows */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-heltron-red/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-20 left-10 w-[450px] h-[450px] bg-heltron-gold/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-[1440px] mx-auto relative z-10 space-y-12">
          
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-gray-400">
            <Link href="/" className="hover:text-white transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-gray-300">Corporate</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-heltron-red font-semibold">About Us</span>
          </nav>

          {/* Hero Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Headlines & Corporate Statement */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-heltron-gold text-xs font-black uppercase tracking-wider border border-white/15 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-heltron-gold" />
                <span>Indigenous Engineering &amp; Clean Energy Storage</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black font-display tracking-tight leading-[1.1] text-white">
                Pioneering Indian Energy Independence &amp; Power Storage Since 2008
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-gray-300 font-light leading-relaxed max-w-2xl">
                From a pioneering high-torque battery engineering workshop in Bengaluru to operating India&apos;s premier automated power storage complex at <strong className="text-white font-semibold">KIADB Nelamangala</strong>, Heltron combines German precision Hadi casting, robotic gauntlet assembly, and solar EPC capabilities to illuminate over 250,000 households and vital industrial enterprises.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#manufacturing-scale"
                  className="bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-black uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-lg transition flex items-center gap-2"
                >
                  <Factory className="w-4 h-4" />
                  <span>Explore Nelamangala Plant</span>
                </a>
                <a
                  href="#plant-visit-cta"
                  className="bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold px-6 py-3.5 rounded-xl transition flex items-center gap-2 backdrop-blur-sm"
                >
                  <Calendar className="w-4 h-4 text-heltron-gold" />
                  <span>Book Plant Tour / B2B Inquiry</span>
                </a>
              </div>
            </div>

            {/* Right Column: Hero Aerial Imagery Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden border border-white/20 shadow-2xl bg-black/40 group">
                <img
                  src={CORPORATE_MEDIA.plantAerial.src}
                  alt={CORPORATE_MEDIA.plantAerial.alt}
                  className="w-full h-[360px] sm:h-[420px] object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                
                <div className="absolute bottom-0 left-0 right-0 p-6 space-y-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-400 text-[11px] font-bold border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Operational Headquarters &amp; Manufacturing Complex</span>
                  </div>
                  <h3 className="text-lg font-bold text-white font-display">
                    KIADB Industrial Area, Nelamangala, Bengaluru
                  </h3>
                  <p className="text-xs text-gray-300 line-clamp-2">
                    {CORPORATE_MEDIA.plantAerial.caption}
                  </p>
                </div>
              </div>

              {/* Floating Floating Badge */}
              <div className="absolute -top-4 -right-4 bg-white text-gray-900 rounded-2xl p-4 shadow-xl border border-gray-100 hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-heltron-red flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-gray-400">Make In India</div>
                  <div className="text-xs font-black text-gray-900">100% Indigenous IP</div>
                </div>
              </div>
            </div>

          </div>

          {/* ---------------------------------------------------- */}
          {/* STATISTICS STRIP (Required Core Metrics) */}
          {/* ---------------------------------------------------- */}
          <div className="pt-8 border-t border-white/10">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              
              {/* Stat 1 */}
              <div className="bg-white/5 hover:bg-white/10 transition rounded-2xl p-5 border border-white/10 backdrop-blur-sm space-y-1">
                <div className="text-2xl sm:text-3xl font-black text-white font-display">
                  18+ Years
                </div>
                <div className="text-xs font-bold text-heltron-gold">
                  Industrial Legacy
                </div>
                <p className="text-[11px] text-gray-400 leading-tight">
                  Powering Indian infrastructure since 2008 with unbroken technical dependability.
                </p>
              </div>

              {/* Stat 2 */}
              <div className="bg-white/5 hover:bg-white/10 transition rounded-2xl p-5 border border-white/10 backdrop-blur-sm space-y-1">
                <div className="text-2xl sm:text-3xl font-black text-white font-display">
                  150,000 sq.ft
                </div>
                <div className="text-xs font-bold text-heltron-gold">
                  Automated Complex
                </div>
                <p className="text-[11px] text-gray-400 leading-tight">
                  State-of-the-art facility at KIADB Nelamangala, Bengaluru.
                </p>
              </div>

              {/* Stat 3 */}
              <div className="bg-white/5 hover:bg-white/10 transition rounded-2xl p-5 border border-white/10 backdrop-blur-sm space-y-1">
                <div className="text-2xl sm:text-3xl font-black text-white font-display">
                  2.4 Million
                </div>
                <div className="text-xs font-bold text-heltron-gold">
                  Annual Capacity
                </div>
                <p className="text-[11px] text-gray-400 leading-tight">
                  Tubular battery production capacity per annum with high-speed automated lines.
                </p>
              </div>

              {/* Stat 4 */}
              <div className="bg-white/5 hover:bg-white/10 transition rounded-2xl p-5 border border-white/10 backdrop-blur-sm space-y-1">
                <div className="text-2xl sm:text-3xl font-black text-white font-display">
                  250,000+
                </div>
                <div className="text-xs font-bold text-heltron-gold">
                  Active Installations
                </div>
                <p className="text-[11px] text-gray-400 leading-tight">
                  Residential, commercial, and industrial power installations nationwide.
                </p>
              </div>

              {/* Stat 5 */}
              <div className="bg-white/5 hover:bg-white/10 transition rounded-2xl p-5 border border-white/10 backdrop-blur-sm space-y-1 col-span-2 md:col-span-1">
                <div className="text-2xl sm:text-3xl font-black text-white font-display">
                  1,200+
                </div>
                <div className="text-xs font-bold text-heltron-gold">
                  Authorized Hubs
                </div>
                <p className="text-[11px] text-gray-400 leading-tight">
                  Dealers, certified technicians, and direct #HeltronCare service hubs.
                </p>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* SECTION 1: MANUFACTURING SCALE & ENGINEERING PROWESS */}
      {/* ---------------------------------------------------- */}
      <section id="manufacturing-scale" className="py-20 px-4 sm:px-8 lg:px-12 max-w-[1440px] mx-auto space-y-16">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-heltron-red text-xs font-black uppercase tracking-wider">
            <Factory className="w-3.5 h-3.5" />
            <span>Manufacturing Excellence &bull; KIADB Nelamangala</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-900 font-display">
            Precision Automation, Robotic Gauntlets &amp; Hadi 100-Bar Casting
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Our 150,000 sq.ft Nelamangala manufacturing campus sets the benchmark for Indian heavy industrial storage, replacing legacy manual methods with aerospace-tolerance robotics.
          </p>
        </div>

        {/* Interactive Plant Walkthrough Station Tabs */}
        <div className="bg-white rounded-3xl border border-gray-200/80 p-6 sm:p-10 shadow-card space-y-8">
          
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-6">
            <div>
              <span className="text-xs font-bold text-heltron-red uppercase tracking-wider">Step-By-Step Engineering</span>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                KIADB Nelamangala Automated Production Line
              </h3>
            </div>
            <div className="text-xs text-gray-500 font-medium">
              Click any stage below to inspect the manufacturing station
            </div>
          </div>

          {/* Station Selector Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {plantStations.map((station, idx) => {
              const isSelected = activeStationIndex === idx;
              return (
                <button
                  key={station.id}
                  onClick={() => setActiveStationIndex(idx)}
                  className={`text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? "bg-[#0B1B3D] text-white border-[#0B1B3D] shadow-md shadow-blue-950/20"
                      : "bg-[#FAFBFD] text-gray-700 border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                      isSelected ? "bg-heltron-red text-white" : "bg-gray-200 text-gray-700"
                    }`}>
                      Station 0{idx + 1}
                    </span>
                    <Activity className={`w-3.5 h-3.5 ${isSelected ? "text-heltron-gold" : "text-gray-400"}`} />
                  </div>
                  <div className="text-xs font-bold leading-snug line-clamp-1">{station.name}</div>
                  <div className={`text-[11px] truncate mt-1 ${isSelected ? "text-gray-300" : "text-gray-500"}`}>
                    {station.tagline}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Station Deep-Dive Display */}
          {(() => {
            const currentStation = plantStations[activeStationIndex];
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
                
                {/* Media Image Column */}
                <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-gray-200 shadow-md group">
                  <img
                    src={currentStation.media.src}
                    alt={currentStation.media.alt}
                    className="w-full h-[320px] sm:h-[380px] object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 text-white text-xs">
                    <p className="font-semibold">{currentStation.media.caption}</p>
                  </div>
                </div>

                {/* Details Column */}
                <div className="lg:col-span-6 space-y-5">
                  <div className="space-y-2">
                    <span className="text-xs font-black uppercase tracking-wider text-heltron-red">
                      Nelamangala Quality Station 0{activeStationIndex + 1}
                    </span>
                    <h4 className="text-2xl font-black text-gray-900 font-display">
                      {currentStation.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {currentStation.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <h5 className="text-xs font-black uppercase text-gray-400 tracking-wider">
                      Technical Engineering Parameters
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentStation.highlights.map((h, i) => (
                        <div key={i} className="flex items-start gap-2 bg-[#FAFBFD] p-3 rounded-xl border border-gray-100 text-xs font-medium text-gray-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 text-xs flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
                    <span>
                      Monitored by computerized supervisory control and data acquisition (SCADA) with automated reject arms.
                    </span>
                  </div>
                </div>

              </div>
            );
          })()}

        </div>

        {/* ---------------------------------------------------- */}
        {/* TECHNICAL DEEP DIVE: HADI 100-BAR HIGH-PRESSURE SPINE */}
        {/* ---------------------------------------------------- */}
        <div className="bg-gradient-to-br from-[#0B1B3D] to-[#040C1E] text-white rounded-3xl p-6 sm:p-12 border border-white/10 shadow-2xl space-y-10">
          
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-heltron-red/20 text-red-300 text-xs font-black uppercase tracking-wider border border-heltron-red/30">
              <Cpu className="w-3.5 h-3.5" />
              <span>Proprietary Metallurgical Engineering</span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-black text-white font-display">
              Technical Deep Dive: Hadi 100-Bar High-Pressure Spine Matrix
            </h3>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
              Why do generic inverter batteries corrode and lose capacity after 2 years while Heltron operates reliably for 6+ years? The secret lies in the molecular physics of <strong className="text-white">Hadi high-pressure spine casting</strong>.
            </p>
          </div>

          {/* Side-by-side metallurgical comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Heltron Hadi 100-Bar System */}
            <div className="bg-white/10 rounded-2xl p-6 sm:p-8 border-2 border-emerald-500/50 space-y-6 relative overflow-hidden">
              <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wider">
                Heltron Benchmark
              </div>
              <div className="space-y-2">
                <h4 className="text-xl font-bold text-white font-display flex items-center gap-2">
                  <Check className="w-5 h-5 text-emerald-400" />
                  German Hadi 100-Bar Pressure Casting
                </h4>
                <p className="text-xs text-gray-300">
                  Engineered with 99.98% pure lead, alloyed with precise micro-doses of Selenium (Se) and low Antimony (Sb) cast under 100 atmospheres (100 bar) hydraulic pressure.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Injection Pressure</span>
                  <span className="font-bold text-emerald-300">100 Bar (Atmospheres)</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Internal Microstructure</span>
                  <span className="font-bold text-emerald-300">Void-Free, High Tensile Density</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Intergranular Grain Corrosion</span>
                  <span className="font-bold text-emerald-300">Resistant to Acid Cleavage</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Expected Operating Cycles</span>
                  <span className="font-bold text-emerald-300">1,500+ Deep Cycles @ 80% DoD</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Service Longevity</span>
                  <span className="font-bold text-emerald-300">6 to 8+ Years Trouble-Free</span>
                </div>
              </div>

              <div className="bg-black/30 p-4 rounded-xl text-xs text-gray-200 leading-relaxed border border-white/5">
                <strong className="text-emerald-300">The Metallurgical Advantage:</strong> At 100 bar pressure, the molten selenium-lead alloy solidifies without dendritic porosity. The lead grains compress into ultra-dense crystalline lattices, ensuring sulfuric acid cannot penetrate the spine core even during high-temperature 45°C Indian summer loads.
              </div>
            </div>

            {/* Competitor / Conventional Gravity Cast Grid */}
            <div className="bg-white/5 rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6 opacity-90">
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider">
                  Generic Market Standard
                </span>
                <h4 className="text-xl font-bold text-gray-300 font-display">
                  Conventional Gravity Cast (15–20 Bar)
                </h4>
                <p className="text-xs text-gray-400">
                  Standard gravity-fed foundry moulds utilizing high-antimony recycled scrap lead with minimal hydrostatic pressure.
                </p>
              </div>

              <div className="space-y-3 text-xs text-gray-300">
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Injection Pressure</span>
                  <span className="font-bold text-red-400">15–20 Bar (Gravity Drop)</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Internal Microstructure</span>
                  <span className="font-bold text-red-400">Micro-Cavities &amp; Blowholes</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Intergranular Grain Corrosion</span>
                  <span className="font-bold text-red-400">Rapid Grain Boundary Fracture</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/10">
                  <span className="text-gray-400">Expected Operating Cycles</span>
                  <span className="font-bold text-red-400">400–600 Cycles Before Failure</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Service Longevity</span>
                  <span className="font-bold text-red-400">2 to 3 Years Maximum</span>
                </div>
              </div>

              <div className="bg-black/20 p-4 rounded-xl text-xs text-gray-400 leading-relaxed border border-white/5">
                <strong className="text-red-400">The Structural Flaw:</strong> Low pressure allows microscopic air bubbles to form within the lead spines. As electrolyte penetrates these voids, grain boundaries crack from within, resulting in sudden plate collapse and total battery death.
              </div>
            </div>

          </div>

        </div>

      </section>

      {/* ---------------------------------------------------- */}
      {/* SECTION 2: EXECUTIVE LEADERSHIP & GOVERNANCE */}
      {/* ---------------------------------------------------- */}
      <section id="executive-leadership" className="py-20 bg-white border-y border-gray-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-16">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0052CC] text-xs font-black uppercase tracking-wider">
              <Users className="w-3.5 h-3.5" />
              <span>Executive Leadership &amp; Board Governance</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900 font-display">
              The Leadership Engineering India&apos;s Clean Power Future
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Steered by veteran electrochemists, industrial manufacturing leaders, and renewable energy specialists with over a century of collective technical leadership.
            </p>
          </div>

          {/* Leadership Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {leadershipMembers.map((member, idx) => (
              <div
                key={idx}
                className="bg-[#FAFBFD] rounded-2xl border border-gray-200 p-6 flex flex-col justify-between hover:border-heltron-red/40 hover:shadow-card transition-all duration-300 group"
              >
                <div className="space-y-4">
                  
                  {/* Top Avatar / Initial Emblem */}
                  <div className="flex items-center justify-between">
                    <div className="w-14 h-14 rounded-2xl bg-[#0B1B3D] text-white flex items-center justify-center font-black text-lg group-hover:bg-heltron-red transition-colors shadow-sm">
                      {member.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-[#0052CC] border border-blue-100">
                      Director
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-heltron-red transition">
                      {member.name}
                    </h3>
                    <div className="text-xs font-bold text-heltron-red">
                      {member.role}
                    </div>
                    <div className="text-[11px] text-gray-500 font-medium">
                      {member.credentials}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 space-y-2">
                    <div className="text-[11px] font-semibold text-gray-700">
                      {member.experience}
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {member.bio}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-gray-100 text-[11px] text-gray-500">
                  <span className="font-bold text-gray-700">Key Focus: </span>
                  {member.focus}
                </div>
              </div>
            ))}
          </div>

          {/* Corporate Governance & ESG Statement Banner */}
          <div className="bg-[#FAFBFD] rounded-3xl p-8 border border-gray-200 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-700">
                <Leaf className="w-4 h-4" />
                <span>Statutory Governance &amp; ESG Framework</span>
              </div>
              <h4 className="text-lg font-bold text-gray-900">
                Ethical Stewardship, Zero-Landfill &amp; Complete EPR Adherence
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Heltron India strictly adheres to the Battery Waste Management Rules 2022. Our closed-loop recycling infrastructure at Nelamangala guarantees that every retired lead battery is neutralized, smelted in emission-controlled hydrometallurgical chambers, and returned to production, diverting thousands of metric tons of toxic waste from Indian landfills.
              </p>
            </div>
            <div className="shrink-0 flex flex-col sm:flex-row gap-3">
              <Link
                href="/become-a-partner"
                className="bg-[#0B1B3D] hover:bg-black text-white text-xs font-bold px-5 py-3 rounded-xl transition text-center"
              >
                Partner Governance Portal
              </Link>
              <Link
                href="/support"
                className="bg-white hover:bg-gray-50 text-gray-800 border border-gray-300 text-xs font-bold px-5 py-3 rounded-xl transition text-center"
              >
                EPR &amp; Compliance Docs
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* SECTION 3: STRATEGIC MILESTONES TIMELINE (2008 - 2026) */}
      {/* ---------------------------------------------------- */}
      <section id="corporate-milestones" className="py-20 px-4 sm:px-8 lg:px-12 max-w-[1440px] mx-auto space-y-16">
        
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-black uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5" />
            <span>Industrial Evolution (2008 – 2026)</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-900 font-display">
            Strategic Milestones: From Assembly Workshop to Clean Energy Benchmark
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Eighteen years of disciplined engineering expansion, indigenous capability building, and relentless focus on quality power storage for India.
          </p>
        </div>

        {/* Milestone Timeline Grid */}
        <div className="relative border-l-2 border-gray-200 ml-4 sm:ml-8 lg:ml-12 pl-6 sm:pl-10 space-y-12">
          {milestones.map((milestone) => {
            const isHovered = activeMilestoneYear === milestone.year;
            return (
              <div
                key={milestone.year}
                onMouseEnter={() => setActiveMilestoneYear(milestone.year)}
                onMouseLeave={() => setActiveMilestoneYear(null)}
                className={`relative group transition-all duration-300 ${isHovered ? "translate-x-1" : ""}`}
              >
                {/* Timeline Node Bullet */}
                <div className={`absolute -left-[35px] sm:-left-[51px] top-1.5 w-6 h-6 rounded-full border-4 border-white transition-all ${
                  isHovered ? "bg-heltron-red scale-125 shadow-md shadow-red-500/30" : "bg-[#0B1B3D]"
                }`} />

                <div className="bg-white rounded-2xl p-6 border border-gray-200/90 shadow-sm hover:shadow-card hover:border-gray-300 transition space-y-2 max-w-4xl">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xl sm:text-2xl font-black text-heltron-red font-display">
                        {milestone.year}
                      </span>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                        {milestone.badge}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400 font-medium">Verified Corporate Milestone</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-gray-900">
                    {milestone.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {milestone.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </section>

      {/* ---------------------------------------------------- */}
      {/* SECTION 4: QUALITY BENCHMARKS & ACCREDITATIONS */}
      {/* ---------------------------------------------------- */}
      <section id="quality-benchmarks" className="py-20 bg-white border-y border-gray-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-16">
          
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" />
              <span>National &amp; Global Standards</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900 font-display">
              Quality Benchmarks &amp; Statutory Accreditations
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Every battery and solar subsystem shipped from our Nelamangala plant undergoes rigorous testing certified under Bureau of Indian Standards and International Organization for Standardization protocols.
            </p>
          </div>

          {/* Certifications Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certifications.map((cert, idx) => (
              <div
                key={idx}
                className="bg-[#FAFBFD] rounded-2xl border border-gray-200 p-6 flex flex-col justify-between hover:border-gray-300 hover:shadow-card transition-all space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <img
                      src={cert.badgeImg}
                      alt={cert.standard}
                      className="w-14 h-14 object-contain"
                    />
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-50 text-heltron-red border border-red-100">
                      {cert.code}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-gray-900 font-display">
                      {cert.title}
                    </h3>
                    <div className="text-xs font-bold text-[#0052CC]">
                      {cert.agency}
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed">
                    {cert.details}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Statutory Active Compliance &bull; 2026 Audit Validated</span>
                </div>
              </div>
            ))}
          </div>

          {/* Laboratory Testing Callout */}
          <div className="bg-gradient-to-r from-[#0B1B3D] to-[#122A5E] text-white rounded-3xl p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl">
            <div className="space-y-3 max-w-2xl">
              <span className="text-xs font-black uppercase tracking-wider text-heltron-gold">
                In-House Electrochemical Laboratory
              </span>
              <h3 className="text-xl sm:text-2xl font-black font-display">
                Zero-Defect Quality Assurance Before Every Factory Dispatch
              </h3>
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-light">
                Our in-house Nelamangala lab features automated Bitrode battery testers, high-rate discharge analyzers, optical emission spectrometers for lead purity testing, and environmental climate chambers simulating -10°C to +55°C harsh Indian climates.
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-4">
              <div className="text-center px-4 py-3 bg-white/10 rounded-xl border border-white/15 backdrop-blur-sm">
                <div className="text-2xl font-black text-emerald-400">99.98%</div>
                <div className="text-[10px] uppercase font-bold text-gray-300">Lead Purity Rating</div>
              </div>
              <div className="text-center px-4 py-3 bg-white/10 rounded-xl border border-white/15 backdrop-blur-sm">
                <div className="text-2xl font-black text-heltron-gold">100%</div>
                <div className="text-[10px] uppercase font-bold text-gray-300">Cell Discharge Tested</div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ---------------------------------------------------- */}
      {/* SECTION 5: INTERACTIVE PLANT VISIT / B2B INQUIRY CTA */}
      {/* ---------------------------------------------------- */}
      <section id="plant-visit-cta" className="py-20 px-4 sm:px-8 lg:px-12 max-w-[1440px] mx-auto space-y-12">
        
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-heltron-red text-xs font-black uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            <span>Connect &bull; Nelamangala Campus</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-900 font-display">
            Experience Nelamangala Firsthand: Interactive Plant Visit &amp; B2B Inquiry
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Whether you are a commercial solar EPC developer, an enterprise procurement manager, or looking to join our national 1,200+ dealer network, our corporate desk is ready to welcome you.
          </p>
        </div>

        {/* Interactive Form & Dispatch Hub Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Campus Details & Quick Links */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-card space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase text-heltron-red tracking-wider">Corporate Campus</span>
              <h3 className="text-xl font-bold text-gray-900 font-display">
                Heltron Batteries India Pvt. Ltd.
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                KIADB Industrial Area, Nelamangala, Bengaluru, Karnataka - 562130
              </p>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAFBFD] border border-gray-100">
                <PhoneCall className="w-4 h-4 text-heltron-red shrink-0" />
                <div>
                  <div className="font-bold text-gray-800">Corporate &amp; Plant Desk</div>
                  <a href="tel:+917975319194" className="text-gray-600 hover:text-heltron-red">
                    +91 79753 19194
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAFBFD] border border-gray-100">
                <Mail className="w-4 h-4 text-[#0052CC] shrink-0" />
                <div>
                  <div className="font-bold text-gray-800">B2B &amp; Enterprise Procurement</div>
                  <a href="mailto:corporate@heltronbatteries.com" className="text-gray-600 hover:text-heltron-red">
                    corporate@heltronbatteries.com
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FAFBFD] border border-gray-100">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <div>
                  <div className="font-bold text-gray-800">Plant Operating Hours</div>
                  <div className="text-gray-600">Monday &ndash; Saturday: 08:30 AM &ndash; 06:00 PM IST</div>
                </div>
              </div>
            </div>

            {/* Quick Links Strip explicitly providing store-locator, become-a-partner, commercial-solutions */}
            <div className="pt-4 border-t border-gray-100 space-y-2.5">
              <div className="text-xs font-bold text-gray-700">Quick Resource Portals</div>
              
              <Link
                href="/store-locator"
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-800 transition"
              >
                <span className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-heltron-red" />
                  Find Nearest Dealer &amp; Service Hub
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>

              <Link
                href="/become-a-partner"
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-800 transition"
              >
                <span className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-[#0052CC]" />
                  Join Our 1,200+ Authorized Dealer Network
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>

              <Link
                href="/commercial-solutions"
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-800 transition"
              >
                <span className="flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5 text-amber-700" />
                  Commercial &amp; MW-Scale Solar Solutions
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>
            </div>

          </div>

          {/* Right Column: Interactive Scheduling / Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-card">
            
            {formSubmitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-2xl font-bold text-gray-900 font-display">
                  Inquiry Successfully Registered
                </h4>
                <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
                  Thank you, <strong className="text-gray-900">{formData.name || "Partner"}</strong>. Our Nelamangala Executive Office will review your request and confirm your {visitType === "plant_visit" ? "plant walkthrough schedule" : "B2B commercial proposal"} within 24 working hours.
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormData({
                        name: "",
                        organization: "",
                        email: "",
                        phone: "",
                        preferredDate: "",
                        city: "",
                        message: "",
                      });
                    }}
                    className="bg-gray-900 hover:bg-black text-white text-xs font-bold px-6 py-3 rounded-xl transition"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-6">
                
                {/* Inquiry Type Switcher */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-700">Select Purpose of Contact</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setVisitType("plant_visit")}
                      className={`py-3 px-4 rounded-xl text-xs font-bold border transition ${
                        visitType === "plant_visit"
                          ? "bg-[#0B1B3D] text-white border-[#0B1B3D]"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      Schedule VIP Plant Visit
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitType("b2b_inquiry")}
                      className={`py-3 px-4 rounded-xl text-xs font-bold border transition ${
                        visitType === "b2b_inquiry"
                          ? "bg-[#0B1B3D] text-white border-[#0B1B3D]"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      B2B / OEM / Solar Inquiry
                    </button>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Kumar"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-heltron-red"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Company / Organization *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Apex Solar EPC Ltd."
                      value={formData.organization}
                      onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-heltron-red"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Corporate Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="ramesh@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-heltron-red"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-heltron-red"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">
                      {visitType === "plant_visit" ? "Preferred Visit Date" : "Expected Project Delivery"}
                    </label>
                    <input
                      type="date"
                      value={formData.preferredDate}
                      onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-heltron-red"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">City / Location</label>
                    <input
                      type="text"
                      placeholder="e.g. Bengaluru, Hubli, Mysuru"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-heltron-red"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">
                    Specific Requirements or Project Scope
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tell us about your battery volume requirements, OEM specifications, or visitor party size..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-heltron-red"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-heltron-red hover:bg-heltron-red-hover text-white text-xs font-black uppercase tracking-wider py-4 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {visitType === "plant_visit"
                      ? "Request Scheduled Nelamangala Plant Tour"
                      : "Submit B2B / Commercial RFP"}
                  </span>
                </button>

                <p className="text-[11px] text-gray-400 text-center">
                  Protected by corporate non-disclosure. We respond to official business inquiries within 24 hours.
                </p>

              </form>
            )}

          </div>

        </div>

      </section>

    </div>
  );
}
