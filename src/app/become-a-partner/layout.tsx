import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Become a Partner & Franchise Dealer | Heltron India",
  description:
    "Join Heltron India's high-margin distributor and franchise dealer network. Direct factory supply, marketing collateral support, and attractive regional territories.",
  keywords: [
    "inverter battery dealership Karnataka",
    "solar franchise opportunity India",
    "Heltron battery distributor registration",
    "battery dealership profit margin",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/become-a-partner",
  },
  openGraph: {
    title: "Become a Partner & Franchise Dealer | Heltron India",
    description:
      "Join Heltron India's high-margin distributor and franchise dealer network. Direct factory supply, marketing collateral support, and attractive regional territories.",
    url: "https://www.heltronindia.com/become-a-partner",
  },
};

export default function BecomeAPartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
