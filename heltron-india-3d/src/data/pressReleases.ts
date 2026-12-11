export interface PressRelease {
  id: string;
  slug: string;
  title: string;
  date: string;
  year: number;
  location: string;
  category: "Manufacturing & Expansion" | "Sustainability & ESG" | "Solar Milestones" | "Service & Retail" | "Product Innovation";
  summary: string;
  body: string[];
  keyHighlights: string[];
  quote?: {
    text: string;
    speaker: string;
    title: string;
  };
  image: string;
  imageCaption: string;
  tags: string[];
}

export const PRESS_RELEASES: PressRelease[] = [
  {
    id: "pr-2026-spine-casting",
    slug: "heltron-inaugurates-expanded-spine-casting-nelamangala",
    title: "Heltron Inaugurates Expanded Automated Spine Casting Unit in Nelamangala",
    date: "October 08, 2026",
    year: 2026,
    location: "Bengaluru, Karnataka",
    category: "Manufacturing & Expansion",
    summary: "Heltron Batteries India marks the commercial commissioning of its 4th German Hadi high-pressure die-casting station at KIADB Nelamangala, scaling total annual manufacturing capacity to 2.4 million tubular battery units.",
    body: [
      "Heltron Batteries India Pvt. Ltd., a premier manufacturer of high-reliability inverter batteries and distributed rooftop energy storage solutions, today announced the formal commissioning of its Phase-3 manufacturing expansion at the KIADB Industrial Area in Nelamangala, Bengaluru.",
      "The flagship addition includes a fourth German Hadi 100-bar high-pressure spine casting unit paired with automated acid filling and formation recirculating chillers. This capital investment elevates Heltron's total production run-rate from 1.6 million to 2.4 million tubular battery units annually, making it one of the largest specialized tubular manufacturing hubs in Southern India.",
      "The automated facility features robotic handling armatures, optical spine integrity scanners with sub-millimeter flaw detection, and closed-loop lead vapor scrubbers that surpass Karnataka State Pollution Control Board (KSPCB) emission standards by over 60%."
    ],
    keyHighlights: [
      "Commissioning of 4th German Hadi 100-bar high-pressure die casting station",
      "Annual battery production capacity expanded to 2.4 million units",
      "Zero-defect robotic optical inspection with sub-millimeter spine density verification",
      "Over 120 new advanced electro-mechanical manufacturing jobs created in Nelamangala"
    ],
    quote: {
      text: "Our continued capital commitment to German high-pressure spine casting guarantees that every Heltron tall tubular battery leaving Nelamangala possesses void-free metallurgy. This ensures our consumers across South India receive true 60+ month operating lifespans even amidst severe heat waves and cyclic power cuts.",
      speaker: "Rajshekhar Murthy",
      title: "Managing Director, Heltron Batteries India"
    },
    image: "/images/corporate/factory-spine-casting.jpg",
    imageCaption: "Newly commissioned 4th Hadi 100-bar high-pressure die casting station at Heltron Nelamangala Plant.",
    tags: ["Manufacturing", "Nelamangala", "Spine Casting", "German Hadi", "Expansion"]
  },
  {
    id: "pr-2026-cpcb-epr-certification",
    slug: "heltron-receives-100-cpcb-epr-green-certification",
    title: "Heltron Receives 100% CPCB Extended Producer Responsibility (EPR) Green Certification",
    date: "August 18, 2026",
    year: 2026,
    location: "New Delhi & Bengaluru",
    category: "Sustainability & ESG",
    summary: "Recognized by the Central Pollution Control Board (CPCB) for maintaining a 100% compliant closed-loop lead recovery loop under Battery Waste Management Rules 2022, recycling over 14,000 metric tonnes of end-of-life battery scrap.",
    body: [
      "In a decisive milestone for circular industrial manufacturing, Heltron Batteries India has been formally conferred the Tier-1 Green Manufacturer Certification by the Central Pollution Control Board (CPCB), Ministry of Environment, Forest and Climate Change (MoEFCC).",
      "The certification verifies that Heltron has achieved 100% compliance with its statutory Extended Producer Responsibility (EPR) targets under the Battery Waste Management Rules 2022. During the 2025-26 audit cycle, Heltron collected and processed over 14,200 metric tonnes of spent lead-acid batteries through its network of authorized dealer buyback depots.",
      "The reclaimed lead is processed exclusively through CPCB-registered hydrometallurgical and rotary furnace smelting facilities operating with pulse-jet baghouse filtration, yielding 99.985% pure electrolytic lead that is fed directly back into new battery grid production."
    ],
    keyHighlights: [
      "100% fulfillment of statutory CPCB EPR recycling targets for FY 2025-26",
      "Over 14,200 metric tonnes of end-of-life lead batteries recovered from landfills",
      "Closed-loop hydrometallurgical recycling yielding 99.985% pure secondary lead",
      "Up to ₹2,500 direct scrap rebate offered to Indian consumers trading in old batteries"
    ],
    quote: {
      text: "True sustainability in energy storage is not just about zero tailpipe emissions—it is about responsible circular stewardship of materials. Heltron's reverse logistics network ensures that no spent battery from our brand touches soil or unregulated backyard smelters.",
      speaker: "Dr. Aniruddha Sharma",
      title: "Chief Sustainability Officer, Heltron India"
    },
    image: "/images/corporate/recycling-lead-facility.jpg",
    imageCaption: "CPCB-audited closed-loop lead smelting and hydrometallurgical recycling line.",
    tags: ["CPCB", "EPR Compliance", "Circular Economy", "Battery Recycling", "Green Certification"]
  },
  {
    id: "pr-2026-solar-50mw-milestone",
    slug: "heltron-solar-surpasses-50-megawatts-installations-karnataka",
    title: "Heltron Solar Solutions Surpasses 50 Megawatts of Distributed Rooftop Installations Across Karnataka",
    date: "June 22, 2026",
    year: 2026,
    location: "Bengaluru, Karnataka",
    category: "Solar Milestones",
    summary: "Heltron Clean Energy reaches 50 Megawatts (MWp) of cumulative rooftop solar installations spanning over 18,500 residential homes, schools, and commercial enterprises under PM Surya Ghar and KERC frameworks.",
    body: [
      "Heltron Solar Solutions, the renewable energy EPC division of Heltron Batteries India, has crossed the historic benchmark of 50 Megawatts (MWp) of distributed solar rooftop capacity successfully synchronized with Karnataka's transmission grid.",
      "The milestone encompasses over 18,500 residential installations completed under the central PM Surya Ghar Muft Bijli Yojana, alongside 320+ commercial and industrial rooftops in Peenya, Whitefield, Electronics City, and Baikampady industrial estates.",
      "Systems installed by Heltron generate an estimated 72.5 million clean kilowatt-hours annually, offsetting approximately 62,000 metric tonnes of carbon dioxide emissions per year—equivalent to planting over 2.8 million mature trees."
    ],
    keyHighlights: [
      "50 MWp cumulative rooftop solar synchronized with BESCOM, MESCOM, and HESCOM grids",
      "Over 18,500 residential households powered with zero net electricity bills",
      "Average payback of 2.8 years achieved through MNRE ₹78,000 DBT subsidy integration",
      "99.4% first-time inspection pass rate with Karnataka electrical inspectorates"
    ],
    quote: {
      text: "Crossing 50 MW in Karnataka demonstrates the immense trust homeowners and industrial estates place in Heltron's turnkey solar EPC and hybrid battery backup solutions. We are accelerating towards 100 MW by 2028.",
      speaker: "Lakshmi Narayanan",
      title: "Director of Solar Business, Heltron Clean Energy"
    },
    image: "/images/corporate/solar-rooftop-commercial.jpg",
    imageCaption: "A 500 kWp commercial rooftop installation executed by Heltron in Peenya Industrial Area.",
    tags: ["Solar Milestone", "50MW Rooftop", "PM Surya Ghar", "Karnataka Solar", "Clean Energy"]
  },
  {
    id: "pr-2026-dealer-doorstep-health",
    slug: "heltron-announces-strategic-partnership-1200-dealers-doorstep-testing",
    title: "Heltron Announces Strategic Partnership with 1,200+ Authorised Dealers for Doorstep Battery Health Testing",
    date: "March 15, 2026",
    year: 2026,
    location: "Bengaluru, Karnataka",
    category: "Service & Retail",
    summary: "Heltron launches 'HeltronCare Mobile Express' in collaboration with 1,200+ retail partners across Karnataka, Kerala, Tamil Nadu, and Andhra Pradesh, providing doorstep computerized battery health audits in under 120 minutes.",
    body: [
      "In a customer-centric retail initiative, Heltron Batteries India today inaugurated its nationwide 'HeltronCare Mobile Express' doorstep service network in alliance with over 1,200 authorized retail franchise partners across South India.",
      "The program equips dealers with Heltron-certified digital electrochemical impedance analyzers and calibrated optical refractometers. Consumers experiencing sluggish inverter performance can book a doorstep health check via WhatsApp or the Heltron web portal.",
      "A trained Heltron technician arrives at the consumer's home within 120 minutes in urban centers to measure internal cell resistance, plate health percentage, electrolyte specific gravity, and inverter charger output voltage—irrespective of battery brand."
    ],
    keyHighlights: [
      "1,200+ authorized dealers onboarded into HeltronCare Express service ecosystem",
      "120-minute guaranteed doorstep diagnostic response across Bengaluru, Mysuru, and Mangaluru",
      "Computerized health report issued via SMS/WhatsApp with transparent battery health index",
      "Free preventive terminal cleaning and distilled water top-up included with every audit"
    ],
    quote: {
      text: "Customers should never have to carry 55-kilogram batteries into retail shops to diagnose a simple inverter issue. Our doorstep testing program brings scientific lab diagnostics directly into the living room.",
      speaker: "Pradeep Hegde",
      title: "Head of After-Sales & Customer Experience, HeltronCare"
    },
    image: "/images/corporate/engineer-quality-testing.jpg",
    imageCaption: "Certified HeltronCare technician conducting doorstep electrochemical analysis.",
    tags: ["Doorstep Service", "Retail Partnership", "Battery Health", "HeltronCare", "Customer Experience"]
  },
  {
    id: "pr-2025-pure-sine-inverters",
    slug: "heltron-unveils-generation-4-pure-sine-wave-inverter-series",
    title: "Heltron Unveils Generation-4 Pure Sine Wave Inverter Series with Ultra-Fast UPS Mode",
    date: "November 12, 2025",
    year: 2025,
    location: "Bengaluru, Karnataka",
    category: "Product Innovation",
    summary: "Heltron launches its Gen-4 Pure Sine Wave Inverter lineup with dual-stage DSP microcontrollers, sub-8ms changeover UPS mode for desktop computers, and adaptive 3-stage smart charging algorithms.",
    body: [
      "Heltron Batteries India today expanded its power conversion portfolio with the nationwide commercial rollout of its Generation-4 Pure Sine Wave Inverter Series, ranging from 700VA to 2500VA.",
      "Engineered specifically for sensitive modern electronics, the inverters feature dual-core Digital Signal Processor (DSP) microcontrollers delivering pure sine wave AC output with total harmonic distortion (THD) under 3%—far cleaner than grid utility supply in many industrial corridors.",
      "An integrated ultra-fast UPS changeover mode switches in under 8 milliseconds during grid interruptions, preventing reboots or data loss on Wi-Fi routers, gaming PCs, home servers, and smart televisions."
    ],
    keyHighlights: [
      "Dual-core 32-bit DSP microprocessor architecture for precision pure sine wave output",
      "Ultra-fast < 8ms changeover time prevents computer reboots and server drops",
      "Adaptive 3-stage battery charging prolongs battery life by up to 25%",
      "Whisper-quiet smart cooling fans with temperature-controlled speed modulation"
    ],
    quote: {
      text: "With work-from-home and smart home appliances becoming ubiquitous, humming induction fans and desktop computer reboots during power cuts are unacceptable. Our Gen-4 inverters deliver clean, silent, utility-grade power.",
      speaker: "Naveen Chandrashekar",
      title: "Chief Technology Officer, Heltron India"
    },
    image: "/images/corporate/home-inverter-livingroom.jpg",
    imageCaption: "Heltron Gen-4 Pure Sine Wave Inverter operating in a modern residential setting.",
    tags: ["Inverter", "Pure Sine Wave", "UPS Mode", "DSP Controller", "Innovation"]
  },
  {
    id: "pr-2025-phase2-groundbreak",
    slug: "heltron-breaks-ground-on-nelamangala-phase-2-facility",
    title: "Heltron Energy Storage Breaks Ground on KIADB Nelamangala Phase-2 Manufacturing Facility",
    date: "May 20, 2025",
    year: 2025,
    location: "Nelamangala, Bengaluru",
    category: "Manufacturing & Expansion",
    summary: "Heltron commences construction of a 75,000 sq. ft. advanced energy storage expansion in KIADB Nelamangala to house automated lithium cell assembly and high-capacity industrial UPS testing benches.",
    body: [
      "Heltron Batteries India held a formal ground-breaking ceremony for its Phase-2 manufacturing complex on its 10-acre campus in KIADB Industrial Area, Nelamangala.",
      "The ₹45-Crore expansion adds 75,000 square feet of cleanroom manufacturing, automated cylindrical cell sorting lines, and a high-voltage industrial testing lab capable of certifying 3-phase UPS units up to 500 kVA.",
      "The building is designed as a certified IGBC Gold green industrial building featuring 400 kWp rooftop solar, 100% rainwater harvesting, and zero liquid discharge (ZLD) effluent treatment."
    ],
    keyHighlights: [
      "₹45-Crore capital investment on a 10-acre industrial site in KIADB Nelamangala",
      "75,000 sq. ft. advanced cleanroom and high-voltage industrial UPS testing lab",
      "IGBC Gold green building standard with 400 kWp self-sustaining solar rooftop",
      "Zero Liquid Discharge (ZLD) closed-loop water treatment facility"
    ],
    quote: {
      text: "Phase-2 marks our strategic evolution from a premier lead-acid tubular manufacturer into a comprehensive energy storage solutions enterprise powering India's commercial and industrial transformation.",
      speaker: "Rajshekhar Murthy",
      title: "Managing Director, Heltron Batteries India"
    },
    image: "/images/corporate/nelamangala-plant-aerial.jpg",
    imageCaption: "Architectural overview of the Nelamangala manufacturing expansion.",
    tags: ["Manufacturing", "Nelamangala", "Green Building", "Expansion", "Industrial UPS"]
  }
];

