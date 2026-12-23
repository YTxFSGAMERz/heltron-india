import { Policy } from "@/commerce/ui/Policy";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  return <Policy id="cancellation-and-returns" version={(await searchParams).v} />;
}
