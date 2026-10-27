import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop Batteries, Inverters & Solar | Heltron India Direct",
  description:
    "Buy factory-direct tall tubular batteries, pure sine wave inverters and solar rooftop kits at up to 50% off MRP with instant old battery scrap exchange rebate.",
  keywords: [
    "buy inverter battery online India",
    "Heltron factory direct shop",
    "150Ah battery price online",
    "scrap battery trade in discount",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/shop",
  },
  openGraph: {
    title: "Shop Batteries, Inverters & Solar | Heltron India Direct",
    description:
      "Buy factory-direct tall tubular batteries, pure sine wave inverters and solar rooftop kits at up to 50% off MRP with instant old battery scrap exchange rebate.",
    url: "https://www.heltronindia.com/shop",
  },
};

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
