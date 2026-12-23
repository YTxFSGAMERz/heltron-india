import { Partner } from "@/commerce/ui/Help";
import { publicContent } from "@/commerce/server/catalogue";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Partner content={await publicContent()} />;
}
