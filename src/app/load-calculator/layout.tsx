import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inverter & Battery Load Calculator | Heltron India",
  description:
    "Calculate your exact household or commercial power backup requirements. Interactive 29-appliance simulator estimates runtime, required battery Ah & inverter VA.",
  keywords: [
    "inverter load calculator India",
    "battery backup hours calculator",
    "calculate inverter VA for home",
    "150Ah vs 200Ah battery backup time",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/load-calculator",
  },
  openGraph: {
    title: "Inverter & Battery Load Calculator | Heltron India",
    description:
      "Calculate your exact household or commercial power backup requirements. Interactive 29-appliance simulator estimates runtime, required battery Ah & inverter VA.",
    url: "https://www.heltronindia.com/load-calculator",
  },
};

export default function LoadCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
