import { Support } from "@/commerce/ui/Help";
import { liveProducts, publicContent } from "@/commerce/server/catalogue";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Support products={await liveProducts()} content={await publicContent()} />;
}
