"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  LoaderCircle,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  Plus,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { estimateProduct, formatRuntime } from "@/lib/power";
import {
  actionFor,
  caption,
  categories,
  title,
  emptyBasket,
  price,
  money,
  calculate,
  exchangeEligible,
  type SaleProduct,
  type Basket,
  type Estimate,
} from "../model";
import { ApiError, get, send, useAction, useData, failure } from "./http";
import { Crumbs, Label, ProductPhoto, Field, Go, Notice, Busy, Row, Empty, Call } from "./Parts";
import { Cards, CompareCheck, Qty } from "./Catalogue";

export function PinCheck({ pin, onChange }: { pin: string; onChange: (s: string) => void }) {
  const [result, show] = useState(""),
    action = useAction(),
    active = useRef(pin);
  active.current = pin;
  return (
    <form
      className="ht-pin"
      onSubmit={(e) => {
        e.preventDefault();
        action.run(async () => {
          const data = await get<{ manualReview: boolean; city?: string; codAvailable: boolean }>(
            "/pincode?pin=" + pin,
          );
          if (active.current !== pin) return;
          show(
            data.manualReview
              ? "We accept requests here. Heltron will confirm delivery, installation and cash eligibility individually."
              : data.city +
                  " is in our delivery directory. " +
                  (data.codAvailable ? "You may request cash on delivery. " : "") +
                  "Heltron confirms availability and charges.",
          );
        }, pin);
      }}
    >
      <div>
        <MapPin size={18} />
        <input
          required
          aria-label="Delivery PIN"
          value={pin}
          onChange={(e) => {
            show("");
            action.setError("");
            onChange(e.target.value.replace(/\D/g, "").slice(0, 6));
          }}
          inputMode="numeric"
          pattern="[1-9][0-9]{5}"
          placeholder="Enter delivery PIN"
          autoComplete="postal-code"
        />
        <button disabled={action.pending}>{action.pending ? "Checking…" : "Check PIN"}</button>
      </div>
      {result && <small role="status">{result}</small>}
      <Notice error>{action.error}</Notice>
    </form>
  );
}
export function Demo() {
  const [shown, toggle] = useState(false);
  return (
    <div className="ht-demo">
      <button className="ht-row" onClick={() => toggle(!shown)} aria-expanded={shown}>
        <span>Online payment</span>
        <b>Coming soon</b>
        <Plus />
      </button>
      {shown && (
        <div>
          {["UPI", "Credit or debit card", "Net banking"].map((label) => (
            <button type="button" disabled key={label}>
              {label}
              <span>Coming soon</span>
            </button>
          ))}
          <p>Heltron arranges payment only after confirming your order.</p>
        </div>
      )}
    </div>
  );
}
function remember(body: Basket, fallback: string) {
  const key = "heltron-draft-request";
  const selection = JSON.stringify(body);
  try {
    const previous = JSON.parse(sessionStorage.getItem(key) || "null");
    if (
      previous?.selection === selection &&
      previous?.key &&
      Date.now() - previous.started < 24 * 3600000
    )
      return previous.key as string;
    sessionStorage.setItem(key, JSON.stringify({ selection, key: fallback, started: Date.now() }));
  } catch {
    /* The action retains its key in memory. */
  }
  return fallback;
}
export function Save({
  b,
  estimate,
  disabled = false,
}: {
  b: Basket;
  estimate: Estimate;
  disabled?: boolean;
}) {
  const router = useRouter(),
    action = useAction(),
    [committed, set] = useState(""),
    [interrupted, setInterrupted] = useState("");
  const retry = interrupted === JSON.stringify(b) && !!action.error;
  if (process.env.NEXT_PUBLIC_HELTRON_READ_ONLY === "true")
    return (
      <div className="ht-save">
        <button className="ht-btn block" disabled>
          Ordering disabled in preview
        </button>
      </div>
    );
  if (committed) return <Go href={committed}>Open saved order</Go>;
  return (
    <div className="ht-save">
      <button
        className="ht-btn block"
        disabled={disabled || action.pending}
        onClick={() =>
          action.run(async (fallback) => {
            const key = remember(b, fallback);
            let saved: { id: string; ref: string; estimate: Estimate };
            try {
              saved = await send<typeof saved>("/drafts", b, key);
            } catch (error) {
              if (error instanceof ApiError && (!error.status || error.status >= 500)) {
                setInterrupted(JSON.stringify(b));
                throw new Error(
                  "We couldn’t confirm your draft. Retry with the same selection to check for a saved reference.",
                  { cause: error },
                );
              }
              setInterrupted("");
              throw error;
            }
            try {
              localStorage.setItem("heltron-last-order", saved.id);
              sessionStorage.removeItem("heltron-draft-request");
            } catch {}
            const changed =
              saved.estimate.total !== estimate.total ||
              saved.estimate.required.join() !== estimate.required.join();
            const dest =
              "/order-confirmation?id=" + encodeURIComponent(saved.id) + (changed ? "&updated=1" : "");
            set(dest);
            router.push(dest);
          }, b)
        }
      >
        {action.pending
          ? "Saving your draft…"
          : retry
            ? "Retry saving draft"
            : actionFor(estimate.required)}
        {action.pending ? <LoaderCircle className="ht-spin" /> : <ArrowRight />}
      </button>
      <Notice error>{!interrupted || retry ? action.error : ""}</Notice>
      {retry ? (
        <section className="ht-phone-order" aria-label="Order by phone">
          <h3>Order by phone</h3>
          <p>
            Read these model codes and quantities to Heltron. Ask the team to check for an existing
            request first.
          </p>
          <ul>
            {estimate.lines.map((line) => (
              <li key={line.id}>
                <strong>{line.sku}</strong>
                <span>Qty {line.quantity}</span>
              </li>
            ))}
          </ul>
          <Call />
        </section>
      ) : (
        !interrupted &&
        action.error && (
          <div className="ht-actions">
            <button className="ht-link" onClick={() => router.refresh()}>
              Refresh prices
            </button>
            <Call />
          </div>
        )
      )}
      {!retry && (
        <small>
          Your reference is saved first. Review the message before sending it, or use the same reference
          by phone.
        </small>
      )}
    </div>
  );
}
function Technical({ p }: { p: SaleProduct }) {
  const [watts, setWatts] = useState(200);
  return (
    <section className="ht-band ht-spec" id="specifications">
      <div className="ht-wrap ht-pair">
        <div className="ht-stack">
          <Label>{p.sku} / Engineering</Label>
          <h2>Technical details</h2>
          {p.category === "tubular_batteries" && estimateProduct(p, watts).hours > 0 ? (
            <div className="ht-runtime">
              <label>
                Estimated backup at <b>{watts} W</b>
                <input
                  type="range"
                  min={60}
                  max={800}
                  step={10}
                  value={watts}
                  onChange={(e) => setWatts(+e.target.value)}
                />
              </label>
              <strong>{formatRuntime(estimateProduct(p, watts).hours)}</strong>
              <p>
                One battery with a constant load. Appliance start-up, temperature and battery age affect
                actual backup.
              </p>
              <Link href="/load-calculator" className="ht-link">
                Plan my appliance load <ArrowRight />
              </Link>
            </div>
          ) : (
            <p className="ht-muted">
              Check the stated voltage and equipment requirements with the Heltron team before selecting
              a system.
            </p>
          )}
        </div>
        <div className="ht-techlist">
          <Row label="Rated capacity">{p.capacity}</Row>
          <Row label="Voltage">{p.voltage} V</Row>
          <details>
            <summary>
              All specifications <Plus />
            </summary>
            {Object.entries(p.specs)
              .filter(([k]) => !(p.sku === "HTB-100TT" && k.includes("Dimensions")))
              .map(([k, v]) => (
                <Row key={k} label={k}>
                  {v}
                </Row>
              ))}
          </details>
          <details>
            <summary>
              Warranty & service <Plus />
            </summary>
            <p>{p.warranty}</p>
            <Link href="/warranty-policy" className="ht-link">
              View warranty policy <ArrowRight />
            </Link>
          </details>
        </div>
      </div>
    </section>
  );
}
export function ProductDetail({
  p,
  products,
  qty = 1,
}: {
  p: SaleProduct;
  products: SaleProduct[];
  qty?: number;
}) {
  const cart = useCart();
  const [count, setCount] = useState(qty),
    [exchange, setExchange] = useState(false),
    [added, setAdded] = useState(false);
  const b = { ...emptyBasket, items: [{ id: p.id, quantity: count }], exchange, pin: cart.basket.pin };
  const estimate = p.inStock ? calculate(b, [p]) : null;
  const related = products
    .filter((x) => x.id !== p.id)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 3);
  return (
    <>
      <Crumbs name={p.sku} parent={["Products", "/products"]} />
      <section className="ht-pdp ht-wrap ht-pair">
        <div className="ht-product-visual">
          <ProductPhoto p={p} large priority />
          <div className="ht-between">
            <CompareCheck p={p} />
            <Link
              className="ht-link"
              href={cart.compare.includes(p.id) ? "/compare" : "#specifications"}
            >
              {cart.compare.includes(p.id) ? "View comparison" : "Technical details"}
              <ArrowRight />
            </Link>
          </div>
        </div>
        <div className="ht-purchase">
          <Label>
            {categories[p.category]}
            <span>{p.sku}</span>
          </Label>
          <h1 className="ht-display">
            <strong>{p.capacity}</strong> {title(p)}
          </h1>
          <p>{p.shortDescription}</p>
          <div className="ht-fit">
            <div>
              <ShieldCheck />
              <div>
                <b>{p.warrantyMonths} months</b>
                <span>{p.sku === "HSP-3KW-OG" ? "Panel performance" : "Model warranty"}</span>
              </div>
            </div>
            <Link
              href={
                p.category === "solar_solutions"
                  ? "/solar-solutions"
                  : p.category === "mobility_traction"
                    ? "/e-ride"
                    : "/load-calculator"
              }
            >
              <Truck />
              <div>
                <b>{p.voltage} V system</b>
                <span>Check compatibility</span>
              </div>
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="ht-price-line">
            <div>
              <small>Estimated price</small>
              <strong>{estimate ? money(estimate.total) : price(p.sellingPrice)}</strong>
            </div>
            {estimate && (
              <Qty
                value={count}
                onChange={(n) => {
                  setAdded(false);
                  setCount(n);
                }}
              />
            )}
          </div>
          {estimate && exchangeEligible(p) && (
            <label className="ht-check">
              <input
                type="checkbox"
                checked={exchange}
                onChange={(e) => setExchange(e.target.checked)}
              />
              Request an exchange · up to {money(Math.min(200000, estimate.subtotal))} provisional credit
            </label>
          )}
          {estimate?.required.length ? (
            <p className="ht-checks">Before confirmation · {estimate.required.join(", ")}</p>
          ) : null}
          {estimate ? (
            <>
              <div className="ht-purchase-buttons">
                <Save b={b} estimate={estimate} disabled={!cart.ready} />
                {added ? (
                  <Go href="/cart" kind="outline">
                    View cart
                  </Go>
                ) : (
                  <button
                    className="ht-btn outline"
                    disabled={!cart.ready}
                    onClick={() => {
                      cart.addToCart(p, count);
                      if (exchange) cart.modify({ exchange });
                      setAdded(true);
                    }}
                  >
                    <ShoppingBag /> Add to cart
                  </button>
                )}
              </div>
              <Demo />
            </>
          ) : (
            <Empty title="Currently unavailable">
              <Go href="/contact-us">Ask about availability</Go>
            </Empty>
          )}
          <PinCheck pin={cart.basket.pin} onChange={(pin) => cart.modify({ pin })} />
        </div>
      </section>
      <Technical p={p} />
      {related.length > 0 && (
        <section className="ht-wrap ht-section">
          <div className="ht-heading">
            <h2>Other models to explore</h2>
            <Link href="/products" className="ht-link">
              All products <ArrowRight />
            </Link>
          </div>
          <Cards products={related} />
        </section>
      )}
    </>
  );
}
export function Cost({ estimate }: { estimate: Estimate }) {
  return (
    <div>
      <Row label="Products">{money(estimate.subtotal)}</Row>
      {!!estimate.discount && <Row label="Coupon">− {money(estimate.discount)}</Row>}
      {!!estimate.credit && <Row label="Exchange estimate">− {money(estimate.credit)}</Row>}
      <Row label="Delivery & installation">To confirm</Row>
      <div className="ht-total">
        <span>Estimated total</span>
        <strong>{money(estimate.total)}</strong>
      </div>
    </div>
  );
}
function CheckoutAccount() {
  const auth = useData<{ id: string }>("/session");
  const channels = useData<{ phone?: boolean; sms?: boolean; email?: boolean; whatsapp?: boolean }>(
    auth.error?.status === 401 ? "/credentials" : null,
  );
  const options = channels.data;
  if (!auth.data && !(options?.phone || options?.sms || options?.email || options?.whatsapp))
    return null;
  return (
    <div className="ht-between ht-checkout-account">
      <div>
        <strong>{auth.data ? "Signed in" : "Guest checkout"}</strong>
        <p>
          {auth.data
            ? "Your new order will appear in your account."
            : "Sign in before saving to keep this order in your account."}
        </p>
      </div>
      <Link className="ht-link" href={auth.data ? "/account" : "/account?from=checkout"}>
        {auth.data ? "My account" : "Sign in or join"} <ArrowRight />
      </Link>
    </div>
  );
}