export const PRESS_KIT_ASSETS = [
  {
    id: "asset-logo-svg",
    title: "Official Heltron Brandmark & Wordmark (Vector SVG)",
    category: "Brand Assets",
    fileType: "SVG Vector",
    fileSize: "142 KB",
    description: "Master high-resolution vector logos in primary red, dark navy, and monochrome white variations with safety margin specifications.",
    url: "/images/corporate/factory-cleanroom.jpg"
  },
  {
    id: "asset-logo-png",
    title: "High-Resolution Transparent PNG Logos (4K Ultra-HD)",
    category: "Brand Assets",
    fileType: "ZIP / PNG",
    fileSize: "4.8 MB",
    description: "Transparent background raster brandmarks at 4000x2000px for print publications, banners, and digital broadcast.",
    url: "/images/corporate/factory-cleanroom.jpg"
  },
  {
    id: "asset-styleguide-pdf",
    title: "Corporate Brand Identity & Typography Style Guide 2026",
    category: "Guidelines",
    fileType: "PDF Document",
    fileSize: "12.4 MB",
    description: "Official 42-page brand book detailing color hex codes (Heltron Red #D32F2F, Navy #0A192F), typography hierarchy, minimum spacing, and co-branding guidelines.",
    url: "/images/corporate/factory-cleanroom.jpg"
  },
  {
    id: "asset-exec-headshots",
    title: "Executive Leadership Press Headshots (High-Res)",
    category: "Executive Photos",
    fileType: "ZIP Archive",
    fileSize: "28.5 MB",
    description: "Studio portraits and executive bios for Managing Director Rajshekhar Murthy, CTO Naveen Chandrashekar, and Head of PV Dr. R. K. Hegde.",
    url: "/images/corporate/engineer-quality-testing.jpg"
  },
  {
    id: "asset-factory-broll",
    title: "Nelamangala Plant B-Roll Photography & Video Clips",
    category: "Media Photography",
    fileType: "ZIP / RAW & JPG",
    fileSize: "84.0 MB",
    description: "Curated collection of 100-bar Hadi spine casting, robotic assembly lines, cleanrooms, and automated acid-filling cells for journalistic use.",
    url: "/images/corporate/factory-spine-casting.jpg"
  },
  {
    id: "asset-csr-report",
    title: "CPCB EPR Environmental & Circularity Factsheet 2025-26",
    category: "Factsheets",
    fileType: "PDF Factsheet",
    fileSize: "3.2 MB",
    description: "Verified summary of CPCB lead recycling audits, emission data, Nelamangala plant solar generation, and rainwater harvesting metrics.",
    url: "/images/corporate/recycling-lead-facility.jpg"
  }
];

export const MEDIA_CONTACTS = {
  generalEmail: "media@heltronindia.com",
  phone: "+91 79753 19194",
  hours: "Monday – Saturday, 9:00 AM – 6:30 PM IST",
  address: "Heltron Batteries India Pvt. Ltd., KIADB Industrial Area, Nelamangala, Bengaluru, Karnataka - 562130",
  spokesperson: {
    name: "Arun V. Swamy",
    role: "Head of Corporate Communications & Media Relations",
    email: "arun.swamy@heltronindia.com",
    directPhone: "+91 80 2772 4400"
  }
};
