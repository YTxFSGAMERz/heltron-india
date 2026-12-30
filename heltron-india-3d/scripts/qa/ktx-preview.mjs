import { launch, base, goTo, followSystemMotion } from "./browser.mjs";
import { writeFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { resolve } from "node:path";

const browser = await launch();
const out = "artifacts/audit/ktx";
const page = await browser.newPage({ viewport: { width: 960, height: 660 }, reducedMotion: "reduce" });
await mkdir(out, { recursive: true });
const errors = [],
  urls = new Set(),
  data = [];
page.setDefaultTimeout(120000);
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (e) => {
  if (e.type() === "error") errors.push(e.text());
});
page.on("response", (r) => {
  if (r.url().includes("/basis/")) urls.add(r.url().split("/").pop());
});
await page.route("**/models/*.glb", async (route) => {
  const path = route.request().url().split("/").pop();
  if (!/^[a-z0-9_]+\.glb$/.test(path)) throw Error("Unrecognized model");
  await route.fulfill({ path: resolve(".work/ktx-preview", path), contentType: "model/gltf-binary" });
});
try {
  await page.addInitScript(followSystemMotion);
  await page.goto(base + "/experience?audit=1");
  for (const [name, p] of [
    ["home", 0],
    ["studio", 0.446],
    ["anatomy", 0.65],
    ["SMF", 0.8333],
    ["BMS", 0.8795],
  ]) {
    await goTo(page, p);
    const r = await page.evaluate(() => window.__heltron());
    assert.ok(r.ready && r.drawCalls > 0 && r.maxCalls < 100);
    data.push({ name, model: r.model, calls: r.drawCalls });
    await page.screenshot({ path: out + "/" + name + ".png" });
  }
  // Verify every real capacity change with the preview assets, including
  // variant labels, the C20 envelope and the common optical materials.
  for (const [action, packet] of [
    ["Laptop", "tall200"],
    ["Add one Laptop", "jumbo220"],
    ["1 h", "compact100"],
    ["4 h", "jumbo220"],
    ["Laptop", "pulse1600"],
  ]) {
    await goTo(page, 0.2);
    if (action === "Laptop") await page.locator('[data-device="laptop"] > button').click();
    else await page.locator(".n-planner").getByRole("button", { name: action, exact: true }).click();
    await page.waitForFunction((n) => window.__heltron().packet === n, packet);
    await goTo(page, 0.446);
    const r = await page.evaluate(() => window.__heltron());
    assert.equal(r.model, packet);
    assert.ok(r.ready && r.drawCalls > 0 && r.maxCalls < 100);
    data.push({ name: action, model: r.model, calls: r.drawCalls });
    await page.screenshot({ path: out + "/" + packet + ".png" });
  }
  assert.equal(new Set(data.map((x) => x.model)).size, 7);
  assert.ok(urls.has("basis_transcoder.js") && urls.has("basis_transcoder.wasm"));
  console.log("KTX2 decode", ...urls, data, errors);
  assert.deepEqual(errors, []);
} finally {
  await writeFile(
    out + "/browser.json",
    JSON.stringify({ requests: [...urls], data, errors }, null, 2) + "\n",
  );
  await browser.close();
}
