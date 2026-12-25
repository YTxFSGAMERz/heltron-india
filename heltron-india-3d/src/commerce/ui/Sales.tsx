"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import {
  canClearExpiredSchedule,
  dateText,
  states,
  money,
  orderText,
  permitted,
  uses,
  type Order,
  type Contact,
  type Terms,
  type EventView,
  type Staff,
  type Area,
  type Hold,
  type Stock,
  type SaleProduct,
} from "../model";
import type { Payment, Refund } from "../server/finance";
import { useData } from "./http";
import { Label, Notice, Row, Field } from "./Parts";
import { TermsView, useOfferStatus } from "./Tracking";
import {
  Command,
  CopyText,
  Input,
  Ownership,
  Paging,
  Panel,
  ReadState,
  Reload,
  Search,
  Select,
  dateTime,
  paise,
  type Values,
} from "./StaffParts";

type Detail = {
  serverTime: number;
  requests: { action: string; reason: string; policy: string; at: number }[];
  order: Order;
  contact: Contact | null;
  events: EventView[];
  offers: Terms[];
  ledger: Payment[];
  refunds: Refund[];
};
type Props = { o: Order; done: () => void };
const ist = (time: number) => new Date(time + 19800000).toISOString().slice(0, 16);
const path = (o: Order) => "orders/" + o.id + "/";

function OrderEntry() {
  const list = useData<{ products: SaleProduct[] }>("/products");
  const router = useRouter();
  return (
    <Panel title="Take a phone order">
      <p>Search for an existing reference first. Create a new order only for a new request.</p>
      <ReadState {...list} />
      {list.data && (
        <Command
          path="phone-orders"
          label="Save phone order"
          done={(r) => router.push("/admin/orders?order=" + r.id)}
          body={(v: Values) => ({
            phone: v.phone,
            name: v.name,
            consent: true,
            basket: {
              items: list
                .data!.products.filter((p) => Number(v[p.id]) > 0)
                .map((p) => ({ id: p.id, quantity: Number(v[p.id]) })),
              purpose: v.purpose,
              exchange: !!v.exchange,
              cod: !!v.cod,
              installation: !!v.installation,
            },
          })}
        >
          <div className="ht-fields">
            <Input name="name" label="Customer name" />
            <Input label="Mobile" name="phone" type="tel" />
            <Select label="Use" name="purpose" choices={[...uses]} />
          </div>
          <div className="ht-fields">
            {list.data.products
              .filter((p) => p.inStock)
              .map((p) => (
                <Input
                  key={p.id}
                  name={p.id}
                  label={p.sku + " · " + p.capacity}
                  type="number"
                  min={0}
                  max={999}
                  value={0}
                />
              ))}
          </div>
          {["exchange", "installation", "cod"].map((k) => (
            <label className="ht-check" key={k}>
              <input type="checkbox" name={k} />
              Requested {k === "cod" ? "cash on delivery" : k}
            </label>
          ))}
          <label className="ht-check">
            <input type="checkbox" required />
            The caller agreed to save this request and receive a follow-up.
          </label>
        </Command>
      )}
    </Panel>
  );
}

