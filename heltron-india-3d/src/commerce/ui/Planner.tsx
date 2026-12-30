"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Fan,
  Lightbulb,
  Monitor,
  Wifi,
  Laptop,
  ArrowRight,
  ShoppingBag,
  RotateCcw,
  Check,
  ChevronDown,
} from "lucide-react";
import { appliances, emptyRoom, sizeHome, type Inverter, type Buyer } from "@/components/finder/sizing";
import {
  energyStorageKey,
  legacyEnergyKey,
  initialEnergy,
  readEnergy,
  changeQuantity,
} from "@/components/finder/energyState";
import { formatRuntime, parameters, sizeLoad, unitWatts, type Equipment } from "@/lib/power";
import { useCart } from "@/context/CartContext";
import { price, type SaleProduct } from "../model";
import { Crumbs, Notice, Go, Label, Field, ProductPhoto } from "./Parts";
import { Qty, Cards } from "./Catalogue";
import { Enquiry } from "./Enquiry";

type Props = { products: SaleProduct[] };
type Estimate = ReturnType<typeof sizeLoad>;
const icons = {
  "ceiling-fan": Fan,
  "led-bulb-9w": Lightbulb,
  "smart-tv": Monitor,
  "wifi-router": Wifi,
  laptop: Laptop,
};
function Gauge({ watts, max, hours }: { watts: number; max: number; hours: number }) {
  const span = Math.min(watts / max, 1);
  return (
    <div className="ht-gauge">
      <div>
        <Label>Running load</Label>
        <output>
          {watts.toLocaleString("en-IN")} <span>W</span>
        </output>
      </div>
      <div className="ht-meter">
        <svg viewBox="0 0 120 70" fill="none" aria-hidden>
          <path d="M8 62 A52 52 0 0 1 112 62" stroke="#ffffff40" strokeWidth="10" />
          <path
            d="M8 62 A52 52 0 0 1 112 62"
            stroke="white"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - 100 * span}
            strokeWidth="10"
          />
          <path
            d="M17 62 A43 43 0 0 1 103 62"
            stroke="#ffffffaa"
            pathLength="100"
            strokeDasharray="0.8 4.16"
            strokeWidth="4"
          />
        </svg>
        <b>{hours} h</b>
        <small>Target</small>
      </div>
    </div>
  );
}
function Duration({ hours, choose }: { hours: number; choose: (v: number) => void }) {
  return (
    <label className="ht-duration">
      <span className="ht-between">
        <b>Backup duration</b>
        <strong>
          {hours} {hours === 1 ? "hour" : "hours"}
        </strong>
      </span>
      <input
        aria-label="Backup duration in hours"
        type="range"
        min={1}
        max={10}
        value={hours}
        onChange={(e) => choose(Number(e.target.value))}
      />
      <span className="ht-between">
        <small>1 hour</small>
        <small>10 hours</small>
      </span>
    </label>
  );
}
export function Disclosure({
  title,
  children,
  open = false,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="ht-disclosure" open={open}>
      <summary>
        {title}
        <ChevronDown />
      </summary>
      <div className="ht-stack">{children}</div>
    </details>
  );
}
function Assumptions() {
  const p = parameters.flooded;
  return (
    <Disclosure title="How we estimate backup">
      <p>
        We add the running watts of appliances used together. The estimate uses the model’s discharge
        rating, {Math.round(100 * p.efficiency)}% inverter efficiency, {Math.round(100 * p.dod)}% usable
        battery capacity and a Peukert exponent of {p.k}.
      </p>
      <p>
        Starting surges, temperature, battery age and wiring affect runtime. Heltron checks fit and site
        conditions before confirming a set.
      </p>
    </Disclosure>
  );
}
function Result({
  products,
  match: m,
  watts,
  hours,
  unknown = false,
  keep = false,
}: { match: Estimate; watts: number; hours: number; unknown?: boolean; keep?: boolean } & Props) {
  const router = useRouter(),
    cart = useCart();
  const current = products.find((p) => p.id === m.product?.id),
    unit = products.find((p) => p.id === m.inverter?.id);
  const valid = current?.inStock && unit && (unit.inStock || keep) && !unknown;
  const lines =
    current && unit
      ? [{ product: current, quantity: m.count }, ...(!keep ? [{ product: unit, quantity: 1 }] : [])]
      : [];
  const missing = lines
    .map((l) => ({
      ...l,
      quantity: l.quantity - (cart.basket.items.find((x) => x.id === l.product.id)?.quantity || 0),
    }))
    .filter((i) => i.quantity > 0);
  const amount = (rows: typeof lines) => rows.reduce((n, l) => n + l.product.sellingPrice * l.quantity, 0);
  const label = unknown
    ? "Check your inverter first"
    : m.kind === "empty"
      ? "Choose your appliances"
      : m.kind === "overload"
        ? "Load exceeds the rating"
        : m.kind === "capacity"
          ? "A larger bank is needed"
          : valid
            ? "Your estimated setup"
            : "Check availability";
  const details = unknown
    ? "Share the model from your inverter label. We’ll check the voltage and battery count before quoting a replacement."
    : m.kind === "empty"
      ? "Add at least one appliance to see a match."
      : m.kind === "overload"
        ? "Reduce the load or ask about a larger inverter."
        : m.kind === "capacity"
          ? "Shorten the duration or ask for a custom setup."
          : "Heltron can check the availability of this combination.";
  return (
    <aside className="ht-plan-result" id="your-setup">
      <Gauge watts={watts} max={unit?.voltage === 12 ? 880 : 2800} hours={hours} />
      <div className="ht-stack">
        <div aria-live="polite" aria-atomic="true">
          <h2>{label}</h2>
          {valid && current && unit ? (
            <p>
              {unit.voltage} V bank · about {formatRuntime(m.hours)} at this load
            </p>
          ) : (
            <p>{details}</p>
          )}
        </div>
        {valid && unit && current ? (
          <>
            <div>
              {keep && (
                <div className="ht-inline ht-retain">
                  <Check />
                  <span>Keep your {unit.sku}. No inverter charge.</span>
                </div>
              )}
              {lines.map(({ product: p, quantity: q }) => (
                <Link className="ht-match" href={"/products/" + p.slug} key={p.id}>
                  <ProductPhoto p={p} />
                  <div>
                    <b>
                      {q} × {p.capacity}
                    </b>
                    <small>{p.sku}</small>
                  </div>
                  <b>{price(p.sellingPrice * q)}</b>
                </Link>
              ))}
            </div>
            <div className="ht-total">
              <span>{keep ? "Batteries" : "Equipment"}</span>
              <strong>{price(amount(lines))}</strong>
            </div>
            {amount(missing) !== amount(lines) && (
              <p>
                Matching items already in your cart count towards this set.{" "}
                {missing.length
                  ? "Remaining estimate " + price(amount(missing)) + "."
                  : "Everything is already in your cart."}
              </p>
            )}
            <button
              className="ht-btn black"
              disabled={!cart.ready}
              onClick={() => {
                if (missing.length) cart.addMany(missing);
                router.push("/cart");
              }}
            >
              <ShoppingBag />
              {!missing.length ? "Review cart" : keep ? "Add batteries to cart" : "Add set to cart"}
              <ArrowRight />
            </button>
            <small>Equipment only. Delivery, fit and installation are confirmed by Heltron.</small>
          </>
        ) : (
          m.kind !== "empty" && (
            <Go href="#sizing-help" kind="black">
              Ask for a fit check
            </Go>
          )
        )}
        <Assumptions />
      </div>
    </aside>
  );
}
function FitCheck({ summary }: { summary: string }) {
  return (
    <section id="sizing-help" className="ht-band">
      <div className="ht-wrap ht-split">
        <div className="ht-stack">
          <Label>Need a second look?</Label>
          <h2>Talk through your setup</h2>
          <p>
            Send the load and backup duration to Heltron. A specialist can help you check an existing
            inverter or size a larger system.
          </p>
        </div>
        <Enquiry kind="callback" title="Request a call" summary={summary} />
      </div>
    </section>
  );
}
export function Planner({ products }: Props) {
  const [room, set] = useState(initialEnergy),
    [source, from] = useState("");
  const { quantities, hours, buyer, inverter, fan } = room;
  useEffect(() => {
    try {
      const raw = localStorage.getItem(energyStorageKey) || localStorage.getItem(legacyEnergyKey);
      if (raw && [1, 2].includes(JSON.parse(raw)?.version)) {
        set(readEnergy(raw));
        from("Loaded your saved room plan. Changes here stay in this calculator.");
      }
    } catch {
      from("The saved plan could not be read. Start with the example below.");
    }
  }, []);
  const match = sizeHome(quantities, hours, buyer, inverter, fan);
  return (
    <>
      <Crumbs name="Load calculator" />
      <div className="ht-wrap ht-system">
        <div className="ht-heading">
          <div>
            <Label>Backup planner</Label>
            <h1 className="ht-display">What needs to stay on?</h1>
          </div>
          <Link className="ht-link" prefetch={false} href="/experience">
            Open the 3D room <ArrowRight />
          </Link>
        </div>
        <a className="ht-plan-jump" href="#your-setup">
          <b>
            {match.watts} W · {hours} h
          </b>
          <span>
            View setup <ChevronDown />
          </span>
        </a>
        <div className="ht-planner">
          <div className="ht-stack">
            <Notice>{source}</Notice>
            <div className="ht-box ht-stack">
              <div className="ht-between">
                <h2>Appliances</h2>
                <button
                  className="ht-link"
                  onClick={() => {
                    set({ ...room, quantities: { ...emptyRoom } });
                    from("");
                  }}
                >
                  <RotateCcw />
                  Reset counts
                </button>
              </div>
              <p className="ht-muted">Choose the appliances you’ll use at the same time.</p>
              <div>
                {appliances.map((a) => {
                  const Icon = icons[a.id],
                    n = quantities[a.id];
                  return (
                    <div className="ht-device" key={a.id}>
                      <span className="ht-square">
                        <Icon />
                      </span>
                      <div>
                        <b>{a.label}</b>
                        <small>{unitWatts(a, fan)} W each</small>
                      </div>
                      <Qty
                        min={0}
                        max={a.maxQuantity}
                        value={n}
                        onChange={(v) => set(changeQuantity(room, a.id, v))}
                        label={a.label + " quantity"}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="ht-between">
                <b>Fan type</b>
                <div className="ht-toggle">
                  {(["standard", "bldc"] as const).map((f) => (
                    <button key={f} aria-pressed={fan === f} onClick={() => set({ ...room, fan: f })}>
                      {f === "bldc" ? "BLDC" : "Standard"}
                    </button>
                  ))}
                </div>
              </div>
              <Duration hours={hours} choose={(v) => set({ ...room, hours: v })} />
              <div className="ht-fields">
                <Field label="What do you need?">
                  <select value={buyer} onChange={(e) => set({ ...room, buyer: e.target.value as Buyer })}>
                    <option value="first">A new backup system</option>
                    <option value="replacement">Replacement batteries</option>
                  </select>
                </Field>
                {buyer === "replacement" && (
                  <Field label="Existing inverter">
                    <select
                      value={inverter}
                      onChange={(e) => set({ ...room, inverter: e.target.value as Inverter })}
                    >
                      <option value="unknown">I’m not sure</option>
                      <option value="smart1100">HI-1100SW · 12 V</option>
                      <option value="heavy3500">HI-3500HC · 48 V</option>
                      <option value="other">Another model</option>
                    </select>
                  </Field>
                )}
              </div>
            </div>
          </div>
          <Result
            products={products}
            match={match}
            unknown={match.unknown}
            keep={buyer === "replacement"}
            watts={match.watts}
            hours={hours}
          />
        </div>
      </div>
      <FitCheck summary={match.message} />
    </>
  );
}

export function Inverters({ products }: Props) {
  const [watts, set] = useState(350),
    [hours, choose] = useState(2),
    [equipment, select] = useState<Equipment>("auto");
  const m = sizeLoad(watts, hours, equipment);
  const summary =
    watts +
    " W · " +
    hours +
    " h · " +
    (equipment === "auto"
      ? "Automatic match"
      : equipment === "heavy3500"
        ? "HI-3500HC · 48 V"
        : "HI-1100SW · 12 V");
  return (
    <>
      <Crumbs name="Inverters & UPS" />
      <div className="ht-wrap ht-system">
        <div className="ht-heading">
          <div>
            <Label>Inverters & UPS</Label>
            <h1 className="ht-display">Match the whole system</h1>
          </div>
          <Link className="ht-link" href="/load-calculator">
            Calculate your load <ArrowRight />
          </Link>
        </div>
        <div className="ht-planner">
          <div className="ht-box ht-stack">
            <h2>Choose a battery bank</h2>
            <div className="ht-bank-options">
              {(
                [
                  ["auto", "Find a match", "Start with the smallest set that meets your target."],
                  ["smart1100", "12 V · HI-1100SW", "1 battery · up to 880 W running load"],
                  ["heavy3500", "48 V · HI-3500HC", "4 matching batteries · up to 2,800 W running load"],
                ] as const
              ).map(([k, title, info]) => (
                <button
                  key={k}
                  aria-pressed={equipment === k}
                  onClick={() => {
                    select(k);
                    if (k !== "auto") {
                      set(k === "smart1100" ? 350 : 1100);
                      choose(2);
                    }
                  }}
                >
                  <span />
                  <div>
                    <b>{title}</b>
                    <small>{info}</small>
                  </div>
                </button>
              ))}
            </div>
            <Field label="Running load (W)" hint="Adjust watts and hours to check the set.">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={100000}
                value={watts || ""}
                onChange={(e) => set(Math.max(0, Math.min(100000, Math.round(Number(e.target.value)))))}
              />
            </Field>
            <Duration hours={hours} choose={choose} />
          </div>
          <Result match={m} products={products} watts={watts} hours={hours} />
        </div>
      </div>
      <section className="ht-light">
        <div className="ht-wrap ht-section">
          <div className="ht-heading">
            <h2>Explore the inverters</h2>
          </div>
          <Cards products={products.filter((p) => p.category === "inverters_ups")} />
        </div>
      </section>
      <FitCheck summary={summary} />
    </>
  );
}
