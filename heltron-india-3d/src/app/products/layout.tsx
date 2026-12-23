import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/products",
  "Products",
  "Explore Heltron batteries, inverters, solar systems and E-Ride traction batteries. Compare ratings, estimates and warranties.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
