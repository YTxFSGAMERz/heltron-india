import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/track",
  "Track an order",
  "Open your private Heltron order link.",
  true,
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
