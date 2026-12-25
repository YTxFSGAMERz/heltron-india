// Local Next.js and Firebase emulators only. Intercept the carrier in this process.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { env, demoOnly } from "./emulator.mjs";
import { startBrowser, engine } from "./engines.mjs";

assert.ok(!process.env.VERCEL && !process.env.VERCEL_ENV && process.env.NODE_ENV !== "production");
const number = "9" + String(Date.now()).slice(-9);
const key = randomBytes(24).toString("hex");
Object.assign(process.env, env, {
  NODE_ENV: "development",
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_HELTRON_ACCOUNTS: "true",
  HELTRON_FIREBASE_WIF: "false",
  HELTRON_MFA_KEY: randomBytes(32).toString("hex"),
  HELTRON_DEV_PHONE: "sms",
  FAST2SMS_TEST_NUMBER: number,
  FAST2SMS_API_KEY: key,
  FAST2SMS_SENDER_ID: "TSTSMS",
  FAST2SMS_MESSAGE_ID: "12345",
});
demoOnly();
assert.ok((await fetch("http://127.0.0.1:8085/")).ok, "Start the local Firestore emulator.");
const original = global.fetch;
let code,
  deliveries = 0;
global.fetch = async (url, init) => {
  const dest = new URL(url.url ?? url);
  if (dest.hostname !== "www.fast2sms.com") return original(url, init);
  assert.equal(dest.href, "https://www.fast2sms.com/dev/bulkV2");
  assert.ok(new Headers(init.headers).get("authorization") === key);
  const payload = JSON.parse(init.body);
  assert.ok(
    payload.route === "dlt" && payload.numbers === number && /^\d{6}$/.test(payload.variables_values),
  );
  code = payload.variables_values;
  deliveries++;
  return Response.json({ return: true, request_id: "test-only" });
};
const next = (await import("next")).default;
const app = next({ dev: true, hostname: "127.0.0.1", port: 3226 });
const handle = app.getRequestHandler();
const server = createServer((req, res) => handle(req, res));
const base = "http://127.0.0.1:3226";
let browser;
try {
  await app.prepare();
  server.listen(3226, "127.0.0.1");
  await once(server, "listening");
  browser = await startBrowser();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(40000);
  const link = (name) => page.getByRole("link", { name, exact: true });
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto(base + "/products/heltron-150ah-tall-tubular");
  await page.locator(".ht[data-ready=true]").waitFor();
  await page.getByLabel("Delivery PIN").fill("560078");
  await page.getByLabel(/Request an exchange/).check();
  await button("Add to cart").click();
  await link("View cart").click();
  await link("Review order").click();
  await link("Sign in or join").press("Enter");
  await link("Return to checkout").click();
  await link("Sign in or join").click();
  const phone = page.locator("input[name=contact]");
  await phone.fill(number);
  const issued = page.waitForResponse(
    (r) => r.url() === base + "/api/credentials" && r.request().method() === "POST",
  );
  await phone.press("Enter");
  const result = await issued;
  assert.equal(result.status(), 200);
  assert.equal(deliveries, 1);
  assert.deepEqual(Object.keys(await result.json()).sort(), [
    "challenge",
    "expiresMs",
    "resendMs",
    "success",
  ]);
  const otp = page.locator("input[name=code]");
  await otp.fill(code);
  await otp.press("Enter");
  await page.waitForURL(base + "/checkout");
  await page.locator(".ht-checkout-account").getByText("Signed in", { exact: true }).waitFor();
  assert.equal(await page.getByLabel("Delivery PIN").inputValue(), "560078");
  assert.ok(await page.getByLabel(/Exchange one old battery/).isChecked());
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const draft = page.waitForResponse((r) => r.url() === base + "/api/drafts");
  await page.locator(".ht-save button").first().click();
  const { id, ref } = await (await draft).json();
  assert.ok(id && ref);
  await page.waitForURL("**/order-confirmation?**");
  await page.getByText("Reference " + ref, { exact: true }).waitFor();
  await page.goto(base + "/account");
  await page.locator(".ht-account-rows").getByText(ref, { exact: false }).waitFor();
  await link("Review order").click();
  await page.waitForURL(base + "/account/orders/" + id);
  const before = await context.request.get(base + "/api/orders/" + id);
  assert.equal(before.status(), 200);
  await button("Sign out").click();
  await phone.waitFor();
  assert.equal((await context.request.get(base + "/api/me/orders")).status(), 401);
  assert.equal((await context.request.get(base + "/api/orders/" + id)).status(), 404);
  console.log(
    engine,
    "Checkout return, simulated SMS, cart retention, private order history and logout passed.",
  );
} catch (error) {
  console.error(
    error.name,
    error.stack?.split("\n").find((line) => line.includes("checkout-account.mjs:")),
  );
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.closeAllConnections();
  server.close();
  await app.close();
  global.fetch = original;
}
// Next development watchers can outlive app.close() in a standalone test process.
process.exit(process.exitCode ?? 0);
