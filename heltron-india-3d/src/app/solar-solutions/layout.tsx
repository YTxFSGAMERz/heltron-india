import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/solar-solutions",
  "Solar power",
  "Choose between a replacement solar battery and a complete rooftop installation.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
