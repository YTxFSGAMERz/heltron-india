import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers at Heltron India | Engineering, Sales & Manufacturing Jobs",
  description:
    "Join Heltron Batteries India Pvt. Ltd. Explore career opportunities in battery manufacturing, renewable energy R&D, electrical engineering, field service, and corporate sales in Bengaluru & Karnataka.",
  keywords: [
    "Heltron careers",
    "battery manufacturing jobs Bangalore",
    "solar engineer jobs Karnataka",
    "electrical engineering jobs Nelamangala",
    "power electronics careers India",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/careers",
  },
  openGraph: {
    title: "Careers at Heltron India | Power Your Career in Clean Energy",
    description:
      "Join Heltron Batteries India Pvt. Ltd. Explore career opportunities in battery manufacturing, renewable energy R&D, and corporate sales.",
    url: "https://www.heltronindia.com/careers",
    images: ["/images/corporate/nelamangala-automated-assembly.jpg"],
  },
};

export default function CareersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
