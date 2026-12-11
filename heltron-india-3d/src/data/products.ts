export interface Product {
  id: string;
  name: string;
  sku: string;
  slug: string;
  category: "tubular_batteries" | "solar_solutions" | "inverters_ups" | "mobility_traction";
  subCategory: string;
  capacity: string;
  capacityValue: number; // e.g. 150 for 150Ah or 1100 for 1100VA
  voltage: number;
  warranty: string;
  warrantyMonths: number;
  mrp: number;
  sellingPrice: number;
  discountPercent: number;
  badge?: string;
  featured: boolean;
  heroBenchmark: boolean;
  inStock: boolean;
  shortDescription: string;
  keyFeatures: string[];
  specs: Record<string, string>;
  image: string;
}

export const PRODUCTS: Product[] = [
  // 1. Tall Tubular Batteries (Flagship)
  {
    id: "heltron-150ah-tall-tubular",
    name: "Heltron 150Ah Tall Tubular Inverter Battery",
    sku: "HTB-150TT",
    slug: "heltron-150ah-tall-tubular",
    category: "tubular_batteries",
    subCategory: "Tall Tubular",
    capacity: "150 Ah",
    capacityValue: 150,
    voltage: 12,
    warranty: "48 Months (24 Free + 24 Pro-rata)",
    warrantyMonths: 48,
    mrp: 23999,
    sellingPrice: 11999,
    discountPercent: 50,
    badge: "🔥 FLAT 50% OFF - BESTSELLER",
    featured: true,
    heroBenchmark: true,
    inStock: true,
    shortDescription: "India's highest reliability 150Ah tall tubular battery. Powers an entire household (Fan, TV, Fridge, Lights = 365W) for 5+ uninterrupted hours.",
    keyFeatures: [
      "5.0 Hours Continuous Backup on standard 365W load",
      "Fast Charging Technology (Rapid replenishment during short grid availability)",
      "Ultra-low antimony alloy grid for low maintenance & minimal topping up",
      "Leak-proof, heavy-duty casing with high heat tolerance",
      "Factory charged & ready to install"
    ],
    specs: {
      "Technology": "Tall Tubular Spine Matrix",
      "Nominal Voltage": "12 V",
      "Capacity @ C20": "150 Ah",
      "Energy Storage": "1800 Wh (1.8 kWh)",
      "Filled Weight": "53.5 kg",
      "Electrolyte Volume": "18 Litres",
      "Dimensions (L x W x H)": "505 x 190 x 412 mm",
      "Terminal Type": "L-Type Lead Terminals"
    },
    image: "/images/products/heltron-tubular-150.jpg"
  },
  {
    id: "heltron-200ah-tall-tubular",
    name: "Heltron 200Ah Heavy-Duty Tall Tubular Battery",
    sku: "HTB-200TT",
    slug: "heltron-200ah-tall-tubular",
    category: "tubular_batteries",
    subCategory: "Heavy Tall Tubular",
    capacity: "200 Ah",
    capacityValue: 200,
    voltage: 12,
    warranty: "60 Months (36 Free + 24 Pro-rata)",
    warrantyMonths: 60,
    mrp: 29999,
    sellingPrice: 15999,
    discountPercent: 47,
    badge: "⚡ 800W–1500W BESTSELLER",
    featured: true,
    heroBenchmark: false,
    inStock: true,
    shortDescription: "Engineered for 800W to 1500W power loads. Ideal for villas, clinics, shops, corporate offices, refrigerators, and multiple ceiling fans.",
    keyFeatures: [
      "7.0+ Hours Backup on 365W benchmark load",
      "Extended 60-Month Warranty with free doorstep replacement",
      "Thick tubular positive spine for 1800+ deep discharge cycles",
      "Designed for extreme Indian summer temperatures and low-frequency power cuts",
      "Ceramic micro-porous float indicators for effortless maintenance"
    ],
    specs: {
      "Technology": "Heavy-Duty Tall Tubular",
      "Nominal Voltage": "12 V",
      "Capacity @ C20": "200 Ah",
      "Energy Storage": "2400 Wh (2.4 kWh)",
      "Filled Weight": "64.0 kg",
      "Dimensions (L x W x H)": "505 x 190 x 440 mm"
    },
    image: "/images/products/heltron-tubular-200.jpg"
  },
  {
    id: "heltron-220ah-jumbo-tubular",
    name: "Heltron 220Ah Jumbo Tall Tubular Inverter Battery",
    sku: "HTB-220JT",
    slug: "heltron-220ah-jumbo-tubular",
    category: "tubular_batteries",
    subCategory: "Jumbo Tall Tubular",
    capacity: "220 Ah",
    capacityValue: 220,
    voltage: 12,
    warranty: "60 Months (36 Free + 24 Pro-rata)",
    warrantyMonths: 60,
    mrp: 33999,
    sellingPrice: 17999,
    discountPercent: 47,
    badge: "⚡ 1500W+ JUMBO HEAVY COMMERCIAL",
    featured: true,
    heroBenchmark: false,
    inStock: true,
    shortDescription: "Engineered for 1500 Watts and above high-load homes, deep freezers, 1.5-Ton Inverter ACs, commercial clinics, and petrol pumps. Extra tall spine container with 1500+ deep cycles.",
    keyFeatures: [
      "8.5+ Hours continuous backup on 365W benchmark load",
      "Massive 220Ah capacity handling heavy compressor startup surges",
      "German Hadi 100-bar high-pressure spine casting for low corrosion",
      "Extra electrolyte volume minimizing top-up intervals to once a year",
      "Zero sulphation risk with high active material density"
    ],
    specs: {
      "Technology": "Jumbo Tall Tubular Spine",
      "Nominal Voltage": "12 V",
      "Capacity @ C20": "220 Ah",
      "Energy Storage": "2640 Wh (2.64 kWh)",
      "Filled Weight": "69.5 kg",
      "Electrolyte Volume": "22 Litres",
      "Dimensions (L x W x H)": "505 x 190 x 465 mm",
      "Terminal Type": "Heavy-Duty Brass Inserted Terminals"
    },
    image: "/images/products/heltron-tubular-220.jpg"
  },
  {
    id: "heltron-100ah-compact-tubular",
    name: "Heltron 100Ah Compact Tubular Battery",
    sku: "HTB-100TT",
    slug: "heltron-100ah-compact-tubular",
    category: "tubular_batteries",
    subCategory: "Compact Tubular",
    capacity: "100 Ah",
    capacityValue: 100,
    voltage: 12,
    warranty: "36 Months",
    warrantyMonths: 36,
    mrp: 17499,
    sellingPrice: 8999,
    discountPercent: 49,
    badge: "COMPACT APARTMENT CHOICE",
    featured: false,
    heroBenchmark: false,
    inStock: true,
    shortDescription: "Ideal entry-level inverter battery for 1 BHK flats, student studios, and basic lighting/Wi-Fi needs.",
    keyFeatures: [
      "3.5 Hours Backup on essential 250W load",
      "Fast charging in under 6 hours",
      "Compact footprint fitting into standard small home trolleys"
    ],
    specs: {
      "Technology": "Compact Tubular",
      "Nominal Voltage": "12 V",
      "Capacity @ C20": "100 Ah",
      "Energy Storage": "1200 Wh (1.2 kWh)",
      "Filled Weight": "41.0 kg"
    },
    image: "/images/products/heltron-tubular-100.jpg"
  },

  // 2. Solar C10 Batteries & Systems
  {
    id: "heltron-solar-150ah-c10",
    name: "Heltron Solar 150Ah C10 Deep-Cycle Battery",
    sku: "HSB-150C10",
    slug: "heltron-solar-150ah-c10",
    category: "solar_solutions",
    subCategory: "Solar C10 Batteries",
    capacity: "150 Ah (C10)",
    capacityValue: 150,
    voltage: 12,
    warranty: "60 Months Full Replacement",
    warrantyMonths: 60,
    mrp: 26999,
    sellingPrice: 14499,
    discountPercent: 46,
    badge: "☀️ HELTRON SOLAR CERTIFIED",
    featured: true,
    heroBenchmark: false,
    inStock: true,
    shortDescription: "Specialized C10 deep-cycle solar battery built for daily solar generation and nighttime discharge cycles with minimum loss.",
    keyFeatures: [
      "Certified C10 rate discharge for maximum solar efficiency",
      "Over 1500 cycles at 80% Depth of Discharge (DoD)",
      "Superb charge acceptance from MPPT/PWM solar controllers",
      "Virtually zero self-discharge during cloudy weeks"
    ],
    specs: {
      "Technology": "Solar Deep-Cycle Tubular C10",
      "Nominal Voltage": "12 V",
      "Capacity @ C10": "150 Ah",
      "Efficiency": "> 92% Ampere-Hour Efficiency",
      "Filled Weight": "55.0 kg"
    },
    image: "/images/products/heltron-solar-c10.jpg"
  },
  {
    id: "heltron-rooftop-solar-3kw",
    name: "Heltron Rooftop Solar 3kW On-Grid Package",
    sku: "HSP-3KW-OG",
    slug: "heltron-rooftop-solar-3kw",
    category: "solar_solutions",
    subCategory: "Solar Packages",
    capacity: "3 kW",
    capacityValue: 3000,
    voltage: 230,
    warranty: "25 Years Performance Warranty",
    warrantyMonths: 300,
    mrp: 185000,
    sellingPrice: 119999,
    discountPercent: 35,
    badge: "PM SURYA GHAR SUBSIDY COMPLIANT",
    featured: true,
    heroBenchmark: false,
    inStock: true,
    shortDescription: "Complete rooftop solar system producing ~12-14 units/day, slashing electricity bills by up to 90% for typical 2-3 BHK homes.",
    keyFeatures: [
      "Includes 6x 550W Mono-PERC Bifacial High-Efficiency PV Panels",
      "3kW Smart Grid-Tie Inverter with Wi-Fi Data Logger",
      "Eligible for Central PM Surya Ghar ₹78,000 Govt Subsidy",
      "Includes aluminum mounting structure, DCDB/ACDB, and lightning arrestor"
    ],
    specs: {
      "System Size": "3.3 kW Peak",
      "Required Rooftop Area": "300 sq. ft. shadow-free",
      "Daily Generation": "12 to 14 kWh (Units)",
      "Annual Generation": "~4,500 Units",
      "Inverter": "Heltron 3kW Single Phase On-Grid with Net Metering"
    },
    image: "/images/products/heltron-solar-c10.jpg"
  },

  // 3. Inverters & Home UPS
  {
    id: "heltron-smart-sine-1100va",
    name: "Heltron Smart Pure Sine Wave UPS 1100VA",
    sku: "HI-1100SW",
    slug: "heltron-smart-sine-1100va",
    category: "inverters_ups",
    subCategory: "Pure Sine Wave Inverters",
    capacity: "1100 VA",
    capacityValue: 1100,
    voltage: 12,
    warranty: "24 Months",
    warrantyMonths: 24,
    mrp: 9999,
    sellingPrice: 5999,
    discountPercent: 40,
    badge: "SMART DIGITAL SINE WAVE",
    featured: true,
    heroBenchmark: false,
    inStock: true,
    shortDescription: "Pure sine wave inverter with smart digital display, zero humming sound for fans, and safe power for laptops, smart TVs, and routers.",
    keyFeatures: [
      "Pure Sine Wave output identical to grid AC power",
      "Supports 1x 12V Battery (100Ah - 220Ah)",
      "Smart 3-stage adaptive charging prevents battery overcharging",
      "MCB protection for short circuits and overloads"
    ],
    specs: {
      "Rated Capacity": "1100 VA / 880 W",
      "Input Voltage Range": "90V - 290V (Wide Window)",
      "Output Voltage": "230V AC ± 2%",
      "Battery Support": "1x 12V Battery",
      "Switchover Time": "< 12 ms"
    },
    image: "/images/products/heltron-inverter-1100.jpg"
  },
  {
    id: "heltron-commercial-ups-3500va",
    name: "Heltron Heavy Commercial UPS 3.5kVA / 48V",
    sku: "HI-3500HC",
    slug: "heltron-commercial-ups-3500va",
    category: "inverters_ups",
    subCategory: "Heavy Commercial UPS",
    capacity: "3500 VA",
    capacityValue: 3500,
    voltage: 48,
    warranty: "24 Months",
    warrantyMonths: 24,
    mrp: 38999,
    sellingPrice: 24999,
    discountPercent: 36,
    badge: "HEAVY COMMERCIAL GRADE",
    featured: false,
    heroBenchmark: false,
    inStock: true,
    shortDescription: "Powerful 48V commercial UPS capable of running 1.5-ton ACs, deep freezers, laser printers, and dental clinic chairs seamlessly.",
    keyFeatures: [
      "Heavy-duty pure copper toroidal transformer",
      "Supports 4x 12V Batteries (48V bank)",
      "Dual LCD display showing load %, battery voltage, and backup time"
    ],
    specs: {
      "Rated Capacity": "3500 VA / 2800 W",
      "Battery Bank": "48V (4 Batteries)",
      "Peak Surge": "7000 VA"
    },
    image: "/images/products/heltron-inverter-1100.jpg"
  },

  // 4. E-Ride Mobility Traction
  {
    id: "heltron-eride-erickshaw-120ah",
    name: "Heltron E-Ride Heavy Traction Battery 120Ah",
    sku: "HER-120TR",
    slug: "heltron-eride-erickshaw-120ah",
    category: "mobility_traction",
    subCategory: "E-Rickshaw Batteries",
    capacity: "120 Ah",
    capacityValue: 120,
    voltage: 12,
    warranty: "12 Months Commercial Warranty",
    warrantyMonths: 12,
    mrp: 14999,
    sellingPrice: 9499,
    discountPercent: 37,
    badge: "COMMERCIAL E-RIDE TOUGH",
    featured: true,
    heroBenchmark: false,
    inStock: true,
    shortDescription: "Specially formulated for commercial electric 3-wheelers. Delivers 90-100 km per charge with rapid turnaround charging.",
    keyFeatures: [
      "Rugged vibration-resistant container withstands rough Indian roads",
      "Delivers high continuous discharge amperage for steep inclines",
      "High mileage per full charge cycle"
    ],
    specs: {
      "Application": "Electric Rickshaw / E-Loader",
      "Nominal Voltage": "12 V (Used in 48V/60V sets of 4 or 5)",
      "Weight": "38.5 kg"
    },
    image: "/images/products/heltron-eride-120.jpg"
  }
];

