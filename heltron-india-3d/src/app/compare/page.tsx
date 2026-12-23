import { Compare } from "@/commerce/ui/Catalogue";
import { liveProducts } from "@/commerce/server/catalogue";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Compare products={await liveProducts()} />;
}
