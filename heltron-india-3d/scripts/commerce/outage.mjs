import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { engine, startBrowser } from "./engines.mjs";
const base = process.env.HELTRON_URL || "http://127.0.0.1:3223";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const dir = "artifacts/commerce/retry-" + engine;
await mkdir(dir, { recursive: true });
const browser = await startBrowser();
try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 844 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const by = (name) => page.getByRole("button", { name, exact: true });
    let attempts = 0;
    const unavailable = {
      status: 503,
      json: { success: false, code: "unavailable", error: "Service unavailable." },
    };
    await page.route("**/api/session", (r) =>
      ++attempts === 1
        ? r.fulfill(unavailable)
        : r.fulfill({
            status: 401,
            json: { success: false, code: "unauthenticated", error: "Sign in" },
          }),
    );
    await page.route("**/api/credentials", (r) => r.fulfill({ json: { success: true, sms: true } }));
    let staffAttempts = 0;
    await page.route("**/api/admin/me", (r) =>
      r.fulfill(
        ++staffAttempts === 1 ? unavailable : { status: 404, json: { success: false, code: "missing" } },
      ),
    );
    await page.goto(base + "/admin");
    await by("Try again").waitFor();
    assert.equal(await page.locator("input[type=password]").count(), 0);
    await by("Try again").press("Enter");
    await page.getByText("Staff access is closed").waitFor();
    assert.equal(await page.locator("input[type=password]").count(), 0);
    await page.goto(base + "/account");
    await by("Try again").waitFor();
    assert.equal(await page.locator(".ht-auth input").count(), 0);
    assert.equal(await page.locator('.ht-auth a[href^="tel:"]').count(), 1);
    await by("Try again").press("Enter");
    await page.locator(".ht-auth input[name=contact], .ht-auth input[name=phone]").first().waitFor();
    assert.equal(attempts, 2);
    const keys = [];
    await page.route("**/api/drafts", (r) => {
      keys.push(r.request().headers()["idempotency-key"]);
      return r.fulfill(unavailable);
    });
    await page.goto(base + "/products/heltron-150ah-tall-tubular");
    await page.locator(".ht[data-ready=true]").waitFor();
    await by("Order on WhatsApp").press("Enter");
    const panel = page.getByRole("region", { name: "Order by phone" });
    await panel.waitFor();
    assert.match(await panel.innerText(), /HTB-150TT/);
    assert.equal(await panel.locator("a").getAttribute("href"), "tel:+917975319194");
    assert.equal(await page.locator(".ht-save a[href*=wa\\.me]").count(), 0);
    await by("Retry saving draft").press("Enter");
    await panel.waitFor();
    assert.ok(keys[0] && keys.length === 2 && keys[0] === keys[1]);
    await page.evaluate(() => document.fonts.ready);
    await panel.screenshot({ path: dir + "/" + width + ".png" });
    if (width === 390 || width === 1440) {
      const result = await new AxeBuilder({ page })
        .include(".ht-purchase")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        result.violations.map((v) => v.id),
        [],
      );
    }
    for (const zoom of [100, 200]) {
      await page.addStyleTag({ content: "html{font-size:" + zoom + "% !important}" });
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        "Overflow " + width + " at " + zoom,
      );
    }
    await context.close();
    console.log(engine, width, "session recovery, phone details and repeat request passed");
  }
} finally {
  await browser.close();
}
