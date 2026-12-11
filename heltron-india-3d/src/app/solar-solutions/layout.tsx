import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PM Surya Ghar Solar Rooftop Systems | Heltron India",
  description:
    "Explore Heltron PM Surya Ghar rooftop solar systems, hybrid inverters & C10 solar tubular batteries. Get up to ₹78,000 central DBT subsidy in Karnataka.",
  keywords: [
    "PM Surya Ghar solar Karnataka",
    "rooftop solar system Bangalore",
    "solar tubular battery C10",
    "hybrid solar inverter India",
    "BESCOM solar net metering",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/solar-solutions",
  },
  openGraph: {
    title: "PM Surya Ghar Solar Rooftop Systems | Heltron India",
    description:
      "Explore Heltron PM Surya Ghar rooftop solar systems, hybrid inverters & C10 solar tubular batteries. Get up to ₹78,000 central DBT subsidy in Karnataka.",
    url: "https://www.heltronindia.com/solar-solutions",
    images: ["/images/corporate/solar-rooftop-residential.jpg"],
  },
};

export default function SolarSolutionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
