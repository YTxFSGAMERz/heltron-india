import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/store-locator",
  "Store and service locator",
  "Find Heltron sales and service locations by city and PIN, or request a local contact.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
