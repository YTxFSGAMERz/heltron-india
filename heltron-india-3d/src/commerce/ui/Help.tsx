"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  FileCheck2,
  Headphones,
  MapPin,
  MessageCircle,
  Navigation,
  PackageSearch,
  Phone,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { brand, whatsappLink } from "@/config/brand.config";
import { DEALERS } from "@/data/dealers";
import type { Entry } from "../server/catalogue";
import type { SaleProduct } from "../model";
import { Crumbs, Label, Go, Call, Field, Banner } from "./Parts";
import { CustomCopy, Process } from "./EditorialParts";
import { Enquiry } from "./Enquiry";
type Props = { content: Entry[] };
const reasons = {
  contact: "Product or general enquiry",
  callback: "Call me back",
  ownership: "Review an account link",
  privacy: "Data and privacy",
  cancellation: "Cancel an order",
  return: "Return an order",
};
type Reason = keyof typeof reasons;
function ContactLinks() {
  return (
    <div className="ht-contact-links">
      <a href={"tel:+" + brand.whatsapp}>
        <Phone />
        <div>
          <small>Call Heltron</small>
          <strong>+91 79753 19194</strong>
        </div>
        <ArrowUpRight />
      </a>
      <a
        href={whatsappLink("Hello Heltron, I need help with a product.")}
        rel="noopener noreferrer"
        target="_blank"
      >
        <MessageCircle />
        <div>
          <small>Ask a question</small>
          <strong>Chat on WhatsApp</strong>
        </div>
        <ArrowUpRight />
      </a>
      <Link href="/store-locator">
        <MapPin />
        <div>
          <small>Sales and service</small>
          <strong>Find a local contact</strong>
        </div>
        <ChevronRight />
      </Link>
    </div>
  );
}
export function Contact({ content }: Props) {
  const params = useSearchParams(),
    selected = params.get("type") || "contact";
  const [kind, set] = useState<Reason>(Object.hasOwn(reasons, selected) ? (selected as Reason) : "contact");
  const team = content.filter((e) => e.type === "contact" && e.published);
  return (
    <>
      <Crumbs name="Contact us" />
      <div className="ht-wrap ht-system ht-split">
        <div className="ht-stack ht-side-story">
          <Label>Contact Heltron</Label>
          <h1 className="ht-display">How can we help?</h1>
          <p>
            Talk through a new system, check an existing request or reach the team in Bengaluru. For order
            changes, keep your reference handy.
          </p>
          <ContactLinks />
          {team.map((t) => (
            <div key={t.id} className="ht-stack">
              <h3>{t.title}</h3>
              <p>{t.summary}</p>
              <p className="ht-text-lines">{t.body}</p>
            </div>
          ))}
          <div className="ht-actions">
            <Go href="/track" kind="black small">
              Track an order
            </Go>
            <Go href="/support" kind="outline small">
              Get service
            </Go>
          </div>
        </div>
        <div className="ht-request-panel ht-stack">
          <Field label="What do you need?">
            <select value={kind} onChange={(e) => set(e.target.value as Reason)}>
              {Object.entries(reasons).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
          <Enquiry simple key={kind} kind={kind} title={reasons[kind]} />
        </div>
      </div>
      <CustomCopy id="contact-us" content={content} />
      <div className="ht-band">
        <div className="ht-wrap ht-between">
          <h2>Want to work with Heltron?</h2>
          <div className="ht-actions">
            <Go href="/become-a-partner" kind="white">
              Become a partner
            </Go>
            <Go href="/careers" kind="outline">
              View careers
            </Go>
          </div>
        </div>
      </div>
    </>
  );
}
const options = {
  service: [Headphones, "Request service", "Troubleshooting, visits or repairs"],
  warranty: [ShieldCheck, "Register a warranty", "Heltron or dealer purchases"],
  claim: [FileCheck2, "Make a claim", "Choose a verified unit"],
  track: [PackageSearch, "Track a request", "Order and service status"],
} as const;
type Option = keyof typeof options;
export function Support({ products, content }: Props & { products: SaleProduct[] }) {
  const params = useSearchParams(),
    requested = params.get("type") || "service",
    unit = params.get("unit") || "";
  const [kind, set] = useState<Option>(
    Object.hasOwn(options, requested) ? (requested as Option) : "service",
  );
  return (
    <>
      <Crumbs name="Support" />
      <section className="ht-care-hero">
        <div className="ht-wrap">
          <div className="ht-intro">
            <Label>Heltron Care</Label>
            <h1>Support for your system</h1>
            <p>
              Choose a service below. Have your model, serial number and purchase reference ready if you
              have them.
            </p>
          </div>
          <div className="ht-care-options">
            {(Object.keys(options) as Option[]).map((k) => {
              const [Icon, name, info] = options[k];
              return (
                <button
                  key={k}
                  aria-pressed={kind === k}
                  onClick={() => {
                    set(k);
                    if (innerWidth < 790)
                      requestAnimationFrame(() =>
                        document.getElementById("care-form")?.scrollIntoView({ block: "start" }),
                      );
                  }}
                  aria-controls="care-form"
                >
                  <Icon />
                  <div>
                    <b>{name}</b>
                    <small>{info}</small>
                  </div>
                  <ChevronRight />
                </button>
              );
            })}
          </div>
        </div>
      </section>
      <section className="ht-wrap ht-section ht-split" id="care-form">
        <div className="ht-stack ht-side-story">
          <Label>{kind === "track" ? "Private access" : "Before you start"}</Label>
          {kind === "warranty" ? (
            <>
              <h2>One record per unit</h2>
              <p>
                Enter all serials for one model on the same invoice. Attach a dealer invoice or give us your
                Heltron order reference. We’ll verify each unit against the applicable terms.
              </p>
              <Link className="ht-link" href="/warranty-policy">
                See model coverage <ArrowRight />
              </Link>
            </>
          ) : kind === "claim" ? (
            <>
              <h2>Link your claim to a unit</h2>
              <p>
                Sign in and select a verified battery or inverter. Each claim is reviewed separately from
                your registration.
              </p>
            </>
          ) : kind === "service" ? (
            <>
              <h2>Tell us what changed</h2>
              <p>
                Share the product model, when you first noticed the issue and any recent service work. A
                photo of the model label can help the team identify your equipment.
              </p>
              <Link className="ht-link" href="/account/service">
                Review service history <ArrowRight />
              </Link>
            </>
          ) : (
            <>
              <h2>Keep your details private</h2>
              <p>
                Use your private link for one order or sign in for the records linked to your account. A
                reference alone cannot open a customer record.
              </p>
            </>
          )}
          <div className="ht-advice">
            <Phone />
            <div>
              <h3>Prefer a call?</h3>
              <a href={"tel:+" + brand.whatsapp} className="ht-link">
                +91 79753 19194
              </a>
            </div>
          </div>
        </div>
        {kind === "track" ? (
          <div className="ht-box ht-stack">
            <h2>Choose a record</h2>
            <Go href="/track">Track an order</Go>
            <Go href="/account/service" kind="black">
              View service history
            </Go>
            <Go href="/account/warranties" kind="outline">
              Check warranties
            </Go>
            <Link href="/contact-us?type=ownership" className="ht-link">
              Missing a record? Request review
            </Link>
          </div>
        ) : kind === "claim" && !unit ? (
          <div className="ht-box ht-stack">
            <UserRound />
            <h2>Open your warranties</h2>
            <Go href="/account/warranties">Select a verified unit</Go>
            <button className="ht-link" onClick={() => set("warranty")}>
              Register a new unit <ArrowRight />
            </button>
          </div>
        ) : (
          <Enquiry key={kind} kind={kind} products={products} reference={kind === "claim" ? unit : ""} />
        )}
      </section>
      <CustomCopy id="support" content={content} />
    </>
  );
}

export function Partner({ content }: Props) {
  return (
    <>
      <Crumbs name="Become a partner" />
      <Banner
        title="Partner with Heltron"
        kicker="Dealers & service professionals"
        description="Help households, businesses and vehicle operators choose and maintain the right power system in your area."
        image="/images/corporate/factory-automated-line.jpg"
      >
        <Go href="#apply" kind="white">
          Start an application
        </Go>
      </Banner>
      <CustomCopy content={content} id="become-a-partner" />
      <section id="apply" className="ht-wrap ht-section ht-split">
        <div className="ht-stack ht-side-story">
          <Label>Partner applications</Label>
          <h2>Tell us about your business</h2>
          <p>
            We welcome enquiries from established retailers, distributors, installers and service businesses
            in India.
          </p>
          <Process
            steps={[
              [
                "Share your area",
                "Include your sales territory, equipment experience and service capacity.",
              ],
              [
                "Discuss the fit",
                "Heltron will review local requirements and may ask for more business details.",
              ],
              [
                "Review terms",
                "A submitted application is a request. Appointment and commercial terms require written confirmation.",
              ],
            ]}
          />
        </div>
        <Enquiry kind="partner" title="Apply for partnership" />
      </section>
    </>
  );
}

type Branch = {
  id: string;
  name: string;
  city: string;
  pin: string;
  kind: string;
  address: string;
  phone: string;
  hours: string;
  verified: boolean;
};
function directory(content: Entry[]) {
  const changes = content.filter((e) => e.type === "dealer");
  // The imported list provides search areas. Street addresses and hours require explicit staff publication.
  const old = DEALERS.filter((d) => !changes.some((e) => e.id === d.id)).map((d) => ({
    id: d.id,
    name: d.name,
    city: d.city + ", " + d.state,
    pin: d.pincode,
    kind: d.type,
    address: "",
    phone: "",
    hours: "",
    verified: false,
  }));
  const reviewed = changes
    .filter((e) => e.published && e.branch)
    .map((e) => ({
      id: e.id,
      name: e.title,
      city: e.topic,
      pin: e.branch!.pin,
      kind: e.branch!.type,
      address: e.summary,
      phone: e.branch!.phone,
      hours: e.branch!.hours,
      verified: true,
    }));
  return [...reviewed, ...old];
}
function BranchRow({ branch: b }: { branch: Branch }) {
  const label = b.kind === "both" ? "Sales and service" : b.kind === "dealer" ? "Sales" : "Service";
  return (
    <article className="ht-branch">
      <div className="ht-square">
        <MapPin />
      </div>
      <div className="ht-stack">
        <small>
          {label} · {b.pin}
        </small>
        <h3>{b.verified ? b.name : b.city}</h3>
        {b.verified ? (
          <>
            <p>
              {b.address} · {b.city}
            </p>
            <p>{b.hours}</p>
            <div className="ht-actions">
              <a className="ht-link" href={"tel:+91" + b.phone}>
                {b.phone}
              </a>
              <a
                className="ht-link"
                href={
                  "https://www.google.com/maps/search/?api=1&query=" +
                  encodeURIComponent(b.name + " " + b.address + " " + b.city + " " + b.pin)
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                Directions <Navigation />
              </a>
            </div>
          </>
        ) : (
          <p>Call Heltron to confirm the nearest location, hours and availability before travelling.</p>
        )}
      </div>
      {!b.verified && <Call kind="outline small" />}
    </article>
  );
}
export function Locator({ content }: Props) {
  const params = useSearchParams();
  const [q, find] = useState(params.get("pin")?.slice(0, 70) || ""),
    [type, set] = useState("all");
  const branches = directory(content),
    search = q.trim().toLowerCase();
  const matches = branches.filter(
    (b) =>
      (type === "all" || b.kind === type || b.kind === "both") &&
      [
        b.name,
        b.city,
        b.pin,
        b.address,
        b.kind === "dealer" ? "dealer" : b.kind === "both" ? "dealer service centre" : "service centre",
      ]
        .join(" ")
        .toLowerCase()
        .includes(search),
  );
  return (
    <>
      <Crumbs name="Find a store" />
      <div className="ht-wrap ht-system">
        <div className="ht-directory">
          <div className="ht-intro">
            <Label>Sales & service</Label>
            <h1>Find Heltron near you</h1>
          </div>
          <div className="ht-locator-bar">
            <label>
              <Search />
              <input
                type="search"
                aria-label="PIN, city or dealer"
                value={q}
                onChange={(e) => find(e.target.value)}
                placeholder="PIN code, city or dealer"
                maxLength={70}
              />
            </label>
            <select value={type} onChange={(e) => set(e.target.value)} aria-label="Location type">
              <option value="all">Sales & service</option>
              <option value="dealer">Dealers</option>
              <option value="service_center">Service centres</option>
            </select>
          </div>
        </div>
        <div className="ht-directory-grid">
          <div>
            <div className="ht-between">
              <h2 aria-live="polite">
                {matches.length
                  ? matches.length + " matching " + (matches.length === 1 ? "area" : "areas")
                  : "No matching areas"}
              </h2>
              {(search || type !== "all") && (
                <button
                  className="ht-link"
                  onClick={() => {
                    find("");
                    set("all");
                  }}
                >
                  Clear search
                </button>
              )}
            </div>
            {matches.map((b) => (
              <BranchRow key={b.id} branch={b} />
            ))}
            {!matches.length && <p>Try another city or PIN, or ask the team to check your location.</p>}
          </div>
          <div className="ht-box ht-stack">
            <Label>Across India</Label>
            <h3>Need a local contact?</h3>
            <p>Share your location for a manual check. Heltron will confirm coverage and directions.</p>
            <Enquiry
              simple
              kind="callback"
              title="Request a call"
              summary={
                search
                  ? "Local help · " +
                    q.trim() +
                    " · " +
                    (type === "all" ? "sales and service" : type.replace("_", " "))
                  : "Help finding a local Heltron contact."
              }
            />
          </div>
        </div>
      </div>
      <CustomCopy content={content} id="store-locator" />
    </>
  );
}
