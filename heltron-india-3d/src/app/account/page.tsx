import { Account } from "@/commerce/ui/Account";
export const dynamic = "force-dynamic";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  return <Account fromCheckout={(await searchParams).from === "checkout"} />;
}
