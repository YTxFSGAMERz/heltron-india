// Exercise the public auto selection, including real WebGL rejection, a
// software-only driver, autoplay denial and the mobile memory/CPU path.
import { base, launch, rendererName, readTrack, nvidia } from "./browser.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import sharp from "sharp";
const hardware = nvidia || process.argv.includes("--hardware");
const software = process.argv.includes("--software");
const mode = nvidia ? "nvidia" : hardware ? "radeon" : software ? "software" : "no-webgl";
const dir = "artifacts/seamless/" + mode + "/devices";
await mkdir(dir, { recursive: true });
const browser = await launch(
  hardware ? ["--enable-gpu", "--use-angle=gl"] : software ? [] : ["--disable-webgl", "--disable-gpu"],
);
const report = { mode, passed: false, profiles: [], errors: [] };
try {
  for (const [width, height, blocked, reduce, rate] of [
    [390, 844, false, false, 4],
    [844, 390, !hardware, true, 1],
  ]) {
    const mobile = width < height;
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: mobile ? 2 : 1.5,
      reducedMotion: reduce ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(60000);
    const info = { width, height, blocked, reduce, rate, images: {}, glbs: [], frames: [], media: [] };
    report.profiles.push(info);
    page.on("request", (r) => {
      const file = new URL(r.url()).pathname;
      if (file.endsWith(".glb")) info.glbs.push(file);
      if (file.startsWith("/experience/frames/")) info.frames.push(file);
      if (file.includes("/arrival-")) info.media.push(file);
    });
    page.on("response", (r) => {
      if (r.status() >= 400) report.errors.push([width, r.status(), r.url()]);
    });
    page.on("console", (m) => {
      if (m.type() === "error") report.errors.push([width, m.text().slice(0, 140)]);
    });
    page.on("pageerror", (e) => report.errors.push([width, e.message]));
    const cdp = await page.context().newCDPSession(page);
    if (rate > 1) {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate });
      const bandwidth = 1_000_000;
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 80,
        downloadThroughput: bandwidth,
        uploadThroughput: bandwidth / 2,
      });
    }
    await page.addInitScript((blocked) => {
      if (blocked)
        HTMLMediaElement.prototype.play = () =>
          Promise.reject(new DOMException("Autoplay unavailable", "NotAllowedError"));
      Object.defineProperty(navigator, "deviceMemory", { get: () => 2 });
      Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 2 });
      window.interactionCount = 0;
      window.inputs = [];
      for (const event of ["click", "wheel", "pointermove", "scroll", "keydown"])
        window.addEventListener(event, () => window.interactionCount++, { passive: true, once: true });
      const steps = (window.powerStates = []);
      new MutationObserver(() => {
        const power = document.getElementById("experience")?.dataset.supply;
        if (power) steps.push([power, Math.round(performance.now())]);
      }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-supply"] });
    }, blocked);
    await page.goto(base + "/experience?audit=1", { waitUntil: "domcontentloaded" });
    const shot = async (name) => {
      const bin = await page.screenshot({ path: dir + "/" + width + "-" + name + ".png", scale: "css" });
      const rect = await page.locator(".n-art").boundingBox();
      const art = await sharp(bin)
        .extract({
          left: Math.ceil(rect.x) + 3,
          top: Math.ceil(rect.y) + 3,
          width: Math.floor(rect.width) - 6,
          height: Math.floor(rect.height) - 6,
        })
        .raw()
        .toBuffer();
      info.images[name] = createHash("sha256").update(art).digest("hex");
      return art;
    };
    await page.waitForFunction(
      (blocked) =>
        blocked
          ? document.querySelector("[data-loop] img")?.naturalWidth > 0
          : document.querySelector("video")?.currentTime > 0.05 || window.__heltron?.()?.ready,
      blocked,
    );
    const first = await shot("start");
    await page.waitForTimeout(670);
    const next = await shot("ambient");
    let pixels = 0;
    for (let i = 0; i < first.length; i += 3) if (Math.abs(first[i] - next[i]) > 6) pixels++;
    info.ambientPixels = pixels;
    assert.ok(pixels > 50, "Opening appeared still");
    assert.equal(await page.evaluate(() => window.interactionCount), 0);
    await page.waitForSelector(hardware ? ".nexus[data-ready=true]" : ".nexus[data-failed=true]");
    if (hardware) {
      info.gpu = await rendererName(page);
      const start = await page.evaluate(() => window.__heltron());
      assert.ok(start.dpr <= 1.1 && start.quality === "efficient");
      assert.equal(start.model, "dusk_home_stage");
      assert.ok(info.glbs.every((file) => file.endsWith("dusk_home_stage.glb")));
    } else {
      assert.equal(await page.locator(".n-art canvas").count(), 0);
      assert.equal(
        info.media.some((m) => m.endsWith(".webp")),
        blocked,
      );
    }
    const track = await readTrack(page);
    const position = async (pos, chapter, image = "") => {
      const y = track.at(pos);
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
      await page.waitForFunction(
        ([n, img, hw, y]) => {
          const root = document.querySelector(".nexus");
          if (root.dataset.chapter !== String(n) || Math.abs(y - scrollY) > 1) return false;
          if (hw) {
            const r = window.__heltron();
            return (
              (r.ready &&
                r.settled &&
                r.active === n &&
                !r.pending.length &&
                Math.abs(r.native - r.p) < 0.005) ||
              (n >= 5 && r.ready && r.settled && r.active === n && !r.pending.length)
            );
          }
          if (!img) return true;
          const source = document.querySelector(".n-art .n-frame img,.n-art [data-approach-pose] img");
          return source?.currentSrc.includes(img) && source.complete && source.naturalWidth > 0;
        },
        [chapter, image, hardware, y],
      );
      if (hardware) assert.ok(await page.evaluate(() => window.__heltron().maxCalls < 100));
      if (image && !hardware)
        await page.locator(".n-art .n-frame img,.n-art [data-approach-pose] img").evaluate((i) => i.decode());
      await page.waitForTimeout(260);
    };
    await position(0.08, 0, "approach-");
    await shot("door");
    await position(0.18, 1, "room-7");
    const watts = () => page.locator("[data-watts]").textContent();
    assert.equal(await watts(), "208 W");
    await shot("planner");
    await page.locator('.n-device[data-device="smart-tv"] > button').tap();
    assert.equal(await watts(), "108 W");
    await position(0.18, 1, "room-3");
    await shot("tv-off");
    assert.notEqual(info.images["tv-off"], info.images.planner);
    await page.locator('.n-device[data-device="laptop"] > button').tap();
    await page.getByRole("button", { name: "BLDC · 30 W" }).tap();
    await page.getByRole("button", { name: "A replacement" }).tap();
    await page.getByRole("button", { name: "1 h", exact: true }).tap();
    assert.equal(await watts(), "128 W");
    await page.locator("[data-outage]").tap();
    await page.waitForSelector(".nexus[data-supply=battery]");
    info.outage = await page.evaluate(() => window.powerStates);
    const start = info.outage.find(([s]) => s === "blackout");
    const end = info.outage.find(([s]) => s === "battery");
    assert.ok(start && end && end[1] - start[1] >= 360, "Transfer interval " + JSON.stringify(info.outage));
    await position(0.18, 1, "room-11");
    // Pick the real screen position of an unpowered television.
    const point = await page.evaluate((hardware) => {
      if (hardware) return window.__heltron().targets["smart-tv"];
      const { x, y, width, height } = document.querySelector(".n-frame img").getBoundingClientRect();
      const edge = Math.max(width, height);
      return { x: x + width * 0.5 + (0.2872 - 0.5) * edge, y: y + height * 0.5 + (0.4802 - 0.5) * edge };
    }, hardware);
    await page.touchscreen.tap(point.x, point.y);
    await page.waitForSelector('.nexus[data-chapter="2"]');
    await page.waitForFunction((y) => Math.abs(scrollY - y) < 2, track.at(0.3));
    assert.equal(await watts(), "228 W");
    await position(0.3, 2, "wire-smart-tv");
    await shot("wire");
    await position(0.328, 2, "wire-smart-tv-path");
    await position(0.393, 2, "compact100-bay");
    await shot("source");
    await position(0.446, 3, "compact100-front");
    await shot("studio");
    await position(0.473, 3, "compact100-xray");
    await shot("xray");
    if (!hardware) {
      await page.getByRole("button", { name: "Left", exact: true }).tap();
      await position(0.473, 3, "compact100-xray-left");
      await shot("left");
      assert.notEqual(info.images.left, info.images.xray);
      await page.getByRole("button", { name: "Front", exact: true }).tap();
    }
    await position(0.503, 3);
    await page.waitForSelector('.n-studio [aria-label="Section depth"]');
    if (!hardware)
      await page.waitForSelector('.n-section-still video[data-frame="50"]', { state: "attached" });
    await shot("section");
    await position(0.534, 3, "compact100-thermal");
    await shot("thermal");
    assert.equal(new Set(["studio", "xray", "section", "thermal"].map((k) => info.images[k])).size, 4);
    await position(0.665, 4, "compact100-layers-4");
    await shot("layers");
    await page.locator(".n-parts button").nth(4).tap();
    await page.waitForSelector('.n-parts button:nth-child(5)[aria-pressed="true"]');
    await position(0.665, 4, "pulse1600-part-5");
    await shot("tubes");
    await position(0.663, 4, "compact100-layers-4");
    assert.equal(await page.locator('.n-parts button[aria-pressed="true"]').count(), 0);
    await position(0.832, 5, "eye-0");
    await page.locator("[data-lens]").tap();
    await position(0.832, 5, "eye-1");
    await shot("automotive");
    await position(0.875, 5, "lithium");
    await page.locator("[data-board]").tap();
    await position(0.875, 5, "board");
    await shot("board");
    await position(0.946, 6, "room");
    await shot("report");
    const quotes = await page
      .locator(".n-talk,[data-planner-quote],.n-report .n-cta")
      .evaluateAll((a) => a.map((el) => el.href));
    assert.equal(quotes.length, 3);
    assert.equal(new Set(quotes).size, 1);
    const msg = (info.quotation = new URL(quotes[0]).searchParams.get("text"));
    assert.match(msg, /228\s*W/);
    assert.match(msg, /HTB-100TT/);
    await position(0.18, 1, "room");
    await page.reload();
    await page.waitForSelector(".nexus[data-supply=battery]");
    await page.waitForFunction(() => document.querySelector("[data-watts]")?.textContent === "228 W");
    if (!hardware) assert.deepEqual(info.glbs, []);
    console.log(mode, width, "PASS, changed pixels", pixels);
    await page.close();
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  await mkdir(dir, { recursive: true });
  await writeFile(dir + "/automatic.json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
}
