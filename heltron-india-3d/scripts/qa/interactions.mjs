import assert from "node:assert/strict";
import { launch, base, goTo } from "./browser.mjs";
import { mkdir } from "node:fs/promises";
import { pressObject } from "./target.mjs";

const stable = (page) =>
  page.waitForFunction(
    () => {
      const r = window.__heltron?.();
      return r?.ready && r.settled && !r.pending.length;
    },
    null,
    { polling: 110, timeout: 120000 },
  );
const pauseFrame = (p) =>
  p.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
const snapshot = (p) => p.evaluate(() => window.__heltron());
const scrollPos = (page) => page.evaluate(() => scrollY);

export async function drag(page, touch, dx, dy) {
  const r = await page.locator("canvas").boundingBox();
  const x = r.x + r.width * 0.42,
    y = r.y + r.height * 0.52;
  if (touch) {
    const dev = await page.context().newCDPSession(page);
    const emit = (type, k) =>
      dev.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x: x + dx * k, y: y + dy * k }],
      });
    await emit("touchStart", 0);
    for (let i = 1; i <= 6; i++) await emit("touchMove", i / 6);
    await emit("touchEnd", 1);
    await dev.detach();
  } else {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 6 });
    await page.mouse.up();
  }
}

export async function interactions(browser, touch, out, observe) {
  const key = touch ? "touch" : "mouse";
  const page = await browser.newPage({
    viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    hasTouch: touch,
    isMobile: touch,
    deviceScaleFactor: 1,
  });
  const result = {};
  page.setDefaultTimeout(120000);
  await mkdir(out + "/" + key, { recursive: true });
  observe(page, key);
  const photograph = async (label) => {
    console.log(key, label);
    await page.screenshot({ path: out + "/" + key + "/" + label + ".png" });
  };
  const press = async (locator) => {
    if (touch) await locator.tap();
    else await locator.click();
  };
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const watts = () => page.locator("[data-watts]").textContent();
  const act = async (n) => {
    await page.waitForFunction(
      (chapter) => document.querySelector(".nexus").dataset.chapter === String(chapter),
      n,
    );
    await stable(page);
  };
  const waitSupply = async (value) =>
    page.waitForFunction((v) => document.querySelector(".nexus").dataset.supply === v, value);
  const object = (id) => pressObject(page, id, touch);
  const quote = async () => {
    const url = new URL(await page.locator("[data-quote]").getAttribute("href"));
    assert.equal(url.origin, "https://wa.me");
    assert.equal(url.pathname, "/917975319194");
    return url.searchParams.get("text");
  };
  await page.addInitScript(() => {
    window.supplyChanges = [];
    window.audioStarts = 0;
    const original = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      window.audioStarts++;
      return original.call(this);
    };
  });
  try {
    await page.goto(base + "/experience?audit=1&software=webgl", { waitUntil: "load" });
    await stable(page);
    // The route loader can precede the hydrated scene. Observe the live node.
    await page.locator(".entry-loader").first().waitFor({ state: "detached" });
    await page.locator(".nexus").evaluate((root) => {
      new MutationObserver(() => window.supplyChanges.push([root.dataset.supply, performance.now()])).observe(
        root,
        { attributes: true, attributeFilter: ["data-supply"] },
      );
    });
    assert.equal(await watts(), "208 W");
    assert.match(await quote(), /208 W for 4 hours/);
    assert.match(await quote(), /HTB-150TT/);
    assert.equal(await page.evaluate(() => window.audioStarts), 0);
    await object("door");
    await act(1);
    assert.equal(await watts(), "208 W");
    result.door = (await snapshot(page)).door;
    assert.ok(result.door > 1.4);
    result.swaps = [];
    const expectModel = async (model) => {
      await page.waitForFunction((key) => window.__heltron().packet === key, model);
      await stable(page);
      const s = await snapshot(page);
      result.swaps.push({
        watts: await watts(),
        name: s.packet,
        geometries: s.geometry,
        textures: s.textures,
      });
    };
    await object("laptop");
    await act(2);
    assert.equal(await watts(), "273 W");
    assert.equal(await page.locator('.n-follow [aria-pressed="true"]').innerText(), "Laptop");
    await goTo(page, 0.178);
    await expectModel("tall200");
    await press(btn("Add one Laptop"));
    assert.equal(await watts(), "338 W");
    await expectModel("jumbo220");
    await press(page.locator('[data-device="laptop"] > button'));
    assert.equal(await watts(), "208 W");
    await expectModel("pulse1600");
    await press(page.locator('[data-device="led-bulb-9w"] > button'));
    assert.equal(await watts(), "190 W");
    await press(btn("Add one LED light"));
    await press(btn("Add one LED light"));
    assert.equal(await watts(), "208 W");
    await press(btn("BLDC · 30 W"));
    assert.equal(await watts(), "163 W");
    await press(btn("1 h"));
    assert.match(await quote(), /HTB-100TT/);
    await expectModel("compact100");
    await press(btn("10 h"));
    result.longGoal = await quote();
    await press(btn("4 h"));
    await press(btn("Standard · 75 W"));
    await press(btn("A replacement"));
    assert.match(await quote(), /inverter label/);
    assert.equal(await page.locator("[data-sound],audio").count(), 0);
    await press(btn("View inverter"));
    await stable(page);
    await photograph("inverter");
    await object("inverter");
    await waitSupply("off");
    await stable(page);
    assert.equal((await snapshot(page)).power, 0);
    assert.equal(await watts(), "208 W");
    await photograph("inverter-off");
    await object("inverter");
    await waitSupply("mains");
    await stable(page);
    assert.equal((await snapshot(page)).power, 1);
    result.switch = await page.evaluate(() => window.supplyChanges.splice(0));
    assert.deepEqual(
      result.switch.map(([s]) => s),
      ["off", "mains"],
    );
    await press(page.locator("[data-outage]"));
    await waitSupply("battery");
    await stable(page);
    result.power = await page.evaluate(() => window.supplyChanges);
    const cut = result.power.find(([kind]) => kind === "blackout");
    const on = result.power.find(([kind]) => kind === "battery");
    assert.ok(cut && on && on[1] - cut[1] >= 360);
    result.audioEvents = await page.evaluate(() => window.audioStarts);
    assert.equal(result.audioEvents, 0, "Removed sound engine must never start");

    await press(btn("Show room"));
    await stable(page);
    await object("smart-tv");
    await act(2);
    assert.match(await page.locator(".n-current").textContent(), /television/i);
    await press(btn("Trace to battery"));
    await page.waitForFunction(() => window.__heltron().native > 0.385);
    await stable(page);
    assert.equal((await snapshot(page)).packet, "pulse1600");
    await object("battery");
    await act(3);
    await Promise.all([
      page.waitForResponse((response) => response.url().includes("NPS-T1500.webp") && response.ok()),
      page.locator('select[aria-label="Model to inspect"]').selectOption("NPS-T1500"),
    ]);
    await pauseFrame(page);
    await photograph("nps-label");
    assert.match(await quote(), /HTB-150TT/);
    await page.locator('select[aria-label="Model to inspect"]').selectOption("PULSE1600");
    await page.waitForTimeout(400);
    await pauseFrame(page);
    await photograph("pulse-label");
    assert.match(await quote(), /HTB-150TT/);
    await page.locator('select[aria-label="Model to inspect"]').selectOption("catalog");
    await press(btn("Cutaway"));
    await page.waitForFunction(() => window.__heltron().optical === "Cutaway");
    await stable(page);
    const slider = page.getByRole("slider", { name: "Section depth" });
    await slider.focus();
    const previous = Number(await slider.inputValue());
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(
      (value) => Math.abs(window.__heltron().slice * 100 - value) < 0.03,
      previous + 1,
    );
    await press(btn("Studio"));
    await goTo(page, 0.65);
    await act(4);
    const before = await snapshot(page),
      scroll = await scrollPos(page);
    await drag(page, touch, 116, -6);
    await stable(page);
    assert.equal(await scrollPos(page), scroll);
    const after = await snapshot(page);
    assert.notDeepEqual(after.camera, before.camera, "3D orbit");
    await photograph("orbit");
    await press(page.locator(".n-beat.is-current").getByRole("button", { name: "Reset camera" }));
    await stable(page);
    await object("part5");
    await stable(page);
    assert.equal((await snapshot(page)).selection, 4);
    await photograph("positive-tubes");
    await press(btn("5 Positive tubes"));
    await press(btn("Charge"));
    assert.match(await page.locator("[data-electrical]").textContent(), /14.4/);
    await press(btn("Discharge"));
    assert.match(await page.locator("[data-electrical]").textContent(), /21.1/);
    console.log(key, "SMF");
    await goTo(page, 0.8333);
    for (const n of [1, 2, 0]) {
      await object("lens");
      await page.waitForFunction((i) => window.__heltron().eye === i, n);
      assert.equal((await snapshot(page)).eye, n);
    }
    console.log(key, "LiFePO4");
    await goTo(page, 0.8795);
    await object("bus");
    await page.waitForFunction(() => !window.__heltron().balance);
    await object("bus");
    await page.waitForFunction(() => window.__heltron().balance);
    assert.ok(await page.locator(".n-map img").evaluate((img) => img.complete && img.naturalWidth > 0));
    console.log(key, "summary");
    await goTo(page, 0.95);
    assert.equal(await page.locator("[data-runtime]").textContent(), "4 h 43 min");
    assert.match(await quote(), /replacement/);
    await press(page.locator('a[href="#builder"]').filter({ hasText: "Edit my home" }));
    await act(1);
    assert.equal(await watts(), "208 W");
    await waitSupply("battery");
    await press(page.locator("[data-replay]"));
    await waitSupply("battery");
    await page.waitForFunction(() => window.supplyChanges.filter((e) => e[0] === "battery").length === 2);
    console.log(key, "reload");
    await page.reload({ waitUntil: "load" });
    await act(1);
    await waitSupply("battery");
    assert.equal(await watts(), "208 W");
    assert.equal(
      await page.locator(".n-controls, .n-quote, .n-dialog, .n-progress, [data-sound]").count(),
      0,
    );
    assert.equal(
      await page.locator(".n-talk").getAttribute("href"),
      await page.locator(".n-report .n-cta").getAttribute("href"),
    );
    await goTo(page, 0.5);
    const beforeGesture = await page.evaluate(() => scrollY);
    if (touch) await drag(page, true, 1, -110);
    else {
      await page.evaluate(() => {
        window.wheelEnded = false;
        const before = scrollY;
        const end = () => {
          if (scrollY === before) return;
          window.wheelEnded = true;
          document.removeEventListener("scrollend", end);
        };
        document.addEventListener("scrollend", end);
      });
      await page.mouse.wheel(0, 260);
      await page.waitForFunction(() => window.wheelEnded);
    }
    await page.waitForFunction((start) => scrollY > start && window.__heltron().native > 0.5, beforeGesture);
    const moved = (await page.evaluate(() => scrollY)) - beforeGesture;
    if (touch) assert.ok(moved >= 60, "The swipe must move the native document");
    else assert.equal(moved, 260);
    await stable(page);
    result.nativeScroll = (await snapshot(page)).native;
    console.log(key, "keyboard");
    if (!touch) {
      await page.evaluate(() => document.activeElement.blur());
      // The software compositor can take longer than an entire key press
      // to present its first scroll frame. Release each key on actual browser
      // movement. A blocked key must still fail, even on a slow renderer.
      await page.bringToFront();
      await pauseFrame(page);
      result.keyboard = [];
      for (const action of ["Home", "PageDown", "End", "Home"]) {
        const origin = await page.evaluate(() => {
          const start = scrollY;
          window.keyScrollDone = false;
          const complete = () => {
            if (scrollY === start) return;
            window.keyScrollDone = true;
            document.removeEventListener("scrollend", complete);
          };
          document.addEventListener("scrollend", complete);
          return start;
        });
        console.log(key, "native key", action);
        await page.keyboard.down(action);
        try {
          await page.waitForFunction((start) => scrollY !== start, origin);
        } finally {
          await page.keyboard.up(action);
        }
        await page.waitForFunction(() => window.keyScrollDone);
        await pauseFrame(page);
        const [top, last] = await page.evaluate(() => [
          scrollY,
          document.documentElement.scrollHeight - innerHeight,
        ]);
        result.keyboard.push({ action, origin, top, last });
        console.log(key, action, "reached", top, "of", last);
        if (action === "Home") assert.equal(top, 0);
        else if (action === "End") assert.ok(top >= last - 1);
        else assert.ok(top > 0 && top < last);
        await stable(page);
        await pauseFrame(page);
      }
      const found = await page.evaluate(() => window.find("Inside the cell", false, false, true));
      assert.ok(found, "Browser find text");
      await act(4);
      result.nativeKeyboard = true;
      await page.goto(base + "/experience?audit=1&software=webgl&skip=1");
      await page.locator(".entry-loader").first().waitFor({ state: "detached" });
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement.innerText), "Skip to backup setup");
      await page.keyboard.press("Enter");
      await act(1);
      result.skip = true;
    }
    await goTo(page, 0.5);
    await page.evaluate(() => {
      const c = document.querySelector("canvas").getContext("webgl2");
      window.__contextControl = c.getExtension("WEBGL_lose_context");
      window.__contextControl.loseContext();
    });
    await page.waitForFunction(() => window.__heltron().lost);
    await page.waitForTimeout(250);
    await page.evaluate(() => window.__contextControl.restoreContext());
    await page.waitForFunction(() => window.__heltron()?.restores === 1 && window.__heltron().ready);
    await stable(page);
    await photograph("restored");
    result.restored = (await snapshot(page)).restores;
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForSelector('.nexus[data-reduced="true"]');
    await goTo(page, 0.2);
    await press(page.locator("[data-replay]"));
    await waitSupply("battery");
    await stable(page);
    const steady = await snapshot(page);
    // A full software-rendered frame can exceed 220ms under load.
    await page.waitForFunction((frame) => window.__heltron().frames >= frame + 2, steady.frames);
    const rotating = await snapshot(page);
    assert.deepEqual(rotating.camera, steady.camera);
    assert.notEqual(rotating.fan, steady.fan, "Powered fan stopped in reduced motion");
    result.reducedMotion = true;
    for (const id of ["ceiling-fan", "led-bulb-9w", "smart-tv", "wifi-router"])
      await press(page.locator('[data-device="' + id + '"] > button'));
    assert.equal(await watts(), "0 W");
    assert.ok(await page.locator("[data-replay]").isDisabled());
    assert.match(await quote(), /help choosing appliances/);
    assert.doesNotMatch(await quote(), /HTB-/);
    result.zero = true;
    result.maxCalls = (await snapshot(page)).maxCalls;
    assert.ok(result.maxCalls < 100);
    return result;
  } catch (e) {
    console.log(key, await snapshot(page).catch(() => null));
    await photograph("failure").catch(() => {});
    throw e;
  } finally {
    await page.close();
  }
}

export async function fallback(out, observe) {
  const browser = await launch(["--disable-webgl"]);
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  observe(page, "fallback");
  try {
    await page.goto(base + "/experience#builder");
    await page.waitForSelector("[data-failed=true]", { timeout: 12000 });
    await page.locator('[data-device="laptop"] > button').click();
    assert.equal(await page.locator("[data-watts]").textContent(), "273 W");
    await page.locator("[data-outage]").click();
    await page.waitForFunction(() => document.querySelector(".nexus").dataset.supply === "battery");
    await page.screenshot({ path: out + "/fallback.png" });
    assert.equal(await page.locator("canvas").count(), 0);
    return "PASS";
  } finally {
    await browser.close();
  }
}
