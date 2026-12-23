"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  type SaleProduct,
  price,
  categories,
  caption,
  title,
  actionFor,
  requirements,
  emptyBasket,
} from "../model";
import { ProductPhoto, Label, Go, Empty, Field, Crumbs, Notice } from "./Parts";

export function Qty({
  value,
  onChange,
  label = "Quantity",
  min = 1,
  max = 999,
}: {
  value: number;
  onChange: (n: number) => void;
  label?: string;
  min?: number;
  max?: number;
}) {
  return (
    <div className="ht-qty">
      <button
        type="button"
        aria-label={"Decrease " + label}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus />
      </button>
      <input
        type="number"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Math.max(min, Math.min(max, Math.trunc(Number(e.target.value)))))}
        onFocus={(e) => e.target.select()}
      />
      <button
        type="button"
        aria-label={"Increase " + label}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
export function CompareCheck({ p }: { p: SaleProduct }) {
  const { compare, toggle } = useCart();
  const included = compare.includes(p.id);
  return (
    <label className="ht-compare-check">
      <input
        type="checkbox"
        checked={included}
        onChange={() => toggle(p.id)}
        disabled={!included && compare.length >= 3}
      />
      <span>
        {included ? "Selected" : compare.length === 3 ? "Limit of 3" : "Compare"}
        <span className="sr-only"> {p.sku}</span>
      </span>
    </label>
  );
}
export function ProductCard({ p, index = 4 }: { p: SaleProduct; index?: number }) {
  const url = "/products/" + p.slug;
  const checks = requirements(p, emptyBasket, 1);
  return (
    <article className="ht-product">
      <Link href={url} aria-label={"View " + caption(p) + " · " + p.sku} className="ht-product-art">
        <ProductPhoto p={p} priority={index < 3} />
        <span className="ht-model">{p.sku}</span>
        <span className="ht-open">
          <ArrowUpRight />
        </span>
      </Link>
      <div className="ht-product-copy">
        <p>{categories[p.category]}</p>
        <h3>
          <Link href={url}>{caption(p)}</Link>
        </h3>
        <div className="ht-subline">
          {p.voltage} V<span />
          {p.warrantyMonths} months{p.sku === "HSP-3KW-OG" ? " · panel performance" : " warranty"}
        </div>
        <div className="ht-between">
          <span>
            <strong>{price(p.sellingPrice)}</strong> <small>estimate</small>
          </span>
          <CompareCheck p={p} />
        </div>
        {!p.inStock ? (
          <strong className="ht-tag">Unavailable</strong>
        ) : (
          checks.length > 0 && (
            <Link className="ht-link" href={url}>
              {actionFor(checks)} <ArrowRight />
            </Link>
          )
        )}
      </div>
    </article>
  );
}
export function Cards({ products }: { products: SaleProduct[] }) {
  return (
    <div className="ht-cards">
      {products.map((p, i) => (
        <ProductCard key={p.id} p={p} index={i} />
      ))}
    </div>
  );
}
function ShopLine({ p }: { p: SaleProduct }) {
  const [qty, setQty] = useState(1);
  const cart = useCart();
  const checks = requirements(p, emptyBasket, qty);
  const [added, setAdded] = useState(false);
  return (
    <article className="ht-shopline">
      <Link href={"/products/" + p.slug}>
        <ProductPhoto p={p} />
        <div>
          <small>{p.sku}</small>
          <h3>{caption(p)}</h3>
          <span>
            {p.voltage} V · {p.inStock ? "Available to request" : "Currently unavailable"}
          </span>
        </div>
      </Link>
      <strong>{price(p.sellingPrice)}</strong>
      <Qty
        value={qty}
        onChange={(n) => {
          setQty(n);
          setAdded(false);
        }}
        label={p.sku + " quantity"}
      />
      {checks.length > 0 ? (
        <Go href={"/products/" + p.slug + "?qty=" + qty} kind="small outline">
          {actionFor(checks)}
        </Go>
      ) : added ? (
        <Go href="/cart" kind="small black">
          View cart
        </Go>
      ) : (
        <button
          className="ht-btn small"
          onClick={() => {
            cart.addToCart(p, qty);
            setAdded(true);
          }}
          disabled={!p.inStock || !cart.ready}
        >
          <ShoppingBag />
          Add to cart
        </button>
      )}
    </article>
  );
}
function Showcase({ products }: { products: SaleProduct[] }) {
  const [index, select] = useState(0);
  const showcase = products.filter((p) =>
    ["HTB-150TT", "HI-1100SW", "HER-120TR", "HSB-150C10"].includes(p.sku),
  );
  const p = showcase[index] ?? products[0];
  return (
    <section className="ht-range">
      <div className="ht-wrap">
        <div className="ht-range-copy">
          <Label>Heltron products</Label>
          <h1 className="ht-display">
            Power for
            <br />
            every day.
          </h1>
          <p>Compare batteries, inverters and solar systems for your home or business.</p>
          <Go href="/load-calculator" kind="white">
            Size my backup
          </Go>
        </div>
        {p && (
          <div className="ht-range-stage">
            <Link href={"/products/" + p.slug} key={p.id} className="ht-featured-item">
              <ProductPhoto p={p} priority />
              <div className="ht-featured-tag">
                <strong>{p.capacity}</strong>
                {title(p)}
                <ArrowUpRight />
              </div>
            </Link>
            <div className="ht-slides" role="group" aria-label="Featured product">
              {showcase.map((item, i) => (
                <button
                  key={item.sku}
                  aria-label={"Show " + caption(item)}
                  aria-pressed={p.id === item.id}
                  onClick={() => select(i)}
                >
                  <i />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <svg className="ht-phone-sweep" viewBox="0 0 390 240" preserveAspectRatio="none" aria-hidden>
        <path d="M0 0H390C150 4 121 83 0 112Z" fill="white" />
        <path d="M0 0H352C133 9 119 71 0 96Z" fill="currentColor" />
        <path d="M0 106C122 80 153 8 390 0C159 16 134 87 0 113Z" fill="currentColor" />
      </svg>
      <svg className="ht-range-sweep" viewBox="0 0 1440 410" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H1010C778 28 806 356 520 410H0Z" fill="white" />
        <path d="M0 0H952C721 82 784 337 475 410H0Z" fill="currentColor" />
        <path d="M550 410C812 305 790 27 1036 -2C793 49 852 340 588 410Z" fill="currentColor" />
      </svg>
    </section>
  );
}
type Filter = {
  category: string;
  q: string;
  max: string;
  capacity: string;
  sort: string;
  available: boolean;
};
const clear: Filter = { category: "", q: "", max: "", capacity: "", sort: "", available: false };
function readFilters(query: Pick<URLSearchParams, "get" | "has">): Filter {
  const category = query.get("category") || "",
    sort = query.get("sort") || "",
    max = query.get("max") || "";
  return {
    category: Object.hasOwn(categories, category) ? category : "",
    q: (query.get("q") || "").slice(0, 100),
    max: /^\d{1,10}$/.test(max) ? max : "",
    capacity: (query.get("capacity") || "").slice(0, 45),
    sort: ["low", "high", "warranty"].includes(sort) ? sort : "",
    available: query.has("available"),
  };
}
export function Browse({ products, shop = false }: { products: SaleProduct[]; shop?: boolean }) {
  const query = useSearchParams(),
    cart = useCart();
  const [f, apply] = useState(() => readFilters(query));
  const [pending, setPending] = useState<Filter>(f);
  const search = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  function set(d: Partial<Filter>) {
    const p = new URLSearchParams();
    const selected = { ...f, ...d };
    apply(selected);
    Object.entries(selected).forEach(([key, value]) => {
      if (value) p.set(key, String(value));
    });
    window.history.replaceState(
      null,
      "",
      location.pathname + (p.size ? "?" + p.toString() : "") + location.hash,
    );
  }
  useEffect(() => {
    // A route update can arrive after the next keystroke. Only apply the current URL.
    if (query.toString() !== new URLSearchParams(location.search).toString()) return;
    apply(readFilters(query));
    if (query.get("find")) search.current?.focus();
  }, [query]);
  const items = products.filter(
    (p) =>
      (!f.category || p.category === f.category) &&
      (!f.available || p.inStock) &&
      (!f.capacity || p.capacity === f.capacity) &&
      (!f.max || p.sellingPrice <= Number(f.max)) &&
      [p.name, p.sku, p.shortDescription, p.capacity]
        .join(" ")
        .toLowerCase()
        .replaceAll(" ", "")
        .includes(f.q.toLowerCase().replaceAll(" ", "")),
  );
  if (f.sort)
    items.sort((a, b) =>
      f.sort === "low"
        ? a.sellingPrice - b.sellingPrice
        : f.sort === "high"
          ? b.sellingPrice - a.sellingPrice
          : b.warrantyMonths - a.warrantyMonths,
    );
  const extra = !!(f.capacity || f.max || f.available);
  return (
    <>
      {shop ? (
        <div className="ht-wrap ht-shop-head">
          <div>
            <Label>Shop by model</Label>
            <h1 className="ht-display">Quick order</h1>
            <p>Choose quantities by model. Heltron will check stock and the final price.</p>
          </div>
          <Go href="/cart" kind="black">
            View cart ({cart.totalItems})
          </Go>
        </div>
      ) : (
        <Showcase products={products} />
      )}
      <section className="ht-wrap ht-browse" id="browse" aria-label="Product results">
        <div className="ht-between ht-browse-head">
          <h2>
            {shop ? "Price list" : "Explore the range"} <small>({items.length})</small>
          </h2>
          <div className="ht-search">
            <Search />
            <input
              value={f.q}
              maxLength={100}
              type="search"
              ref={search}
              onChange={(e) => set({ q: e.target.value })}
              placeholder="Search by name or model"
              aria-label="Search by name or model"
            />
          </div>
        </div>
        <div className="ht-filterline">
          <div className="ht-categories" role="group" aria-label="Product categories">
            {[["", "All products"], ...Object.entries(categories)].map(([v, name]) => (
              <button
                key={name}
                aria-pressed={f.category === v}
                onClick={() => set({ category: v, capacity: "" })}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="ht-filters">
            <button
              onClick={() => {
                setPending(f);
                dialog.current?.showModal();
              }}
            >
              <SlidersHorizontal />
              Filters{extra ? " •" : ""}
            </button>
            <label>
              <span className="sr-only">Sort by</span>
              <select value={f.sort} onChange={(e) => set({ sort: e.target.value })}>
                <option value="">Featured</option>
                <option value="low">Price ↑</option>
                <option value="high">Price ↓</option>
                <option value="warranty">Warranty</option>
              </select>
            </label>
          </div>
        </div>
        {extra && (
          <button className="ht-link" onClick={() => set(clear)}>
            Clear filters <X />
          </button>
        )}
        {!!cart.compare.length && !shop && (
          <div className="ht-compare-status">
            <span>
              {cart.compare.length === 3
                ? "Three selected. Remove one to choose another model."
                : cart.compare.length + " of 3 selected"}
            </span>
            <Link href="/compare">
              Compare ({cart.compare.length})<ArrowRight />
            </Link>
          </div>
        )}
        {items.length ? (
          shop ? (
            <div className="ht-list">
              {items.map((p) => (
                <ShopLine key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <Cards products={items} />
          )
        ) : (
          <Empty title="No matching models">
            <p>Try a different capacity or model number.</p>
            <button className="ht-btn" onClick={() => set(clear)}>
              Clear filters
            </button>
          </Empty>
        )}
      </section>
      <dialog ref={dialog} aria-label="Filter products" className="ht-dialog">
        <div className="ht-stack">
          <div className="ht-between">
            <h2>Filters</h2>
            <button className="ht-icon" aria-label="Close filters" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <Field label="Product type">
            <select
              value={pending.category}
              onChange={(e) => setPending({ ...pending, category: e.target.value, capacity: "" })}
            >
              <option value="">All products</option>
              {Object.entries(categories).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Capacity">
            <select
              value={pending.capacity}
              onChange={(e) => setPending({ ...pending, capacity: e.target.value })}
            >
              <option value="">Any capacity</option>
              {[
                ...new Set(
                  products
                    .filter((p) => !pending.category || p.category === pending.category)
                    .map((p) => p.capacity),
                ),
              ].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Maximum budget (₹)">
            <input
              type="number"
              min={1}
              value={pending.max}
              placeholder="No limit"
              onChange={(e) => setPending({ ...pending, max: e.target.value })}
            />
          </Field>
          <label className="ht-check">
            <input
              type="checkbox"
              checked={pending.available}
              onChange={(e) => setPending({ ...pending, available: e.target.checked })}
            />
            Available to request
          </label>
          <div className="ht-between">
            <button className="ht-link" onClick={() => setPending(clear)}>
              Clear
            </button>
            <button
              className="ht-btn"
              onClick={() => {
                set(pending);
                dialog.current?.close();
              }}
            >
              Apply filters <Check />
            </button>
          </div>
        </div>
      </dialog>
      <section className="ht-band">
        <div className="ht-wrap ht-between">
          <div className="ht-stack">
            <Label>Home backup</Label>
            <h2>How many hours do you need?</h2>
          </div>
          <Go href="/load-calculator">Calculate my load</Go>
        </div>
      </section>
    </>
  );
}
export function Compare({ products }: { products: SaleProduct[] }) {
  const cart = useCart();
  const [diff, toggle] = useState(false);
  const chosen = cart.compare.flatMap((id) => products.filter((p) => p.id === id));
  const keys = [
    "Estimated price",
    "Rated capacity",
    "Voltage",
    "Use",
    "Warranty",
    "First step",
    ...new Set(chosen.flatMap((v) => Object.keys(v.specs))),
  ];
  function get(p: SaleProduct, k: string) {
    switch (k) {
      case "Estimated price":
        return price(p.sellingPrice);
      case "Rated capacity":
        return p.capacity;
      case "Voltage":
        return p.voltage + " V";
      case "Use":
        return categories[p.category];
      case "Warranty":
        return p.warranty;
      case "First step":
        return p.inStock ? actionFor(requirements(p, emptyBasket, 1)) : "Unavailable";
      default:
        return p.specs[k] || "—";
    }
  }
  return (
    <>
      <Crumbs name="Compare" parent={["Products", "/products"]} />
      <div className="ht-wrap ht-compare ht-stack">
        <h1 className="ht-display">Compare models</h1>
        <p>
          Compare up to three products. Ah describes battery capacity, while VA describes an inverter’s
          output rating.
        </p>
        <div className="ht-between">
          {cart.compare.length < 3 ? (
            <select aria-label="Add a model" value="" onChange={(e) => cart.toggle(e.target.value)}>
              <option value="" disabled>
                Choose a model to compare
              </option>
              {products
                .filter((p) => !cart.compare.includes(p.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {caption(p)} · {p.sku}
                  </option>
                ))}
            </select>
          ) : (
            <strong>3 of 3 selected</strong>
          )}
          <label className="ht-check">
            <input type="checkbox" checked={diff} onChange={(e) => toggle(e.target.checked)} />
            Show differences only
          </label>
        </div>
        {cart.compare
          .filter((id) => !products.some((p) => p.id === id))
          .map((id) => (
            <Notice key={id} error>
              Selected model unavailable. <button onClick={() => cart.toggle(id)}>Remove</button>
            </Notice>
          ))}
        {new Set(chosen.map((p) => p.category)).size > 1 && (
          <Notice>
            These products serve different purposes. Check compatibility before combining them.
          </Notice>
        )}
        {chosen.length ? (
          <div className="ht-scroll" role="region" aria-label="Model specifications" tabIndex={0}>
            <table className="ht-table">
              <thead>
                <tr>
                  <th scope="col">Model</th>
                  {chosen.map((p) => (
                    <th key={p.id} scope="col">
                      <button
                        className="ht-icon"
                        aria-label={"Remove " + p.sku}
                        onClick={() => cart.toggle(p.id)}
                      >
                        <X />
                      </button>
                      <Link href={"/products/" + p.slug}>
                        <ProductPhoto p={p} />
                        {caption(p)}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {keys
                  .filter(
                    (k) => !diff || chosen.length < 2 || new Set(chosen.map((p) => get(p, k))).size > 1,
                  )
                  .map((k) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      {chosen.map((p) => (
                        <td key={p.id}>{get(p, k)}</td>
                      ))}
                    </tr>
                  ))}
                <tr>
                  <th scope="row">Details</th>
                  {chosen.map((p) => (
                    <td key={p.id}>
                      <Link className="ht-link" href={"/products/" + p.slug}>
                        {p.sku}
                        <ChevronRight />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="Select your first model">
            <Go href="/products">Browse products</Go>
          </Empty>
        )}
      </div>
    </>
  );
}
