// Browser-only delivery fixtures. The emulator integration suite tests the server separately.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { startBrowser, engine } from "./engines.mjs";
const base = process.env.HELTRON_URL || "http://127.0.0.1:3223";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const report = "artifacts/commerce/phone-" + engine;
await mkdir(report, { recursive: true });
const browser = await startBrowser();
try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: width < 600 ? 844 : 960 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    await page.clock.install();
    let sent = 0;
    await page.route("**/api/credentials", async (route) => {
      if (route.request().method() === "GET")
        return route.fulfill({ json: { success: true, sms: true, email: true, whatsapp: true } });
      const body = route.request().postDataJSON();
      if (body.mode === "verify")
        return route.fulfill({ status: 401, json: { success: false, error: "Check your code." } });
      assert.equal(body.mode, "phone");
      assert.equal(body.contact, "9000003222");
      sent++;
      if (sent === 2) return route.abort();
      return route.fulfill({
        json: { success: true, challenge: "challenge-" + sent, resendMs: 60000, expiresMs: 300000 },
      });
    });
    await page.goto(base + "/account");
    const button = (name) => page.getByRole("button", { name, exact: true });
    const phone = page.locator("input[name=contact]"),
      code = page.locator("input[name=code]");
    await phone.waitFor();
    await button("Use an existing password account").click();
    await page.locator("input[name=password]").waitFor();
    await button("Use SMS instead").click();
    await phone.fill("9000003222");
    await phone.press("Enter");
    await code.waitFor();
    assert.equal(await code.evaluate((el) => el === document.activeElement), true);
    const info = await page.locator("#ht-code-instructions").innerText();
    assert.ok(info.includes("3222") && !info.includes("9000003222"));
    assert.ok(await page.getByRole("button", { name: /Resend in/ }).isDisabled());
    const layout = async () => {
      assert.ok(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll(".ht-auth-form button,.ht-auth-form input")].every(
              (el) =>
                el.getBoundingClientRect().right <= innerWidth && el.getBoundingClientRect().left >= 0,
            ),
        ),
        "Overflow at " + width,
      );
    };
    await page.evaluate(() => document.fonts.ready);
    await layout();
    await page.locator(".ht-auth").screenshot({ path: report + "/" + width + ".png" });
    if (width === 390 || width === 1440) {
      const results = await new AxeBuilder({ page })
        .include(".ht-auth")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        results.violations.map((v) => v.id),
        [],
      );
    }
    await code.fill("111111");
    await code.press("Enter");
    await page.getByText("Check your code.").waitFor();
    await page.clock.fastForward(61000);
    await button("Resend code").click();
    await page.getByText(/Check your connection/).waitFor();
    assert.equal(await code.inputValue(), "111111");
    await button("Resend code").click();
    await page.getByRole("button", { name: /Resend in/ }).waitFor();
    assert.equal(await code.inputValue(), "");
    await page.clock.fastForward(301000);
    await page.getByText(/This code has expired/).waitFor();
    assert.ok(await code.isDisabled());
    await page.addStyleTag({ content: "html{font-size:200% !important}" });
    await layout();
    await button("Resend code").click();
    await page.getByRole("button", { name: /Resend in/ }).waitFor();
    await layout();
    await button("Change number").click();
    await phone.waitFor();
    assert.equal(await phone.inputValue(), "9000003222");
    assert.equal(sent, 4);
    await context.close();
    console.log(engine, width, "resend, keyboard, retry, expiry, zoom and number correction passed");
  }
} finally {
  await browser.close();
}
