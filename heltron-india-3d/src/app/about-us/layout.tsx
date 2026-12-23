import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/about-us",
  "About Heltron",
  "Explore Heltron power systems and request a visit with the team in Karnataka.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
