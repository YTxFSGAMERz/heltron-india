import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms and Conditions of Service & Sale | Heltron India",
  description:
    "Official terms and conditions governing e-commerce purchases, doorstep battery installation, scrap buyback collection, warranties, and platform usage with Heltron Batteries India.",
  alternates: {
    canonical: "https://www.heltronindia.com/terms-and-conditions",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsAndConditionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
