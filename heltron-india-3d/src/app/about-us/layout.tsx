import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us & Nelamangala Plant Tour | Heltron India",
  description:
    "Learn about Heltron Batteries India Pvt. Ltd. Tour our automated Nelamangala manufacturing plant, German Hadi 100-bar spine casting lines & BIS accredited lab.",
  keywords: [
    "Heltron batteries Nelamangala factory",
    "battery manufacturer Bangalore KIADB",
    "Hadi 100 bar spine casting India",
    "Heltron Batteries India leadership",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/about-us",
  },
  openGraph: {
    title: "About Us & Nelamangala Plant Tour | Heltron India",
    description:
      "Learn about Heltron Batteries India Pvt. Ltd. Tour our automated Nelamangala manufacturing plant, German Hadi 100-bar spine casting lines & BIS accredited lab.",
    url: "https://www.heltronindia.com/about-us",
    images: ["/images/corporate/nelamangala-plant-aerial.jpg"],
  },
};

export default function AboutUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
