import { Policy } from "@/commerce/ui/Policy";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  return <Policy id="terms-and-conditions" version={(await searchParams).v} />;
}
