import { Account } from "@/commerce/ui/Account";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <Account id={(await params).id} />;
}