export function BasketPage({
  products,
  checkout = false,
}: {
  products: SaleProduct[];
  checkout?: boolean;
}) {
  const cart = useCart(),
    b = cart.basket;
  const [code, setCode] = useState(""),
    [message, setMessage] = useState("");
  const rows = b.items.map((i) => ({ ...i, p: products.find((p) => p.id === i.id) }));
  const exchange = rows.some((x) => x.p && exchangeEligible(x.p));
  let estimate: Estimate | undefined,
    problem = "";
  if (b.items.length)
    try {
      estimate = calculate(b, products);
    } catch (e) {
      problem = failure(e);
    }
  const name = checkout ? "Review your order" : "Your cart";
  return (
    <>
      <Crumbs name={name} parent={checkout ? ["Cart", "/cart"] : ["Shop", "/shop"]} />
      <div className="ht-wrap ht-basket">
        <h1 className="ht-display">{name}</h1>
        {!cart.ready ? (
          <Busy />
        ) : !rows.length ? (
          <Empty title="Your cart is empty">
            <p>Find a battery, inverter or solar system for your setup.</p>
            <Go href="/products">Explore products</Go>
          </Empty>
        ) : (
          <div className="ht-pair">
            <div className="ht-stack">
              {checkout && process.env.NEXT_PUBLIC_HELTRON_READ_ONLY !== "true" && <CheckoutAccount />}
              {checkout && (
                <div className="ht-between">
                  <h2>Selected products</h2>
                  <Link className="ht-link" href="/cart">
                    Edit cart
                  </Link>
                </div>
              )}
              {cart.offlineStorage && (
                <Notice error>Storage is unavailable. Keep this tab open while you finish.</Notice>
              )}
              {rows.map(({ id, p, quantity }) => (
                <div className="ht-cartline" key={id}>
                  {p && (
                    <Link href={"/products/" + p.slug}>
                      <ProductPhoto p={p} />
                    </Link>
                  )}
                  <div>
                    <small>{p?.sku || id}</small>
                    <h3>{p ? caption(p) : "Unavailable model"}</h3>
                    {p && (
                      <p>
                        {price(p.sellingPrice)} × {quantity}
                      </p>
                    )}
                    {estimate?.lines
                      .find((line) => line.id === id)
                      ?.check.map((check) => (
                        <span key={check} className="ht-tag ht-alert">
                          Needs {check}
                        </span>
                      ))}
                    {!checkout && (
                      <Qty
                        value={quantity}
                        label={(p?.sku || id) + " quantity"}
                        onChange={(n) => cart.updateQuantity(id, n)}
                      />
                    )}
                    {p && !p.inStock && <Notice error>Unavailable</Notice>}
                    {p && cart.prices[id] !== undefined && cart.prices[id] !== p.sellingPrice && (
                      <Notice>
                        Previous unit estimate {price(cart.prices[id])}. Current price{" "}
                        {price(p.sellingPrice)}.
                      </Notice>
                    )}
                  </div>
                  <div>
                    {p && <strong>{price(p.sellingPrice * quantity)}</strong>}
                    {!checkout && (
                      <button
                        aria-label={"Remove " + (p?.sku || id)}
                        className="ht-icon"
                        onClick={() => cart.removeFromCart(id)}
                      >
                        <Trash2 />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <div className="ht-stack">
                <h3>Delivery preferences</h3>
                <PinCheck pin={b.pin} onChange={(pin) => cart.modify({ pin })} />
                <div>
                  {(exchange || b.exchange) && (
                    <label className="ht-check">
                      <input
                        type="checkbox"
                        checked={b.exchange}
                        onChange={(e) => cart.modify({ exchange: e.target.checked })}
                      />
                      Exchange one old battery. Heltron confirms the credit after inspection.
                    </label>
                  )}
                  <label className="ht-check">
                    <input
                      type="checkbox"
                      checked={b.installation}
                      onChange={(e) => cart.modify({ installation: e.target.checked })}
                    />
                    Request installation
                  </label>
                  <label className="ht-check">
                    <input
                      type="checkbox"
                      checked={b.cod}
                      onChange={(e) => cart.modify({ cod: e.target.checked })}
                    />
                    Request cash on delivery, subject to confirmation
                  </label>
                </div>
                <Field label="Purchase type">
                  <select
                    value={b.purpose}
                    onChange={(e) => cart.modify({ purpose: e.target.value as Basket["purpose"] })}
                  >
                    <option value="retail">Individual purchase</option>
                    <option value="fleet">Fleet</option>
                    <option value="bulk">Bulk</option>
                    <option value="custom">Custom system</option>
                  </select>
                </Field>
              </div>
            </div>
            <aside className="ht-summary ht-stack ht-box">
              <h2>{checkout ? "Order request" : "Cart summary"}</h2>
              {b.coupon ? (
                <div className="ht-between">
                  <span>{b.coupon}</span>
                  <button className="ht-link" onClick={() => cart.applyCoupon("")}>
                    Remove coupon
                  </button>
                </div>
              ) : (
                <form
                  className="ht-coupon"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setMessage(cart.applyCoupon(code) ? "" : "Check this coupon and try again.");
                  }}
                >
                  <input
                    aria-label="Coupon code"
                    placeholder="Coupon code"
                    maxLength={30}
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                  <button className="ht-link">Apply</button>
                </form>
              )}
              <Notice error>{problem || message}</Notice>
              {!!b.pin && !/^[1-9]\d{5}$/.test(b.pin) && (
                <Notice error>Enter a valid PIN or clear the field.</Notice>
              )}
              {estimate && (
                <>
                  <Cost estimate={estimate} />
                  {!!estimate.required.length && (
                    <div className="ht-note">
                      Required before confirmation · {estimate.required.join(", ")}
                    </div>
                  )}
                  {checkout ? (
                    <>
                      <p className="ht-muted">
                        Share your contact and delivery details with Heltron on WhatsApp or by phone.
                        Payment follows confirmation of the stock, total and delivery terms.
                      </p>
                      <Save
                        b={b}
                        estimate={estimate}
                        disabled={!!b.pin && !/^[1-9]\d{5}$/.test(b.pin)}
                      />
                      <p className="ht-muted">
                        Review the{" "}
                        <Link href="/terms-and-conditions" className="ht-inline-link">
                          terms
                        </Link>{" "}
                        and{" "}
                        <Link href="/privacy-policy" className="ht-inline-link">
                          privacy policy
                        </Link>{" "}
                        before saving.
                      </p>
                    </>
                  ) : (
                    <Go href="/checkout">Review order</Go>
                  )}
                </>
              )}
              <Demo />
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
