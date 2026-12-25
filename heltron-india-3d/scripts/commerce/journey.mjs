import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { getFirestore } from "firebase-admin/firestore";
import AxeBuilder from "@axe-core/playwright";
import { startBrowser, engine } from "./engines.mjs";
import { target, base, seed, demoOnly, Client } from "./emulator.mjs";
await target();
await seed();
const browser = await startBrowser();
const dir = "artifacts/commerce/journey" + (engine === "chrome" ? "" : "-" + engine);
const recording = process.argv.includes("--record"),
  audit = process.argv.includes("--axe");
const db = getFirestore(demoOnly());
await mkdir(dir, { recursive: true });
const errors = [],
  checks = [],
  clips = [];
const roles = await (await new Client().init()).staff("owner");
async function page(width, label) {
  const size = { width, height: width < 520 ? 844 : 900 };
  const ctx = await browser.newContext({
    viewport: size,
    isMobile: engine !== "firefox" && width < 520,
    hasTouch: width < 520,
    reducedMotion: "reduce",
    ...(recording ? { recordVideo: { dir, size } } : {}),
  });
  await ctx.route("**/*", (r) =>
    [base, "http://127.0.0.1:9099"].includes(new URL(r.request().url()).origin)
      ? r.continue()
      : r.abort(),
  );
  const p = await ctx.newPage();
  p.on("dialog", (d) => (d.type() === "confirm" ? d.accept() : d.dismiss()));
  p.setDefaultTimeout(16000);
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 230)));
  p.on("response", (r) => {
    if (r.status() >= 500 && new URL(r.url()).origin === base)
      errors.push(r.status() + " " + new URL(r.url()).pathname);
  });
  if (recording) clips.push([label, p.video()]);
  return p;
}
async function press(button) {
  await button.focus();
  await button.press("Enter");
}
async function shot(p, name) {
  await p.evaluate(() => document.fonts.ready);
  const width = p.viewportSize().width;
  const delta = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await p.screenshot({ path: dir + "/" + name + "-" + width + ".jpg", quality: 90, fullPage: true });
  const issues = audit
    ? (
        await new AxeBuilder({ page: p })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze()
      ).violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => [n.target, n.failureSummary]) }))
    : [];
  checks.push({ name, width, delta, issues });
  if (delta > 1 || issues.length)
    errors.push(name + ": " + delta + "px overflow, " + issues.map((v) => v.id).join(","));
}
const by = (p, name) => p.getByRole("button", { name, exact: true });
const input = (root, name) => root.locator('[name="' + name + '"]');
const waitForOrder = (p, text) =>
  p.locator(".ht-record").getByText(text, { exact: false }).first().waitFor();
