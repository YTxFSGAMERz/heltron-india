import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { launch } from "./browser.mjs";
const dir = process.argv.slice(2).find((v) => !v.startsWith("--")) || "artifacts/graphics";
const single = process.argv.some((v) => v === "--host-graphics" || v === "--host-only");
const adapters = single ? ["host"] : ["nvidia", "host"];
const browser = await launch();
try {
  const report = [];
  for (const [width, height] of [
    [1440, 940],
    [390, 844],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => {
      if (!r.failure()?.errorText.includes("ERR_ABORTED")) errors.push(r.url());
    });
    await page.goto(pathToFileURL(resolve(dir, "index.html")).href);
    const timing = JSON.parse(await page.locator("#report").textContent()).adapters;
    const verify = async () => {
      const image = await page.evaluate(async () => {
        const images = Array.from(document.images);
        await Promise.all(images.map((i) => i.decode()));
        return {
          count: images.filter((i) => i.naturalWidth > 0).length,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      assert.equal(image.count, 2);
      assert.equal(image.overflow, 0);
      const rect = await page.locator("#frame").boundingBox();
      assert.ok(rect.width > 150 && rect.height > 60);
      return rect;
    };
    await verify();
    await page.screenshot({ path: dir + "/viewer-" + width + ".png", fullPage: true });
    await page.locator("summary").click();
    for (const name of ["combined", "gpuMemory", "backing"]) {
      assert.match(await page.locator("#" + name).innerText(), /\d+\.\d MiB → \d+\.\d MiB/);
    }
    await verify();
    await page.locator("summary").click();
    await page.locator("#split").focus();
    await page.keyboard.press("ArrowLeft");
    assert.equal(await page.locator("#split").inputValue(), "47");
    await page.locator("#right").click();
    assert.equal(await page.locator("#split").inputValue(), "0");
    await page.locator("#both").click();
    assert.equal(await page.locator("#split").inputValue(), "50");
    assert.deepEqual(Object.keys(timing), adapters);
    assert.deepEqual(
      await page.locator("#gpu option").evaluateAll((opts) => opts.map((o) => o.value)),
      adapters,
    );
    for (const adapter of adapters) {
      await page.selectOption("#gpu", adapter);
      for (const device of ["desktop", "phone", "compact"]) {
        await page.selectOption("#device", device);
        const fps = timing[adapter].devices[device].roomFPS;
        assert.equal(await page.locator("#rateRow").isVisible(), !!fps);
        if (fps) {
          assert.equal(
            await page.locator("#rate").innerText(),
            fps.map((n) => n.toFixed(1) + " FPS").join(" → "),
          );
        }
        const views = await page.locator("#scene option").evaluateAll((opts) => opts.map((o) => o.value));
        assert.equal(views.length, 16);
        for (const v of views) {
          await page.selectOption("#scene", v);
          await verify();
          report.push([width, adapter, device, v]);
        }
        await page.locator("#whole").click();
        await verify();
        await page.locator("#whole").click();
      }
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log(
    "PASS Review page, original images, keyboard, split and full-page controls in",
    report.length,
    "combinations",
  );
} finally {
  await browser.close();
}
