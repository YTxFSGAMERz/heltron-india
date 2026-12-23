import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/admin",
  "Heltron operations",
  "Sign in with your staff account.",
  true,
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
