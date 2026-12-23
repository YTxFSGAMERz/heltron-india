import { notFound } from "next/navigation";
import { liveProducts } from "@/commerce/server/catalogue";
import { ProductDetail } from "@/commerce/ui/Buy";
import { metadataFor } from "@/commerce/meta";
import { brand } from "@/config/brand.config";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ qty?: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params,
    p = (await liveProducts()).find((x) => x.slug === slug);
  return p
    ? metadataFor("/products/" + p.slug, p.name, p.shortDescription, false, p.image)
    : { title: "Model unavailable", robots: { index: false } };
}
export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params,
    products = await liveProducts(),
    p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const qty = Math.min(999, Math.max(1, Math.trunc(Number((await searchParams).qty)) || 1));
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    brand: { "@type": "Brand", name: "Heltron" },
    description: p.shortDescription,
    image: brand.origin + p.image,
    url: brand.origin + "/products/" + p.slug,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <ProductDetail p={p} products={products} qty={qty} />
    </>
  );
}
