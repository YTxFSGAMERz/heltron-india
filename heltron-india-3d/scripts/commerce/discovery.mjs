import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { base, target } from "./emulator.mjs";
import { engine, startBrowser } from "./engines.mjs";
await target();
const browser = await startBrowser(),
  dir = "artifacts/commerce/discovery/" + engine;
await mkdir(dir, { recursive: true });
const issues = [];
const model = "heltron-150ah-tall-tubular";
const by = (p, name) => p.getByRole("button", { name, exact: true });
const field = (p, name) => p.locator('[name="' + name + '"]');
async function go(p, path) {
  const res = await p.goto(base + path, { waitUntil: "domcontentloaded" });
  assert(res.ok(), path);
  await p.locator(".ht[data-ready=true]").waitFor();
}
async function create(width, storage = true) {
  const ctx = await browser.newContext({
    viewport: { width, height: width < 500 ? 844 : 960 },
    isMobile: engine !== "firefox" && width < 500,
    hasTouch: width < 500,
    reducedMotion: "reduce",
  });
  await ctx.route("**/*", (r) => (new URL(r.request().url()).origin === base ? r.continue() : r.abort()));
  const p = await ctx.newPage();
  p.setDefaultTimeout(16000);
  p.on("pageerror", (e) => issues.push(e.message.slice(0, 170)));
  p.on("request", (r) => {
    if (/\/(models|sections|experience)\/.*\.(?:glb|mp4|webm|avif)\b/.test(r.url()))
      issues.push("Unexpected scene download on " + new URL(p.url()).pathname);
  });
  if (!storage)
    await p.addInitScript(() => {
      Storage.prototype.setItem = Storage.prototype.getItem = () => {
        throw new DOMException("Storage is blocked", "SecurityError");
      };
    });
  return p;
}
const screen = async (p, n) => {
  assert.equal(await p.locator("canvas").count(), 0);
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), n + " overflow");
  await p.screenshot({ path: dir + "/" + n + ".jpg", quality: 85, fullPage: true });
};
async function catalogue(p) {
  await go(p, "/products");
  await by(p, "Open menu").click();
  await p.locator("dialog[open]").waitFor();
  await p.keyboard.press("Escape");
  await p.locator("dialog[open]").waitFor({ state: "hidden" });
  await by(p, "Inverter batteries").click();
  await p.getByLabel("Sort by").selectOption("low");
  await by(p, "Filters").click();
  const modal = p.locator("dialog[open]");
  await modal.getByLabel(/Maximum budget/).fill("12000");
  await modal.getByLabel(/Available to request/).check();
  await screen(p, "filters");
  await by(modal, "Apply filters").click();
  const items = p.locator(".ht-product");
  await p.waitForURL((url) => url.searchParams.get("max") === "12000");
  const prices = await items.locator(".ht-between strong").allTextContents();
  const numbers = prices.map((x) => Number(x.replace(/\D/g, "")));
  assert(numbers.length && numbers.every((n, i) => n <= 12000 && n >= (numbers[i - 1] || 0)));
  const filtered = p.url();
  await items.first().locator("h3 a").click();
  await p.locator(".ht-purchase").waitFor();
  await p.goBack();
  await p.waitForURL(filtered);
  await p.locator(".ht[data-ready=true]").waitFor();
  await by(p, "Clear filters").click();
  const search = p.getByLabel("Search by name or model");
  await search.fill("No available product");
  await p.getByText("No matching models").waitFor();
  await search.fill("HTB-150TT");
  await items.first().waitFor();
  assert.equal(await items.count(), 1);
  await search.fill("");
  const picks = p.locator(".ht-compare-check input");
  for (let i = 0; i < 3; i++) await picks.nth(i).check();
  assert(await picks.nth(3).isDisabled());
  await p.locator(".ht-compare-status a").click();
  await p.locator(".ht-table").waitFor();
  const rows = p.locator(".ht-table tbody tr"),
    count = await rows.count();
  await p.getByLabel("Show differences only").check();
  assert((await rows.count()) < count);
  await screen(p, "compare");
  await p.reload();
  await p.locator(".ht-table").waitFor();
  assert.equal(await p.locator("th[scope=col]").count(), 4);
  await by(p, "Remove HTB-150TT").click();
  await p.getByLabel("Add a model").selectOption(model);
  await go(p, "/products/" + model);
  const pin = p.getByLabel("Delivery PIN"),
    check = by(p, "Check PIN");
  await pin.fill("012345");
  await check.click();
  assert(await pin.evaluate((i) => !i.validity.valid));
  await pin.fill("560001");
  await check.click();
  await p.getByText(/Bengaluru is in our/).waitFor();
  await p.route("**/api/pincode?**", (r) => r.abort("failed"), { times: 1 });
  await pin.fill("560078");
  await check.click();
  await p.locator(".ht-pin .ht-note.is-error").waitFor();
  assert.equal(await pin.inputValue(), "560078");
  await check.click();
  await p.getByText(/confirm delivery, installation/).waitFor();
  await screen(p, "pin");
  console.log(
    "Filter, sort, Back, three-way comparison, PIN validation, coverage, outage and retry passed.",
  );
}
async function cart(p) {
  await p.evaluate(
    (model) =>
      localStorage.setItem(
        "heltron_cart",
        JSON.stringify([
          { product: { id: model, sellingPrice: 11000 }, quantity: 2 },
          { id: "absent", quantity: 1 },
        ]),
      ),
    model,
  );
  await go(p, "/cart");
  await p.getByText(/Previous unit estimate/).waitFor();
  await by(p, "Remove absent").click();
  await by(p, "Decrease HTB-150TT quantity").click();
  await p.getByLabel("Coupon code").fill("POWER500");
  await by(p, "Apply").click();
  await p.locator(".ht-total").getByText("₹11,499").waitFor();
  await p.reload();
  await by(p, "Remove coupon").click();
  await p.getByLabel(/Exchange one/).check();
  await p.locator(".ht-total").getByText("₹9,999").waitFor();
  await by(p, "Remove HTB-150TT").click();
  await p.getByText("Your cart is empty").waitFor();
  await p.evaluate(() =>
    localStorage.setItem(
      "heltron-home-energy-v1",
      JSON.stringify({
        version: 1,
        hours: 2,
        quantities: { "ceiling-fan": 2 },
        buyer: "replacement",
        inverter: "unknown",
      }),
    ),
  );
  await go(p, "/load-calculator");
  await p.getByText(/Loaded your saved/).waitFor();
  await p.getByText("Check your inverter first").waitFor();
  assert.equal(await p.locator(".ht-match").count(), 0);
  await p.getByLabel("Existing inverter").selectOption("heavy3500");
  await p.getByText(/No inverter charge/).waitFor();
  assert.equal(await p.locator(".ht-match").count(), 1);
  await p.locator(".ht-match").getByText(/^4 ×/).waitFor();
  await screen(p, "replacement");
  await by(p, "Add batteries to cart").click();
  await p.locator(".ht-cartline").waitFor();
  assert.equal(await p.locator(".ht-cartline").count(), 1);
  assert.equal(await p.locator(".ht-cartline input").inputValue(), "4");
  await p.evaluate(() =>
    localStorage.setItem(
      "heltron-home-energy-v2",
      JSON.stringify({
        version: 2,
        hours: 2,
        quantities: { "ceiling-fan": 2 },
        buyer: "replacement",
        inverter: "heavy3500",
        fan: "bldc",
      }),
    ),
  );
  await go(p, "/load-calculator");
  await by(p, "Review cart").waitFor();
  await p.getByText(/Everything is already/).waitFor();
  assert.equal(await by(p, "BLDC").getAttribute("aria-pressed"), "true");
  await by(p, "Reset counts").click();
  await p.getByText("Choose your appliances").waitFor();
  await go(p, "/inverters");
  await p.getByRole("button", { name: /48 V · HI-3500HC/ }).click();
  await p.getByLabel(/Running load \(W\)/).fill("2801");
  await p.getByText("Load exceeds the rating").waitFor();
  await p.getByLabel(/Running load \(W\)/).fill("1100");
  await p.locator(".ht-match").getByText(/^4 ×/).waitFor();
  assert.equal(await p.locator(".ht-match").count(), 2);
  console.log(
    "Legacy cart, changed price, unavailable model, coupon, exchange and v1/v2 saved setups passed.",
  );
}
async function help(p) {
  await go(p, "/blogs");
  const query = p.getByLabel("Search guides");
  await query.fill("C10");
  await p.locator(".ht-lead-story").click();
  await p.waitForURL("**/blogs/*?q=C10");
  await p.goBack();
  await query.waitFor();
  assert.equal(await query.inputValue(), "C10");
  const newsletter = p.locator("#newsletter form");
  for (const mode of ["Subscribe", "Unsubscribe"]) {
    if (mode === "Unsubscribe") await by(p, "Unsubscribe from emails").click();
    await field(newsletter, "email").fill("discovery@heltron.example");
    await newsletter.locator("[type=checkbox]").check();
    await by(newsletter, mode).click();
    await newsletter.getByText(/request saved/).waitFor();
  }
  await go(p, "/media-room");
  const assets = p.locator(".ht-asset");
  assert.equal(await assets.count(), 3);
  for (const asset of await assets.all()) {
    const waiting = p.waitForEvent("download");
    await asset.click();
    const downloaded = await waiting;
    const file = await readFile(await downloaded.path());
    assert(file.length > 750 && /\.(jpg|png)$/.test(downloaded.suggestedFilename()));
    await downloaded.delete();
  }
  console.log("Guide search, consent and withdrawal, and three genuine media downloads passed.");
}
async function forms(p) {
  const routes = [
    "/contact-us",
    "/contact-us?type=ownership",
    "/support",
    "/support?type=warranty",
    "/become-a-partner",
    "/store-locator",
    "/about-us",
    "/media-room",
    "/careers",
    "/sustainability-and-epr",
    "/solar-solutions",
    "/e-ride",
    "/commercial-solutions",
    "/load-calculator",
  ];
  const refs = new Set();
  for (const route of routes) {
    await go(p, route);
    if (route === "/e-ride") await by(p, "Fleet").click();
    if (route === "/commercial-solutions") {
      await p.locator(".ht-models button[aria-pressed]").first().click();
      await by(p, "Battery banks").click();
      await p.locator(".ht-models button[aria-pressed]").first().click();
      await by(p, "Commercial solar").click();
      await p.locator(".ht-models button[aria-pressed]").first().click();
    }
    const form = p.locator(".ht-enquiry form").first();
    await form.waitFor();
    const values = {
      name: "Browser QA",
      phone: "+91 9000000789",
      email: "form@heltron.example",
      company: "Local demonstration",
      city: "Bengaluru",
      pin: "560078",
      region: "Karnataka",
      reference: "H-LOCAL",
      message: "Demonstration in the emulator",
      date: new Date(Date.now() + 19800000).toISOString().slice(0, 10),
      serials: "UNIT-A-" + Date.now() + "\nUNIT-B-" + Date.now(),
    };
    for (const [name, value] of Object.entries(values))
      if (await field(form, name).count()) await field(form, name).fill(value);
    if (await field(form, "model").count()) await field(form, "model").selectOption(model);
    if (route === "/careers")
      await field(form, "files").setInputFiles({
        name: "test.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("%PDF-1.4\n% example for emulator only\n%%EOF"),
      });
    await field(form, "consent").check();
    const invalid = await form.evaluate((el) =>
      [...el.elements].filter((i) => i.matches(":invalid")).map((i) => i.name),
    );
    assert.deepEqual(invalid, [], route + " invalid input " + invalid.join(","));
    await form.locator('button[type="submit"],button.ht-btn').first().click();
    await p.locator(".ht-success,.ht-enquiry .ht-note.is-error").first().waitFor();
    assert.equal(
      await p.locator(".ht-enquiry .ht-note.is-error").count(),
      0,
      route + " " + (await p.locator(".ht-note.is-error").allTextContents()).join(" "),
    );
    refs.add(await p.locator(".ht-success h2").textContent());
    if (route === "/support?type=warranty") await screen(p, "warranty");
  }
  assert.equal(refs.size, routes.length);
  console.log(routes.length, "forms returned distinct references.");
}
try {
  const phone = await create(390);
  await catalogue(phone);
  await cart(phone);
  await help(phone);
  await phone.context().close();
  const restricted = await create(390, false);
  await go(restricted, "/products/" + model);
  await by(restricted, "Add to cart").click();
  await restricted.getByRole("link", { name: "View cart", exact: true }).click();
  await restricted.getByText(/Storage is unavailable/).waitFor();
  await restricted.locator(".ht-total").getByText("₹11,999").waitFor();
  await restricted.context().close();
  console.log("Tab-only cart passed with browser storage disabled.");
  const desk = await create(1280);
  if (!process.argv.includes("--read-only-forms")) await forms(desk);
  assert.deepEqual(issues, []);
} catch (err) {
  for (const ctx of browser.contexts())
    for (const p of ctx.pages()) {
      console.error(
        new URL(p.url()).pathname,
        (await p.locator(".ht-note.is-error").allTextContents()).join(" "),
        issues.slice(0, 3),
      );
      await p.screenshot({ path: dir + "/failure.jpg", fullPage: true });
    }
  throw err;
} finally {
  await browser.close();
}
