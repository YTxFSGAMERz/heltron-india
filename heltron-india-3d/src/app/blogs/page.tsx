import { publicContent } from "@/commerce/server/catalogue";
import { guides } from "@/commerce/reading";
import { Journal } from "@/commerce/ui/Journal";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Journal stories={guides(await publicContent())} />;
}
