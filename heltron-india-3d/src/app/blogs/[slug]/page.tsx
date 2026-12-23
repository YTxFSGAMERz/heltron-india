import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { brand } from "@/config/brand.config";
import { publicContent, liveProducts } from "@/commerce/server/catalogue";
import { guides, resources, associated } from "@/commerce/reading";
import { price } from "@/commerce/model";
import { metadataFor } from "@/commerce/meta";
import { Crumbs, Go, Label, ProductPhoto } from "@/commerce/ui/Parts";
import { Body, EditorialImage } from "@/commerce/ui/EditorialParts";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string; topic?: string }> };
async function get(slug: string) {
  return guides(await publicContent()).find((x) => x.id === slug);
}
export async function generateMetadata({ params }: Props) {
  const e = await get((await params).slug);
  return e
    ? metadataFor("/blogs/" + e.id, e.title, e.summary, false, e.image || undefined)
    : { title: "Guide unavailable", robots: { index: false } };
}
export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params,
    e = await get(slug);
  if (!e) notFound();
  const search = await searchParams,
    query = new URLSearchParams();
  for (const key of ["q", "topic"] as const)
    if (typeof search[key] === "string") query.set(key, search[key].slice(0, 100));
  const index = "/blogs" + (query.size ? "?" + query.toString() : "");
  const related = (await liveProducts()).find(
    (p) => p.sku === associated[e.id] || e.link === "/products/" + p.slug,
  );
  const source = Object.hasOwn(resources, e.id) ? resources[e.id] : null;
  const author = e.author || "Heltron editorial team";
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: e.title,
    description: e.summary,
    author: { "@type": "Organization", name: author },
    dateModified: e.effective,
    mainEntityOfPage: brand.origin + "/blogs/" + e.id,
    image: brand.origin + (e.image || brand.logo),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <Crumbs name={e.topic || "Article"} parent={["Guides", index]} />
      <article className="ht-wrap ht-system ht-reading">
        <header className="ht-stack">
          <Label>{e.topic || "Heltron guide"}</Label>
          <h1>{e.title}</h1>
          <p>{e.summary}</p>
          <small>
            {author} · Updated <time dateTime={e.effective}>{e.effective}</time> ·{" "}
            {Math.max(1, Math.ceil(e.body.split(/\s+/).length / 180))} min read
          </small>
        </header>
        {e.image && <EditorialImage src={e.image} priority />}
        <div className="ht-reading-grid">
          <div className="ht-stack">
            <Body text={e.body} />
            {source && (
              <a href={source[1]} className="ht-link" target="_blank" rel="noopener noreferrer">
                {source[0]} <ArrowUpRight />
              </a>
            )}
            {e.link && (
              <div>
                <Go href={e.link} kind="black">
                  Explore{" "}
                  {e.link.includes("calculator")
                    ? "the calculator"
                    : e.link.includes("support")
                      ? "support"
                      : "the range"}
                </Go>
              </div>
            )}
            <Link href={index} className="ht-link">
              <ArrowLeft />
              All guides
            </Link>
          </div>
          {related && (
            <aside className="ht-story-product">
              <ProductPhoto p={related} />
              <div className="ht-stack">
                <Label>{related.sku}</Label>
                <h2>{related.name}</h2>
                <p>{related.warranty}</p>
                <b>{price(related.sellingPrice)} estimate</b>
                <Go href={"/products/" + related.slug} kind="small">
                  View model
                </Go>
              </div>
            </aside>
          )}
        </div>
      </article>
    </>
  );
}