function Review({
  o,
  contact,
  done,
  expired,
  open,
}: { contact: Contact | null; expired: boolean; open: boolean } & Props) {
  const t = o.offer,
    version = o.version,
    canEdit = ["draft", "review", "received"].includes(o.state);
  const required = o.estimate.required.filter((x) => !o.completed.includes(x));
  const router = useRouter();
  return (
    <>
      {canEdit && (
        <Panel title="Record customer contact" open={!o.contactedAt}>
          <Command
            path={path(o) + "contact"}
            label="Save contact"
            done={done}
            body={(v: Values) => ({ ...v, version })}
          >
            <div className="ht-fields">
              <Select
                name="channel"
                label="Contacted via"
                value={o.channel || "whatsapp"}
                choices={["whatsapp", "phone", "website"]}
              />
              <Input name="name" label="Full name" value={contact?.name} />
              <Input name="phone" type="tel" label="Mobile" value={contact?.phone} />
              <Input name="email" type="email" label="Email (optional)" value={contact?.email} optional />
              <Input name="pin" label="PIN code" value={contact?.pin || o.basket.pin} />
              <Input name="city" label="City" value={contact?.city} />
            </div>
            <Input name="address" label="Delivery address" type="note" value={contact?.address} max={360} />
          </Command>
        </Panel>
      )}
      {o.contactedAt > 0 &&
        o.fulfilment === "waiting" &&
        !o.paid &&
        !o.cash &&
        !["cancelled", "declined"].includes(o.state) && (
          <>
            <Panel title="Checks and inspection" open={!!required.length}>
              <p>
                {required.length
                  ? "Outstanding · " + required.join(", ")
                  : "No outstanding checks on the saved estimate."}{" "}
                Check any new catalogue requirements before confirmation.
              </p>
              {o.checks.map((c) => (
                <p key={c.kind}>
                  <b>{c.kind}</b> · {dateText(c.time)}
                  <br />
                  {c.note}
                </p>
              ))}
              <Command
                label="Record check"
                path={path(o) + "checks"}
                body={(v: Values) => ({ ...v, version })}
                done={done}
                confirm={!!t}
              >
                <Select
                  label="Completed check"
                  name="kind"
                  choices={["inspection", "survey", "quotation"]}
                  value={required[0]}
                />
                <Input
                  label="Outcome"
                  name="note"
                  type="note"
                  hint="Recording a check requires a fresh offer and confirmation."
                />
              </Command>
            </Panel>
            {o.estimate.lines.length > 1 && !o.hold && (
              <Panel title="Split a mixed order">
                <Command
                  label="Create linked order"
                  path={path(o) + "split"}
                  done={(r) => router.push("/admin/orders?order=" + r.id)}
                  confirm
                  body={(v: Values, f: FormData) => ({
                    version,
                    items: f.getAll("items"),
                    reason: v.reason,
                    consent: true,
                  })}
                >
                  <p>
                    Move complete lines to a second order. Both orders return to review. A coupon stays on
                    the original order. One exchange request follows the eligible battery.
                  </p>
                  {o.estimate.lines.map((l) => (
                    <label className="ht-check" key={l.id}>
                      <input name="items" type="checkbox" value={l.id} />
                      {l.quantity} × {l.sku}
                    </label>
                  ))}
                  <Input name="reason" label="Agreement and reason" type="note" />
                  <label className="ht-check">
                    <input type="checkbox" required />
                    Customer explicitly agreed to separate orders.
                  </label>
                </Command>
              </Panel>
            )}
            <Panel title={t ? "Prepare revised offer" : "Prepare offer"} open={!required.length && !t}>
              <Command
                label="Save offer"
                path={path(o) + "offers"}
                done={done}
                body={(v: Values) => ({
                  version,
                  location: v.location,
                  delivery: paise(v.delivery),
                  installation: paise(v.installation),
                  credit: paise(v.credit),
                  adjustment: paise(v.adjustment),
                  cod: !!v.cod,
                  reason: v.reason,
                  scope: v.scope,
                  expires: dateTime(v.expires),
                })}
              >
                <div className="ht-fields">
                  <Input name="location" label="Stock location" value={o.hold?.location || o.location} />
                  <Input
                    name="expires"
                    label="Valid until (IST)"
                    type="datetime-local"
                    value={ist(Date.now() + 48 * 3600000)}
                  />
                  <Input
                    name="delivery"
                    label="Delivery (₹)"
                    type="money"
                    value={(t?.delivery || 0) / 100}
                  />
                  <Input
                    name="installation"
                    label="Installation (₹)"
                    type="money"
                    value={(t?.installation || 0) / 100}
                  />
                  <Input
                    name="credit"
                    label="Exchange credit (₹)"
                    type="money"
                    value={(t?.credit ?? o.estimate.credit) / 100}
                  />
                  <Input
                    name="adjustment"
                    label="Other adjustment (₹)"
                    type="money"
                    min={-100000000}
                    value={(t?.adjustment || 0) / 100}
                  />
                </div>
                <label className="ht-check">
                  <input name="cod" type="checkbox" defaultChecked={t?.cod ?? o.cod} />
                  Approve cash on delivery
                </label>
                <Input
                  name="scope"
                  type="note"
                  label="Included services and delivery terms"
                  value={t?.scope}
                />
                <Input name="reason" label="Explain this price to the customer" />
              </Command>
            </Panel>
            {t && !expired && o.state === "offered" && (
              <Panel title="Confirm this offer" open>
                <Command
                  path={path(o) + "confirm"}
                  label={"Confirm " + money(t.total)}
                  body={{ version, offer: t.version, verified: true }}
                  done={done}
                  confirm
                >
                  <label className="ht-check">
                    <input type="checkbox" required />I checked stock, compatibility, destination, scope and
                    the final amount on offer {t.version}.
                  </label>
                </Command>
              </Panel>
            )}
            {t && !expired && o.confirmed === t.version && (
              <Panel title="Customer reply on WhatsApp" open={o.decision === "waiting"}>
                <CopyText value={orderText(o)} label="Message to share manually" />
                {open && t.needsApproval && ["waiting", "accepted"].includes(o.decision) && (
                  <Command
                    path={path(o) + "whatsapp-decision"}
                    done={done}
                    confirm
                    label="Record WhatsApp reply"
                    body={(v: Values) => ({
                      version: t.version,
                      total: paise(v.total),
                      action: v.action,
                      note: v.note,
                    })}
                  >
                    <Select
                      name="action"
                      label="Customer reply"
                      choices={[
                        ["accept", "Accept"],
                        ["question", "Question or dispute"],
                        ["decline", "Decline"],
                      ]}
                    />
                    <Input name="total" label="Amount in reply (₹)" type="money" />
                    <Input
                      name="note"
                      label="Verified reply and time"
                      hint="Match the sender, reference, offer version and amount. Never include credentials."
                      type="note"
                      max={600}
                    />
                  </Command>
                )}
              </Panel>
            )}
          </>
        )}
      {["received", "review", "draft", "offered"].includes(o.state) && (
        <Panel title="Decline request">
          <Command
            path={path(o) + "returns"}
            body={(v: Values) => ({ version, action: "decline", reason: v.reason })}
            done={done}
            label="Decline request"
            confirm
          >
            <Input name="reason" label="Reason for customer" />
          </Command>
        </Panel>
      )}
    </>
  );
}

