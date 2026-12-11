import type { Metadata } from "next";
import HomeFinder from "@/components/finder/HomeFinder";

export const metadata: Metadata = {
  title: { absolute: "Heltron India | Home Battery Finder" },
  description:
    "Switch on the appliances in a 3D home, plan your backup and explore a Heltron tubular battery.",
  openGraph: {
    title: "Heltron Home Battery Finder",
    description:
      "Find a starting battery size for the appliances you want to keep running.",
    images: ["/finder/living-room.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Heltron Home Battery Finder",
    images: ["/finder/living-room.webp"],
  },
};
export default function Home() {
  return <HomeFinder />;
}
