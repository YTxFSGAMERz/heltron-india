// Capture the actual shipped WebGL camera. Run against a local production preview.
// PLAYWRIGHT_MODULE may point to an existing Playwright installation.
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const output = process.argv[2];
const variant = process.argv[3] || "landscape";
if (!output || !["landscape", "portrait"].includes(variant))
  throw Error("Supply an output directory and landscape or portrait.");
const width = variant === "portrait" ? 448 : 960,
  height = variant === "portrait" ? 700 : 600;
const times = [];
function segment(a, b, steps) {
  for (let i = times.length ? 1 : 0; i <= steps; i++)
    times.push(a + ((b - a) * i) / steps);
}
segment(0, 0.16, 48);
segment(0.16, 0.16 + 0.84 * 0.59, 47);
segment(0.16 + 0.84 * 0.59, 1, 40);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
  args: [
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--use-angle=gl",
    "--use-gl=angle",
    "--enable-unsafe-swiftshader",
  ],
});
try {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  page.on("pageerror", (e) => console.error(e.message));
  await page.addInitScript(() => {
    window.__THREE_DEVTOOLS__ = new EventTarget();
    window.__THREE_DEVTOOLS__.addEventListener(
      "observe",
      ({ detail: scene }) => {
        if (scene.isScene)
          scene.onAfterRender = (renderer, world, camera) => {
            if (
              world.getObjectByName("NPS-T1500") &&
              camera.isPerspectiveCamera
            )
              window.captureRig = { renderer, world, camera };
          };
      },
    );
  });
  await page.goto(process.env.STORY_URL || "http://127.0.0.1:3100/");
  await page.waitForFunction(
    () =>
      window.captureRig &&
      document.querySelector(".shot-sticky")?.dataset.ready === "true",
    null,
    { timeout: 90000 },
  );
  const dest = join(output, variant);
  await mkdir(dest, { recursive: true });
  async function seek(t) {
    await page.evaluate(async (t) => {
      const track = document.querySelector(".shot-track"),
        stage = document.querySelector(".shot-sticky");
      window.scrollTo({
        top: Math.ceil(
          track.getBoundingClientRect().top +
            scrollY +
            t * (track.offsetHeight - stage.offsetHeight),
        ),
        behavior: "instant",
      });
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    }, t);
  }
  const records = [];
  for (const light of [false, true]) {
    if (light) {
      await seek(0.161);
      await page
        .locator('[data-device="led-bulb-9w"]')
        .evaluate((b) => b.click());
      await page.waitForTimeout(1050);
    }
    for (const [i, t] of times.entries()) {
      if (light && t > 0.16 + 0.84 * 0.59) break;
      await seek(t);
      const frame = await page.evaluate(() => {
        const { renderer, world, camera } = window.captureRig;
        const point = camera.position.clone(),
          vec = camera.position.clone(),
          quad = [];
        const proj = (p) => {
          const n = p.project(camera);
          return [(n.x + 1) / 2, (1 - n.y) / 2].map((v) =>
            Number(v.toFixed(6)),
          );
        };
        const anchors = {};
        let display;
        world.traverse((o) => {
          if (o.userData.appliance)
            anchors[o.userData.appliance] = proj(o.getWorldPosition(point));
          const img = o.material?.map?.image;
          if (
            o.isMesh &&
            img instanceof HTMLCanvasElement &&
            img.width === 256 &&
            img.height === 104
          )
            display = o;
        });
        if (display && display.parent?.parent?.visible) {
          const g = display.geometry;
          g.computeBoundingBox();
          const { min, max } = g.boundingBox;
          for (const [x, y] of [
            [min.x, max.y],
            [max.x, max.y],
            [min.x, min.y],
            [max.x, min.y],
          ])
            quad.push(proj(display.localToWorld(vec.set(x, y, max.z + 0.001))));
        }
        const door = world.getObjectByName("Sliding glass door");
        const doorPoint = proj(point.set(1.78 + door.position.x, 1.17, 2.71));
        renderer.render(world, camera);
        return {
          image: renderer.domElement
            .toDataURL("image/webp", 0.93)
            .split(",")[1],
          anchors,
          door: doorPoint,
          meter: quad.length ? quad : null,
        };
      });
      await writeFile(
        join(dest, (light ? "lit-" : "off-") + i + ".webp"),
        Buffer.from(frame.image, "base64"),
      );
      if (!light)
        records.push({
          t,
          anchors: frame.anchors,
          door: frame.door,
          meter: frame.meter,
        });
      if (i % 24 === 0) console.log(variant, light ? "lit" : "base", i);
    }
  }
  await writeFile(
    join(dest, "frames.json"),
    JSON.stringify({
      width,
      height,
      frames: records,
      litCount: times.filter((t) => t <= 0.16 + 0.84 * 0.59).length,
    }),
  );
} finally {
  await browser.close();
}
