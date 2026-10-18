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
    image: "/images/products/heltron-tubular-150.svg"
  },
  {
    id: "heltron-200ah-heavy-tubular",
    name: "Heltron 200Ah Heavy-Duty Tall Tubular Battery",
    sku: "HTB-200TT",
    slug: "heltron-200ah-heavy-tubular",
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
    badge: "HEAVY COMMERCIAL GRADE",
    featured: true,
    heroBenchmark: false,
    inStock: true,
    shortDescription: "Engineered for prolonged power outages in clinics, shops, corporate offices, and heavy residential loads.",
    keyFeatures: [
      "7.0+ Hours Backup on 365W load",
      "Extended 60-Month Warranty",
      "Thick tubular positive spine for 1800+ deep discharge cycles",
      "Designed for extreme Indian summer temperatures"
    ],
    specs: {
      "Technology": "Heavy-Duty Tall Tubular",
      "Nominal Voltage": "12 V",
      "Capacity @ C20": "200 Ah",
      "Energy Storage": "2400 Wh (2.4 kWh)",
      "Filled Weight": "64.0 kg",
      "Dimensions (L x W x H)": "505 x 190 x 440 mm"
    },
    image: "/images/products/heltron-tubular-200.svg"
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
    image: "/images/products/heltron-tubular-100.svg"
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
    image: "/images/products/heltron-solar-c10.svg"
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
    image: "/images/products/heltron-solar-kit.svg"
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
    image: "/images/products/heltron-inverter-1100.svg"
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
    image: "/images/products/heltron-ups-3500.svg"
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
    image: "/images/products/heltron-eride-120.svg"
  }
];
