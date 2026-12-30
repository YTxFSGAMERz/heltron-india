import { base, launch } from "./browser.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const dir = "artifacts/entry";
await mkdir(dir, { recursive: true });
const browser = await launch(["--disable-webgl", "--disable-gpu"]);
try {
  for (const width of [1440, 390, 320, 640, 1024, 1280]) {
    const mobile = width < 640;
    const page = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 900 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    const errors = [],
      requests = [];
    page.on("request", (r) => requests.push(new URL(r.url()).pathname));
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()]);
    });
    page.on("console", (m) => {
      if (m.type() === "error") console.log("console", m.text().slice(0, 220));
    });
    await page.goto(base + "/", { waitUntil: "networkidle" });
    const link = page
      .locator("header")
      .getByRole("link", { name: "Experience in 3D" });
    await link.waitFor();
    const rect = await link.boundingBox();
    assert.ok(
      rect && rect.y < 150 && rect.x >= 0 && rect.x + rect.width <= width,
    );
    await page.screenshot({ path: dir + "/home-" + width + ".png" });
    console.log(
      width,
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        performance
          .getEntriesByType("resource")
          .reduce((n, r) => n + r.transferSize, 0),
      ]),
      errors,
    );
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    assert.deepEqual(
      requests.filter((r) => /^\/(models|experience|sections)(\/|$)/.test(r)),
      [],
    );
    if (width === 1440 || width === 390) {
      const hero = page.locator(".home-hero");
      await hero.getByRole("button", { name: "150 Ah" }).click();
      assert.equal(
        await hero
          .getByRole("link", { name: "Explore 150 Ah" })
          .getAttribute("href"),
        "/products/heltron-150ah-tall-tubular",
      );
      await hero.getByText("₹11,999").waitFor();
      await page.getByRole("button", { name: "Search products" }).click();
      await page.getByRole("textbox", { name: "Search catalogue" }).fill("150");
      await page.keyboard.press("Escape");
      await page
        .getByRole("button", {
          name: mobile ? "Menu" : "Batteries",
          exact: true,
        })
        .click();
      if (mobile) {
        const nav = page.getByRole("navigation", { name: "Mobile" });
        assert.equal(await nav.getByText("All batteries").isVisible(), false);
        await nav.getByText("Batteries", { exact: true }).click();
      }
      await page
        .getByRole("link", { name: "All batteries", exact: true })
        .waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Increase Ceiling fans" }).click();
      const tools = page.locator(".storefront-tools");
      await tools.scrollIntoViewIfNeeded();
      await tools.getByRole("button", { name: "Calculate my load" }).click();
      await tools.getByRole("status").waitFor();
      await tools.getByRole("button", { name: "Check exchange value" }).click();
      await tools
        .getByRole("button", { name: /Add battery and request exchange/ })
        .click();
      await page.waitForFunction(
        () =>
          JSON.parse(localStorage.getItem("heltron_cart") || "{}").basket?.items
            .length === 1,
      );
      assert.ok(
        await page.evaluate(
          () =>
            JSON.parse(localStorage.getItem("heltron_cart")).basket.exchange,
        ),
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      await link.click();
      await page.waitForURL(base + "/experience");
      await page
        .locator(".entry-loader")
        .first()
        .waitFor({ state: "detached" });
      assert.equal(
        await page.locator(".nexus").getAttribute("data-failed"),
        "true",
      );
      assert.equal(
        await page.locator(".nexus").evaluate((el) => el.inert),
        false,
      );
      assert.ok(!requests.some((r) => r.endsWith(".glb")));
      await page.locator(".n-brand").click();
      await page.waitForURL(base + "/");
      await page
        .getByRole("link", { name: /shopping cart with 1 item/i })
        .first()
        .waitFor();
      assert.equal(
        await page.evaluate(
          () =>
            JSON.parse(localStorage.getItem("heltron_cart")).basket.items[0]
              .quantity,
        ),
        1,
      );
    }
    await page.close();
    assert.deepEqual(errors, []);
  }
} finally {
  await browser.close();
}