function Access({ o, done, readOnly = false }: Props & { readOnly?: boolean }) {
  const [url, set] = useState("");
  return (
    <Panel title="Private tracking link">
      <p>
        {readOnly
          ? "Verify ownership first. Service links provide private, read-only tracking and cannot approve offers or create requests."
          : "Verify ownership first. A new link can be opened once within seven days. Both actions invalidate previous guest access."}
      </p>
      <Command
        label={readOnly ? "Create tracking link" : "Create private link"}
        confirm
        path={path(o) + "guest-links"}
        body={{ version: o.version, revoke: false }}
        done={(r) => {
          set(location.origin + r.path);
          done();
        }}
      >
        <label className="ht-check">
          <input type="checkbox" required />I verified identity and the delivery channel.
        </label>
      </Command>
      {url && (
        <CopyText
          value={url}
          label={
            readOnly
              ? "Share read-only tracking with the verified customer"
              : "Share privately with the verified customer"
          }
        />
      )}
      <Command
        label="Revoke guest access"
        confirm
        path={path(o) + "guest-links"}
        body={{ version: o.version, revoke: true }}
        done={() => {
          set("");
          done();
        }}
      />
    </Panel>
  );
}
function Holds({ o, done }: Props) {
  const h = o.hold,
    version = o.version;
  if (
    !h &&
    (["draft", "cancelled", "declined", "closed"].includes(o.state) ||
      !["waiting", "scheduled"].includes(o.fulfilment))
  )
    return null;
  return (
    <Panel title={h ? "Manage reservation" : "Reserve stock"} open={!!h}>
      <p>
        {h
          ? h.location + " · " + h.owner + " · review " + dateText(h.until) + " IST"
          : "Reserves the quantities shown for every line at one location. You will own this hold."}
      </p>
      {h && h.until < Date.now() && <Notice error>Review overdue. The units remain reserved.</Notice>}
      {o.state !== "cancelled" && (
        <Command
          label={h ? "Extend hold" : "Reserve all lines"}
          path={path(o) + (h ? "extend" : "reserve")}
          body={(v: Values) => ({
            version,
            location: h?.location || v.location,
            until: dateTime(v.until),
            reason: v.reason,
          })}
          done={done}
        >
          {!h && <Input name="location" label="Location" value={o.location} />}
          <Input
            name="until"
            label="Review time (IST)"
            type="datetime-local"
            value={ist(Math.max(h?.until ?? 0, Date.now()) + 86400000)}
          />
          <Input name="reason" label="Reason" />
        </Command>
      )}
      {h && (
        <Command
          path={path(o) + "release"}
          done={done}
          label="Release hold"
          body={(v: Values) => ({ version, reason: v.reason })}
          confirm
        >
          <Input name="reason" label="Release reason" />
        </Command>
      )}
    </Panel>
  );
}

