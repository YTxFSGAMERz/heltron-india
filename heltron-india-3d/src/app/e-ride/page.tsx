import { Mobility } from "@/commerce/ui/Systems";
import { liveProducts } from "@/commerce/server/catalogue";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Mobility products={await liveProducts()} />;
}
