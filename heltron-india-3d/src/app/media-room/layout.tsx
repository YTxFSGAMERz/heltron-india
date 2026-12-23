import { metadataFor } from "@/commerce/meta";
export const metadata = metadataFor(
  "/media-room",
  "Media room",
  "Heltron press information, brand downloads and interview requests.",
);
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