function Handover({ o, done, allowed, expired }: Props & { allowed: boolean; expired: boolean }) {
  const [selected, set] = useState("");
  const t = o.offer;
  if (expired && t && canClearExpiredSchedule(o, t.expires))
    return (
      <Panel title="Delivery on hold" open>
        <p>Clear the old schedule to send this order back to sales. Any stock reservation will stay in place.</p>
        <Command
          path={path(o) + "fulfilment"}
          done={done}
          confirm
          label="Clear expired schedule"
          body={(v: Values) => ({ version: o.version, action: "unschedule", note: v.note })}
        >
          <Input name="note" label="Reason for clearing this schedule" />
        </Command>
      </Panel>
    );
  if (!t || !allowed || o.state !== "confirmed") return null;
  const actions: [string, string][] = [];
  if (["waiting", "scheduled"].includes(o.fulfilment))
    actions.push(["schedule", "Schedule delivery"], ["dispatch", "Dispatch"]);
  if (o.fulfilment === "dispatched")
    actions.push(["deliver", "Confirm delivery"], ["failed", "Failed delivery"]);
  if (o.fulfilment === "failed") actions.push(["retry", "Reschedule"]);
  if (o.fulfilment === "delivered" && o.installation) actions.push(["install", "Confirm installation"]);
  if (
    t.cod &&
    !o.cash &&
    o.paid < t.total &&
    ["dispatched", "delivered", "installed"].includes(o.fulfilment)
  )
    actions.push(["cash", "Record cash collected"]);
  if (!actions.length) return null;
  const action = actions.find(([a]) => a === selected)?.[0] || actions[0][0];
  return (
    <Panel title="Delivery and installation">
      <Field label="Next step">
        <select value={action} onChange={(e) => set(e.target.value)}>
          {actions.map(([a, b]) => (
            <option key={a} value={a}>
              {b}
            </option>
          ))}
        </select>
      </Field>
      <Command
        key={action}
        path={path(o) + "fulfilment"}
        done={done}
        confirm
        label="Record delivery step"
        body={(v: Values) => ({
          version: o.version,
          action,
          note: v.note,
          serials: v.serials
            ? v.serials
                .split(/[\n,]+/)
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
          cash: paise(v.cash || "0"),
        })}
      >
        {action === "dispatch" && (
          <Input
            name="serials"
            label="Serial numbers in order, one per unit"
            type="note"
            max={22000}
            hint="Separate each serial with a comma or a new line."
          />
        )}
        {action === "cash" && <Input name="cash" type="money" label="Actual amount collected (₹)" />}
        <Input
          name="note"
          label={
            action === "dispatch"
              ? "Tracking reference"
              : action === "schedule"
                ? "Agreed date and time"
                : "Details"
          }
          hint="Delivery notes may appear in tracking."
        />
      </Command>
    </Panel>
  );
}
function Returns({ o, s, done }: Props & { s: Staff }) {
  const options: [string, string][] = [];
  if (permitted(s, "service")) {
    if (o.cancellation === "requested")
      options.push(["cancel", "Approve cancellation"], ["refuse", "Decline cancellation"]);
    if (o.returnState === "requested")
      options.push(["collect", "Arrange collection"], ["refuse", "Decline return"]);
    if (o.returnState === "collecting") options.push(["receive", "Mark return received"]);
  }
  if (permitted(s, "inventory") && o.returnState === "received")
    options.push(
      ["quarantine", "Quarantine after inspection"],
      ["restock", "Return inspected units to stock"],
    );
  return !options.length ? null : (
    <Panel title="Resolve cancellation or return" open>
      <Command
        label="Record decision"
        confirm
        path={path(o) + "returns"}
        done={done}
        body={(v: Values) => ({ ...v, version: o.version })}
      >
        <Select name="action" label="Decision" choices={options} />
        <Input
          name="reason"
          label="Reason and inspection findings"
          hint="The reason may be shown to the customer."
          type="note"
        />
      </Command>
    </Panel>
  );
}

