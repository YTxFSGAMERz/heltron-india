import { Planner } from "@/commerce/ui/Planner";
import { liveProducts } from "@/commerce/server/catalogue";
export const dynamic = "force-dynamic";
export default async function Page() {
  return <Planner products={await liveProducts()} />;
}
