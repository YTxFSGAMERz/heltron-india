import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/account",
  "My account",
  "Review orders, warranties and service requests.",
  true,
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
