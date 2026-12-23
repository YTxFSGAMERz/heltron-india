"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowDown, Check, Plus, Printer, Sun, Factory, Truck } from "lucide-react";
import { B2B_PRODUCTS } from "@/data/products";
import { calculateSolarSizing } from "@/lib/calculator";
import { price, type SaleProduct } from "../model";
import { Crumbs, Banner, Label, Go, Field, Row, ProductPhoto, Empty } from "./Parts";
import { Qty } from "./Catalogue";
import { Enquiry } from "./Enquiry";

type Props = { products: SaleProduct[] };
const unavailable = (
  <Empty title="Check availability">
    <p>This model is unavailable at the moment. Ask Heltron for help checking the right equipment.</p>
    <Go href="/contact-us">Contact Heltron</Go>
  </Empty>
);

export function Solar({ products }: Props) {
  const battery = products.find((p) => p.sku === "HSB-150C10"),
    kit = products.find((p) => p.sku === "HSP-3KW-OG");
  const [bill, enter] = useState("2800"),
    [rate, charge] = useState("8");
  const valid = Number(bill) > 0 && Number(bill) <= 100000 && Number(rate) >= 1 && Number(rate) <= 100;
  const result = valid ? calculateSolarSizing(Number(bill), Number(rate)) : null;
  const summary = result
    ? "Rooftop survey · " +
      price(+bill) +
      "/month at " +
      price(+rate) +
      "/kWh. Estimated " +
      result.monthlyUnits +
      " kWh/month · " +
      result.recommendedKw +
      " kW · " +
      result.rooftopAreaSqFt +
      " sq ft."
    : "Check your power bill and unit rate first.";
  return (
    <>
      <Crumbs name="Solar solutions" />
      <Banner
        title="Solar for your roof"
        kicker="Heltron Solar"
        description="Plan a rooftop installation from your electricity bill, or choose a C10 battery for a system you already own."
        image="/images/corporate/solar-rooftop-residential.jpg"
        dark
      >
        <div className="ht-actions">
          <Go href="#solar-size">Size my rooftop</Go>
          <a href="#replacement" className="ht-link">
            Replace a battery <ArrowDown />
          </a>
        </div>
      </Banner>
      <section id="solar-size" className="ht-wrap ht-section ht-split">
        <div className="ht-stack">
          <Label>Rooftop planner</Label>
          <h2>Start with a recent bill</h2>
          <div className="ht-fields">
            <Field label="Monthly bill (₹)">
              <input
                inputMode="decimal"
                type="number"
                min={1}
                max={100000}
                value={bill}
                onChange={(e) => enter(e.target.value)}
              />
            </Field>
            <Field label="Unit rate (₹/kWh)">
              <input
                type="number"
                inputMode="decimal"
                min={1}
                max={100}
                step=".01"
                value={rate}
                onChange={(e) => charge(e.target.value)}
              />
            </Field>
          </div>
          <p className="ht-muted">
            This first estimate assumes a 30-day month, 4 kWh per kW each day and roughly 100 sq ft per kW.
            Roof orientation, shade, usage and fixed charges change the final design.
          </p>
        </div>
        <div className="ht-solar-output" role="status">
          <div className="ht-between">
            <Label>Indicative system size</Label>
            <Sun />
          </div>
          {result ? (
            <>
              <strong>{result.recommendedKw} kW</strong>
              <Row label="Estimated use">{result.monthlyUnits} kWh/month</Row>
              <Row label="Roof area">{result.rooftopAreaSqFt.toLocaleString("en-IN")} sq ft</Row>
              <Go href="#survey" kind="white">
                Request a site survey
              </Go>
            </>
          ) : (
            <p>Enter a monthly bill up to ₹1,00,000 and a unit rate of ₹1 to ₹100.</p>
          )}
        </div>
      </section>
      <div className="ht-light" id="replacement">
        <section className="ht-wrap ht-section ht-stack">
          <Label>Two different needs</Label>
          <div className="ht-duo">
            {[battery, kit].map((p, i) =>
              p ? (
                <div className="ht-system-card" key={p.id}>
                  <ProductPhoto p={p} />
                  <div className="ht-stack">
                    <span className="ht-tag">{p.sku}</span>
                    <h2>{i ? "3 kW rooftop package" : "150 Ah C10 battery"}</h2>
                    <p>
                      {i
                        ? "A reference package. Heltron checks site conditions and the full installation scope before quoting."
                        : "Storage for a compatible existing system. Check the 12 V rating, bank size and charge settings with Heltron."}
                    </p>
                    <b>{price(p.sellingPrice)} estimate</b>
                    <Go href={"/products/" + p.slug} kind="black">
                      View {i ? "package" : "battery"}
                    </Go>
                  </div>
                </div>
              ) : (
                <div key={i}>{unavailable}</div>
              ),
            )}
          </div>
        </section>
      </div>
      <section className="ht-wrap ht-section ht-split" id="survey">
        <div className="ht-stack">
          <Label>Site review</Label>
          <h2>Take your estimate to a survey</h2>
          <p>
            Heltron will review the property, available space and your usage before proposing equipment or a
            visit. Your estimate travels with the request.
          </p>
          <Link href="/commercial-solutions" className="ht-link">
            Planning for a business? <ArrowRight />
          </Link>
        </div>
        <Enquiry
          kind="survey"
          title="Request a rooftop survey"
          models={kit && result?.recommendedKw === 3 ? [kit.id] : []}
          summary={summary}
          disabled={!result}
        />
      </section>
    </>
  );
}

