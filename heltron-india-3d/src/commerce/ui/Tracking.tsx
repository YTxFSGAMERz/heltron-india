"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, RefreshCw, Printer, Phone, MessageCircle, ShieldCheck } from "lucide-react";
import { whatsappLink } from "@/config/brand.config";
import {
  states,
  money,
  dateText,
  paymentAllowed,
  orderText,
  type PublicOrder,
  type Terms,
  type EventView,
} from "../model";
import { useData, send, useAction, fields } from "./http";
import { Busy, Call, Label, Notice, Row, Submit, Field, Go, Empty } from "./Parts";
import { Cost, Demo } from "./Buy";
import { Qty } from "./Catalogue";

type Response = { order: PublicOrder; events: EventView[]; offers: Terms[]; serverTime: number };

// Use elapsed time since the server snapshot. Long offers can exceed the browser timer limit.
export function useOfferStatus(order?: PublicOrder, serverTime?: number) {
  const deadline = order?.offer?.expires;
  const [reached, setReached] = useState<PublicOrder>();
  useEffect(() => {
    if (!order || !deadline || !serverTime || deadline <= serverTime) return;
    const start = performance.now();
    const lifetime = deadline - serverTime;
    let timer: number;
    const check = () => {
      const remaining = lifetime - (performance.now() - start);
      if (remaining <= 0) setReached(order);
      else timer = window.setTimeout(check, Math.min(86400000, Math.ceil(remaining)));
    };
    check();
    return () => window.clearTimeout(timer);
  }, [order, serverTime, deadline]);
  if (!order || !deadline || !serverTime) return { expired: false, allowed: false, open: false };
  const now = reached === order ? deadline : serverTime;
  const open =
    deadline > now &&
    !order.paid &&
    order.fulfilment === "waiting" &&
    order.cancellation !== "requested" &&
    order.state === "confirmed";
  const expired =
    deadline <= now &&
    !order.paid &&
    ["waiting", "scheduled"].includes(order.fulfilment) &&
    ["offered", "confirmed"].includes(order.state);
  return { expired, allowed: paymentAllowed(order, now), open };
}
export function TermsView({ offer: t, previous }: { offer: Terms; previous: number | null }) {
  return (
    <div className="ht-offer">
      <div className="ht-between">
        <h3>Offer {t.version}</h3>
        <span className="ht-tag">INR</span>
      </div>
      {t.lines.map((l) => (
        <Row key={l.id} label={l.quantity + " × " + l.sku}>
          {money(l.unit * l.quantity)}
        </Row>
      ))}
      {t.discount > 0 && <Row label="Discount">− {money(t.discount)}</Row>}
      {t.credit > 0 && <Row label="Exchange credit">− {money(t.credit)}</Row>}
      <Row label="Delivery">{money(t.delivery)}</Row>
      <Row label="Installation">{money(t.installation)}</Row>
      {t.adjustment !== 0 && <Row label="Adjustment">{money(t.adjustment)}</Row>}
      <Row label="Cash on delivery">{t.cod ? "Approved" : "Unavailable"}</Row>
      {previous !== null && previous !== t.total && <Row label="Previous total">{money(previous)}</Row>}
      <div className="ht-total">
        <span>Offer total</span>
        <strong>{money(t.total)}</strong>
      </div>
      <p>{t.reason}</p>
      <p>{t.scope}</p>
      <small>
        Valid until {dateText(t.expires)} IST ·{" "}
        <Link
          className="ht-inline-link"
          href={
            "/terms-and-conditions?v=" + (t.policy === "terms-base" ? "0" : t.policy.replace("terms-", ""))
          }
        >
          {t.policy === "terms-base" ? "Terms and conditions" : "Terms " + t.policy.replace("terms-", "")}
        </Link>
      </small>
    </div>
  );
}
function DraftEditor({ o, reload }: { o: PublicOrder; reload: () => void }) {
  const [items, set] = useState(o.estimate.lines.map(({ id, quantity }) => ({ id, quantity })));
  const f = useAction();
  return (
    <details className="ht-help ht-no-print">
      <summary>Edit saved quantities</summary>
      <div className="ht-stack">
        {items.map((l, i) => (
          <div className="ht-between" key={l.id}>
            <b>{o.estimate.lines[i].sku}</b>
            <Qty
              label={o.estimate.lines[i].sku + " draft quantity"}
              min={items.length > 1 ? 0 : 1}
              value={l.quantity}
              onChange={(quantity) => set(items.map((v, j) => (i === j ? { ...l, quantity } : v)))}
            />
          </div>
        ))}
        <p>
          Set a line to zero to remove it. We’ll recalculate the estimate and checks using current prices.
          Your shopping cart stays unchanged.
        </p>
        <Notice error>{f.error}</Notice>
        <button
          type="button"
          className="ht-btn black"
          disabled={f.pending || !items.some((l) => l.quantity)}
          onClick={() => {
            const data = { version: o.version, items: items.filter((l) => l.quantity) };
            f.run(async (key) => {
              await send("/drafts/" + o.id, data, key, "PATCH");
              reload();
            }, data);
          }}
        >
          Update draft
        </button>
      </div>
    </details>
  );
}
function Handoff({ o, reload }: { o: PublicOrder; reload: () => void }) {
  const handoff = useAction();
  const callback = useAction(),
    [tried, setTried] = useState(false),
    [show, setShow] = useState(false);
  const message =
    "Hello Heltron, I would like to request " +
    o.estimate.lines.map((l) => l.quantity + " × " + l.sku).join(", ") +
    ". Reference " +
    o.ref +
    ". Estimated total " +
    money(o.estimate.total) +
    ". " +
    (o.estimate.credit ? "Includes provisional exchange credit. " : "") +
    (o.installation ? "Please include installation. " : "") +
    (o.cod ? "I would prefer cash on delivery. " : "") +
    (o.estimate.required.length ? "Please arrange " + o.estimate.required.join(", ") + ". " : "") +
    "Please confirm availability, delivery and the final amount.";
  function open(channel: "phone" | "whatsapp") {
    const data = { version: o.version, channel };
    handoff.run(async (key) => {
      if (o.state === "draft" && !o.handoff) {
        await send("/drafts/" + o.id + "/handoff", data, key);
        reload();
      }
      if (channel === "whatsapp") setTried(true);
      window.location.assign(channel === "phone" ? "tel:+917975319194" : whatsappLink(message));
    }, data);
  }
  return (
    <div className="ht-box ht-stack ht-no-print">
      <Label>Next step</Label>
      <h2>Contact Heltron</h2>
      <p>
        Send this message to share your request. You can also call with your reference. Heltron will confirm
        the details before payment.
      </p>
      <blockquote>{message}</blockquote>
      {o.state === "draft" && !o.handoff && <DraftEditor key={o.version} o={o} reload={reload} />}
      <Notice error>{handoff.error}</Notice>
      <button type="button" className="ht-btn" disabled={handoff.pending} onClick={() => open("whatsapp")}>
        <MessageCircle />
        {handoff.pending ? "Preparing…" : tried || o.handoff ? "Retry WhatsApp" : "Open WhatsApp"}
        <ArrowRight />
      </button>
      <div className="ht-actions">
        <a
          className="ht-btn outline"
          href="tel:+917975319194"
          onClick={(e) => {
            if (!handoff.error && o.state === "draft" && !o.handoff) {
              e.preventDefault();
              open("phone");
            }
          }}
        >
          <Phone />
          Call Heltron
        </a>
        {!o.callback && (
          <button className="ht-link" onClick={() => setShow(!show)} aria-expanded={show}>
            Request a callback
          </button>
        )}
      </div>
      {o.callback ? (
        <Notice>Callback requested. Heltron can find this order using {o.ref}.</Notice>
      ) : (
        show && (
          <form
            className="ht-stack"
            onSubmit={(e) => {
              e.preventDefault();
              const d = fields(e.currentTarget);
              callback.run(async (key) => {
                await send("/drafts/" + o.id + "/callbacks", { phone: d.phone, consent: true }, key);
                reload();
              }, d);
            }}
          >
            <Field label="Mobile number">
              <input
                type="tel"
                name="phone"
                pattern="[6-9][0-9]{9}"
                required
                autoComplete="tel-national"
                placeholder="10-digit mobile number"
              />
            </Field>
            <label className="ht-check">
              <input type="checkbox" name="consent" required />
              Heltron may call me about this request.
            </label>
            <Notice error>{callback.error}</Notice>
            <Submit pending={callback.pending}>Confirm callback</Submit>
          </form>
        )
      )}
      <Demo />
    </div>
  );
}
function Decision({ o, reload }: { o: PublicOrder; reload: () => void }) {
  const f = useAction(),
    [note, set] = useState("");
  const offer = o.offer!;
  function decide(action: "accept" | "question" | "decline") {
    const body = { action, total: offer.total, version: offer.version, note };
    f.run(async (key) => {
      await send("/orders/" + o.id + "/decisions", body, key);
      reload();
    }, body);
  }
  return (
    <div className="ht-stack ht-no-print">
      <h3>Review offer {offer.version}</h3>
      <p>Confirm the revised amount here or reply to Heltron on WhatsApp. Either approval is sufficient.</p>
      <Field label="Question or note (optional)">
        <textarea value={note} onChange={(e) => set(e.target.value)} maxLength={600} />
      </Field>
      <Notice error>{f.error}</Notice>
      <button className="ht-btn" disabled={f.pending} onClick={() => decide("accept")}>
        <Check />
        Approve {money(offer.total)}
      </button>
      <div className="ht-between">
        <button disabled={f.pending} className="ht-link" onClick={() => decide("question")}>
          Ask for a review
        </button>
        <button className="ht-link" disabled={f.pending} onClick={() => decide("decline")}>
          Decline offer
        </button>
      </div>
      <a
        className="ht-link"
        href={whatsappLink(
          "I approve offer " + offer.version + " for " + o.ref + " at " + money(offer.total) + ".",
        )}
        target="_blank"
        rel="noopener noreferrer"
      >
        Reply on WhatsApp <MessageCircle />
      </a>
    </div>
  );
}
function Help({ o, reload }: { o: PublicOrder; reload: () => void }) {
  const f = useAction();
  const [sent, show] = useState("");
  const shipped = !["waiting", "scheduled"].includes(o.fulfilment);
  return (
    <details className="ht-help ht-no-print">
      <summary>Request help with this order</summary>
      {sent ? (
        <Notice>{sent}</Notice>
      ) : (
        <form
          className="ht-stack"
          onSubmit={(e) => {
            e.preventDefault();
            const data = fields(e.currentTarget);
            f.run(async (key) => {
              await send("/orders/" + o.id + "/requests", { ...data, version: o.version }, key);
              show("Heltron received your request for review.");
              reload();
            }, data);
          }}
        >
          <Field label="Request type">
            <select name="action">
              <option value="service">Service or support</option>
              {shipped
                ? !o.returnState && <option value="return">Return this order</option>
                : !o.cancellation && <option value="cancellation">Cancel this order</option>}
            </select>
          </Field>
          <Field label="Reason">
            <textarea name="reason" required maxLength={800} />
          </Field>
          <Notice error>{f.error}</Notice>
          <Submit pending={f.pending}>Send request</Submit>
        </form>
      )}
    </details>
  );
}
export function OrderView({ id, updated = false }: { id: string; updated?: boolean }) {
  const { data, busy, error, reload } = useData<Response>(id ? "/orders/" + encodeURIComponent(id) : null);
  const { allowed, expired, open } = useOfferStatus(data?.order, data?.serverTime);
  useEffect(() => {
    function refresh() {
      if (!document.hidden) reload();
    }
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, [id]);
  if (busy && !data)
    return (
      <div className="ht-wrap ht-section">
        <Busy>Checking your order…</Busy>
      </div>
    );
  if (!data || error)
    return (
      <div className="ht-wrap ht-section">
        <Empty title="Open your private order link">
          <p>
            {error?.message ||
              "Use the browser that saved your draft or ask Heltron for a replacement link. Your reference alone cannot open a private order."}
          </p>
          <div className="ht-actions">
            <Go href="/account">Sign in</Go>
            <Call />
            {error && (
              <button className="ht-link" onClick={reload}>
                Retry
              </button>
            )}
          </div>
        </Empty>
      </div>
    );
  const o = data.order,
    t = o.offer,
    live = t && t.version === o.confirmed;
  const pending = live && t.needsApproval && o.decision === "waiting" && open;
  const unconfirmed = ["draft", "received"].includes(o.state);
  return (
    <div className="ht-wrap ht-section ht-order">
      <div className="ht-heading">
        <div>
          <Label>Reference {o.ref}</Label>
          <h1 className="ht-display">{expired ? "Offer expired" : states[o.state]}</h1>
        </div>
        <div className="ht-actions ht-no-print">
          <button className="ht-link" onClick={reload} disabled={busy}>
            <RefreshCw /> Refresh
          </button>
          <button className="ht-link" onClick={() => window.print()}>
            <Printer /> Print status
          </button>
        </div>
      </div>
      {expired && t && o.cancellation !== "requested" && (
        <section className="ht-between ht-renew" aria-labelledby="ht-renew-title">
          <div>
            <h2 id="ht-renew-title">Request a new offer</h2>
            <p role="status">
              Offer {t.version} has expired. Ask Heltron to confirm the current price and stock before you
              pay.
            </p>
          </div>
          <div className="ht-actions ht-no-print">
            <Go
              href={whatsappLink(
                "Please review the price and stock for " + o.ref + " and send me a new offer.",
              )}
              external
            >
              Request on WhatsApp
            </Go>
            <Call />
          </div>
        </section>
      )}
      <div className="ht-pair">
        <div className="ht-stack">
          {updated && unconfirmed && (
            <Notice error>
              Your estimate or product checks changed. Review the saved details before sending.
            </Notice>
          )}
          {unconfirmed && <Handoff o={o} reload={reload} />}
          {!unconfirmed && (
            <div className="ht-stack ht-box">
              <h2>
                {o.state === "cancelled"
                  ? "Cancellation approved"
                  : o.state === "declined"
                    ? "Request declined"
                    : pending
                      ? "Your approval is needed"
                      : o.state === "closed"
                        ? "Order complete"
                        : expired
                          ? "Order details"
                          : allowed
                            ? "Confirmed by Heltron"
                            : "Under review"}
              </h2>
              {pending ? (
                <Decision o={o} reload={reload} />
              ) : allowed ? (
                <>
                  <p>
                    {o.paid === t!.total
                      ? "Payment received."
                      : t!.cod
                        ? "Heltron approved payment on delivery."
                        : "Arrange payment with Heltron. We will show receipt after verification."}
                  </p>
                  {o.paid < t!.total && (
                    <div className="ht-actions ht-no-print">
                      <Go
                        href={whatsappLink(orderText(o) + "\nPlease confirm the payment arrangement.")}
                        external
                      >
                        Arrange on WhatsApp
                      </Go>
                      <Call />
                    </div>
                  )}
                </>
              ) : expired ? null : (
                <p>
                  {o.decision === "questioned" || o.decision === "declined"
                    ? "Your reply is with Heltron. No payment is due."
                    : "Contact Heltron with your reference for the next step."}
                </p>
              )}
              {o.estimate.required.map((r) => (
                <Row key={r} label={r}>
                  {o.completed.includes(r) ? "Checked" : "Pending"}
                </Row>
              ))}
              <Row label="Delivery">
                {expired
                  ? "On hold"
                  : o.fulfilment !== "waiting"
                    ? o.fulfilment
                    : allowed
                      ? "Awaiting dispatch"
                      : "Not scheduled"}
              </Row>
              {!expired && o.scheduled && <Row label="Schedule">{o.scheduled}</Row>}
              {o.tracking && <Row label="Tracking">{o.tracking}</Row>}
              {o.cancellation && <Row label="Cancellation">{o.cancellation}</Row>}
              {o.returnState && <Row label="Return">{o.returnState}</Row>}
            </div>
          )}
          <div className="ht-stack">
            <h2>Activity</h2>
            <ol className="ht-timeline">
              {data.events.map((e, i) => (
                <li key={i}>
                  {e.text}
                  <small>{dateText(e.time)} IST</small>
                </li>
              ))}
            </ol>
          </div>
          {o.state !== "draft" && o.state !== "cancelled" && o.state !== "declined" && (
            <Help o={o} reload={reload} />
          )}
        </div>
        <aside className="ht-summary ht-box ht-stack">
          {t ? (
            <TermsView offer={t} previous={o.previous} />
          ) : (
            <>
              <h3>Saved selection</h3>
              {o.estimate.lines.map((l) => (
                <Row key={l.id} label={l.quantity + " × " + l.name}>
                  {money(l.quantity * l.unit)}
                </Row>
              ))}
              <Cost estimate={o.estimate} />
            </>
          )}
          <Row label="Verified payments">{money(o.paid)}</Row>
          {o.refunded > 0 && <Row label="Refunds sent">{money(o.refunded)}</Row>}
          {allowed && t && <Row label="Balance">{money(Math.max(0, t.total - o.paid))}</Row>}
          {data.offers
            .filter((v) => v.version !== t?.version)
            .map((t) => (
              <details key={t.version}>
                <summary>Earlier offer {t.version}</summary>
                <TermsView offer={t} previous={null} />
              </details>
            ))}
          <p className="ht-muted">
            Your order status is a record of the request. A payment receipt requires separate verification.
          </p>
          <Link className="ht-link" href="/account">
            View my account <ArrowRight />
          </Link>
        </aside>
      </div>
    </div>
  );
}
export function Tracking({ landing = false }: { landing?: boolean }) {
  const q = useSearchParams(),
    router = useRouter(),
    saved = useRef<string>(""),
    flow = useAction();
  const [token, show] = useState(false),
    [recent, load] = useState("");
  useEffect(() => {
    if (landing && location.hash) {
      saved.current = location.hash.slice(1);
      history.replaceState(null, "", location.pathname);
      show(true);
    }
    try {
      load(localStorage.getItem("heltron-last-order") || "");
    } catch {}
  }, [landing]);
  const id = q.get("id") || q.get("orderId");
  if (id && !token) return <OrderView id={id} updated={q.has("updated")} />;
  return (
    <section className="ht-wrap ht-section">
      <div className="ht-pair">
        <div className="ht-stack">
          <Label>Order tracking</Label>
          <h1 className="ht-display">{token ? "Your private link" : "Track your order"}</h1>
          <p>
            {token
              ? "Open the order shared by Heltron. Approving an offer is a separate step."
              : "Use the private link sent by Heltron, open the most recent draft on this device or sign in to your account."}
          </p>
          {token ? (
            <>
              <button
                className="ht-btn"
                disabled={flow.pending}
                onClick={() =>
                  flow.run(async (key) => {
                    const result = await send<{ id: string }>(
                      "/guest/exchange",
                      { token: saved.current },
                      key,
                    );
                    saved.current = "";
                    show(false);
                    try {
                      localStorage.setItem("heltron-last-order", result.id);
                    } catch {}
                    router.replace("/track?id=" + result.id);
                  })
                }
              >
                Open private order <ArrowRight />
              </button>
              <Notice error>{flow.error}</Notice>
            </>
          ) : (
            <div className="ht-actions">
              {recent && <Go href={"/track?id=" + encodeURIComponent(recent)}>Open recent order</Go>}
              <Go href="/account" kind={recent ? "outline" : ""}>
                My orders
              </Go>
            </div>
          )}
        </div>
        <aside className="ht-stack ht-box">
          <ShieldCheck size={30} />
          <h2>Lost your link?</h2>
          <p>
            Call Heltron with your reference. We’ll verify ownership before issuing a new link. Keep your
            one-time sign-in code private.
          </p>
          <a className="ht-btn black" href="tel:+917975319194">
            <Phone /> +91 79753 19194
          </a>
        </aside>
      </div>
    </section>
  );
}
