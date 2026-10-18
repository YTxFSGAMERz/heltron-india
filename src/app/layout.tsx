import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "@/components/ClientLayout";

export const metadata: Metadata = {
  title: "Heltron India | Powerful Energy Forever ⚡ | Heavy-Duty Tubular & Solar Batteries",
  description:
    "India's premier heavy-duty inverter battery and rooftop solar manufacturer. Explore Heltron 150Ah tall tubular batteries, 5-hour backup calculations, and PM Surya Ghar solar packages.",
  keywords: [
    "Heltron Batteries",
    "Heltron India",
    "Tubular Battery 150Ah",
    "Solar Batteries C10",
    "Inverter Load Calculator",
    "Bengaluru Battery Manufacturer",
    "HeltronCare",
  ],
  authors: [{ name: "Heltron India", url: "https://heltronindia.com" }],
  openGraph: {
    title: "Heltron India | Powerful Energy Forever ⚡",
    description: "High-durability tubular batteries, solar systems, and pure sine wave inverters.",
    siteName: "Heltron India",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-heltron-red selection:text-white">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
