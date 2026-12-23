import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/inverters",
  "Inverters and UPS",
  "Compare inverter loads and choose a compatible battery bank for home or business.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