export function Mobility({ products }: Props) {
  const p = products.find((x) => x.sku === "HER-120TR");
  const [fleet, set] = useState(false),
    [count, qty] = useState(1),
    [bank, voltage] = useState("unknown");
  const units = bank === "48" ? 4 : bank === "60" ? 5 : 1;
  const summary =
    "HER-120TR · " +
    count +
    " vehicles · " +
    (bank === "unknown"
      ? "bank voltage to verify"
      : bank + " V · " + units + " batteries per vehicle · " + count * units + " units for review") +
    ".";
  return (
    <>
      <Crumbs name="E-Ride" />
      <div className="ht-wrap ht-system">
        <div className="ht-pair ht-mobility">
          <div className="ht-stack">{p ? <ProductPhoto p={p} large priority /> : unavailable}</div>
          <div className="ht-stack">
            <Label>Heltron E-Ride</Label>
            <h1 className="ht-display">Power for every route</h1>
            <p>
              Choose traction batteries for your e-rickshaw or request a fleet quotation for your vehicles.
            </p>
            <div className="ht-toggle" aria-label="Use">
              {["My vehicle", "Fleet"].map((name, i) => (
                <button key={name} aria-pressed={fleet === !!i} onClick={() => set(!!i)}>
                  {name}
                </button>
              ))}
            </div>
            {p && (
              <>
                <div className="ht-light ht-mobility-info">
                  <span className="ht-tag">{p.sku}</span>
                  <h2>
                    {p.capacity} · {p.voltage} V
                  </h2>
                  <p>{p.warranty}</p>
                  <strong>
                    {price(p.sellingPrice)} <small>per battery, estimated</small>
                  </strong>
                </div>
                {fleet && (
                  <div className="ht-between">
                    <b>Number of vehicles</b>
                    <Qty value={count} onChange={qty} label="Fleet size" max={1000} />
                  </div>
                )}
                <Field
                  label="Vehicle battery bank"
                  hint="Confirm the rating with the vehicle maker before choosing a set."
                >
                  <select value={bank} onChange={(e) => voltage(e.target.value)}>
                    <option value="unknown">I need a fit check</option>
                    <option value="48">48 V · 4 batteries</option>
                    <option value="60">60 V · 5 batteries</option>
                  </select>
                </Field>
                {fleet ? (
                  <Go href="#fleet">Request fleet pricing</Go>
                ) : p.inStock ? (
                  <Go href={"/products/" + p.slug + "?qty=" + units}>
                    View {units === 1 ? "battery" : units + " batteries"}
                  </Go>
                ) : (
                  unavailable
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {fleet && p ? (
        <div className="ht-band" id="fleet">
          <div className="ht-wrap ht-split">
            <div className="ht-stack">
              <Truck />
              <h2>Plan your fleet</h2>
              <p>
                Add the vehicle type, daily distance, charging time and city. Heltron will review pack
                compatibility, volume and delivery before quoting.
              </p>
            </div>
            <Enquiry kind="fleet" models={[p.id]} quantity={count} summary={summary} />
          </div>
        </div>
      ) : (
        <div className="ht-band">
          <div className="ht-wrap ht-between">
            <h2>Unsure about the fit?</h2>
            <Go href="/contact-us" kind="white">
              Ask Heltron
            </Go>
          </div>
        </div>
      )}
    </>
  );
}

export function Commercial() {
  const [selection, select] = useState<string[]>([]),
    [index, set] = useState(0);
  const group = B2B_PRODUCTS[index];
  const models = B2B_PRODUCTS.flatMap((p) => p.models);
  const toggle = (id: string) =>
    select((current) => (current.includes(id) ? current.filter((s) => s !== id) : [...current, id]));
  const summary = selection
    .map((id) => {
      const m = models.find((item) => item.sku === id)!;
      return id + " · " + m.rating + " · " + m.batteryBus;
    })
    .join("\n");
  return (
    <>
      <Crumbs name="Commercial solutions" />
      <Banner
        title="Commercial power systems"
        kicker="Heltron for business"
        description="Compare three-phase UPS, industrial battery banks and rooftop solar. Select equipment across ranges for a single engineering quotation."
        image="/images/corporate/datacenter-ups-rack.jpg"
      >
        <Go href="#engineering" kind="white">
          Explore all {models.length} models
        </Go>
      </Banner>
      <div className="ht-wrap ht-section ht-stack ht-engineering" id="engineering">
        <div className="ht-between">
          <div className="ht-toggle">
            {["Industrial UPS", "Battery banks", "Commercial solar"].map((label, i) => (
              <button key={i} aria-pressed={i === index} onClick={() => set(i)}>
                {label}
              </button>
            ))}
          </div>
          <a className="ht-link" href="#proposal">
            {selection.length} selected <ArrowDown />
          </a>
        </div>
        <div className="ht-series" key={group.id}>
          <div className="ht-stack">
            <Label>{group.series}</Label>
            <h2>{group.name}</h2>
            <p>
              {group.capacityRange} · {group.voltageBus}
            </p>
          </div>
          <button className="ht-btn outline small" onClick={() => window.print()}>
            <Printer />
            Print specifications
          </button>
        </div>
        <div className="ht-models">
          {group.models.map((m) => (
            <article key={m.sku}>
              <div className="ht-between">
                <div>
                  <small>{m.sku}</small>
                  <h3>{m.rating}</h3>
                </div>
                <button
                  className={"ht-btn small " + (selection.includes(m.sku) ? "black" : "outline")}
                  onClick={() => toggle(m.sku)}
                  aria-label={"Select " + m.sku}
                  aria-pressed={selection.includes(m.sku)}
                >
                  {selection.includes(m.sku) ? (
                    <>
                      <Check />
                      Selected
                    </>
                  ) : (
                    <>
                      <Plus />
                      Select
                    </>
                  )}
                </button>
              </div>
              <Row label={index === 1 ? "Stored energy" : "Output"}>{m.outputKW}</Row>
              <Row label={index === 2 ? "Connection" : "Battery bank"}>{m.batteryBus}</Row>
              <Row label={index === 2 ? "Area" : "Dimensions"}>{m.dimensions}</Row>
              <Row label="Weight">{m.weight}</Row>
            </article>
          ))}
        </div>
        <p className="ht-muted">
          Specifications are indicative. Site conditions, final configuration, pricing and delivery need
          engineering review.
        </p>
      </div>
      <div className="ht-band" id="proposal">
        <div className="ht-wrap ht-split">
          <div className="ht-stack">
            <Factory />
            <h2>Your selected equipment</h2>
            {selection.length ? (
              selection.map((id) => (
                <div className="ht-between" key={id}>
                  <b>{id}</b>
                  <button onClick={() => toggle(id)} className="ht-link" aria-label={"Remove " + id}>
                    Remove
                  </button>
                </div>
              ))
            ) : (
              <p>Choose at least one model. There is no charge for requesting a quotation.</p>
            )}
            <a className="ht-link" href="#engineering">
              Select equipment <ArrowRight />
            </a>
          </div>
          <Enquiry
            kind="quotation"
            title="Get a written quotation"
            models={selection}
            summary={summary}
            disabled={!selection.length}
          />
        </div>
      </div>
    </>
  );
}
