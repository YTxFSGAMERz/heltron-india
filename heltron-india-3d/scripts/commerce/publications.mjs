import { Client, base, seed, target } from "./emulator.mjs";
import assert from "node:assert/strict";
await target();
await seed();
const [reader, editor, publisher, owner, sales] = await Promise.all([
  new Client().init(),
  ...["editor", "publisher", "owner", "sales"].map((role) =>
    new Client().init().then((c) => c.staff(role)),
  ),
]);
const post = (c, url, body, expected) => c.request("/admin/" + url, { body, expected });
const publish = (section, id, revision, action = "publish", source, expected) =>
  post(
    publisher,
    "publications/" + section,
    { id, revision, action, source, reason: "Emulator publication" },
    expected,
  );
const html = async (path) => (await fetch(base + path, { redirect: "manual" })).text();
const list = async () => (await reader.request("/products")).products;
const p = (await list()).find((p) => p.sku === "HTB-100TT");
const prev = p.version;
const product = {
  id: p.id,
  version: prev,
  reason: "Change a product-specific rule",
  published: true,
  name: p.name,
  mrp: p.mrp,
  sellingPrice: p.sellingPrice - 10,
  warranty: p.warranty,
  warrantyMonths: p.warrantyMonths,
  inStock: true,
  rules: ["inspection"],
  useRules: { fleet: ["survey"] },
  shortDescription: p.shortDescription,
  image: p.image,
  imageNote: p.imageNote,
};
const draft = await reader.request("/drafts", { body: { items: [{ id: p.id, quantity: 1 }] } });
await post(sales, "catalogue", product, 403);
await post(publisher, "catalogue", product, 403);
await post(editor, "catalogue", { ...product, sellingPrice: 0 }, 422);
await post(editor, "catalogue", product);
await post(editor, "catalogue", product, 409);
await post(
  editor,
  "publications/catalogue",
  { id: p.id, revision: prev, action: "publish", reason: "No permissions" },
  403,
);
assert.deepEqual(
  (await list()).find((x) => x.id === p.id),
  p,
);
await publish("catalogue", p.id, prev);
try {
  const live = (await list()).find((x) => x.id === p.id);
  assert.equal(live.version, prev + 1);
  assert.equal(live.sellingPrice, p.sellingPrice - 10);
  const oid = "/admin/orders/" + draft.id;
  const next = await reader.request("/drafts", {
    body: { items: [{ id: p.id, quantity: 1 }], purpose: "fleet" },
  });
  assert.deepEqual(next.estimate.required.sort(), ["inspection", "quotation", "survey"]);
  assert.equal((await sales.request(oid)).order.estimate.total, p.sellingPrice * 100);
  await sales.request(oid + "/contact", {
    body: {
      version: 1,
      name: "Demo",
      pin: "560078",
      city: "Town",
      address: "Test",
      phone: "9000000001",
      channel: "phone",
    },
  });
  await sales.request(oid + "/offers", {
    body: {
      version: 2,
      credit: 0,
      delivery: 0,
      installation: 0,
      adjustment: 0,
      scope: "Equipment",
      reason: "Check",
      cod: false,
      location: "main",
      expires: Date.now() + 86400000,
    },
    expected: 409,
  });
  await publish("catalogue", p.id, prev, "restore", prev, 409);
} finally {
  await publish("catalogue", p.id, prev + 1, "restore", prev);
}
const restored = (await list()).find((x) => x.id === p.id);
assert.deepEqual(restored.rules, p.rules);
assert.equal(restored.sellingPrice, p.sellingPrice);
assert.equal(restored.version, prev + 2);
console.log("Product draft, publication, rule change, stale revision and restore passed.");
const id = "qa-article-" + crypto.randomUUID(),
  article = {
    id,
    type: "article",
    version: 0,
    reason: "QA",
    title: "QA journal " + id,
    summary: "Example introduction",
    body: "Synthetic article for testing",
    topic: "Guides",
    author: "Emulator",
    image: "",
    effective: "2026-12-23",
    link: "/products",
    published: true,
  };
await post(publisher, "content", article, 403);
await post(owner, "content", article);
assert(!(await html("/blogs")).includes(article.title));
assert(!(await html("/sitemap.xml")).includes(id));
await post(
  owner,
  "publications/content",
  { id, revision: 0, action: "publish", reason: "Self-approval must fail" },
  403,
);
await publish("content", id, 0);
assert((await html("/blogs/" + id)).includes(article.title));
assert((await html("/sitemap.xml")).includes(id));
await post(editor, "content", { ...article, version: 1, title: "Revised version " + id });
await publish("content", id, 1);
assert((await html("/blogs/" + id)).includes("Revised version " + id));
await publish("content", id, 2, "restore", 1);
assert((await html("/blogs/" + id)).includes(article.title));
await post(editor, "content", { ...article, version: 3, published: false });
await publish("content", id, 3);
assert(!(await html("/blogs")).includes(article.title));
assert(!(await html("/sitemap.xml")).includes(id));
const history = await editor.request("/admin/content/" + id + "/history");
assert.equal(history.rows.length, 4);
const firstPublication = history.rows.find((row) => row.value.version === 1);
assert.equal(firstPublication.proposedBy, "demo-owner");
assert.equal(firstPublication.by, "demo-publisher");
console.log("Article privacy, publication, update, restore and withdrawal passed.");
