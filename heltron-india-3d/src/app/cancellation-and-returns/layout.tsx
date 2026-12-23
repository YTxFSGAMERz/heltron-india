import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/cancellation-and-returns",
  "Cancellations and returns",
  "Request a change, inspection, cancellation or return. Track verified refunds.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
