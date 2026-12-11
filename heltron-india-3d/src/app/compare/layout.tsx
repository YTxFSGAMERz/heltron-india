import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare Battery & Inverter Models | Heltron India",
  description:
    "Compare technical specifications, backup hours, cycle life, weights and pricing across Heltron tall tubular batteries (150Ah, 200Ah, 220Ah) and pure sine inverters.",
  keywords: [
    "compare 150Ah vs 200Ah tubular battery",
    "Heltron battery specifications comparison",
    "inverter battery comparison table",
    "inverter price and specs comparison",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/compare",
  },
  openGraph: {
    title: "Compare Battery & Inverter Models | Heltron India",
    description:
      "Compare technical specifications, backup hours, cycle life, weights and pricing across Heltron tall tubular batteries (150Ah, 200Ah, 220Ah) and pure sine inverters.",
    url: "https://www.heltronindia.com/compare",
  },
};

export default function CompareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
