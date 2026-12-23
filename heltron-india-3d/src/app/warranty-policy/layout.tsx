import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/warranty-policy",
  "Warranty policy",
  "Check warranty details for each model and learn how to make a claim.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