async function command(p, label, op, values = {}, verify = false) {
  const button = by(p, label);
  const form = button.locator("xpath=ancestor::form[1]");
  await button.waitFor();
  for (const [k, v] of Object.entries(values)) {
    const field = input(form, k);
    if ((await field.evaluate((el) => el.tagName)) === "SELECT") await field.selectOption(v);
    else await field.fill(v);
  }
  if (verify) await form.locator("[type=checkbox]").check();
  const finished = p.waitForResponse(
    (r) => r.request().method() === "POST" && new URL(r.url()).pathname.endsWith("/" + op),
  );
  await press(button);
  const result = await finished;
  if (!result.ok()) throw Error(label + " " + result.status() + " " + (await result.json()).error);
  const info = await result.json();
  if (info.version) await waitForOrder(p, "Revision " + info.version);
}
try {
  const shop = await page(390, "checkout");
  const product = "/products/heltron-150ah-tall-tubular";
  await shop.goto(base + product);
  await shop.locator(".ht[data-ready=true]").waitFor();
  await shop.getByLabel("Delivery PIN").fill("560078");
  await press(by(shop, "Check PIN"));
  await shop.getByText(/confirm delivery, installation/).waitFor();
  await shop.getByLabel(/Request an exchange/).check();
  await press(by(shop, "Add to cart"));
  await press(shop.getByRole("link", { name: "View cart", exact: true }));
  await shop.locator(".ht-basket .ht-total").getByText("₹9,999").waitFor();
  assert.equal(await shop.getByLabel("Delivery PIN").inputValue(), "560078");
  await shot(shop, "cart");
  await press(shop.getByRole("link", { name: "Review order", exact: true }));
  await shop.locator(".ht-save button").first().waitFor();
  await shop.waitForFunction(() => document.title === "Review your request | Heltron India");
  await press(by(shop, "Online payment Coming soon"));
  for (const name of ["UPI", "Credit or debit card", "Net banking"])
    assert(await shop.getByRole("button", { name: new RegExp(name) }).isDisabled());
  await shot(shop, "checkout");
  const saved = [];
  await shop.route("**/api/drafts", async (r) => {
    const response = await r.fetch();
    assert(response.ok());
    const data = await response.json();
    saved.push([data.id, data.ref, r.request().headers()["idempotency-key"]]);
    if (saved.length === 1) return r.abort("connectionclosed");
    return r.fulfill({ response });
  });
  await press(by(shop, "Order on WhatsApp"));
  await shop.locator(".ht-save .ht-note.is-error").waitFor();
  const phoneOrder = shop.getByRole("region", { name: "Order by phone" });
  assert.match(await phoneOrder.innerText(), /HTB-150TT/);
  assert.equal(
    await phoneOrder.getByRole("link", { name: "Call Heltron" }).getAttribute("href"),
    "tel:+917975319194",
  );
  await shot(shop, "lost-response");
  await press(by(shop, "Retry saving draft"));
  await shop.waitForURL("**/order-confirmation?**");
  await shop.locator(".ht-order h1").waitFor();
  assert.equal(saved.length, 2);
  assert.deepEqual(saved[0], saved[1]);
  const [oid, ref] = saved[0];
  assert.equal((await db.collection("orders").where("ref", "==", ref).get()).size, 1);
  await shop.reload();
  await shop.getByText("Reference " + ref, { exact: true }).waitFor();
  await by(shop, "Open WhatsApp").waitFor();
  const handoff = await shop.locator("blockquote").textContent();
  assert(handoff.includes(ref) && handoff.includes("₹9,999"));
  await shot(shop, "draft");
  await press(by(shop, "Request a callback"));
  const call = shop.locator(".ht-order form").filter({ has: shop.locator("input[name=phone]") });
  await input(call, "phone").fill("9000000123");
  await input(call, "consent").check();
  await press(by(shop, "Confirm callback"));
  await shop.getByText(/Callback requested. Heltron/).waitFor();
  await shot(shop, "callback");
  console.log(
    "Keyboard checkout, disabled payments, saved-once retry, reload and callback passed.",
    ref,
  );

  const staff = await page(1380, "operations");
  await staff.goto(base + "/admin");
  await staff.locator(".ht[data-ready=true]").waitFor();
  await input(staff, "email").fill("owner@heltron.example");
  await input(staff, "password").fill("local-demo-only-3217");
  await press(by(staff, "Sign in"));
  await staff.locator(".ht-work-list").waitFor();
  await shot(staff, "queue");
  const task = staff.locator(".ht-task").filter({ hasText: ref });
  if (await task.count()) {
    await press(task.first());
    await press(by(staff, "Claim task"));
    await staff.locator(".ht-task-detail h3").getByText("Demo owner").waitFor();
    await press(staff.getByRole("link", { name: "Open order" }));
  } else {
    await press(staff.locator('.ht-sidebar a[href="/admin/orders"]'));
    await input(staff, "q").fill(ref);
    await press(by(staff, "Find"));
    await press(staff.locator(".ht-record-link").filter({ hasText: ref }).first());
  }
  await waitForOrder(staff, ref);
  await command(staff, "Save contact", "contact", {
    channel: "phone",
    name: "Demo customer",
    pin: "560078",
    city: "Bengaluru",
    address: "Local test only",
  });
  await command(staff, "Record check", "checks", {
    kind: "inspection",
    note: "Inspected demo exchange",
  });
  await command(staff, "Save offer", "offers", {
    credit: "1500",
    scope: "Delivery included",
    reason: "Inspected exchange credit",
  });
  await shot(staff, "pending-offer");
  await command(staff, "Confirm ₹10,499", "confirm", {}, true);
  await waitForOrder(staff, "Customer decision");
  await shot(staff, "confirmed");
  console.log("Daily operations, assisted review, exchange inspection and confirmation passed.");

  const path = "/admin/orders/" + oid;
  const info = (await roles.request(path)).order;
  assert.equal(info.offer.total, 1049900);
  const grant = await roles.request(path + "/guest-links", {
    body: { version: info.version, revoke: false },
  });
  const guest = await page(390, "approval");
  // A device clock ahead of the deadline must not block a currently valid server offer.
  await guest.clock.install({ time: new Date(info.offer.expires + 86400000) });
  await guest.goto(base + grant.path);
  await by(guest, "Open private order").waitFor();
  assert.equal(new URL(guest.url()).hash, "");
  await press(by(guest, "Open private order"));
  await by(guest, "Approve ₹10,499").waitFor();
  const body = await guest.locator(".ht-order").innerText();
  assert(!body.includes("9000000123") && !body.includes("Local test only"));
  assert(body.includes("₹9,999") && body.includes("₹10,499"));
  assert.equal((await roles.request(path)).order.approved, null);
  await shot(guest, "approval");
  async function expireOffer() {
    await guest.clock.fastForward(72 * 3600 * 1000);
    await guest.getByRole("heading", { name: "Offer expired" }).waitFor();
    assert.equal(await by(guest, "Approve ₹10,499").count(), 0);
    for (const name of ["Reply on WhatsApp", "Arrange on WhatsApp"])
      assert.equal(await guest.getByRole("link", { name }).count(), 0);
    const renewal = guest.getByRole("link", { name: "Request on WhatsApp" });
    const url = new URL(await renewal.getAttribute("href"));
    assert.equal(url.hostname, "wa.me");
    assert.ok(await renewal.evaluate(el => el.getBoundingClientRect().top < window.innerHeight));
    await guest.getByText("On hold", { exact: true }).waitFor();
    assert.ok(url.searchParams.get("text") === "Please review the price and stock for " + ref + " and send me a new offer.");
    assert.equal(await guest.locator(".ht-renew a[href^='tel:']").count(), 1);
  }
  await expireOffer();
  await shot(guest, "expired");
  assert.equal((await roles.request(path)).order.approved, null);
  // Refresh against the real emulator clock and continue the same offer.
  await press(by(guest, "Refresh"));
  await by(guest, "Approve ₹10,499").waitFor();
  await press(by(guest, "Approve ₹10,499"));
  await guest.getByText(/Arrange payment with Heltron/).waitFor();
  assert.equal((await roles.request(path)).order.approved, 1);
  await shot(guest, "accepted");
  await expireOffer();
  assert.equal((await roles.request(path)).order.approved, 1);
  console.log("Server clock, expiry before and after approval, and new offer contact passed.");
  const agreed = (await roles.request(path)).order;
  await roles.request(path + "/fulfilment", {
    body: { version: agreed.version, action: "schedule", note: "Agreed delivery window" },
  });
  await staff.clock.install();
  await staff.reload();
  await waitForOrder(staff, "Verify a receipt");
  await staff.clock.fastForward(72 * 3600 * 1000);
  await waitForOrder(staff, "Offer expired.");
  for (const text of ["Verify a receipt", "Customer reply on WhatsApp", "Schedule delivery"])
    assert.equal(await staff.getByText(text, { exact: true }).count(), 0);
  await by(staff, "Clear expired schedule").waitFor();
  await db.doc("orders/" + oid).update({ "offer.expires": Date.now() - 1000 });
  await command(staff, "Clear expired schedule", "fulfilment", { note: "Review expired terms" });
  await waitForOrder(staff, "Prepare revised offer");
  assert.equal((await roles.request(path)).order.scheduled, "");
  console.log("Expired staff controls closed and dispatch returned the order for review.");
  await shop.reload();
  await shop.getByText("Open your private order link", { exact: true }).waitFor();
  console.log("Restricted link, explicit guest approval and prior access revocation passed.");
  await writeFile(dir + "/audit.json", JSON.stringify({ ref, checks, errors }, null, 2));
  assert.deepEqual(errors, []);
} catch (error) {
  for (const ctx of browser.contexts())
    for (const p of ctx.pages())
      if (!p.isClosed()) {
        const text = await p.locator(".ht-note.is-error").allTextContents();
        console.error(new URL(p.url()).pathname, text.slice(0, 3));
        await p.screenshot({
          path: dir + "/failure-" + p.viewportSize().width + ".jpg",
          fullPage: true,
        });
      }
  throw error;
} finally {
  for (const ctx of browser.contexts()) await ctx.close();
  try {
    for (const [label, v] of clips) {
      await v.saveAs(dir + "/" + label + ".webm");
      await v.delete();
    }
  } finally {
    await browser.close();
  }
}
