import { stat } from "node:fs/promises";
import { join } from "node:path";
import { type Transaction } from "firebase-admin/firestore";
import { z } from "zod";
import { cache } from "react";
import { checks, uses, ensure, reviewedCatalogue, type SaleProduct } from "../model";
import { key, note, text, phone, pin } from "../contracts";
import { configured, db } from "./firebase";
import { doc, read, audit, type Change } from "./records";
import { recent, requireRole } from "./session";

const publication = z.strictObject({
  id: key,
  revision: z.int().min(0),
  reason: note,
  action: z.enum(["publish", "restore", "discard"]),
  source: z.int().min(1).optional(),
});
const shared = { id: key, version: z.int().min(0), reason: note, published: z.boolean() };
const image = z
  .string()
  .regex(/^\/(images|experience\/frames|media)\/[a-zA-Z0-9_/-]+\.(jpg|png|webp|avif)$/);
const productInput = z.strictObject({
  ...shared,
  name: text(140),
  sellingPrice: z.number().positive().max(9999999).multipleOf(0.01),
  mrp: z.number().positive().max(9999999).multipleOf(0.01),
  warranty: text(180),
  warrantyMonths: z.int().min(0).max(600),
  inStock: z.boolean(),
  rules: z.array(z.enum(checks)).max(3),
  useRules: z.partialRecord(z.enum(uses), z.array(z.enum(checks)).max(3)).optional(),
  shortDescription: text(560),
  image,
  imageNote: z.string().max(120).default(""),
  sku: key.optional(),
  category: z
    .enum(["tubular_batteries", "solar_solutions", "mobility_traction", "inverters_ups"])
    .optional(),
  capacity: text(40).optional(),
  capacityValue: z.number().positive().optional(),
  voltage: z.number().positive().optional(),
});
const contentInput = z.strictObject({
  ...shared,
  branch: z
    .strictObject({ phone, pin, hours: text(120), type: z.enum(["dealer", "both", "service_center"]) })
    .optional(),
  type: z.enum(["page", "article", "policy", "job", "dealer", "media", "contact", "press"]),
  title: text(160),
  summary: text(600),
  body: text(16000),
  effective: z.iso.date(),
  image: image.or(z.literal("")).default(""),
  topic: z.string().max(100).default(""),
  author: z.string().max(90).default(""),
  link: z
    .string()
    .regex(/^\/[\w/-]+(\.(pdf|jpg|png|webp))?$/)
    .refine((s) => !s.includes("//"))
    .or(z.literal(""))
    .default(""),
});
export type Entry = Omit<z.infer<typeof contentInput>, "reason"> & { updatedAt: number };
export type Publication = {
  type: "content" | "products";
  version: number;
  value: Entry | SaleProduct;
  reason: string;
  by: string;
  proposedBy?: string;
  at: number;
};
export const stockKey = (location: string, id: string) => location + "__" + id;
const initial = (id: string) => reviewedCatalogue.find((v) => v.id === id);
export async function getProducts(ids: string[], tx: Transaction) {
  const unique = [...new Set(ids)];
  const docs = await tx.getAll(...unique.map((id) => doc("products", id)));
  return docs
    .map((s) => (s.data() as SaleProduct | undefined) ?? initial(s.id))
    .filter((x): x is SaleProduct => !!x);
}
export async function catalogue(includeArchived = false) {
  const items = new Map(reviewedCatalogue.map((p) => [p.id, p]));
  if (configured()) {
    const list = await db().collection("products").limit(500).get();
    for (const snap of list.docs) items.set(snap.id, snap.data() as SaleProduct);
  }
  return Array.from(items.values()).filter((p) => includeArchived || p.published);
}
export const liveProducts = cache(() => catalogue());
export const liveContent = cache(async () => {
  if (!configured()) return [] as Entry[];
  return (await db().collection("content").limit(500).get()).docs.map((d) => d.data() as Entry);
});
export const entry = async (id: string) => (await liveContent()).find((e) => e.id === id && e.published);
export function overlay<T>(
  items: T[],
  id: (v: T) => string,
  type: Entry["type"],
  content: Entry[],
  convert: (entry: Entry, before?: T) => T,
) {
  const data = new Map(items.map((t) => [id(t), t]));
  for (const x of content.filter((t) => t.type === type)) {
    if (x.published) data.set(x.id, convert(x, data.get(x.id)));
    else data.delete(x.id);
  }
  return [...data.values()];
}
export async function savePublication(c: Change, group: "content" | "products", body: unknown) {
  const staff = requireRole(c.actor, "editor");
  const input = group === "products" ? productInput.parse(body) : contentInput.parse(body);
  const { id, version, reason, ...fields } = input;
  const assets = [input.image];
  if ("type" in input && input.type === "media" && input.published) {
    ensure(
      /^\/(images|media|finder)\/[\w/-]+\.(jpg|png|webp|pdf)$/.test(input.link),
      "Select a public image or PDF.",
      422,
    );
    assets.push(input.link);
  }
  for (const asset of assets.filter(Boolean)) {
    const file = await stat(join(process.cwd(), "public", asset)).catch(() => null);
    ensure(file?.isFile() && file.size > 0, "Choose an existing public file in the site library.", 422);
  }
  const current =
    (await read<SaleProduct | Entry>(c.tx, group, id)) ?? (group === "products" ? initial(id) : undefined);
  const pending = doc("editorDrafts", group + "_" + id);
  const previous = await c.tx.get(pending);
  ensure(
    (current?.version ?? 0) === version && !previous.exists,
    "Review or discard the existing draft and reload the latest version.",
  );
  let value: SaleProduct | Entry;
  if ("sellingPrice" in fields) {
    const base = current as SaleProduct | undefined;
    ensure(fields.mrp >= fields.sellingPrice, "The estimate exceeds the MRP.", 422);
    const { sku, category, capacity, capacityValue, voltage, ...safe } = fields;
    if (!base) {
      ensure(
        sku &&
          category &&
          capacity &&
          capacityValue &&
          voltage &&
          id.toLowerCase() === id &&
          !/nps|pulse[ _-]?1600|li?fe?po4|lfp|smf|vision[ _-]?2027/i.test(sku + " " + id + " " + safe.name),
        "Add a reviewed SKU, category, capacity and voltage. Studies cannot be sold.",
        422,
      );
      ensure(
        !reviewedCatalogue.some((p) => p.sku.toLowerCase() === sku.toLowerCase()) &&
          !(await c.tx.get(doc("productKeys", sku.toUpperCase()))).exists,
        "This SKU already exists.",
      );
      value = {
        ...safe,
        id,
        sku,
        category,
        capacity,
        capacityValue,
        voltage,
        slug: id,
        version: 1,
        subCategory: "",
        featured: false,
        heroBenchmark: false,
        keyFeatures: [],
        specs: {},
        discountPercent: 0,
      };
    } else value = { ...base, ...safe, version: version + 1 };
    value.discountPercent = Math.round((1 - value.sellingPrice / value.mrp) * 100);
  } else {
    ensure(
      !current || ("type" in current && current.type === fields.type),
      "A published entry cannot change its type.",
    );
    if (fields.type === "dealer")
      ensure(fields.branch && fields.topic, "Enter verified location, city, PIN, phone and hours.", 422);
    if (fields.type === "policy")
      ensure(
        ["warranty-policy", "privacy-policy", "terms-and-conditions", "cancellation-and-returns"].includes(
          id,
        ),
        "Choose a policy page.",
        422,
      );
    value = { ...fields, id, version: version + 1, updatedAt: c.now };
  }
  value.updatedAt = c.now;
  const saved: Publication = { type: group, version: version + 1, value, reason, by: staff.id, at: c.now };
  c.tx.create(pending, saved);
  audit(c, "draft", id, group, reason);
  return { id, version: saved.version };
}
export async function publish(c: Change, group: "content" | "products", body: unknown) {
  const staff = requireRole(c.actor, "publisher");
  const { id, action, revision, reason, source } = publication.parse(body);
  if (action !== "discard") recent(c.actor);
  const ref = doc(group, id);
  const current =
    (await read<SaleProduct | Entry>(c.tx, group, id)) ?? (group === "products" ? initial(id) : undefined);
  const pending = doc("editorDrafts", group + "_" + id);
  const proposal = (await c.tx.get(pending)).data() as Publication | undefined;
  ensure(revision === (current?.version ?? 0), "This record has changed. Reload it.");
  if (action === "publish")
    ensure(
      proposal?.by && proposal.by !== staff.id,
      "A separate publisher must approve this draft.",
      403,
      "access",
    );
  if (action === "discard") {
    ensure(proposal, "No draft remains.");
    c.tx.delete(pending);
  } else {
    const value =
      action === "restore" && source
        ? (await c.tx.get(ref.collection("history").doc(String(source)))).get("value")
        : proposal?.value;
    ensure(
      value &&
        value.id === id &&
        (action === "restore"
          ? source && source <= revision && !proposal
          : proposal?.version === revision + 1),
      "Review the latest draft or choose an existing revision.",
    );
    if (!current && group === "products") c.tx.create(doc("productKeys", value.sku.toUpperCase()), { id });
    if (current && revision === 1 && initial(id) && group === "products")
      c.tx.set(ref.collection("history").doc("1"), {
        value: current,
        reason: "Original catalogue",
        by: "import",
        at: 0,
      });
    const updated = { ...value, version: revision + 1, updatedAt: c.now };
    c.tx.set(ref, updated);
    c.tx.create(ref.collection("history").doc(String(revision + 1)), {
      value: updated,
      reason,
      by: staff.id,
      ...(proposal ? { proposedBy: proposal.by } : {}),
      at: c.now,
    });
    c.tx.delete(pending);
  }
  audit(c, action, id, group, reason);
  return { id, action };
}
// Keep the tombstone for a hidden built-in entry without shipping its body to browsers.
export const publicContent = cache(async () =>
  (await liveContent()).map((e) =>
    e.published
      ? e
      : {
          id: e.id,
          type: e.type,
          version: e.version,
          updatedAt: 0,
          published: false,
          effective: "",
          image: "",
          link: "",
          topic: "",
          author: "",
          summary: "",
          title: "",
          body: "",
        },
  ),
);
