"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  BriefcaseBusiness,
  ChevronDown,
  Download,
  MapPin,
  Recycle,
  Plus,
  FileText,
} from "lucide-react";
import { JOB_OPENINGS } from "@/data/jobs";
import { price } from "../model";
import type { Entry } from "../server/catalogue";
import { Label, Crumbs, Go, Banner, Field, Notice, Row } from "./Parts";
import { Qty } from "./Catalogue";
import { Enquiry } from "./Enquiry";
import { Body, CustomCopy, EditorialImage, Process } from "./EditorialParts";
type Props = { content: Entry[] };
const photo = (id: string) => "/images/corporate/" + id + ".jpg";

export function About({ content }: Props) {
  return (
    <>
      <Crumbs name="About Heltron" />
      <div className="ht-wrap ht-system">
        <div className="ht-editor-heading">
          <div>
            <Label>About Heltron</Label>
            <h1 className="ht-display">Power, from Bengaluru</h1>
          </div>
          <p>
            Heltron brings batteries, inverters and solar systems together for homes, businesses and
            electric mobility across India.
          </p>
        </div>
        <div className="ht-hero-story">
          <EditorialImage src={photo("nelamangala-automated-assembly")} priority />
          <div>
            <Label>Heltron India</Label>
            <a className="ht-btn white" href="#visit">
              Request a plant visit <ArrowDown />
            </a>
          </div>
        </div>
      </div>
      <section className="ht-wrap ht-split ht-system ht-story-text">
        <div className="ht-stack">
          <Label>Our work</Label>
          <h2>It starts with what you need to keep running.</h2>
        </div>
        <div className="ht-prose">
          <p>
            A family planning for an evening outage and a business protecting critical equipment ask the
            same first question. How long can we keep going?
          </p>
          <p>
            That answer depends on the load, the battery bank and the way the inverter uses it. We help
            people compare those parts together, check compatibility and plan for service after
            installation.
          </p>
          <div className="ht-actions">
            <Go href="/load-calculator" kind="black">
              Plan home backup
            </Go>
            <Go href="/commercial-solutions" kind="outline">
              Commercial power
            </Go>
          </div>
        </div>
      </section>
      <CustomCopy id="about-us" content={content} />
      <section className="ht-band">
        <div className="ht-wrap ht-split">
          <EditorialImage src={photo("engineer-quality-testing")} />
          <div className="ht-stack">
            <Label>Beyond the sale</Label>
            <h2>Support through the life of your battery</h2>
            <p>
              Keep purchase records and warranty details together. If your needs change, ask about a
              replacement, a service visit or collection of a used battery.
            </p>
            <div className="ht-actions">
              <Go href="/support" kind="white">
                Get support
              </Go>
              <Go href="/sustainability-and-epr" kind="outline">
                Battery collection
              </Go>
            </div>
          </div>
        </div>
      </section>
      <section id="visit" className="ht-wrap ht-section ht-split">
        <div className="ht-stack">
          <Label>Visit Heltron</Label>
          <h2>Meet the team</h2>
          <p>
            Tell us who will be visiting and what you’d like to learn. Wait for confirmation of the date,
            location and visitor arrangements before making travel plans.
          </p>
        </div>
        <Enquiry kind="visit" title="Request a plant visit" />
      </section>
    </>
  );
}

