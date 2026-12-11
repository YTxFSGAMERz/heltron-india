import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sustainability & CPCB EPR Compliance | Heltron India",
  description:
    "Heltron India's closed-loop lead recycling and Extended Producer Responsibility (EPR) protocol certified under Central Pollution Control Board (CPCB) BWMR 2022.",
  keywords: [
    "CPCB EPR battery recycling",
    "lead acid battery recycling Bangalore",
    "sustainable battery manufacturing India",
    "BWMR 2022 compliance Heltron",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/sustainability-and-epr",
  },
  openGraph: {
    title: "Sustainability & CPCB EPR Compliance | Heltron India",
    description:
      "Heltron India's closed-loop lead recycling and Extended Producer Responsibility (EPR) protocol certified under Central Pollution Control Board (CPCB) BWMR 2022.",
    url: "https://www.heltronindia.com/sustainability-and-epr",
    images: ["/images/corporate/recycling-lead-facility.jpg"],
  },
};

export default function SustainabilityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
