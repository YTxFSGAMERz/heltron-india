import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/compare",
  "Compare batteries and inverters",
  "Compare the capacity, voltage, warranty and price of up to three Heltron models.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
