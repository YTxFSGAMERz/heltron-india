// Visit another local Next route and come back in the same tab. Retaining
// an ElementHandle in the test would keep the entire removed stage alive.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { base, launch, nvidia, rendererName } from "./browser.mjs";
import { ledger, memory } from "./graphics-memory.mjs";

const frames = process.argv.includes("--frames");
const name = frames ? "frames" : nvidia ? "nvidia" : "host";
const result = { name, trips: [], errors: [] };
const url = new URL("/experience", base);
const browser = await launch(frames ? ["--disable-webgl", "--disable-gpu"] : ["--enable-gpu", "--use-angle=gl"]);
try {
  const host = await browser.newBrowserCDPSession();
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1.5 });
  const session = await page.context().newCDPSession(page);
  await session.send("Network.disable");
  await page.addInitScript(ledger);
  await page.addInitScript(() => {
    window.stages = [];
    window.firstCanvas = null;
  });
  page.on("console", (event) => {
    if (event.type() === "error") result.errors.push(event.text());
  });
  page.on("pageerror", (event) => result.errors.push(event.message));

  async function read() {
    // Never retain a selector preview or debugging log in the console.
    await session.send("Runtime.discardConsoleEntries");
    await session.send("HeapProfiler.collectGarbage");
    await page.waitForTimeout(200);
    const { heap, ledger: gl } = await memory(host, session, page);
    const { nodes, jsEventListeners } = await session.send("Memory.getDOMCounters");
    const dom = await page.evaluate(() => {
      const canvas = window.firstCanvas?.deref();
      return {
        seen: window.stages.length,
        alive: window.stages.filter((ref) => ref.deref()).length,
        connected: document.querySelectorAll(".n-mount canvas").length,
        same: canvas === document.querySelector(".n-mount canvas"),
        buffer: canvas ? [canvas.width, canvas.height] : null,
      };
    });
    return { ...dom, gl: gl.all, heap: heap.usedSize, nodes, listeners: jsEventListeners };
  }

  async function home() {
    await page.waitForFunction(
      (fallback) => !!document.querySelector(fallback ? "#experience[data-failed=true]" : "#experience[data-ready=true]"),
      frames,
    );
    await page.evaluate(() => {
      window.stages.push(new WeakRef(document.querySelector("#experience")));
      const canvas = document.querySelector(".n-mount canvas");
      if (canvas && !window.firstCanvas) window.firstCanvas = new WeakRef(canvas);
    });
    await page.waitForTimeout(600);
    return read();
  }

  await page.goto(url.href);
  result.initial = await home();
  if (!frames) result.adapter = await rendererName(page);
  for (let i = 0; i < 6; i++) {
    // Use the real link and browser history without holding a DOM handle.
    await page.evaluate(() => document.querySelector('.n-head a[href="/warranty-policy"]').click());
    await page.waitForURL(new URL("/warranty-policy", base).href);
    await page.waitForFunction(() => !document.querySelector("#experience"));
    await page.waitForTimeout(450);
    const away = await read();
    await page.evaluate(() => history.back());
    await page.waitForURL(url.href);
    const returned = await home();
    result.trips.push({ away, returned });
    console.log(i + 1, "retained old stages", returned.alive - 1, "buffer away", away.buffer, "nodes", returned.nodes);
  }
  for (const [i, { away, returned }] of result.trips.entries()) {
    assert.equal(away.connected, 0);
    assert.equal(returned.seen, i + 2, "Full page reload instead of client navigation");
    assert.equal(returned.alive, 1, "Previous experience was not released");
    assert.equal(returned.connected, frames ? 0 : 1);
    if (!frames) {
      assert.deepEqual(away.buffer, [1, 1]);
      assert.ok(returned.same);
      assert.deepEqual(returned.buffer, result.initial.buffer);
      assert.ok(away.gl < result.initial.gl);
    }
  }
  assert.deepEqual(result.errors, []);
} finally {
  await browser.close();
  await mkdir("artifacts/return", { recursive: true });
  await writeFile("artifacts/return/navigation-" + name + ".json", JSON.stringify(result, null, 2) + "\n");
}
