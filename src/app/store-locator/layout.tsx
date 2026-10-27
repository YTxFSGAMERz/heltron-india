import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Store & Authorized Dealer Locator | Heltron India",
  description:
    "Locate 120+ verified Heltron battery dealers, certified solar installers & service centers across Bengaluru, Mysuru, Hubballi & Karnataka. Same-day battery delivery.",
  keywords: [
    "Heltron battery dealer near me",
    "inverter battery shop Bangalore",
    "Heltron service center Karnataka",
    "battery replacement store near me",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/store-locator",
  },
  openGraph: {
    title: "Store & Authorized Dealer Locator | Heltron India",
    description:
      "Locate 120+ verified Heltron battery dealers, certified solar installers & service centers across Bengaluru, Mysuru, Hubballi & Karnataka. Same-day battery delivery.",
    url: "https://www.heltronindia.com/store-locator",
  },
};

export default function StoreLocatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
