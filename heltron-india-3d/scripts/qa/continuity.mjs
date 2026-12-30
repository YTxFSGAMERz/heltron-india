/** Evaluate the interpolated frames that sit between reading positions.
 * Use the host GPU here. motion-audit.mjs is the independent SwiftShader run.
 */
import { launch, base, goTo, readTrack } from "./browser.mjs";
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
  0.334, 0.347, 0.364, 0.376, 0.399, 0.4198, 0.4202, 0.431, 0.45, 0.5598, 0.5602, 0.584, 0.607, 0.634, 0.718,
  0.731, 0.7398, 0.7402, 0.758, 0.763, 0.77, 0.803, 0.8098, 0.8102, 0.817, 0.85, 0.8564, 0.8569, 0.863,
  0.8798, 0.8802, 0.886, 0.889, 0.894, 0.903, 0.907, 0.911, 0.9145, 0.917, 0.921, 0.931, 0.945,
];
// At a settling boundary two *stopped* views intentionally show different
// ends of the shot. Check continuity on the moving camera instead. Keep
// feeding one-pixel native scroll steps on the same side of the boundary,
// then let go and verify that the settled holds did not move scrollY.
async function movingPair(page, track, left, right) {
  const samples = [];
  for (const [stop, sign] of [
    [left, -1],
    [right, 1],
  ]) {
    const y = track.at(stop);
    samples.push(
      await page.evaluate(
        async ({ y, sign }) => {
          for (let frame = 0; frame < 240; frame++) {
            window.scrollTo({ top: y + (frame % 2 ? sign : 0), behavior: "instant" });
            await new Promise(requestAnimationFrame);
            const s = window.__heltron();
            if (
              s.ready &&
              s.frames &&
              Math.abs(s.p - s.native) < 0.00012 &&
              s.target === s.native &&
              scrollY === y
            )
              return {
                camera: s.camera,
                width: s.width,
                height: s.height,
                fov: s.fov,
                p: s.p,
                native: s.native,
                comparison: s.comparison,
                y,
              };
          }
          throw Error("Moving camera did not reach the sampling window " + y);
        },
        { y, sign },
      ),
    );
  }
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => scrollY), track.at(right));
  return samples;
}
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
    await page.goto(base + "/experience?audit=1&software=webgl");
    const track = await readTrack(page);
    const record = { width, height, shots, aperture: [], travelling: [] };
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
      if ([0.8098, 0.8102, 0.8564, 0.8569, 0.889].includes(t)) {
        // A paused wipe must resolve to a complete product. Also inspect
        // the wipe on the moving track, where it must still be present.
        check(!r.comparison, key + " half a battery left on screen", r.model);
        if (t === 0.889) {
          const crossing = await movingPair(page, track, 0.8888, 0.889);
          check(
            crossing.every((c) => c.comparison),
            key + " missing return comparison",
            crossing,
          );
        }
      }
      const prev = shots.at(-1);
      if (prev && t - prev.t < 0.0006) {
        let l = prev.render,
          h = r;
        if (Math.abs(l.target - l.native) > 0.001 || Math.abs(h.target - h.native) > 0.001) {
          [l, h] = await movingPair(page, track, prev.t, t);
          record.travelling.push({ l, h });
          if (t === 0.8102 || t === 0.8569)
            check(l.comparison && h.comparison, key + " missing comparison", { l, h });
        }
        const delta = Math.hypot(...l.camera.map((c, i) => c - h.camera[i]));
        const resize = Math.max(Math.abs(l.width - h.width), Math.abs(l.height - h.height));
        const fovChange = Math.abs(l.fov - h.fov);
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
