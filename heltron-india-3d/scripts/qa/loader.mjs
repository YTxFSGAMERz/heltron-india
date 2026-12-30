import { base, launch } from "./browser.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir("artifacts/entry", { recursive: true });
const browser = await launch(["--enable-gpu", "--use-angle=gl"]);
try {
  const document = await fetch(base + "/experience", { method: "HEAD" });
  const asset = await fetch(base + "/experience/arrival-wide.avif", {
    method: "HEAD",
  });
  assert.doesNotMatch(document.headers.get("cache-control") || "", /immutable/);
  assert.match(asset.headers.get("cache-control") || "", /immutable/);
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const gate = Promise.withResolvers();
  let count = 0;
  await page.route("**/models/dusk_home_stage.glb*", async (r) => {
    count++;
    await gate.promise;
    await r.continue();
  });
  await page.goto(base + "/");
  await page
    .locator("header")
    .getByRole("link", { name: "Experience in 3D" })
    .click();
  await page.locator('.entry-charge[aria-valuenow="45"]').waitFor();
  assert.ok(await page.locator(".nexus").evaluate((el) => el.inert));
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => scrollY), 0);
  await page.screenshot({ path: "artifacts/entry/loader.png" });
  gate.resolve();
  await page.locator(".entry-loader").first().waitFor({ state: "detached" });
  assert.equal(count, 1);
  assert.ok(
    await page.locator(".nexus[data-ready=true]").evaluate((el) => !el.inert),
  );
  await page.locator(".n-cta.hero").click();
  await page.locator('.nexus[data-chapter="1"]').waitFor();
  await page.getByRole("link", { name: "Back to website" }).click();
  await page.waitForURL(base + "/");
  await page.goto(base + "/#view-Cutaway");
  await page.waitForURL(base + "/experience#view-Cutaway");
  await page.locator(".entry-loader").first().waitFor({ state: "detached" });
  await page.locator('.nexus[data-mode="Cutaway"]').waitFor({ timeout: 5000 });
  assert.equal(count, 1);
  assert.deepEqual(errors, []);
  console.log(
    "Delayed house, first interaction, Back and Cutaway deep link passed",
  );
  const fail = await browser.newPage();
  await fail.route("**/models/dusk_home_stage.glb*", (r) => r.abort());
  await fail.route("**/experience/arrival-*.avif", (r) => r.abort());
  await fail.goto(base + "/experience");
  await fail.getByText("Try again").waitFor({ timeout: 10000 });
  await fail.unrouteAll();
  await fail.getByText("Try again").click();
  await fail.locator(".nexus[data-ready=true]").waitFor();
  console.log("Failed model and poster, then retry passed");
} finally {
  await browser.close();
}
