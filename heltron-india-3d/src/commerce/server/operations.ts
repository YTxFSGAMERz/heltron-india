import { z } from "zod";
import { FieldPath, type Query } from "firebase-admin/firestore";
import { type Staff, type Task, type Order, ensure, permitted } from "../model";
import { key, note, revision, staffSchema } from "../contracts";
import type { CaseRow } from "../cases";
import { doc, read, audit, type Change } from "./records";
import { type Actor, notFound, requireRole, recent } from "./session";
import { loadOrder, update, publicView, detail } from "./orders";
import { caseDetail } from "./cases";
import { initialGuides } from "../reading";
import { policies } from "../policies";
import { catalogue, liveContent } from "./catalogue";
import { db } from "./firebase";

export async function setStaff(c: Change, id: string, body: unknown) {
  const owner = requireRole(c.actor, "owner");
  recent(c.actor);
  const { version, active, reason, roles, name } = staffSchema.parse(body);
  const old = await read<Staff>(c.tx, "staff", id);
  ensure(version === (old?.version ?? 0), "Reload this staff member first.");
  ensure(
    id !== owner.id || (active && roles.includes("owner")),
    "Another owner must approve changing your own owner access.",
  );
  const next = { id, name, roles: [...new Set(roles)], version: version + 1, active };
  c.tx.set(doc("staff", id), next);
  audit(c, "access", id, name, reason);
  return { staff: next };
}
export async function linkCustomer(c: Change, id: string, body: unknown) {
  requireRole(c.actor, "sales", "service");
  recent(c.actor);
  const d = z
    .strictObject({
      type: z.enum(["order", "case"]),
      customer: key.or(z.literal("")),
      version: revision,
      reason: note,
      verified: z.literal(true),
    })
    .parse(body);
  if (d.customer)
    ensure((await c.tx.get(doc("customers", d.customer))).exists, "Use a verified customer account.");
  if (d.type === "case") {
    requireRole(c.actor, "service");
    const row = await read<CaseRow>(c.tx, "cases", id);
    ensure(row?.role === "service" && row.version === d.version, "Check the latest service case.");
    const units = await c.tx.get(db().collection("warranty_registrations").where("case", "==", id));
    for (const unit of units.docs) c.tx.update(unit.ref, { customerId: d.customer });
    c.tx.update(doc("cases", id), { customerId: d.customer, version: row.version + 1, updatedAt: c.now });
    audit(c, "customer-link", id, row.ref, d.reason);
  } else {
    requireRole(c.actor, "sales");
    const o = await loadOrder(c, id, d.version);
    ensure(o.contactedAt && o.state !== "draft", "Verify contact first.");
    update(
      c,
      o,
      { customerId: d.customer, grantVersion: o.grantVersion + 1, browser: "" },
      "customer-link",
      d.reason,
    );
  }
  c.tx.create(doc("customerLinks", c.op), { ...d, id, at: c.now, by: c.actor.uid });
  return { id };
}
export async function setTask(c: Change, id: string, body: unknown) {
  const d = z
    .strictObject({
      version: revision,
      action: z.enum(["claim", "assign", "followup", "complete", "reopen"]),
      note: z.string().trim().max(500).default(""),
      owner: key.optional(),
      due: z.int().min(0).optional(),
    })
    .parse(body);
  const t = await read<Task>(c.tx, "tasks", id);
  if (!t) notFound();
  const user = requireRole(c.actor, t.role);
  ensure(t.version === d.version, "This task has changed. Reload the queue.", 409, "stale");
  ensure(t.open === (d.action !== "reopen"), "Check the task status.");
  const patch: Partial<Task> = { version: t.version + 1, updatedAt: c.now };
  if (d.action === "claim" || d.action === "assign") {
    ensure(!t.owner || d.note, "Give a reason to take over this task.", 422);
    const owner = d.action === "claim" ? user : await read<Staff>(c.tx, "staff", key.parse(d.owner));
    ensure(owner && permitted(owner, t.role), "Select an active staff member for this queue.");
    patch.owner = owner.id;
    patch.ownerName = owner.name;
  } else {
    ensure(d.note, "Add a note about this action.", 422);
    if (d.action === "followup") {
      ensure(d.due && d.due > c.now, "Choose a future time.");
      patch.due = d.due;
      patch.next = d.note;
    } else {
      ensure(
        t.kind !== "hold" || d.action === "reopen",
        "Extend, release or dispatch the stock to resolve a hold.",
      );
      patch.open = d.action === "reopen";
    }
  }
  c.tx.update(doc("tasks", id), patch);
  audit(c, d.action, id, t.ref, d.note);
  c.tx.create(doc("tasks", id).collection("history").doc(), { ...d, at: c.now, by: user.id });
  return { id, task: { ...t, ...patch } };
}
async function page(
  query: Query,
  params: URLSearchParams,
  sort = "updatedAt",
  dir: "asc" | "desc" = "desc",
  limit = 40,
) {
  const after = params.get("after");
  let q = query.orderBy(sort, dir).orderBy(FieldPath.documentId(), dir);
  if (after) {
    const i = after.indexOf("."),
      v = Number(after.slice(0, i)),
      id = key.parse(after.slice(i + 1));
    ensure(i > 0 && Number.isSafeInteger(v), "Check the page cursor.", 400);
    q = q.startAfter(v, id);
  }
  const list = (await q.limit(limit + 1).get()).docs;
  const rows = list.slice(0, limit).map((s) => s.data());
  const last = list[limit - 1];
  return { rows, after: list.length > limit ? String(last.get(sort)) + "." + last.id : "" };
}
function filtered(s: Staff, q: Query) {
  return s.roles.includes("owner") ? q : q.where("role", "in", s.roles);
}
export async function account(a: Actor, section: string, params: URLSearchParams) {
  if (!a.uid) notFound();
  const name =
    section === "orders"
      ? "orders"
      : section === "service"
        ? "cases"
        : section === "warranties"
          ? "warranty_registrations"
          : "";
  if (!name) notFound();
  const data = await page(db().collection(name).where("customerId", "==", a.uid), params);
  if (section === "orders") return { ...data, rows: data.rows.map((r) => publicView(r as Order)) };
  if (section === "warranties")
    return {
      ...data,
      rows: data.rows.map(({ id, ref, sku, serial, purchase, warranty, status }) => ({
        id,
        ref,
        sku,
        serial,
        purchase,
        warranty,
        status,
      })),
    };
  return {
    ...data,
    rows: data.rows.map(({ id, ref, kind, status, next, visit, updatedAt }) => ({
      id,
      ref,
      kind,
      status,
      next,
      visit,
      updatedAt,
    })),
  };
}
export async function adminRead(a: Actor, path: string[], p: URLSearchParams) {
  const s = requireRole(a),
    [section, id, tail] = path;
  if (section === "me") return { staff: s };
  if (section === "orders") {
    requireRole(a, "sales", "service", "inventory", "finance", "dispatch");
    if (id) return detail(a, id, true);
    const q = p.get("q")?.trim();
    let data;
    if (q) {
      const ref = await doc("references", key.parse(q.toUpperCase())).get();
      const oid = ref.get("type") === "order" ? ref.get("id") : key.parse(q);
      const row = (await doc("orders", oid).get()).data();
      data = { rows: row?.ref ? [row] : [], after: "" };
    } else data = await page(db().collection("orders"), p);
    return {
      ...data,
      rows: data.rows
        .filter((t) => t?.ref)
        .map((t) => ({
          ...publicView(t as Order),
          hold: t.hold,
          location: t.location,
          cash: t.cash,
          refundPending: t.refundPending,
        })),
    };
  }
  if (section === "tasks") {
    const q = filtered(
      s,
      db()
        .collection("tasks")
        .where("open", "==", p.get("closed") !== "true"),
    );
    const work = await page(q, p, "createdAt", "asc", 60);
    // Include urgent holds even if their creation time puts them outside the oldest page.
    if (!p.has("after") && p.get("closed") !== "true") {
      const due = await q
        .where("due", ">", 0)
        .where("due", "<=", Date.now())
        .orderBy("due", "asc")
        .limit(60)
        .get();
      work.rows = [
        ...new Map([...due.docs.map((x) => x.data()), ...work.rows].map((t) => [t.id, t])).values(),
      ];
    }
    const staff = (await db().collection("staff").where("active", "==", true).limit(100).get()).docs.map(
      (d) => ({ id: d.id, name: d.get("name") }),
    );
    return { ...work, staff };
  }
  if (section === "cases" || section === "applications") {
    if (id) return caseDetail(a, id);
    const role = z
      .enum(["sales", "partners", "service", "enquiries", "recruitment"])
      .parse(section === "applications" ? "recruitment" : p.get("role"));
    requireRole(a, role);
    const q = p.get("q")?.trim();
    if (q) {
      const ref = await doc("references", key.parse(q.toUpperCase())).get();
      const row = (
        await doc("cases", ref.get("type") === "case" ? ref.get("id") : key.parse(q)).get()
      ).data();
      return { rows: row?.role === role ? [row] : [], after: "" };
    }
    return page(db().collection("cases").where("role", "==", role), p);
  }
  if (section === "customers") {
    requireRole(a, "sales", "service");
    const id = p.get("id");
    if (!id) return { rows: [], after: "" };
    const entry = await doc("customers", key.parse(id)).get();
    return {
      rows: entry.exists
        ? [
            {
              id: entry.id,
              phone: "•••• " + String(entry.get("phone")).slice(-4),
              verifiedAt: entry.get("verifiedAt"),
            },
          ]
        : [],
      after: "",
    };
  }
  if (section === "inventory" || section === "reservations") {
    requireRole(a, "inventory", "sales", "dispatch");
    if (section === "reservations")
      return page(db().collection("reservations").where("state", "==", "held"), p, "until", "asc");
    const location = key.parse(p.get("location") || "main");
    const rows = (
      await db().collection("inventory").where("location", "==", location).limit(500).get()
    ).docs.map((s) => s.data());
    return { rows, products: await catalogue(true) };
  }
  if (section === "catalogue" || section === "content") {
    requireRole(a, "editor", "publisher");
    const group = section === "catalogue" ? "products" : "content";
    if (id && tail === "history")
      return {
        rows: (await doc(group, id).collection("history").orderBy("at", "desc").limit(30).get()).docs.map(
          (d) => d.data(),
        ),
      };
    const drafts = await db().collection("editorDrafts").where("type", "==", group).limit(200).get();
    const rows =
      group === "products"
        ? await catalogue(true)
        : [
            ...new Map(
              [...initialGuides, ...policies, ...(await liveContent())].map((e) => [e.id, e]),
            ).values(),
          ];
    return { rows, drafts: drafts.docs.map((d) => d.data()) };
  }
  if (section === "reports") return reports(a, p);
  if (section === "payments" || section === "refunds") {
    requireRole(a, "finance");
    return page(db().collection(section), p, "at");
  }
  if (section === "audit") {
    requireRole(a, "owner");
    return page(db().collection("auditLog"), p, "time");
  }
  if (section === "staff") {
    requireRole(a, "owner");
    return { rows: (await db().collection("staff").limit(100).get()).docs.map((d) => d.data()) };
  }
  notFound();
}
async function reports(a: Actor, p: URLSearchParams) {
  const s = requireRole(a, "finance", "reports");
  const date = z.iso
    .date()
    .parse(p.get("date") || new Date(Date.now() + 19800000).toISOString().slice(0, 10));
  const start = Date.parse(date + "T00:00:00+05:30"),
    end = start + 86400000;
  const range = (name: string, field: string) =>
    db().collection(name).where(field, ">=", start).where(field, "<", end);
  const [orders, payments, refunds, open, overdue, service] = await Promise.all([
    range("orders", "firstConfirmedAt").get(),
    range("payments", "at").get(),
    range("refunds", "resolvedAt").get(),
    db().collection("tasks").where("open", "==", true).count().get(),
    db()
      .collection("reservations")
      .where("state", "==", "held")
      .where("until", "<=", Date.now())
      .count()
      .get(),
    range("cases", "createdAt").get(),
  ]);
  const sum = (rows: typeof payments.docs, field: string) =>
    rows.reduce((n, d) => n + (Number(d.get(field)) || 0), 0);
  const sent = refunds.docs.filter((d) => d.get("state") === "sent");
  const received = sum(payments.docs, "amount"),
    repaid = sum(sent, "amount");
  const ordersTotal = orders.docs.reduce((n, d) => n + Number(d.get("firstConfirmedAmount") || 0), 0);
  const outstanding = orders.docs.reduce(
    (n, d) =>
      n +
      (d.get("state") === "confirmed"
        ? Math.max(0, Number(d.get("offer.total")) - Number(d.get("paid")))
        : 0),
    0,
  );
  const work = service.docs.filter((d) => d.get("role") === "service");
  const responses = work.filter((d) => d.get("responded"));
  const report = {
    date,
    confirmed: orders.size,
    cancelled: orders.docs.filter((o) => o.get("state") === "cancelled").length,
    payments: payments.size,
    refunds: sent.length,
    open: open.data().count,
    overdue: overdue.data().count,
    service: work.length,
    unresolved: work.filter((d) => !["declined", "resolved", "verified"].includes(d.get("status"))).length,
    firstResponse: responses.length
      ? Math.round(
          responses.reduce((n, d) => n + d.get("responded") - d.get("createdAt"), 0) /
            responses.length /
            60000,
        )
      : null,
    ordersTotal,
    received,
    repaid,
    net: received - repaid,
    outstanding,
  };
  if (p.get("export") === "true") {
    recent(a);
    await db()
      .collection("auditLog")
      .add({ type: "report-export", by: s.id, time: Date.now(), ref: date, detail: "Daily summary" });
  }
  return { report };
}
