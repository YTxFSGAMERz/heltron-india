import assert from "node:assert/strict";
import { base } from "./browser.mjs";
import catalog from "../../src/config/catalog.json" with { type: "json" };

export async function documentChecks(browser) {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const response = await page.goto(base + "/experience");
  assert.equal(response.status(), 200);
  const html = await response.text();
  const doc = await page.evaluate(() => {
    const qa = (s) => Array.from(document.querySelectorAll(s));
    return {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content,
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      headings: qa("h1,h2").map((el) => el.textContent),
      h1: qa("h1").length,
      text: document.querySelector("main").textContent,
      nav: qa("header a").map((a) => a.getAttribute("href")),
      skip: document.querySelector(".n-skip")?.textContent,
      schema: qa('script[type="application/ld+json"]')
        .flatMap((el) => JSON.parse(el.textContent)["@graph"] ?? [])
        .map((item) => item["@type"]),
      canvas: qa("canvas").length,
    };
  });
  assert.ok(
    doc.title.includes("Heltron India") &&
      doc.description.length >= 40 &&
      doc.canonical.startsWith("https://"),
  );
  assert.equal(doc.h1, 1);
  assert.ok(doc.headings.some((h) => h.includes("After")));
  assert.equal(doc.canvas, 0);
  assert.ok(doc.schema.includes("Organization") && doc.schema.includes("WebSite"));
  assert.equal(doc.skip, "Skip to backup setup");
  for (const dest of ["/products", "/store-locator", "/warranty-policy", "/support"])
    assert.ok(doc.nav.includes(dest), dest);
  for (const term of [
    "HTB-100TT",
    "HTB-150TT",
    "HTB-200TT",
    "HTB-220JT",
    "PULSE1600",
    "NPS-T1500",
    "505",
    "Collector bars",
    "Separate",
    "polypropylene",
    "electrolyte",
    "Magic Eye",
    "Vision 2027",
  ])
    assert.ok(doc.text.includes(term), term);
  const redirect = await fetch(base + "/products/heltron-200ah-heavy-tubular", { redirect: "manual" });
  assert.equal(redirect.status, 308);
  const fixed = new URL(redirect.headers.get("location"), base);
  assert.equal(fixed.pathname, "/products/heltron-200ah-tall-tubular");
  const routes = [
    ...new Set([
      ...doc.nav.filter((p) => p.startsWith("/")),
      "/load-calculator",
      "/sustainability-and-epr",
      ...catalog.products.map((p) => "/products/" + p.slug),
    ]),
  ];
  const pages = {};
  for (const route of routes) {
    const r = await fetch(base + route);
    const body = await r.text();
    pages[route] = [r.status, body.length];
    assert.equal(r.status, 200, route);
    assert.ok(!body.includes('NEXT_HTTP_ERROR_FALLBACK;404"'), route);
  }
  await page.close();
  const { text, ...meta } = doc;
  return {
    ...meta,
    htmlBytes: Buffer.byteLength(html),
    textBytes: Buffer.byteLength(text),
    pages,
    redirect: fixed.pathname,
  };
}

export function startVitals() {
  const shifts = [];
  const blocked = [];
  let lcp = 0;
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput || !e.value) continue;
      shifts.push({
        at: e.startTime,
        score: e.value,
        source: e.sources.map(
          (s) => s.node?.className?.baseVal || s.node?.className || s.node?.nodeName || "?",
        ),
      });
    }
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) lcp = e.startTime;
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) blocked.push([e.startTime, e.duration]);
  }).observe({ type: "longtask", buffered: true });
  window.__metrics = () => {
    let start = 0,
      last = 0,
      value = 0,
      cls = 0;
    for (const item of shifts) {
      if (item.at - last > 1000 || item.at - start > 5000) {
        start = item.at;
        value = 0;
      }
      last = item.at;
      value += item.score;
      cls = Math.max(value, cls);
    }
    return { cls, lcp, shifts, blocked };
  };
}

export function measure() {
  const render = window.__heltron?.();
  const section = document.querySelector(".n-beat.is-current");
  const stage = document.querySelector("[data-art]").getBoundingClientRect();
  const model = render?.geometryBounds;
  const html = document.documentElement;
  const walker = document.createTreeWalker(document.querySelector(".nexus"), NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const textRects = [],
    overlaps = [],
    outside = [],
    textCollisions = [];
  const bodyTop = document.querySelector(".n-head").getBoundingClientRect().bottom;
  const bodyBottom = document.querySelector(".n-stage").getBoundingClientRect().bottom;
  let node;
  while ((node = walker.nextNode())) {
    const raw = node.nodeValue;
    if (!raw.trim()) continue;
    const el = node.parentElement;
    if (!el || el.closest("script,style,noscript,select,svg,option,dialog:not([open]),[hidden]")) continue;
    let visible = true;
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      const css = getComputedStyle(p);
      if (
        css.display === "none" ||
        css.visibility === "hidden" ||
        Number(css.opacity) < 0.01 ||
        (p.matches("details:not([open])") && !el.closest("summary"))
      ) {
        visible = false;
        break;
      }
    }
    if (!visible || parseFloat(getComputedStyle(el).fontSize) === 0) continue;
    range.setStart(node, raw.search(/\S/));
    range.setEnd(node, raw.trimEnd().length);
    for (const r of range.getClientRects()) {
      if (
        r.width < 0.1 ||
        r.height < 0.1 ||
        r.right <= 0 ||
        r.left >= innerWidth ||
        r.bottom <= 0 ||
        r.top >= innerHeight
      )
        continue;
      const text = raw.trim().slice(0, 72);
      if (
        model &&
        r.bottom > model.top &&
        r.top < model.bottom &&
        r.right > model.left &&
        r.left < model.right
      ) {
        overlaps.push({ text, rect: r.toJSON(), model });
      }
      if (
        !el.closest(".n-reference") &&
        section.contains(el) &&
        (r.top < bodyTop - 0.1 ||
          r.bottom > bodyBottom + 0.1 ||
          r.left < -0.1 ||
          r.right > innerWidth + 0.1 ||
          (r.left < stage.right && r.right > stage.left && r.bottom > stage.top && r.top < stage.bottom))
      )
        outside.push({ text, top: r.top, bottom: r.bottom, right: r.right });
      for (const prev of textRects) {
        if (el === prev.el || prev.el.contains(el) || el.contains(prev.el)) continue;
        const y = Math.min(r.bottom, prev.r.bottom) - Math.max(r.top, prev.r.top);
        const x = Math.min(r.right, prev.r.right) - Math.max(r.left, prev.r.left);
        if (x > 1.5 && y > 2) textCollisions.push([text, prev.text, x, y]);
      }
      textRects.push({ r, el, text });
    }
  }
  return {
    render,
    overlaps,
    outside,
    textCollisions,
    visibleTextRanges: textRects.length,
    overflow: html.scrollWidth - html.clientWidth,
    canvas: document.querySelectorAll("canvas").length,
    stages: document.querySelectorAll(".n-stage").length,
    active: section?.getAttribute("aria-label"),
    documentHeight: html.scrollHeight,
    viewportHeight: innerHeight,
    art: stage.toJSON(),
    markerCount: document.querySelectorAll(".n-art button,.n-pin,.n-door,.assembly-key").length,
    phase: document.querySelector(".n-stories").dataset.era,
    cls: window.__metrics().cls,
  };
}
