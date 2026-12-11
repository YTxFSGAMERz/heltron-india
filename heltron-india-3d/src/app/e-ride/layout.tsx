import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "E-Ride Electric Rickshaw Traction Batteries | Heltron India",
  description:
    "High-mileage deep cycle traction batteries for electric rickshaws (e-rickshaws) and light utility commercial EVs. Heavy-duty tubular plates with high mileage per charge.",
  keywords: [
    "e-rickshaw battery price Bangalore",
    "electric vehicle traction battery",
    "Heltron E-Ride 120Ah battery",
    "commercial e-rickshaw battery warranty",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/e-ride",
  },
  openGraph: {
    title: "E-Ride Electric Rickshaw Traction Batteries | Heltron India",
    description:
      "High-mileage deep cycle traction batteries for electric rickshaws (e-rickshaws) and light utility commercial EVs. Heavy-duty tubular plates with high mileage per charge.",
    url: "https://www.heltronindia.com/e-ride",
    images: ["/images/products/heltron-eride-120.jpg"],
  },
};

export default function ERideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
