import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/terms-and-conditions",
  "Terms and conditions",
  "Understand estimates, offer confirmation, payment, delivery and dispute review.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
