import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Online Battery Store India | Buy Tall Tubular Batteries & Inverters - Heltron",
  description:
    "India's #1 factory-direct online battery store. Buy 150Ah, 200Ah & 220Ah tall tubular batteries, pure sine wave inverters & solar kits with ₹2,000 scrap exchange rebate & 24h doorstep installation.",
  keywords: [
    "online battery store India",
    "buy inverter battery online",
    "tall tubular battery price Bangalore",
    "Heltron 150Ah battery",
    "200Ah heavy duty battery",
    "220Ah jumbo tubular battery",
    "battery scrap exchange online",
    "factory direct battery price",
    "inverter battery shop near me",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/products",
  },
  openGraph: {
    title: "Online Battery Store India | Buy Tall Tubular Batteries & Inverters - Heltron",
    description:
      "India's #1 factory-direct online battery store. 150Ah & 200Ah Tall Tubular batteries with Hadi 100-bar spine matrix technology, ₹2,000 scrap exchange rebate & 24h doorstep delivery.",
    url: "https://www.heltronindia.com/products",
    siteName: "Heltron India",
    images: [
      {
        url: "/images/brand/heltron-banner-150ah.jpg",
        width: 1200,
        height: 630,
        alt: "Heltron Online Battery Store India",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Online Battery Store India | Heltron",
    description:
      "India's #1 factory-direct online battery store. Buy 150Ah, 200Ah & 220Ah tall tubular batteries with instant doorstep scrap exchange.",
    images: ["/images/brand/heltron-banner-150ah.jpg"],
  },
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
