import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer Support & Service Requests | Heltron India",
  description:
    "Get prompt technical support, book a technician visit, check service ticket status or reach Heltron toll-free customer helpline: +91 79753 19194.",
  keywords: [
    "Heltron customer care number",
    "battery technician visit Bangalore",
    "inverter repair service near me",
    "Heltron battery warranty claim helpline",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/support",
  },
  openGraph: {
    title: "Customer Support & Service Requests | Heltron India",
    description:
      "Get prompt technical support, book a technician visit, check service ticket status or reach Heltron toll-free customer helpline: +91 79753 19194.",
    url: "https://www.heltronindia.com/support",
  },
};

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
