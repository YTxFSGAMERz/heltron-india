import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us & Nelamangala Plant | Heltron India",
  description:
    "Contact Heltron Batteries India Pvt. Ltd. Corporate office at JP Nagar Bengaluru and manufacturing plant at KIADB Industrial Area, Nelamangala. Call: +91 79753 19194.",
  keywords: [
    "Heltron India contact number",
    "Heltron Nelamangala factory address",
    "Heltron Bangalore office JP Nagar",
    "Heltron customer care email",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/contact-us",
  },
  openGraph: {
    title: "Contact Us & Nelamangala Plant | Heltron India",
    description:
      "Contact Heltron Batteries India Pvt. Ltd. Corporate office at JP Nagar Bengaluru and manufacturing plant at KIADB Industrial Area, Nelamangala. Call: +91 79753 19194.",
    url: "https://www.heltronindia.com/contact-us",
    images: ["/images/corporate/nelamangala-plant-aerial.jpg"],
  },
};

export default function ContactUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
