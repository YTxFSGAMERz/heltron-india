import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Knowledge Hub & Battery Engineering Guides | Heltron India",
  description:
    "Engineering insights, battery maintenance guides, PM Surya Ghar subsidy procedures and electrochemical technical whitepapers authored by Heltron R&D experts.",
  keywords: [
    "inverter battery maintenance blog",
    "PM Surya Ghar scheme guide",
    "solar battery engineering tips",
    "Heltron knowledge hub",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/blogs",
  },
  openGraph: {
    title: "Knowledge Hub & Battery Engineering Guides | Heltron India",
    description:
      "Engineering insights, battery maintenance guides, PM Surya Ghar subsidy procedures and electrochemical technical whitepapers authored by Heltron R&D experts.",
    url: "https://www.heltronindia.com/blogs",
  },
};

export default function BlogsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
