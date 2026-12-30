import { base, launch } from "./browser.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const dir = "artifacts/entry";
await mkdir(dir, { recursive: true });
const browser = await launch(["--disable-webgl"]);
try {
  const page = await browser.newPage({
    viewport: { width: 1267, height: 552 },
    reducedMotion: "no-preference",
  });
  await page.goto(base + "/");
  const hero = page.locator(".home-hero");
  const track = hero.locator(".hero-track");
  const battery = hero.locator("figure img");
  await page.evaluate(() => document.fonts.ready);
  await battery.evaluate((img) => img.decode());
  const initial = await battery.boundingBox();
  await page.screenshot({ path: dir + "/background-1.png" });
  await page.waitForSelector('.hero-track[data-moving="true"]');
  await page
    .getByRole("button", { name: "Pause background slideshow" })
    .click();
  const offset = () => track.evaluate((el) => el.getBoundingClientRect().left);
  await page.waitForTimeout(100);
  const x = await offset();
  assert.ok(x < 0 && x > -1267, x);
  await page.waitForTimeout(200);
  assert.equal(await offset(), x);
  await page.getByRole("button", { name: "Play background slideshow" }).click();
  for (const [i, name] of [
    "factory-spine-casting",
    "solar-rooftop-residential",
    "city-at-dusk.webp",
  ].entries()) {
    await page.waitForFunction(
      (s) => document.querySelector(".hero-track img").src.includes(s),
      name,
    );
    assert.deepEqual(await battery.boundingBox(), initial);
    if (i < 2)
      await page.screenshot({ path: dir + "/background-" + (i + 2) + ".png" });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".hero-pause").waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: dir + "/background-mobile.png" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const [route, selector] of [
    ["/", ".hero-actions .action"],
    ["/inverters", ".ht-btn:not(.outline)"],
    ["/products", ".ht-btn:not(.outline)"],
    ["/products/heltron-150ah-tall-tubular", ".ht-btn.outline"],
    ["/experience", ".n-cta.hero"],
  ]) {
    if (route !== "/") await page.goto(base + route);
    if (route === "/experience")
      await page
        .locator(".entry-loader")
        .first()
        .waitFor({ state: "detached" });
    const menu = await page
      .locator(".compact-menu, .ht-menu-toggle, .n-menu")
      .first()
      .boundingBox();
    const logo = await page
      .locator("header .wordmark, header .ht-mark, .n-brand")
      .first()
      .boundingBox();
    assert.ok(
      menu && logo && menu.x + menu.width <= logo.x + 1,
      route + " mobile menu belongs before the logo",
    );
    await page.setViewportSize({ width: 1440, height: 900 });
    const btn = page.locator(selector).filter({ visible: true }).first();
    await btn.waitFor({ timeout: 6000 });
    console.log(route, await btn.innerText());
    await page.mouse.move(1, 1);
    await btn.hover();
    const sweep = await btn.evaluate(
      (el) => getComputedStyle(el, "::before").transitionDuration,
    );
    assert.equal(sweep, "0.36s", route);
    await page.waitForTimeout(450);
    const styles = await btn.evaluate((el) => [
      getComputedStyle(el).borderRadius,
      getComputedStyle(el).backgroundColor,
      getComputedStyle(el, "::before").transform,
    ]);
    console.log(styles);
    assert.deepEqual(styles, [
      "8px",
      selector.endsWith(".outline") ? "rgba(0, 0, 0, 0)" : "rgb(223, 4, 26)",
      "matrix(1, 0, 0, 1, 0, 0)",
    ]);
    await page.setViewportSize({ width: 390, height: 844 });
  }
} finally {
  await browser.close();
}
