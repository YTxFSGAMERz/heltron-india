import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Warranty Policy & Digital Registration | Heltron India",
  description:
    "Official 48-to-60 month warranty policy, free doorstep replacement terms & instant digital QR warranty registration for Heltron tubular batteries and inverters.",
  keywords: [
    "Heltron battery warranty policy",
    "register battery warranty online",
    "tubular battery pro rata warranty terms",
    "doorstep battery warranty claim",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/warranty-policy",
  },
  openGraph: {
    title: "Warranty Policy & Digital Registration | Heltron India",
    description:
      "Official 48-to-60 month warranty policy, free doorstep replacement terms & instant digital QR warranty registration for Heltron tubular batteries and inverters.",
    url: "https://www.heltronindia.com/warranty-policy",
  },
};

export default function WarrantyPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
