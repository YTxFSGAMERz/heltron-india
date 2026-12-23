import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/order-confirmation",
  "Order status",
  "View your saved Heltron order.",
  true,
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
