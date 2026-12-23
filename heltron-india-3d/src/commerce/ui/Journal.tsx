"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Mail, Search } from "lucide-react";
import { fields, send, useAction } from "./http";
import type { Entry } from "../server/catalogue";
import { Crumbs, Field, Label, Submit, Notice } from "./Parts";
import { EditorialImage } from "./EditorialParts";

function Newsletter() {
  const [mode, choose] = useState(false),
    [done, set] = useState(false);
  const action = useAction();
  return (
    <section className="ht-band" id="newsletter">
      <div className="ht-wrap ht-split">
        <div className="ht-stack">
          <Mail />
          <h2>{mode ? "Stop guide emails" : "New guides by email"}</h2>
          <p>
            {mode
              ? "Enter your subscription address to withdraw consent for future guide emails."
              : "Sign up for practical guides on batteries, backup and solar."}
          </p>
        </div>
        <div className="ht-stack">
          <form
            className="ht-stack"
            key={String(mode)}
            onSubmit={(e) => {
              e.preventDefault();
              const { email } = fields(e.currentTarget);
              set(false);
              action.run(
                async (key) => {
                  await send("/subscriptions" + (mode ? "/withdraw" : ""), { email, consent: true }, key);
                  set(true);
                },
                [email, mode],
              );
            }}
          >
            <Field label="Email address">
              <input type="email" name="email" autoComplete="email" maxLength={254} required />
            </Field>
            <label className="ht-check">
              <input type="checkbox" required />
              <span>
                {mode
                  ? "This is my email address. Remove it from future guide emails."
                  : "I agree to receive Heltron guides by email. I can unsubscribe at any time."}{" "}
                <Link href="/privacy-policy" className="ht-inline-link">
                  Privacy policy
                </Link>
              </span>
            </label>
            <Notice error>{action.error}</Notice>
            {done && <Notice>{mode ? "Unsubscribe request saved." : "Subscription request saved."}</Notice>}
            <Submit pending={action.pending}>{mode ? "Unsubscribe" : "Subscribe"}</Submit>
          </form>
          <button
            className="ht-link"
            onClick={() => {
              choose(!mode);
              set(false);
              action.setError("");
            }}
          >
            {mode ? "Subscribe instead" : "Unsubscribe from emails"} <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}

const photo = (entry: Entry) => entry.image || "/images/corporate/home-inverter-livingroom.jpg";
export function Journal({ stories }: { stories: Entry[] }) {
  const params = useSearchParams();
  const [q, find] = useState((params.get("q") || "").slice(0, 75)),
    [topic, select] = useState(params.get("topic") || "");
  const categories = [...new Set(stories.map((e) => e.topic).filter(Boolean))];
  const [lead, ...others] = stories.filter(
    (e) =>
      (!topic || topic === e.topic) &&
      [e.title, e.topic, e.summary].join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  function save(next: string, category: string) {
    find(next);
    select(category);
    const url = new URL(location.href);
    if (next) url.searchParams.set("q", next);
    else url.searchParams.delete("q");
    if (category) url.searchParams.set("topic", category);
    else url.searchParams.delete("topic");
    history.replaceState(null, "", url);
  }
  const href = (e: Entry) => "/blogs/" + e.id + (params.size ? "?" + params.toString() : "");
  return (
    <>
      <Crumbs name="Guides & insights" />
      <div className="ht-wrap ht-system">
        <div className="ht-heading">
          <div>
            <Label>Heltron journal</Label>
            <h1 className="ht-display">Guides & insights</h1>
          </div>
          <a className="ht-link" href="#newsletter">
            Get updates <Mail />
          </a>
        </div>
        <div className="ht-journal-controls">
          <label>
            <Search />
            <input
              value={q}
              type="search"
              maxLength={75}
              onChange={(e) => save(e.target.value, topic)}
              placeholder="Search guides"
              aria-label="Search guides"
            />
          </label>
          <div className="ht-actions">
            {["", ...categories].map((k) => (
              <button key={k} aria-pressed={topic === k} onClick={() => save(q, k)}>
                {k || "All topics"}
              </button>
            ))}
          </div>
        </div>
        {lead ? (
          <>
            <Link href={href(lead)} className="ht-lead-story" key={lead.id}>
              <EditorialImage src={photo(lead)} priority />
              <div className="ht-stack">
                <Label>{lead.topic || "Guide"}</Label>
                <h2>{lead.title}</h2>
                <p>{lead.summary}</p>
                <span className="ht-btn white">
                  Read guide <ArrowRight />
                </span>
              </div>
            </Link>
            <div className="ht-guides">
              {others.map((e) => (
                <Link href={href(e)} key={e.id}>
                  <EditorialImage src={photo(e)} />
                  <small>
                    {e.topic} · {e.effective}
                  </small>
                  <h2>{e.title}</h2>
                  <p>{e.summary}</p>
                  <span className="ht-link">
                    Read guide <ArrowUpRight />
                  </span>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div role="status" className="ht-empty">
            <h2>No guides found</h2>
            <p>Try a product type or a different topic.</p>
            <button className="ht-btn black" onClick={() => save("", "")}>
              Clear filters
            </button>
          </div>
        )}
      </div>
      <Newsletter />
    </>
  );
}
