export interface MediaAsset {
  src: string;
  alt: string;
  caption: string;
}

export const CORPORATE_MEDIA: Record<string, MediaAsset> = {
  factoryAutomatedLine: {
    src: "/images/corporate/nelamangala-automated-assembly.jpg",
    alt: "Heltron Automated Battery Assembly Line at KIADB Nelamangala",
    caption: "State-of-the-art robotic assembly and acid filling station in Nelamangala, Bengaluru.",
  },
  factorySpineCasting: {
    src: "/images/technology/heltron-hadi-spine-cutaway.jpg",
    alt: "Hadi High-Pressure 100-Bar Spine Casting Machine",
    caption: "High-pressure spine casting for void-free positive tubular spines.",
  },
  factoryCleanroom: {
    src: "/images/corporate/nelamangala-automated-assembly.jpg",
    alt: "Heltron High-Tech Cleanroom and Advanced Cell Assembly",
    caption: "Controlled environmental cleanroom facility for high-reliability energy storage production.",
  },
  solarCommercial: {
    src: "/images/corporate/heltron-commercial-ups-room.jpg",
    alt: "Heltron Commercial UPS and Battery Bank Installation",
    caption: "500kVA Commercial UPS battery bank for mission-critical uninterrupted power.",
  },
  solarResidential: {
    src: "/images/corporate/nelamangala-automated-assembly.jpg",
    alt: "Nelamangala Quality Testing Facility",
    caption: "High-capacity automated testing line for tall tubular residential inverter batteries.",
  },
  homeLivingRoom: {
    src: "/images/products/heltron-inverter-1100.jpg",
    alt: "Heltron Pure Sine Wave Inverter and Tall Tubular Battery Setup",
    caption: "Clean, silent, aesthetic power backup for luxury domestic living.",
  },
  dataCenterUps: {
    src: "/images/corporate/heltron-commercial-ups-room.jpg",
    alt: "Heltron High-Capacity Online UPS for Mission-Critical Facilities",
    caption: "Zero-transfer-time online UPS systems powering critical data center loads.",
  },
  qualityTesting: {
    src: "/images/corporate/nelamangala-automated-assembly.jpg",
    alt: "Heltron Electrochemical QA Testing & Certification Lab",
    caption: "ISO 9001:2015 & BIS IS 13369 quality assurance benchmarking.",
  },
  plantAerial: {
    src: "/images/corporate/nelamangala-plant-aerial.jpg",
    alt: "Heltron 150,000 sq.ft Manufacturing Plant, Nelamangala",
    caption: "Our 2.4-million annual battery capacity plant in KIADB Industrial Area.",
  },
  recyclingFacility: {
    src: "/images/corporate/recycling-lead-facility.jpg",
    alt: "Heltron CPCB Authorized Lead Recycling & Smelting Center",
    caption: "Zero-landfill closed-loop hydrometallurgical lead recycling facility.",
  },
};