function Finance({
  o,
  ledger,
  refunds,
  done,
  allowed,
}: Props & { allowed: boolean } & Pick<Detail, "ledger" | "refunds">) {
  const t = o.offer,
    version = o.version;
  return (
    <>
      {t && o.state === "confirmed" && allowed && t.total > o.paid && (
        <Panel title="Verify a receipt">
          <Command
            path={path(o) + "payment"}
            confirm
            done={done}
            label="Verify receipt"
            body={(v: Values) => ({
              version,
              offer: t.version,
              amount: paise(v.amount),
              method: o.cash ? "cash" : "transfer",
              evidence: v.evidence,
              verified: true,
            })}
          >
            <p>
              {o.cash
                ? "Cash recorded · " + money(o.cash)
                : "Transfer · outstanding " + money(t.total - o.paid)}
            </p>
            <Input name="amount" type="money" label="Amount received (₹)" />
            <Input
              name="evidence"
              label="Receipt or bank reference"
              hint="Never enter banking credentials."
            />
            <label className="ht-check">
              <input type="checkbox" required />
              Verified against the bank statement or cash handover.
            </label>
          </Command>
        </Panel>
      )}
      {ledger.length > 0 && (
        <Panel title="Receipts and refunds" open={o.refundPending > 0}>
          {ledger.map((p) => (
            <div key={p.id} className="ht-stack">
              <Row label={p.method + " · " + p.evidence}>{money(p.amount)}</Row>
              <small>
                {dateText(p.at)} · Refunded {money(p.refunded)} · Pending {money(p.pending)}
              </small>
              {p.amount > p.refunded + p.pending && (
                <Command
                  path={path(o) + "refund"}
                  done={done}
                  label="Approve refund"
                  confirm
                  body={(v: Values) => ({
                    version,
                    amount: paise(v.amount),
                    receipt: p.id,
                    reason: v.reason,
                  })}
                >
                  <Input name="amount" type="money" label="Refund (₹)" />
                  <Input name="reason" label="Reason or correction details" />
                </Command>
              )}
            </div>
          ))}
          {refunds.map((r) => (
            <div className="ht-stack" key={r.id}>
              <Row label={r.reason + " · " + r.state}>{money(r.amount)}</Row>
              {r.state === "approved" ? (
                <Command
                  path={path(o) + "reconcile"}
                  label="Reconcile refund"
                  done={done}
                  confirm
                  body={(v: Values) => ({
                    version,
                    refund: r.id,
                    result: v.result,
                    evidence: v.evidence,
                  })}
                >
                  <Select name="result" label="Actual outcome" choices={["sent", "failed"]} />
                  <Input name="evidence" label="Transfer or failure reference" />
                </Command>
              ) : (
                <small>
                  {dateText(r.resolvedAt)} · {r.evidence}
                </small>
              )}
            </div>
          ))}
        </Panel>
      )}
    </>
  );
}

