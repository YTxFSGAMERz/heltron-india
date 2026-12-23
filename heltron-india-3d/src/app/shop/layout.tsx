import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/shop",
  "Shop by model",
  "Select a known Heltron model, set quantities and request a confirmed quote.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
