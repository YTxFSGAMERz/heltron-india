export interface MediaAsset {
  src: string;
  alt: string;
  caption: string;
}

export const CORPORATE_MEDIA: Record<string, MediaAsset> = {
  factoryAutomatedLine: {
    src: "/images/corporate/factory-automated-line.jpg",
    alt: "Heltron Automated Battery Assembly Line at KIADB Nelamangala",
    caption: "State-of-the-art robotic assembly and acid filling station in Nelamangala, Bengaluru.",
  },
  factorySpineCasting: {
    src: "/images/corporate/factory-spine-casting.jpg",
    alt: "Hadi High-Pressure 100-Bar Spine Casting Machine",
    caption: "High-pressure spine casting for void-free positive tubular spines.",
  },
  factoryCleanroom: {
    src: "/images/corporate/factory-cleanroom.jpg",
    alt: "Heltron High-Tech Cleanroom and Advanced Cell Assembly",
    caption: "Controlled environmental cleanroom facility for high-reliability energy storage production.",
  },
  solarCommercial: {
    src: "/images/corporate/solar-rooftop-commercial.jpg",
    alt: "Heltron Commercial Solar Rooftop Installation",
    caption: "500kWp Commercial rooftop solar array with net metering.",
  },
  solarResidential: {
    src: "/images/corporate/solar-rooftop-residential.jpg",
    alt: "PM Surya Ghar Residential Rooftop Installation",
    caption: "High-efficiency bifacial mono-PERC residential solar installation.",
  },
  homeLivingRoom: {
    src: "/images/corporate/home-inverter-livingroom.jpg",
    alt: "Modern Indian Home Powered by Heltron Pure Sine Wave Inverter",
    caption: "Clean, silent, aesthetic power backup for luxury domestic living.",
  },
  dataCenterUps: {
    src: "/images/corporate/datacenter-ups-rack.jpg",
    alt: "Heltron High-Capacity Online UPS for Mission-Critical Facilities",
    caption: "Zero-transfer-time online UPS systems powering critical data center loads.",
  },
  qualityTesting: {
    src: "/images/corporate/engineer-quality-testing.jpg",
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