function OrderDesk({ s, area, detail, done }: { s: Staff; area: Area; detail: Detail; done: () => void }) {
  const { order: o, contact, events, offers } = detail,
    t = o.offer;
  const { allowed, expired, open } = useOfferStatus(o, detail.serverTime);
  const sale = permitted(s, "sales");
  return (
    <>
      <div className="ht-between">
        <Link className="ht-link" href={"/admin/" + area}>
          Back to list
        </Link>
        <Reload reload={done} />
      </div>
      <div className="ht-record">
        <div className="ht-stack">
          <div className="ht-box ht-stack">
            <div className="ht-between">
              <Label>{o.ref}</Label>
              <span className="ht-tag">{states[o.state]}</span>
            </div>
            <h2>{money(t?.total ?? o.estimate.total)}</h2>
            <small>
              {dateText(o.createdAt)} IST · {o.purpose} · Revision {o.version}
            </small>
            {o.parent && (
              <Link className="ht-link" href={"/admin/" + area + "?order=" + o.parent}>
                Original order
              </Link>
            )}
            {o.linked?.map((id, i) => (
              <Link className="ht-link" key={id} href={"/admin/" + area + "?order=" + id}>
                Linked order {i + 1}
              </Link>
            ))}
            {contact && (
              <div>
                <h3>{contact.name || "Callback"}</h3>
                <a href={"tel:+91" + contact.phone}>{contact.phone}</a>
                <p>{contact.email}</p>
                <p>{[contact.address, contact.city, contact.pin].filter(Boolean).join(" · ")}</p>
              </div>
            )}
            {o.estimate.lines.map((l) => (
              <div key={l.id}>
                <Row label={l.sku + " × " + l.quantity}>{money(l.unit * l.quantity)}</Row>
                <small>
                  {l.name} · {l.voltage} V · {l.check.join(", ") || "standard"}
                </small>
              </div>
            ))}
            <Row label="Initial estimate">{money(o.estimate.total)}</Row>
            <p>
              {[
                o.basket.exchange && "Exchange",
                o.installation && "Installation",
                o.cod && "Cash on delivery",
                o.basket.coupon && "Coupon " + o.basket.coupon,
              ]
                .filter(Boolean)
                .join(" · ") || "Standard order"}
            </p>
            {t && (
              <>
                {expired && (
                  <Notice error>
                    {o.fulfilment === "scheduled"
                      ? "Offer expired. Dispatch must clear the old schedule before sales can prepare a new offer."
                      : "Offer expired. Review stock and prepare new terms before confirming or collecting payment."}
                  </Notice>
                )}
                <TermsView offer={t} previous={o.previous} />
                <Row label="Customer decision">{o.decision}</Row>
              </>
            )}
            <Row label="Verified payments">{money(o.paid)}</Row>
            {!!o.cash && <Row label="Cash to reconcile">{money(o.cash)}</Row>}
            {!!o.refunded && <Row label="Refunded">{money(o.refunded)}</Row>}
            <Row label="Stock">{o.hold ? "Held at " + o.hold.location : "No active hold"}</Row>
            <Row label="Fulfilment">{o.fulfilment}</Row>
            {o.tracking && <p>{o.tracking}</p>}
            {o.scheduled && <p>{o.scheduled}</p>}
            {o.serials.length > 0 && <p>{o.serials.join(", ")}</p>}
            {o.cancellation && <Row label="Cancellation">{o.cancellation}</Row>}
            {o.returnState && <Row label="Return">{o.returnState}</Row>}
          </div>
          {detail.requests.length > 0 && (
            <Panel title="Customer requests" open>
              {detail.requests.map((r) => (
                <div key={r.at}>
                  <b>
                    {r.action} · {r.policy}
                  </b>
                  <p>{r.reason}</p>
                  <small>{dateText(r.at)} IST</small>
                </div>
              ))}
            </Panel>
          )}
          <Panel title="Activity and earlier offers" open>
            {events.map((e, i) => (
              <p key={i}>
                <b>{e.text}</b>
                <br />
                {dateText(e.time)} IST
              </p>
            ))}
            {offers
              .filter((v) => v.version !== t?.version)
              .map((v) => (
                <TermsView key={v.version} offer={v} previous={null} />
              ))}
          </Panel>
        </div>
        <div className="ht-stack">
          <div key={o.version} className="ht-stack">
            <Returns s={s} o={o} done={done} />
            {sale && <Review o={o} open={open} expired={expired} contact={contact} done={done} />}
            {permitted(s, "inventory") && <Holds o={o} done={done} />}
            {permitted(s, "finance") && (
              <Finance
                o={o}
                allowed={allowed}
                ledger={detail.ledger}
                refunds={detail.refunds}
                done={done}
              />
            )}
            {permitted(s, "dispatch") && <Handover o={o} expired={expired} allowed={allowed} done={done} />}
          </div>
          {!!o.contactedAt && permitted(s, "sales", "service") && (
            <Access o={o} done={done} readOnly={s.roles.includes("service")} />
          )}
          {sale && !!o.contactedAt && (
            <Ownership type="order" customer={o.customerId} done={done} version={o.version} id={o.id} />
          )}
        </div>
      </div>
    </>
  );
}

