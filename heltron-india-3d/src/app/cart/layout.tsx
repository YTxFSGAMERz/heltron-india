import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/cart",
  "Your cart",
  "Review selected models and estimated costs.",
  true,
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