// ==========================================
// Commercial & Heavy Industrial Solutions (B2B)
// ==========================================
export interface B2BEnterpriseProduct {
  id: string;
  name: string;
  category: "industrial_ups" | "tubular_bank" | "commercial_solar";
  series: string;
  capacityRange: string;
  voltageBus: string;
  formFactor: string;
  warranty: string;
  description: string;
  keyFeatures: string[];
  specs: Record<string, string>;
  datasheetUrl: string;
  datasheetTitle: string;
  models: {
    sku: string;
    rating: string;
    outputKW: string;
    batteryBus: string;
    dimensions: string;
    weight: string;
    efficiency: string;
  }[];
}

export const B2B_PRODUCTS: B2BEnterpriseProduct[] = [
  {
    id: "heltron-titan-pro-3phase-ups",
    name: "Heltron Titan Pro 3-Phase Online UPS",
    category: "industrial_ups",
    series: "Titan Pro Enterprise Series",
    capacityRange: "10kVA - 50kVA (N+1 Parallelable up to 200kVA)",
    voltageBus: "3-Phase 415V AC (3Ph + N + PE)",
    formFactor: "Tower / High-Density Rugged Enclosure (IP21 / IP31)",
    warranty: "36 Months Comprehensive Onsite AMC SLA",
    description: "True double-conversion high-frequency online UPS with three-level IGBT inverter topology, zero-transfer time, and active power factor correction (0.99 PF). Built for 24/7 mission-critical operations in Tier III/IV data centers, hospitals, and heavy industrial automation lines.",
    keyFeatures: [
      "Zero-transfer time (0 ms) True Double Conversion (VFI-SS-111)",
      "N+1 / N+X modular parallel redundancy up to 4 units (200kVA total)",
      "Active input PFC with THDi < 2% and pure sine wave THDu < 1.5%",
      "300% surge capacity for 200ms to handle heavy motor starting loads",
      "Full galvanic isolation transformer option for medical MRI/CT scanning",
      "Native SNMP Web Card, Modbus RS485, and SCADA telemetry integration"
    ],
    specs: {
      "Technology": "DSP Microprocessor True Double Conversion VFI",
      "Input Voltage Window": "208V - 478V AC (3-Phase 4-Wire)",
      "Nominal Output Voltage": "380V / 400V / 415V AC ± 1%",
      "Output Power Factor": "1.0 (Unity) / 0.99 Lagging",
      "Overall Efficiency": "96.5% Double Conversion, 99.2% Smart ECO Mode",
      "Transfer Time": "0 ms (Mains to Inverter & Inverter to Bypass)",
      "Harmonic Distortion": "THDi < 2% at full linear/non-linear load",
      "Overload Handling": "125% for 10 min, 150% for 1 min, 300% for 200 ms",
      "Communications": "SNMP v3, Modbus-RTU RS485, Dry Contacts, USB",
      "Compliance & Standards": "IEC 62040-1, IEC 62040-2, CE, ISO 9001:2015"
    },
    datasheetUrl: "/datasheets/heltron-titan-pro-3phase-online-ups.pdf",
    datasheetTitle: "Heltron Titan Pro 3-Phase Online UPS Engineering Spec Sheet",
    models: [
      {
        sku: "HTP-10K3P",
        rating: "10 kVA",
        outputKW: "10 kW",
        batteryBus: "192V / 240V DC (16-20 Batt)",
        dimensions: "250 x 868 x 750 mm",
        weight: "115 kg",
        efficiency: "96.0%"
      },
      {
        sku: "HTP-20K3P",
        rating: "20 kVA",
        outputKW: "20 kW",
        batteryBus: "240V DC (20 Batt)",
        dimensions: "350 x 890 x 850 mm",
        weight: "148 kg",
        efficiency: "96.2%"
      },
      {
        sku: "HTP-30K3P",
        rating: "30 kVA",
        outputKW: "30 kW",
        batteryBus: "360V DC (30 Batt)",
        dimensions: "440 x 950 x 1200 mm",
        weight: "210 kg",
        efficiency: "96.5%"
      },
      {
        sku: "HTP-50K3P",
        rating: "50 kVA",
        outputKW: "50 kW",
        batteryBus: "360V DC (30 Batt)",
        dimensions: "500 x 1020 x 1400 mm",
        weight: "295 kg",
        efficiency: "96.5%"
      }
    ]
  },
  {
    id: "heltron-powervault-c10-industrial",
    name: "Heltron PowerVault C10 Industrial Tubular Battery Banks",
    category: "tubular_bank",
    series: "PowerVault Enterprise Series",
    capacityRange: "120V to 360V DC Bus (100Ah - 300Ah C10 Blocks)",
    voltageBus: "120V / 240V / 360V DC Nominal Bus",
    formFactor: "Heavy Modular Multi-Tier Seismic Zone 4 Steel Racks",
    warranty: "60 Months Full Industrial Replacement Guarantee",
    description: "High-pressure 100-bar Hadi cast tubular positive spine industrial battery arrays configured for high-voltage DC buses. Engineered for long-duration deep discharge cycling with ultra-low antimony selenium alloy grids, providing exceptional thermal stability and 12-18 month topping up intervals.",
    keyFeatures: [
      "German Hadi 100-bar high-pressure spine casting with 99.98% pure lead",
      "Configurable DC voltage buses: 120V (10x12V), 240V (20x12V), 360V (30x12V)",
      "2,500+ deep discharge cycles at 50% DoD / 1,800+ cycles at 80% DoD",
      "Low antimony selenium metallurgy reducing topping-up frequency to 12-18 months",
      "Seismic Zone 4 compliant powder-coated steel racking with safety busbar covers",
      "Flame-retardant ceramic micro-porous vent plugs with spark arrestors"
    ],
    specs: {
      "Technology": "High-Density Industrial Tall Tubular Positive Spines",
      "DC Bus Voltage Options": "120V DC, 240V DC, 360V DC, 480V DC",
      "Individual Block Rating": "12V 150Ah / 200Ah or 2V 300Ah - 1000Ah C10",
      "Electrolyte Specific Gravity": "1.240 ± 0.005 @ 27°C fully charged",
      "Operating Temperature Range": "-10°C to +55°C ambient",
      "Float Voltage": "2.23V - 2.25V per cell @ 27°C",
      "Boost Charge Voltage": "2.35V - 2.40V per cell @ 27°C",
      "Self Discharge Rate": "< 2.5% per month at 27°C",
      "Rack Construction": "Class-1 structural steel, anti-acid epoxy coated",
      "Standard Compliance": "BIS IS 13369:1992, IEC 60896-11, CE"
    },
    datasheetUrl: "/datasheets/heltron-powervault-c10-industrial-battery.pdf",
    datasheetTitle: "Heltron PowerVault C10 Industrial Battery Array Datasheet",
    models: [
      {
        sku: "HPV-120V-200AH",
        rating: "120V / 200Ah",
        outputKW: "24.0 kWh Stored",
        batteryBus: "120V DC (10x 12V HTB-200)",
        dimensions: "1200 x 600 x 1450 mm (2-Tier)",
        weight: "680 kg",
        efficiency: "94.5%"
      },
      {
        sku: "HPV-240V-200AH",
        rating: "240V / 200Ah",
        outputKW: "48.0 kWh Stored",
        batteryBus: "240V DC (20x 12V HTB-200)",
        dimensions: "2400 x 600 x 1450 mm (2-Tier)",
        weight: "1,360 kg",
        efficiency: "94.5%"
      },
      {
        sku: "HPV-360V-200AH",
        rating: "360V / 200Ah",
        outputKW: "72.0 kWh Stored",
        batteryBus: "360V DC (30x 12V HTB-200)",
        dimensions: "3600 x 600 x 1450 mm (3-Tier)",
        weight: "2,040 kg",
        efficiency: "94.8%"
      }
    ]
  },
  {
    id: "heltron-megawatt-commercial-solar",
    name: "Heltron Megawatt Commercial Bifacial Solar Arrays",
    category: "commercial_solar",
    series: "Megawatt Clean Energy EPC",
    capacityRange: "50kWp - 1MWp Industrial Scale Rooftop & Ground Mount",
    voltageBus: "3-Phase 415V HT / LT Interconnection",
    formFactor: "Turnkey EPC with HDG Steel / Aluminium Non-Penetrative Structures",
    warranty: "25 Years Module Linear Performance Guarantee + 5 Years EPC O&M",
    description: "Turnkey Commercial & Industrial (C&I) solar photovoltaic power plants integrating 550W+ Tier-1 bifacial mono-PERC PV modules, smart multi-MPPT string inverters, and cloud SCADA analytics. Available under both CAPEX (100% asset ownership with 40% accelerated depreciation) and OPEX/PPA models (zero upfront cost, discounted kWh rates).",
    keyFeatures: [
      "Tier-1 550W+ Dual-Glass Bifacial Mono-PERC with up to 25% rear albedo gain",
      "Flexible Financial Models: CAPEX (3.2-year payback) or OPEX / PPA (₹0 CapEx)",
      "40% Accelerated Depreciation tax benefit in Year 1 for commercial entities",
      "Turnkey statutory DISCOM net-metering approvals and CEIG safety clearance",
      "IP66 smart string inverters with built-in DC disconnects and rapid shutdown",
      "Real-time cloud SCADA dashboard with string-level telemetry and weather station"
    ],
    specs: {
      "Capacity Range": "50 kWp to 1000 kWp (1 MWp)",
      "PV Module Type": "Dual-Glass 550W - 580W Bifacial Mono-PERC (22.8% eff)",
      "Inverter Architecture": "50kW - 125kW Multi-MPPT String Inverters (98.8% eff)",
      "Mounting Structure": "Hot-Dip Galvanized / Anodized Al Non-Penetrative Rail",
      "Wind Speed Rating": "Tested to withstand wind gusts up to 170 km/h",
      "Protection": "Class I & II Surge Arrestors, Type-2 SPD, AFCI Arc Detection",
      "Monitoring": "RS485 Modbus + 4G LTE IoT Cloud Gateway with Weather Sensors",
      "Payback Period": "3.2 to 3.8 Years under standard commercial tariffs",
      "Annual CO2 Slashing": "Approx. 65 to 1,300 Metric Tons CO2 per year",
      "Approvals Handled": "DISCOM Sanction, CEIG Inspection, Net-Meter Commissioning"
    },
    datasheetUrl: "/datasheets/heltron-megawatt-commercial-solar-epc.pdf",
    datasheetTitle: "Heltron Megawatt Commercial Solar EPC Engineering Matrix",
    models: [
      {
        sku: "HMS-50KWP",
        rating: "50 kWp",
        outputKW: "~200 kWh / day",
        batteryBus: "415V LT 3-Phase",
        dimensions: "4,500 sq. ft. Rooftop",
        weight: "4,200 kg Structure & Modules",
        efficiency: "22.6%"
      },
      {
        sku: "HMS-150KWP",
        rating: "150 kWp",
        outputKW: "~600 kWh / day",
        batteryBus: "415V LT 3-Phase",
        dimensions: "13,500 sq. ft. Rooftop",
        weight: "12,600 kg Structure & Modules",
        efficiency: "22.7%"
      },
      {
        sku: "HMS-500KWP",
        rating: "500 kWp",
        outputKW: "~2,000 kWh / day",
        batteryBus: "415V / 11kV HT Interconnect",
        dimensions: "45,000 sq. ft. Rooftop / Ground",
        weight: "42,000 kg Structure & Modules",
        efficiency: "22.8%"
      },
      {
        sku: "HMS-1MWP",
        rating: "1000 kWp (1 MWp)",
        outputKW: "~4,000 kWh / day",
        batteryBus: "11kV / 33kV HT Substation",
        dimensions: "90,000 sq. ft. / 3.5 Acres",
        weight: "84,000 kg Structure & Modules",
        efficiency: "22.8%"
      }
    ]
  }
];

