import { Recycling } from "@/commerce/ui/Company";
import { publicContent } from "@/commerce/server/catalogue";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Recycling content={await publicContent()} />;
}
