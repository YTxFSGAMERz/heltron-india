import { notFound } from "next/navigation";
import { areas, type Area } from "@/commerce/model";
import { Admin } from "@/commerce/ui/Admin";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ area?: string[] }> }) {
  const { area = [] } = await params,
    key = area[0] || "daily";
  if (area.length > 1 || !Object.hasOwn(areas, key)) notFound();
  return <Admin key={key} area={key as Area} />;
}
