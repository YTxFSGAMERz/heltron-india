/** A dry run on synthetic rows only. Never project legacy receipts into collectible orders. */
import { getFirestore } from "firebase-admin/firestore";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { demoOnly } from "./emulator.mjs";
import { z } from "zod";
const db = getFirestore(demoOnly());
const catalog = JSON.parse(await readFile("src/config/catalog.json", "utf8"));
const sku = catalog.products[0].sku;
const rowSchema = z.strictObject({
  source: z.string().regex(/^[a-zA-Z0-9-]+$/),
  ref: z.string().min(1),
  kind: z.enum(["order", "partner", "warranty", "service", "receipt", "refund", "stock"]),
  status: z.string(),
  time: z.iso.datetime({ offset: true }),
  rupees: z
    .string()
    .regex(/^\d{1,9}(\.\d{1,2})?$/)
    .optional(),
  sku: z.string().optional(),
  quantity: z.int().positive().optional(),
  serial: z.string().optional(),
  ownerConfirmed: z.boolean().optional(),
});
function transform(rows) {
  const input = z.array(rowSchema).parse(rows);
  assert.equal(new Set(input.map((r) => r.source)).size, input.length, "Source IDs must be unique.");
  const refs = new Map();
  for (const r of input) refs.set(r.ref, (refs.get(r.ref) || 0) + 1);
  return input.map((r) => {
    const issues = [];
    const [major, minor = ""] = r.rupees?.split(".") ?? ["0"];
    const paise = Number(major) * 100 + Number(minor.padEnd(2, "0"));
    if (refs.get(r.ref) > 1) issues.push("duplicate reference");
    if (r.kind === "warranty" && !r.serial) issues.push("missing serial");
    if (["order", "warranty", "service"].includes(r.kind) && !r.ownerConfirmed)
      issues.push("verify ownership");
    if (["receipt", "refund"].includes(r.kind) && (!r.rupees || r.status !== "VERIFIED"))
      issues.push("unverified amount");
    if (
      ["stock", "order"].includes(r.kind) &&
      (!catalog.products.some((p) => p.sku === r.sku) || !r.quantity)
    )
      issues.push("check SKU or count");
    const status = r.kind === "partner" && ["NEW", "NEW_LEAD"].includes(r.status) ? "NEW_LEAD" : r.status;
    return {
      ...r,
      sourceStatus: r.status,
      status,
      paise,
      at: Date.parse(r.time),
      issues,
      reviewOnly: true,
    };
  });
}
const time = "2026-12-19T00:10:00+05:30";
const sample = [
  { source: "a", kind: "order", status: "PENDING_REVIEW", sku, quantity: 1, rupees: "11999" },
  { source: "b", kind: "warranty", status: "OPEN", sku },
  { source: "c", kind: "partner", status: "NEW" },
  { source: "d", kind: "partner", status: "NEW_LEAD" },
  { source: "e", kind: "service", status: "OPEN", ref: "DUP" },
  { source: "f", kind: "service", status: "OPEN", ref: "DUP" },
  { source: "g", kind: "stock", status: "COUNTED", sku, quantity: 7 },
  { source: "h", kind: "receipt", status: "VERIFIED", rupees: "100.50" },
  { source: "i", kind: "refund", status: "VERIFIED", rupees: "10.25" },
  { source: "j", kind: "receipt", status: "PENDING", rupees: "2000" },
].map((x) => ({ ref: "OLD-" + x.source, time, ...x }));
const rows = transform(sample);
assert.equal(rows[0].at, Date.parse("2026-12-18T18:40:00Z"));
assert.equal(rows.filter((x) => x.status === "NEW_LEAD").length, 2);
assert.equal(rows.filter((x) => x.issues.length).length, 5);
const run = db.collection("migrationRehearsals").doc();
async function load(target, records) {
  return db.runTransaction(async (tx) => {
    const refs = records.map((r) => run.collection(target).doc(r.source));
    const previous = await tx.getAll(...refs);
    let count = 0;
    previous.forEach((p, i) => {
      if (p.exists) assert.deepEqual(p.data(), records[i], "Changed source needs reconciliation");
      else {
        tx.create(refs[i], records[i]);
        count++;
      }
    });
    return count;
  });
}
const scan = async (name) => (await run.collection(name).orderBy("source").get()).docs.map((d) => d.data());
try {
  assert.equal(await load("candidate", rows), rows.length);
  assert.equal(await load("candidate", rows), 0);
  const backup = JSON.stringify(await scan("candidate"));
  await assert.rejects(load("candidate", [{ ...rows[0], paise: 1 }]), /Changed source/);
  await load("restore", JSON.parse(backup));
  const restored = await scan("restore");
  assert.deepEqual(restored, rows);
  const sum = (kind) =>
    restored
      .filter((r) => r.kind === kind && !r.issues.length)
      .reduce((n, r) => n + (kind === "stock" ? r.quantity : r.paise), 0);
  const totals = {
    count: restored.length,
    stock: sum("stock"),
    receipt: sum("receipt"),
    refund: sum("refund"),
  };
  assert.deepEqual(totals, { count: 10, stock: 7, receipt: 10050, refund: 1025 });
  await mkdir("artifacts/commerce", { recursive: true });
  await writeFile("artifacts/commerce/migration.json", JSON.stringify(totals, null, 2));
  console.log("Isolated dry run, second import, conflicting revision and snapshot restore passed.", totals);
} finally {
  // Delete only the two synthetic subcollections for this unique run.
  for (const name of ["candidate", "restore"]) {
    const docs = await run.collection(name).listDocuments();
    await Promise.all(docs.map((d) => d.delete()));
    assert.equal((await scan(name)).length, 0);
  }
}
