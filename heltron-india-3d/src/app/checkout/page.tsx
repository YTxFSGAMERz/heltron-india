import { BasketPage } from "@/commerce/ui/Buy";
import { liveProducts } from "@/commerce/server/catalogue";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <BasketPage products={await liveProducts()} checkout />;
}
