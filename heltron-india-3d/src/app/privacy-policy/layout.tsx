import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Heltron India",
  description:
    "Privacy Policy for Heltron Batteries India Private Limited. Transparent policies on personal data protection, order processing, warranty records, and user privacy rights under Indian law.",
  alternates: {
    canonical: "https://www.heltronindia.com/privacy-policy",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
