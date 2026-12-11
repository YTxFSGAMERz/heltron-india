// Check the doorway handoff and the appliance menu on a narrow touch viewport.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
  args: [
    "--use-gl=angle",
    "--use-angle=gl",
    "--enable-unsafe-swiftshader",
    "--disable-dev-shm-usage",
    "--no-sandbox",
  ],
});
try {
  for (const fallback of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    if (fallback)
      await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type.includes("webgl")
            ? null
            : original.call(this, type, ...args);
        };
      });
    await page.goto(process.env.STORY_URL || "http://127.0.0.1:3100/");
    await page.waitForSelector(
      fallback ? "[data-fallback=true]" : "[data-ready=true]",
    );
    const lamp = page.locator('[data-device="led-bulb-9w"]');
    const menu = page.getByRole("button", { name: "Choose room appliances" });
    const garden = page
      .getByRole("navigation", { name: "Story chapters" })
      .getByRole("button", { name: "Garden" });
    for (let trip = 0; trip < 2; trip++) {
      await page.getByRole("button", { name: "Open glass door" }).tap();
      await page.waitForSelector('[data-chapter="Home"]');
      if (trip === 0) await lamp.tap();
      assert.equal(await lamp.getAttribute("aria-pressed"), "true");
      await menu.tap();
      await page
        .locator(".room-loads")
        .getByRole("button", { name: /fan/i })
        .tap();
      await menu.tap();
      assert.match(await menu.innerText(), trip === 0 ? /84 W/ : /9 W/);
      await garden.tap();
      await page.waitForFunction(() => scrollY === 0);
    }
    console.log(
      "Entrance and lamp passed in " + (fallback ? "frame playback" : "WebGL"),
    );
    await page.close();
  }
} finally {
  await browser.close();
}
