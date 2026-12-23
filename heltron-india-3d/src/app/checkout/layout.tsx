import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/checkout",
  "Review your request",
  "Save an order request for Heltron confirmation.",
  true,
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
