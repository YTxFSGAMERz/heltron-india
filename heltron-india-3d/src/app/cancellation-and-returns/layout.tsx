import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cancellation, Returns and Refund Policy | Heltron India",
  description:
    "Transparent cancellation and return policies for Heltron Batteries India. 7-day hassle-free replacement for transit damage, instant order cancellation, and doorstep scrap exchange terms.",
  alternates: {
    canonical: "https://www.heltronindia.com/cancellation-and-returns",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CancellationAndReturnsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
