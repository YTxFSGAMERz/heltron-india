// Exercise short, native key presses on the public page with Chrome's normal
// scroll animation, separately from the slower software compositor test.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { base, launch, rendererName, savedReplacement, nvidia, readTrack } from "./browser.mjs";

const flags = ["--use-angle=gl", "--enable-gpu"];
if (nvidia) flags.push("--force-high-performance-gpu");
const output = "artifacts/direct/current";
await mkdir(output, { recursive: true });
const browser = await launch(flags);
const report = {
  build: (await readFile(".next/BUILD_ID", "utf8")).trim(),
  browser: browser.version(),
  flags,
  runs: [],
  errors: [],
};

// Install a passive observer before sending each input. The test never
// changes the scroll position between the wheel and the return to Home.
async function move(page, key) {
  const origin = await page.evaluate(() => {
    const y = scrollY;
    window.scrollDestination = null;
    const finish = () => {
      if (y === scrollY) return;
      window.scrollDestination = scrollY;
      document.removeEventListener("scrollend", finish);
    };
    document.addEventListener("scrollend", finish, { passive: true });
    return y;
  });
  if (key === "wheel") await page.mouse.wheel(0, 260);
  else await page.keyboard.press(key, { delay: 85 });
  await page.waitForFunction(() => window.scrollDestination !== null);
  if (key === "wheel") {
    const track = await readTrack(page);
    const next = track.at(track.position(origin) < 0.28 ? 0.3 : 0.503);
    await page.waitForFunction(
      (y) => Math.abs(scrollY - y) < 1 && !document.querySelector("[data-travelling]"),
      next,
    );
  }
  const [top, last] = await page.evaluate(() => [
    scrollY,
    document.documentElement.scrollHeight - innerHeight,
  ]);
  if (key === "wheel") assert.equal((await page.evaluate(() => window.scrollDestination)) - origin, 260);
  if (key === "Home") assert.equal(top, 0);
  if (key === "PageDown") assert.ok(top > origin && top < last);
  if (key === "End") assert.ok(top >= last - 1);
  return { key, origin, top, last };
}

try {
  for (const [width, height, deviceScaleFactor] of [
    [609, 509, 1.6],
    [1440, 900, 1],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor });
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => report.errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") report.errors.push(m.text());
    });
    await page.addInitScript(savedReplacement);
    await page.goto(base + "/experience#builder");
    await page.locator('.nexus[data-ready="true"] canvas').waitFor();
    const run = { width, height, renderer: await rendererName(page), sequences: [] };
    assert.doesNotMatch(run.renderer, /SwiftShader|llvmpipe/i);
    assert.equal(await page.evaluate(() => "__heltron" in window), false);
    report.runs.push(run);
    for (const from of [0.178, 0.5, 0.5]) {
      await page.evaluate((f) => {
        document.activeElement?.blur();
        scrollTo({
          top: Math.round((document.documentElement.scrollHeight - innerHeight) * f),
          behavior: "instant",
        });
      }, from);
      await page
        .locator('.nexus[data-ready="true"][data-chapter="' + (from < 0.28 ? 1 : 3) + '"] canvas')
        .waitFor();
      await page.mouse.move(width === 609 ? 349 : 985, width === 609 ? 93 : 410);
      await page.waitForTimeout(1150);
      const events = [];
      for (const key of ["wheel", "Home", "PageDown", "End", "Home"]) events.push(await move(page, key));
      run.sequences.push({ from, events });
      console.log(width, from, events.map((r) => r.key + " " + r.top).join(" → "));
    }
    await page.close();
  }
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
  await writeFile(
    output + (nvidia ? "/keys-nvidia.json" : "/keys.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
}
