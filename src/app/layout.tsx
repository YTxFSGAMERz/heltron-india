import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "@/components/ClientLayout";
import JsonLdSchema from "@/components/JsonLdSchema";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.heltronindia.com"),
  title: {
    template: "%s | Heltron India - Industrial Batteries & Solar Energy Systems",
    default: "Heltron India | High-Performance Tubular Batteries, Inverters & Solar Solutions",
  },
  description:
    "Heltron Batteries India Pvt. Ltd. - India's leading power backup manufacturer. 150Ah & 200Ah Tall Tubular batteries with Hadi 100-bar spine matrix technology, pure sine wave inverters, and PM Surya Ghar solar rooftop systems. Nelamangala, Bengaluru.",
  keywords: [
    "Heltron batteries",
    "inverter battery Bangalore",
    "tall tubular battery 150Ah",
    "pure sine wave inverter",
    "PM Surya Ghar solar Karnataka",
    "Nelamangala battery factory",
    "CPCB EPR battery recycling",
    "commercial online UPS 3 phase",
  ],
  authors: [{ name: "Heltron India", url: "https://www.heltronindia.com" }],
  alternates: {
    canonical: "https://www.heltronindia.com",
  },
  openGraph: {
    title: "Heltron India | High-Performance Tubular Batteries, Inverters & Solar Solutions",
    description:
      "Heltron Batteries India Pvt. Ltd. - India's leading power backup manufacturer. 150Ah & 200Ah Tall Tubular batteries with Hadi 100-bar spine matrix technology, pure sine wave inverters, and PM Surya Ghar solar rooftop systems. Nelamangala, Bengaluru.",
    url: "https://www.heltronindia.com",
    siteName: "Heltron India",
    images: [
      {
        url: "/images/corporate/nelamangala-plant-aerial.jpg",
        width: 1200,
        height: 630,
        alt: "Heltron India Nelamangala Battery Manufacturing Facility",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Heltron India | High-Performance Tubular Batteries, Inverters & Solar Solutions",
    description:
      "Heltron Batteries India Pvt. Ltd. - India's leading power backup manufacturer. 150Ah & 200Ah Tall Tubular batteries with Hadi 100-bar spine matrix technology, pure sine wave inverters, and PM Surya Ghar solar rooftop systems. Nelamangala, Bengaluru.",
    images: ["/images/corporate/nelamangala-plant-aerial.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="antialiased selection:bg-heltron-red selection:text-white"
        suppressHydrationWarning
      >
        <JsonLdSchema />
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