function Ledger({ kind }: { kind: "refunds" | "payments" }) {
  const [after, move] = useState("");
  const q = useData<{ rows: (Payment | Refund)[]; after: string }>("/admin/" + kind + "?after=" + after);
  return (
    <Panel title={kind === "payments" ? "Verified receipts" : "Refunds"}>
      <ReadState {...q} />
      {q.data?.rows.map((r) => (
        <Link className="ht-record-link" href={"/admin/payments?order=" + r.order} key={r.id}>
          <div>
            <b>{r.ref}</b>
            <small>
              {dateText(r.at)} · {"state" in r ? r.state : r.method}
            </small>
          </div>
          <strong>{money(r.amount)}</strong>
          <ChevronRight />
        </Link>
      ))}
      {q.data && !q.data.rows.length && <p>No entries yet.</p>}
      <Paging after={after} move={move} next={q.data?.after} />
    </Panel>
  );
}

export function Sales({ s, area, orderId }: { s: Staff; area: Area; orderId: string }) {
  const [after, move] = useState(""),
    [search, find] = useState("");
  const q = useData<{ rows: Order[]; after: string }>(
    orderId ? null : "/admin/orders?q=" + encodeURIComponent(search) + "&after=" + after,
  );
  const view = useData<Detail>(orderId ? "/admin/orders/" + encodeURIComponent(orderId) : null);
  if (orderId)
    return (
      <div className="ht-stack">
        <ReadState {...view} />
        {view.data && <OrderDesk key={orderId} detail={view.data} s={s} area={area} done={view.reload} />}
      </div>
    );
  return (
    <div className="ht-stack">
      {area === "orders" && <OrderEntry />}
      {area === "payments" && (
        <>
          <Ledger kind="payments" />
          <Ledger kind="refunds" />
        </>
      )}
      <div className="ht-between">
        <Search
          label="Order reference"
          submit={(v) => {
            find(v);
            move("");
          }}
        />
        <Reload reload={q.reload} />
      </div>
      <ReadState {...q} />
      {q.data && (
        <div className="ht-work-list">
          <h2>Orders</h2>
          {!q.data.rows.length && <p>No matching orders.</p>}
          {q.data.rows.map((o) => (
            <Link key={o.id} className="ht-record-link" href={"/admin/" + area + "?order=" + o.id}>
              <div>
                <b>{o.ref}</b>
                <small>
                  {dateText(o.updatedAt)} · {states[o.state]} · {o.fulfilment}
                </small>
              </div>
              <div>
                <b>{money(o.offer?.total ?? o.estimate.total)}</b>
                <small>
                  {o.hold
                    ? "Reserved"
                    : o.cash
                      ? "Cash pending"
                      : o.refundPending
                        ? "Refund pending"
                        : o.callback
                          ? "Callback"
                          : o.purpose}
                </small>
              </div>
              <ChevronRight />
            </Link>
          ))}
          <Paging after={after} move={move} next={q.data.after} />
        </div>
      )}
    </div>
  );
}

