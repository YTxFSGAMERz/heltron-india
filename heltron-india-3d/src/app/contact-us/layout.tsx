import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/contact-us",
  "Contact Heltron",
  "Get help with a model, order, account or business enquiry.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
