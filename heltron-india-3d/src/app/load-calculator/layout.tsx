import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/load-calculator",
  "Home backup calculator",
  "Estimate your running load, battery bank and inverter size from your own appliances.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