function ReservationList() {
  const [after, move] = useState("");
  const q = useData<{ rows: (Hold & { id: string; ref: string })[]; after: string }>(
    "/admin/reservations?after=" + after,
  );
  return (
    <Panel title="Active reservations" open>
      <ReadState {...q} />
      {q.data?.rows.map((h) => (
        <Link className="ht-record-link" key={h.id} href={"/admin/inventory?order=" + h.id}>
          <div>
            <b>
              {h.ref} · {h.location}
            </b>
            <small>
              {h.items.reduce((n, x) => n + x.quantity, 0)} units · {h.owner}
            </small>
          </div>
          <b className={h.until < Date.now() ? "late" : ""}>{dateText(h.until)}</b>
          <ChevronRight />
        </Link>
      ))}
      {q.data && !q.data.rows.length && <p>No active holds.</p>}
      <Paging after={after} move={move} next={q.data?.after} />
    </Panel>
  );
}

export function Inventory() {
  const [location, choose] = useState("main");
  const q = useData<{ rows: Stock[]; products: SaleProduct[] }>(
    "/admin/inventory?location=" + encodeURIComponent(location),
  );
  const [order, set] = useState("");
  const lookup = useData<{ rows: Order[] }>(order ? "/admin/orders?q=" + encodeURIComponent(order) : null);
  return (
    <div className="ht-stack">
      <ReservationList />
      <div className="ht-box ht-stack">
        <h2>Reserve an order</h2>
        <Search label="Order reference" submit={set} />
        <ReadState {...lookup} />
        {lookup.data?.rows.map((o) => (
          <Link key={o.id} className="ht-link" href={"/admin/inventory?order=" + o.id}>
            {o.ref} · {states[o.state]} <ChevronRight />
          </Link>
        ))}
        {lookup.data && !lookup.data.rows.length && <p>No matching order.</p>}
      </div>
      <div className="ht-between">
        <Search label="Stock location" initial={location} submit={(v) => choose(v || "main")} />
        <Reload reload={q.reload} />
      </div>
      <h2>Stock at {location}</h2>
      <ReadState {...q} />
      {q.data?.products.map((p) => {
        const r = q.data!.rows.find((r) => r.sku === p.sku);
        const free = (r?.onHand || 0) - (r?.reserved || 0);
        return (
          <Panel key={location + p.id + r?.version} title={p.sku + " · " + free + " available"}>
            <h3>{p.name}</h3>
            <p>
              {r?.onHand || 0} on hand · {r?.reserved || 0} reserved · {r?.quarantine || 0} quarantined
            </p>
            <Command
              label="Post adjustment"
              path="inventory/adjust"
              done={q.reload}
              confirm
              body={(v: Values) => ({
                version: r?.version ?? 0,
                location,
                product: p.id,
                quantity: Number(v.quantity),
                reason: v.reason,
              })}
            >
              <Input
                name="quantity"
                label="Units to add or remove"
                hint="Enter a negative number to reduce on-hand stock."
                type="number"
              />
              <Input name="reason" label="Reason and evidence reference" />
            </Command>
          </Panel>
        );
      })}
    </div>
  );
}
