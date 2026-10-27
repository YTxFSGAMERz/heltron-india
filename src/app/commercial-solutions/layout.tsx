import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Commercial & Industrial Power Solutions | Heltron India",
  description:
    "Industrial 3-phase online UPS systems, high-capacity tubular battery banks & commercial solar backup for hospitals, datacenters and manufacturing plants.",
  keywords: [
    "commercial online UPS 3 phase",
    "industrial battery bank Bangalore",
    "hospital power backup system",
    "datacenter UPS India",
    "factory power backup Peenya",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/commercial-solutions",
  },
  openGraph: {
    title: "Commercial & Industrial Power Solutions | Heltron India",
    description:
      "Industrial 3-phase online UPS systems, high-capacity tubular battery banks & commercial solar backup for hospitals, datacenters and manufacturing plants.",
    url: "https://www.heltronindia.com/commercial-solutions",
    images: ["/images/corporate/datacenter-ups-rack.jpg"],
  },
};

export default function CommercialSolutionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
