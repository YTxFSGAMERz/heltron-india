/** Evaluate the interpolated frames that sit between reading positions.
 * Use the host GPU here. motion-audit.mjs is the independent SwiftShader run.
 */
import { launch, base, goTo } from "./browser.mjs";
import { measure, startVitals } from "./document.mjs";
import { contact } from "./contact-sheet.mjs";
import assert from "node:assert/strict";
import { writeFile, mkdir } from "node:fs/promises";
const browser = await launch(["--use-angle=gl", "--enable-gpu"]);
const out = process.argv.includes("--trial") ? ".work/camera-trial" : "artifacts/audit/continuity";
const report = { browser: browser.version(), profiles: [], errors: [] };
await mkdir(out, { recursive: true });
// Include closely spaced pairs on either side of the chapter boundaries.
const stops = [
  0, 0.045, 0.067, 0.079, 0.09, 0.099, 0.106, 0.112, 0.1198, 0.1202, 0.142, 0.2798, 0.2802, 0.293, 0.319,
  0.334, 0.347, 0.364, 0.376, 0.399, 0.4198, 0.4202, 0.431, 0.45, 0.5598, 0.5602, 0.584, 0.607, 0.634,
  0.718, 0.731, 0.7398, 0.7402, 0.758, 0.763, 0.77, 0.803, 0.8098, 0.8102, 0.817, 0.85, 0.8564, 0.8569,
  0.863, 0.8798, 0.8802, 0.886, 0.889, 0.894, 0.903, 0.907, 0.911, 0.9145, 0.917, 0.921, 0.931, 0.945,
];
try {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    const mobile = width < 600;
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      locale: "en-IN",
    });
    page.setDefaultTimeout(120000);
    const id = mobile ? "mobile" : "desktop";
    const shots = [];
    const check = (value, name, reason) => {
      if (!value) {
        console.log(id, name, reason);
        report.errors.push({ id, name, reason });
      }
    };
    page.on("pageerror", (e) => check(false, "page error", e.message));
    page.on("console", (e) => {
      if (e.type() === "error") check(false, "console", e.text());
    });
    await mkdir(out + "/" + id, { recursive: true });
    await page.addInitScript(startVitals);
    await page.goto(base + "/?audit=1");
    const record = { width, height, shots, aperture: [] };
    report.profiles.push(record);
    for (const t of stops) {
      await goTo(page, t);
      const m = await page.evaluate(measure);
      const r = m.render;
      const pos = String(Math.round(10000 * t)).padStart(4, "0");
      const name = (t * 100).toFixed(2) + "%  " + (r.model || "") + "  ·  " + r.width + "×" + r.height;
      const key = id + "/" + pos;
      const issues = [...m.outside, ...m.overlaps, ...m.textCollisions];
      check(!m.overflow && !issues.length, key + " geometry", issues);
      check(r.ready && r.drawCalls > 0 && r.maxCalls < 100 && !r.errors, key + " renderer", [
        r.drawCalls,
        r.maxCalls,
        r.errors,
      ]);
      check(m.cls < 0.05, key + " layout shift", m.cls);
      if ([0.8098, 0.8102, 0.8564, 0.8569, 0.889].includes(t))
        check(r.comparison, key + " missing comparison", r.model);
      const prev = shots.at(-1);
      if (prev && t - prev.t < 0.0006) {
        const delta = Math.hypot(...prev.render.camera.map((c, i) => c - r.camera[i]));
        const resize = Math.max(
          Math.abs(prev.render.width - r.width),
          Math.abs(prev.render.height - r.height),
        );
        const fovChange = Math.abs(prev.render.fov - r.fov);
        record.aperture.push({ t, resize, delta, fovChange });
        check(resize < 12 && delta < 0.1 && fovChange < 2.1, key + " discontinuity", {
          resize,
          delta,
          fovChange,
        });
      }
      const path = key + ".jpg";
      await page.screenshot({ path: out + "/" + path, type: "jpeg", quality: 90 });
      shots.push({ t, path, name, render: r, cls: m.cls });
      console.log(id, pos, r.drawCalls, r.width, r.height, m.cls.toFixed(5));
    }
    for (let i = 0; i < shots.length; i += 12)
      await contact(out, id + "-" + (1 + i / 12), shots.slice(i, i + 12), mobile);
    console.log(id, "aperture", record.aperture);
    await page.close();
    await writeFile(out + "/results.json", JSON.stringify(report, null, 2) + "\n");
  }
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
  await writeFile(out + "/results.json", JSON.stringify(report, null, 2) + "\n");
}