type Vacancy = {
  id: string;
  title: string;
  category: string;
  location: string;
  description: string;
  details: string;
  experience: string;
};
function jobList(content: Entry[]) {
  const revisions = content.filter((e) => e.type === "job");
  const rows: Vacancy[] = JOB_OPENINGS.filter((j) => !revisions.some((x) => x.id === j.id)).map((j) => ({
    id: j.id,
    title: j.title,
    category: j.department,
    location: j.location.split(" (")[0],
    description: j.description,
    experience: j.experience + " · " + j.type,
    details: [
      "## Responsibilities",
      "- " + j.responsibilities.join("\n- "),
      "## What you bring",
      "- " + j.requirements.join("\n- "),
    ].join("\n\n"),
  }));
  return [
    ...revisions
      .filter((e) => e.published)
      .map((e) => ({
        id: e.id,
        title: e.title,
        category: e.topic || "Other",
        location: e.author || "Contact Heltron",
        description: e.summary,
        details: e.body,
        experience: "",
      })),
    ...rows,
  ];
}
export function Careers({ content }: Props) {
  const jobs = jobList(content);
  const [area, set] = useState(""),
    [role, select] = useState("general");
  const chosen = jobs.find((j) => j.id === role);
  const rows = jobs.filter((j) => !area || j.category === area);
  return (
    <>
      <Crumbs name="Careers" />
      <Banner
        title="Work at Heltron"
        kicker="Careers"
        description="Explore roles in product engineering, solar projects, manufacturing and customer service. Find the team where your experience can make a difference."
        image={photo("engineer-quality-testing")}
        dark
      >
        <Go href="#roles">Explore roles</Go>
      </Banner>
      <CustomCopy id="careers" content={content} />
      <section id="roles" className="ht-wrap ht-section">
        <div className="ht-heading">
          <div>
            <Label>Find your team</Label>
            <h2>
              {rows.length} open {rows.length === 1 ? "role" : "roles"}
            </h2>
          </div>
          <Field label="Department">
            <select value={area} onChange={(e) => set(e.target.value)}>
              <option value="">All departments</option>
              {[...new Set(jobs.map((j) => j.category))].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
        </div>
        {rows.map((j) => (
          <details key={j.id} className="ht-vacancy">
            <summary>
              <div>
                <small>{j.category}</small>
                <h3>{j.title}</h3>
              </div>
              <div className="ht-inline">
                <MapPin />
                {j.location}
              </div>
              <Plus />
            </summary>
            <div className="ht-split">
              <div className="ht-stack">
                {j.experience && (
                  <div className="ht-inline">
                    <BriefcaseBusiness />
                    {j.experience}
                  </div>
                )}
                <p>{j.description}</p>
                <a className="ht-btn black" href="#application" onClick={() => select(j.id)}>
                  Apply for this role <ArrowRight />
                </a>
              </div>
              <Body text={j.details} />
            </div>
          </details>
        ))}
        <div className="ht-between ht-general">
          <p>Interested in a different role?</p>
          <a href="#application" className="ht-link" onClick={() => select("general")}>
            Send a general application <ArrowRight />
          </a>
        </div>
      </section>
      <section id="application" className="ht-light">
        <div className="ht-wrap ht-section ht-split">
          <div className="ht-stack ht-side-story">
            <Label>Recruitment</Label>
            <h2>Introduce yourself</h2>
            <Field label="Apply for">
              <select value={role} onChange={(e) => select(e.target.value)}>
                <option value="general">General application</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
            </Field>
            <p>
              Share a PDF résumé and tell us why you’re interested. Leave out financial details and
              identification documents. A reference confirms receipt of your application.
            </p>
          </div>
          <Enquiry
            key={role}
            kind="application"
            job={role}
            title={chosen?.title || "General application"}
          />
        </div>
      </section>
    </>
  );
}

const archive = [
  [
    "pr-2026-spine-casting",
    "2026-10-08",
    "Manufacturing",
    "Inside battery manufacturing",
    "For editorial requests about production, ask for a technical spokesperson, process imagery or a site visit. Let us know which part of the manufacturing process you’re covering.",
    "/about-us#visit",
  ],
  [
    "pr-2026-cpcb-epr-certification",
    "2026-08-18",
    "Collection",
    "Used battery collection",
    "Find the collection request and details of how Heltron reviews a pickup. Ask the team directly for documentation relating to a specific collection.",
    "/sustainability-and-epr",
  ],
  [
    "pr-2026-solar-50mw-milestone",
    "2026-06-22",
    "Solar",
    "Rooftop solar planning",
    "Explore the assumptions behind a residential system estimate and the site details needed for a survey.",
    "/solar-solutions",
  ],
  [
    "pr-2026-dealer-doorstep-health",
    "2026-03-15",
    "Service",
    "Battery service and support",
    "Customers can register products bought from a dealer, open a service request and check linked records through one account.",
    "/support",
  ],
  [
    "pr-2025-pure-sine-inverters",
    "2025-11-12",
    "Products",
    "Choosing an inverter",
    "View the 12 V and 48 V battery bank examples, with running loads and estimated backup time.",
    "/inverters",
  ],
  [
    "pr-2025-phase2-groundbreak",
    "2025-05-20",
    "Company",
    "Meet Heltron India",
    "For background on the business and product range, start with our company profile or request an interview.",
    "/about-us",
  ],
];
const assets = [
  { title: "Heltron wordmark", type: "PNG", url: "/finder/heltron-wordmark.png" },
  { title: "Heltron logo", type: "JPG", url: "/images/brand/heltron-logo-red.jpg" },
  { title: "150 Ah battery", type: "JPG", url: "/images/products/heltron-tubular-150.jpg" },
];
function SaveAsset({ title, type, url }: { title: string; type: string; url: string }) {
  const [busy, set] = useState(false),
    [failed, fail] = useState(false);
  async function save() {
    set(true);
    fail(false);
    try {
      const res = await fetch(url, { redirect: "error" });
      if (
        !res.ok ||
        !/^image\/(png|jpeg|webp)|^application\/pdf/.test(res.headers.get("content-type") || "")
      )
        throw new Error();
      const a = document.createElement("a"),
        blob = await res.blob();
      const href = URL.createObjectURL(blob);
      a.download = url.split("/").pop() || "heltron";
      a.href = href;
      a.click();
      setTimeout(() => URL.revokeObjectURL(href), 1500);
    } catch {
      fail(true);
    } finally {
      set(false);
    }
  }
  return (
    <div>
      <button type="button" className="ht-asset" disabled={busy} onClick={save}>
        <FileText />
        <div>
          <b>{title}</b>
          <small>{busy ? "Preparing…" : type}</small>
        </div>
        <Download />
      </button>
      {failed && (
        <Notice error>
          File unavailable. Retry or{" "}
          <a href="#press" className="ht-inline-link">
            contact the press team
          </a>
          .
        </Notice>
      )}
    </div>
  );
}
export function Newsroom({ content }: Props) {
  const revisions = content.filter((e) => e.type === "press");
  const releases = [
    ...revisions
      .filter((e) => e.published)
      .map((e) => [e.id, e.effective, e.topic || "News", e.title, e.summary + "\n\n" + e.body, e.link]),
    ...archive.filter(([id]) => !revisions.some((e) => e.id === id)),
  ].sort((a, b) => b[1].localeCompare(a[1]));
  const [year, select] = useState("");
  const downloads = [
    ...assets,
    ...content
      .filter((e) => e.type === "media" && e.published && e.link)
      .map((e) => ({ title: e.title, url: e.link, type: e.link.split(".").pop()!.toUpperCase() })),
  ];
  return (
    <>
      <Crumbs name="Media room" />
      <div className="ht-wrap ht-system">
        <div className="ht-editor-heading">
          <div>
            <Label>Press & editorial enquiries</Label>
            <h1 className="ht-display">Media room</h1>
          </div>
          <div>
            <a className="ht-btn black" href="#press">
              Request an interview <ArrowDown />
            </a>
          </div>
        </div>
        <div className="ht-news-layout">
          <div className="ht-stack">
            <div className="ht-between">
              <h2>News & background</h2>
              <select value={year} onChange={(e) => select(e.target.value)} aria-label="Filter by year">
                <option value="">All years</option>
                {[...new Set(releases.map((x) => x[1].slice(0, 4)))].map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              {releases
                .filter((r) => r[1].startsWith(year))
                .map(([id, date, topic, title, body, url]) => (
                  <details key={id} className="ht-release">
                    <summary>
                      <div>
                        <small>
                          {date} · {topic}
                        </small>
                        <h3>{title}</h3>
                      </div>
                      <ChevronDown />
                    </summary>
                    <div className="ht-stack">
                      <Body text={body} />
                      {url && (
                        <Link className="ht-link" href={url}>
                          Learn more <ArrowRight />
                        </Link>
                      )}
                    </div>
                  </details>
                ))}
            </div>
          </div>
          <aside className="ht-stack">
            <EditorialImage src={photo("factory-spine-casting")} priority />
            <h2>Media downloads</h2>
            <p>For editorial use. Contact Heltron to confirm credits or request another format.</p>
            <div>
              {downloads.map((x) => (
                <SaveAsset key={x.url} {...x} />
              ))}
            </div>
          </aside>
        </div>
      </div>
      <CustomCopy content={content} id="media-room" />
      <section className="ht-band" id="press">
        <div className="ht-wrap ht-split">
          <div className="ht-stack">
            <Label>Press desk</Label>
            <h2>Tell us about your story</h2>
            <p>
              Include your publication, angle, deadline and preferred interview format. The team will
              confirm a time separately.
            </p>
          </div>
          <Enquiry kind="press" title="Interview or press request" />
        </div>
      </section>
    </>
  );
}

const credits = [
  ["150 Ah tall tubular", 2500],
  ["200 Ah heavy-duty tubular", 3200],
  ["220 Ah jumbo tubular", 3600],
  ["100 Ah compact tubular", 1800],
  ["35–65 Ah automotive", 800],
  ["7–42 Ah standby", 500],
] as const;
export function Recycling({ content }: Props) {
  const [index, select] = useState(0),
    [quantity, count] = useState(1);
  const [name, credit] = credits[index];
  const estimate = price(credit * quantity);
  return (
    <>
      <Crumbs name="Battery collection" />
      <Banner
        title="Return a used battery"
        kicker="Collection & recycling"
        description="Choose the type and number of batteries you’d like collected. Heltron checks the pickup area, battery condition and any credit before arranging a visit."
        image={photo("recycling-lead-facility")}
        dark
      >
        <Go href="#collection">Estimate a pickup</Go>
      </Banner>
      <section className="ht-wrap ht-section ht-split" id="collection">
        <div className="ht-stack ht-side-story">
          <Label>Collection estimate</Label>
          <h2>What are you returning?</h2>
          <Field label="Battery type">
            <select value={index} onChange={(e) => select(Number(e.target.value))}>
              {credits.map(([n], i) => (
                <option value={i} key={n}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
          <div className="ht-between">
            <b>Number of batteries</b>
            <Qty value={quantity} onChange={count} max={999} label="Battery count" />
          </div>
          <div className="ht-credit" aria-live="polite">
            <div className="ht-between">
              <b>Provisional credit</b>
              <Recycle />
            </div>
            <strong>{estimate}</strong>
            <Row label={quantity + " × " + price(credit)}>Subject to inspection</Row>
          </div>
          <p>
            Collection estimates are separate from the exchange credit in your cart. Credit depends on
            eligibility and inspection. The same battery can only be credited once.
          </p>
        </div>
        <Enquiry
          kind="recycling"
          title="Request a collection"
          summary={quantity + " × " + name + " · " + estimate + " provisional credit"}
          quantity={quantity}
        />
      </section>
      <CustomCopy id="sustainability-and-epr" content={content} />
      <section className="ht-light">
        <div className="ht-wrap ht-section ht-split">
          <div className="ht-stack">
            <Label>Extended producer responsibility</Label>
            <h2>Where used batteries go</h2>
            <p>
              Return a used battery separately from household waste. Arrange a handover through an
              appropriate collection, refurbishment or recycling channel.
            </p>
            <a
              className="ht-link"
              target="_blank"
              rel="noopener noreferrer"
              href="https://eprbattery.cpcb.gov.in/upload/adminDoc/Battery-WasteManagementRules-2022.pdf"
            >
              Battery Waste Management Rules <ArrowUpRight />
            </a>
          </div>
          <Process
            steps={[
              ["Request a pickup", "Keep the reference for the entire collection."],
              ["Confirm arrangements", "Heltron checks location, quantity, credit and timing with you."],
              [
                "Get a record",
                "Ask for a collection receipt after the handover is verified. A request alone does not generate a certificate.",
              ],
            ]}
          />
        </div>
      </section>
    </>
  );
}
