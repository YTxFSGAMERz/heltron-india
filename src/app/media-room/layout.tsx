import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Media Room, Press Releases & Brand Assets | Heltron India",
  description:
    "Official media center of Heltron Batteries India Pvt. Ltd. Access press releases, corporate announcements, high-resolution media kits, factory photography, and brand news.",
  keywords: [
    "Heltron news",
    "Heltron press release",
    "battery manufacturer news Bangalore",
    "Heltron media kit",
    "clean energy announcements India",
  ],
  alternates: {
    canonical: "https://www.heltronindia.com/media-room",
  },
  openGraph: {
    title: "Media Room & Press Releases | Heltron India",
    description:
      "Official press releases, media assets, factory milestones, and clean energy news from Heltron Batteries India.",
    url: "https://www.heltronindia.com/media-room",
    images: ["/images/corporate/nelamangala-plant-aerial.jpg"],
  },
};

export default function MediaRoomLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
