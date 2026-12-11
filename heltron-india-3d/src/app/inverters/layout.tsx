import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pure Sine Wave Inverters & Home UPS | Heltron India",
  description:
    "Heavy-duty pure sine wave inverters and tall tubular batteries engineered for Indian power cuts. Smart 3-stage charging, zero humming noise & fast recharge.",
  keywords: [
    "pure sine wave inverter Bangalore",
    "home inverter battery combo",
    "Heltron 1100VA inverter",
    "heavy duty UPS for home",
    "best inverter for electronics",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/inverters",
  },
  openGraph: {
    title: "Pure Sine Wave Inverters & Home UPS | Heltron India",
    description:
      "Heavy-duty pure sine wave inverters and tall tubular batteries engineered for Indian power cuts. Smart 3-stage charging, zero humming noise & fast recharge.",
    url: "https://www.heltronindia.com/inverters",
    images: ["/images/corporate/home-inverter-livingroom.jpg"],
  },
};

export default function InvertersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
