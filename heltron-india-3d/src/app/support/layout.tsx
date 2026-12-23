import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/support",
  "Support and warranty",
  "Register a battery, request service and review order and service history.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
