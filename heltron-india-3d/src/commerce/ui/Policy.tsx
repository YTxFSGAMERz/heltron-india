import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { policies, type PolicyId } from "../policies";
import { liveProducts, entry, type Entry } from "../server/catalogue";
import { configured } from "../server/firebase";
import { doc } from "../server/records";
import { Crumbs, Label, Go } from "./Parts";
import { Print } from "./Print";
import { Body } from "./EditorialParts";
const actions: Record<PolicyId, [string, string]> = {
  "terms-and-conditions": ["Ask about an offer", "/contact-us"],
  "privacy-policy": ["Send a privacy enquiry", "/contact-us?type=privacy"],
  "warranty-policy": ["Register or claim", "/support?type=warranty"],
  "cancellation-and-returns": ["Open order tracking", "/track"],
};
export async function Policy({ id, version }: { id: PolicyId; version?: string }) {
  const current = await entry(id);
  const base = policies.find((e) => e.id === id)!;
  let p: Entry = current?.type === "policy" ? current : base;
  const earlier = version !== undefined && String(p.version) !== version;
  if (earlier) {
    if (version === "0") p = base;
    else {
      if (!version || !/^\d{1,8}$/.test(version) || !configured()) notFound();
      const historical = (await doc("content", id).collection("history").doc(version).get()).get(
        "value",
      ) as Entry | undefined;
      if (!historical?.published || historical.type !== "policy") notFound();
      p = historical;
    }
  }
  const [title, url] = actions[id];
  return (
    <>
      <Crumbs name={p.title} />
      <div className="ht-wrap ht-system ht-policy">
        <header className="ht-heading">
          <div>
            <Label>Heltron India · Policies</Label>
            <h1 className="ht-display">{p.title}</h1>
          </div>
          <Print />
        </header>
        <div className="ht-policy-grid">
          <article className="ht-stack">
            <div className="ht-policy-info">
              <b>
                {p.version
                  ? "Version " + p.version + " · Effective " + p.effective
                  : "Draft for review · " + p.effective}
              </b>
              {earlier && (
                <Link href={"/" + id} className="ht-link">
                  Read current version <ArrowRight />
                </Link>
              )}
              {!p.version && (
                <small>Confirm the applicable terms with Heltron before relying on this draft.</small>
              )}
            </div>
            <p>{p.summary}</p>
            <Body text={p.body} />
            {id === "warranty-policy" && (
              <section className="ht-stack">
                <h2>Current model coverage</h2>
                <div>
                  {(await liveProducts()).map((v) => (
                    <Link key={v.id} href={"/products/" + v.slug} className="ht-policy-row">
                      <div>
                        <b>{v.sku}</b>
                        <small>{v.capacity}</small>
                      </div>
                      <span>{v.warranty}</span>
                      <ArrowRight />
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <div className="ht-actions">
              <Go href={url}>{title}</Go>
              {id === "privacy-policy" && (
                <Go kind="outline" href="/blogs#newsletter">
                  Email settings
                </Go>
              )}
            </div>
          </article>
          <aside>
            <Label>Related policies</Label>
            <nav aria-label="Policies">
              {policies.map((e) => (
                <Link key={e.id} href={"/" + e.id} aria-current={id === e.id ? "page" : undefined}>
                  {e.title}
                  <ArrowRight />
                </Link>
              ))}
            </nav>
            <p>Call Heltron for help</p>
            <a className="ht-link" href="tel:+917975319194">
              +91 79753 19194
            </a>
          </aside>
        </div>
      </div>
    </>
  );
}
