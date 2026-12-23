import { Browse } from "@/commerce/ui/Catalogue";
import { liveProducts } from "@/commerce/server/catalogue";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Browse products={await liveProducts()} shop />;
}
