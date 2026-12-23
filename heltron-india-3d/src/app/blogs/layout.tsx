import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/blogs",
  "Guides and insights",
  "Read practical guides to home backup, tubular batteries, inverters and solar power.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
