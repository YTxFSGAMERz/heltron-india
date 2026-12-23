import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/privacy-policy",
  "Privacy policy",
  "How Heltron handles order, account, application and service data.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
