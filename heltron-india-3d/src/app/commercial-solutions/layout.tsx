import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/commercial-solutions",
  "Commercial power systems",
  "Compare enterprise UPS, battery bank and commercial solar models. Request an engineering quotation.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
