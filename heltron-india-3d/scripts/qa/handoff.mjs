// Read the actual outputs from the local verification jobs and check that
// the production files on disk still agree with the browser and GLB reports.
// Run after the full QA suite. This does not publish or call a remote service.
import { existsSync } from "node:fs";
import { readFile, writeFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { base } from "./browser.mjs";

const file = (path) => readFile(path, "utf8");
const read = async (name) => {
  const data = JSON.parse(await file("artifacts/" + name + ".json"));
  if ("errors" in data) assert.deepEqual(data.errors, [], name);
  return data;
};
const sum = (rows) => rows.reduce((n, v) => n + v, 0);
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const performance = await read("performance/summary");
const routes = await read("audit/routes");
const result = {
  build: (await file(".next/BUILD_ID")).trim(),
  pages: routes.pages.length,
  api: routes.api.length,
  prerendered: Object.keys(routes.responses).length,
  linked: routes.links,
  initial: {},
  lighthouse: {},
  models: {},
  motion: {},
  additional: {},
};
assert.equal(result.pages, 27);
assert.equal(result.api, 5);
const initial = Object.values(performance.initial.groups);
for (const k of ["bytes", "gzip", "brotli"]) result.initial[k] = sum(initial.map((f) => f[k]));
const page = await readFile(".next/server/app/experience.html");
assert.equal(page.length, routes.responses["/experience"].bytes);
const response = await fetch(base + "/experience");
assert.equal(response.status, 200);
assert.equal(digest(await response.bytes()), digest(page), "A different build is running");
result.initial.htmlSHA256 = digest(page);
const html = page.toString("utf8");
const catalog = JSON.parse(await file("src/config/catalog.json"));
const structured = Array.from(
  html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([^<]+)<\/script>/g),
  (m) => JSON.parse(m[1]),
);
const graph = structured.flatMap((entry) => entry["@graph"] ?? [entry]);
const org = graph.find((q) => q["@type"] === "Organization");
const offers = org.hasOfferCatalog.itemListElement;
const documentBody = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
const enterprise = catalog.enterprise.flatMap((p) => p.models);
assert.equal(offers.length, catalog.products.length);
assert.equal(offers.length, 9);
assert.equal(enterprise.length, 11);
for (const p of catalog.products) {
  const offer = offers.find((q) => q.itemOffered.sku === p.sku);
  assert.equal(offer?.itemOffered["@type"], "Product");
  assert.equal(offer.price, p.sellingPrice);
  assert.equal(offer.priceCurrency, "INR");
  assert.equal(new URL(offer.url).pathname, "/products/" + p.slug);
  assert.ok(documentBody.includes(p.sku), p.sku);
}
for (const m of enterprise) assert.ok(documentBody.includes(m.sku), m.sku);
result.initial.consumerOffers = offers.length;
result.initial.enterpriseIdentifiers = enterprise.length;
const storefront = await readFile(".next/server/app/index.html");
for (const [path, record] of Object.entries(performance.initial.files)) {
  if (path === "index.html") continue;
  assert.ok(path.startsWith("/_next/static/") && !path.includes(".."));
  const entry = ".next/static/" + path.slice("/_next/static/".length);
  assert.ok(storefront.includes(path));
  assert.equal((await stat(entry)).size, record.bytes, path);
}
for (const name of ["desktop", "mobile"]) {
  const r = performance[name];
  assert.ok(r.lcp < 1800 && r.tbt < 150 && r.cls < 0.05 && r.seo === 100 && r.accessibility >= 95);
  result.lighthouse[name] = r;
}
const sha = [];
for (const [prefix, label, ext] of [
  ["", "webp", "EXT_texture_webp"],
  ["gpu/", "gpu", "KHR_texture_basisu"],
  ["ktx/", "ktx2Preview", "KHR_texture_basisu"],
]) {
  const models = await read("audit/" + prefix + "models"),
    data = Object.values(models);
  assert.equal(data.length, 7);
  for (const [key, m] of Object.entries(models)) {
    assert.deepEqual(m.errors, []);
    assert.ok(m.extensions.includes("EXT_meshopt_compression") && m.extensions.includes(ext), key);
    assert.ok(m.estimatedBytes <= 25000000);
    if (prefix === "ktx/") continue;
    const path = "public/" + prefix + "models/" + key + ".glb";
    const blob = await readFile(path);
    assert.equal(blob.length, m.bytes);
    sha.push(digest(blob) + "  " + path);
  }
  result.models[label] = {
    count: data.length,
    totalBytes: sum(data.map((m) => m.bytes)),
    peakEstimatedBytes: Math.max(...data.map((m) => m.estimatedBytes)),
  };
}
const basis = await read("audit/ktx/browser");
assert.equal(new Set(basis.data.map((r) => r.model)).size, 7);
assert.ok(basis.requests.includes("basis_transcoder.wasm"));
await writeFile("artifacts/audit/models.sha256", sha.join("\n") + "\n");
// Keep the optional discrete adapter evidence separate from the default
// hardware pass. Only attach a complete run of this production build.
async function matchingReport(source, output) {
  if (!existsSync(source)) return false;
  const raw = await file(source);
  const report = JSON.parse(raw);
  if (report.build !== result.build) return false;
  assert.deepEqual(report.errors, [], source);
  await writeFile("artifacts/audit/" + output + ".json", raw);
  return true;
}
const hostOnly = process.argv.includes("--host-only");
const offload = !hostOnly && (await matchingReport(".work/nvidia-audit/results.json", "nvidia-browser"));
// Only the secondary graphics benchmark, assembly snapshots, keyboard matrix
// and tour are host-specific. Keep both GPU runs for the Cutaway, full journey
// and paired memory even if the discrete adapter later becomes unavailable.
const hostGraphics = hostOnly || process.argv.includes("--host-graphics");
const graphicsAdapters = hostGraphics ? ["host"] : ["nvidia", "host"];
if (hostOnly) {
  result.supplementalCoverage = {
    adapters: graphicsAdapters,
    excluded: ["All discrete GPU checks"],
  };
  console.warn("Hardware checks cover only the host GPU. Software checks remain required.");
} else if (hostGraphics) {
  assert.ok(offload, "Missing discrete GPU journey for this build");
  result.supplementalCoverage = {
    adapters: graphicsAdapters,
    excluded: ["NVIDIA graphics benchmarks", "NVIDIA assembly crops", "NVIDIA keyboard", "NVENC tour"],
  };
  console.warn("Supplemental comparisons and tour cover the host adapter only.");
}
for (const [name, path] of [
  ["swiftshader", "motion-audit/results"],
  ["host", "audit/hardware-browser"],
  ...(offload ? [["nvidia", "audit/nvidia-browser"]] : []),
]) {
  if (name === "host" && existsSync(".work/hardware-audit/results.json")) {
    await writeFile(
      "artifacts/audit/hardware-browser.json",
      await readFile(".work/hardware-audit/results.json"),
    );
  }
  const m = await read(path);
  assert.equal(m.build, result.build, path + " must be captured from the current build");
  assert.equal(m.fallback, "PASS");
  assert.ok(m.mouse.nativeKeyboard && m.mouse.skip);
  assert.deepEqual(
    m.mouse.keyboard.map((k) => k.action),
    ["Home", "PageDown", "End", "Home"],
  );
  for (const { action, origin, top, last } of m.mouse.keyboard) {
    assert.notEqual(top, origin);
    if (action === "Home") assert.equal(top, 0);
    else if (action === "End") assert.ok(top >= last - 1);
    else assert.ok(top > 0 && top < last);
  }
  const runs = Object.entries(m.profiles);
  assert.equal(runs.length, 4);
  const profiles = {};
  for (const [k, p] of runs) {
    assert.equal(/SwiftShader/.test(p.renderer), name === "swiftshader");
    if (name === "nvidia") assert.match(p.renderer, /NVIDIA/i);
    assert.ok(p.vitals.cls < 0.05);
    assert.ok(p.memory.length >= 3);
    for (const entry of p.memory) {
      assert.equal(entry.sameCanvas, true);
      assert.ok(entry.maxCalls > 0 && entry.maxCalls < 100, k + " draw budget across scroll passes");
      for (const key of ["geometry", "textures", "programs"]) assert.equal(entry[key], p.memory[0][key]);
    }
    for (const id of [
      "00",
      "10",
      "20",
      "35",
      "45",
      "50",
      "65",
      "80",
      "95",
      "x-ray",
      "cutaway",
      "thermal",
      "layers-0",
      "layers-50",
      "layers-100",
    ]) {
      assert.ok(
        p.shots.some((s) => s.path === k + "/" + id + ".png"),
        k + " " + id,
      );
    }
    for (const shot of p.shots) {
      assert.equal(shot.overflow, 0);
      assert.equal(shot.markerCount, 0);
      if (p.reduced) assert.equal(shot.idleFrames, 0);
      assert.deepEqual([...shot.overlaps, ...shot.outside, ...shot.textCollisions], []);
      assert.equal(shot.canvas, 1);
      assert.equal(shot.stages, 1);
      assert.ok(shot.render.drawCalls > 0 && shot.render.maxCalls < 100);
      if (shot.render.active === 3) assert.equal(shot.render.appliedOptical, shot.render.optical, shot.path);
      if (name === "swiftshader") assert.ok((await stat("artifacts/motion-audit/" + shot.path)).size > 0);
    }
    profiles[k] = {
      views: p.shots.length,
      cls: p.vitals.cls,
      passes: p.memory.length,
      ...p.memory[0],
      maxCalls: Math.max(...p.memory.map((sample) => sample.maxCalls)),
    };
  }
  const relayMs = {};
  for (const input of ["mouse", "touch"]) {
    const { power, restored } = m[input];
    assert.ok(m[input].maxCalls > 0 && m[input].maxCalls < 100, input + " interaction draw budget");
    assert.deepEqual(
      m[input].switch.map(([s]) => s),
      ["off", "mains"],
    );
    assert.deepEqual(
      power.map(([s]) => s),
      ["blackout", "battery"],
    );
    relayMs[input] = Number((power[1][1] - power[0][1]).toFixed(2));
    assert.ok(restored >= 1);
  }
  result.motion[name] = {
    browser: m.browser,
    renderer: m.profiles.desktop.renderer,
    relayMs,
    profiles,
    peakCalls: Math.max(
      m.mouse.maxCalls,
      m.touch.maxCalls,
      ...Object.values(profiles).map((p) => p.maxCalls),
    ),
    keyboard: m.mouse.keyboard,
  };
}
result.assemblyFrames = {};
for (const name of offload && !hostGraphics ? ["host", "nvidia"] : ["host"]) {
  const test = await read("audit/assembly-frames" + (name === "nvidia" ? "-nvidia" : ""));
  assert.equal(test.build, result.build);
  assert.equal(test.runs.length, 2);
  for (const run of test.runs) {
    assert.equal(run.frames.length, 40);
    assert.doesNotMatch(run.renderer, /SwiftShader|llvmpipe/i);
    if (name === "nvidia") assert.match(run.renderer, /NVIDIA/i);
    assert.ok(
      run.frames.every((f) => f.valid && f.drawCalls < 100 && f.maxDelta < 5 && f.areas.length === 7),
    );
  }
  result.assemblyFrames[name] = {
    views: sum(test.runs.map((r) => r.frames.length)),
    distinctCrops: test.distinctCrops,
    antialias: test.runs[0].frames[0].antialias,
  };
}
const direct = await read("direct/results");
result.keySequences = {};
for (const name of ["keys", "keys-nvidia"]) {
  const path = "direct/current/" + name;
  if (name === "keys-nvidia" && (!offload || hostGraphics)) continue;
  const keys = await read(path);
  assert.equal(keys.build, result.build);
  assert.ok(!keys.flags.includes("--disable-smooth-scrolling"));
  assert.deepEqual(
    keys.runs.map((r) => r.width),
    [609, 1440],
  );
  for (const run of keys.runs) {
    assert.doesNotMatch(run.renderer, /SwiftShader|llvmpipe/i);
    if (name === "keys-nvidia") assert.match(run.renderer, /NVIDIA/i);
    assert.deepEqual(
      run.sequences.map((s) => s.from),
      [0.178, 0.5, 0.5],
    );
    for (const { events } of run.sequences) {
      assert.deepEqual(
        events.map((e) => e.key),
        ["wheel", "Home", "PageDown", "End", "Home"],
      );
      assert.equal(events[0].top - events[0].origin, 260);
      assert.equal(events[1].top, 0);
      assert.ok(events[2].top > 0 && events[2].top < events[2].last);
      assert.equal(events[3].top, events[3].last);
      assert.equal(events[4].top, 0);
    }
  }
  result.keySequences[name] = sum(keys.runs.map((run) => run.sequences.length));
}
function checkCircuit(id, c) {
  assert.ok(c.passed && c.cls < 0.05 && c.maxCalls < 100);
  assert.ok(c.jump.mode === "Cutaway" && c.jump.calls > 0 && c.jump.calls < 100);
  assert.deepEqual(c.modes, ["Studio", "X-ray", "Cutaway", "Thermal", "Cutaway", "X-ray", "Studio"]);
  assert.equal(c.tabs.length, 4);
  assert.equal(c.picks.length, 9);
  assert.equal(new Set(c.picks.map((p) => p.id)).size, 9);
  assert.ok(c.picks.every((p) => p.wire.pixels > 0));
  if (id !== "still") {
    assert.ok(c.rerouted && c.scan[1] > c.scan[0] + 0.36);
    assert.ok(c.approach.frames > 8 && c.approach.durationMs > 410);
  }
  if (id === "reported") {
    assert.ok(c.linkIntercepted && c.message.includes("437 W for 4 hours"));
    assert.equal(c.wheel.nativePixels, c.wheel.inputPixels);
    assert.ok(c.wheel.metres > 0.52 && c.wheel.controlsDeltaPx < 0.5);
  }
}
const circuitIds = ["reported", "desktop", "phone", "still"];
if (!hostOnly && (await matchingReport(".work/nvidia-current/results.json", "nvidia-circuits"))) {
  const nvidia = await read("audit/nvidia-circuits");
  for (const id of circuitIds) {
    const profile = nvidia.profiles[id];
    assert.match(profile.renderer, /NVIDIA/i);
    checkCircuit(id, profile);
  }
  result.nvidiaPicks = sum(circuitIds.map((id) => nvidia.profiles[id].picks.length));
}
const circuits = await read("direct/current/results");
const scan = await read("direct/current/timing");
assert.equal(circuits.build, result.build);
assert.equal(scan.build, result.build);
result.circuits = {};
for (const id of circuitIds) {
  const c = circuits.profiles[id];
  checkCircuit(id, c);
  const timing = scan.profiles[id];
  if (id !== "still") {
    assert.equal(timing.unready, 0);
    assert.equal(timing.newProgramsDuringScan, 0);
    assert.ok(timing.cutaway.draws >= timing.cutaway.distinctFrames);
    assert.ok(timing.cutaway.distinctFrames > 1);
    assert.ok(timing.cutaway.nextIntervalMs > 0);
    assert.deepEqual(timing.modes, c.modes.slice(0, 4));
  }
  result.circuits[id] = {
    picks: c.picks.length,
    views: c.shots.length,
    cls: c.cls,
    maxCalls: c.maxCalls,
    wheel: c.wheel,
    jump: c.jump,
    approach: c.approach,
    intercepted: c.linkIntercepted,
    timing,
  };
}
result.direct = {};
for (const name of ["desktop", "mobile", "tablet", "reduced"]) {
  const p = direct.profiles[name];
  assert.ok(p.passed && p.maxCalls < 100 && p.cls < 0.05 && p.maxExtent <= 1 && p.labFrames > 0);
  assert.equal(p.parts.length, 7);
  assert.ok(p.parts.every((q, i) => q.scroll === (i % 2 ? 8 : -8)));
  assert.ok(p.detailOrbit && p.extremes);
  if (!p.touch) {
    assert.ok(p.keyboard && p.keyboardKey && p.motion.length === 7);
    assert.equal(p.motion[3].pos, 0.446);
    assert.ok(p.lockedSection.frame >= 3 && p.lockedSection.frame <= 97 && p.lockedSection.equalBytes > 0);
  }
  assert.ok(p.reduced ? p.entryFrames === 0 : p.entryFrames > 2 && p.retarget);
  assert.deepEqual(
    p.inverters.map((t) => t.mode),
    ["planner", "pedestal"],
  );
  for (const { primary, backup, transitions } of p.inverters) {
    assert.deepEqual(
      primary.map(([s]) => s),
      ["off", "mains"],
    );
    assert.deepEqual(
      backup.map(([s]) => s),
      ["off", "battery"],
    );
    assert.deepEqual(
      transitions.map(([s]) => s),
      p.reduced ? ["battery"] : ["blackout", "battery"],
    );
  }
  const delay = p.inverters.map(({ transitions: t }) => +(t.at(-1)[1] - t[0][1]).toFixed(1));
  assert.ok(delay.every((ms) => (p.reduced ? ms === 0 : ms >= 360 && ms < 500)));
  result.direct[name] = {
    shots: p.shots.length,
    maxCalls: p.maxCalls,
    cls: p.cls,
    inspected: p.parts.length,
    entryFrames: p.entryFrames,
    frames: p.labFrames,
    maxExtent: p.maxExtent,
    delay,
    peakTravelMm: p.inverters.map((r) => +r.peakKeyMm.toFixed(2)),
  };
}
const powerKey = await read("direct/switch-scroll/results");
assert.ok(powerKey.passed && powerKey.visitStartsOn && powerKey.zeroLoad && powerKey.motionModes);
assert.ok(powerKey.transitionKey && powerKey.manualOverride && powerKey.publicURL);
assert.deepEqual(powerKey.switch.sources, ["battery", "off", "battery"]);
assert.deepEqual(powerKey.switch.power, [1, 0, 1]);
assert.equal(powerKey.travel.length, 7);
assert.ok(powerKey.travel.every((s) => Math.abs(s.pixels) === 120 && s.percent < 0.9 && s.intermediate >= 4));
result.switchAndScroll = {
  ...powerKey.switch,
  pagePixels: powerKey.travel[0].span,
  percentPer120px: +(12000 / powerKey.travel[0].span).toFixed(4),
  storyPercentPer120px: +powerKey.travel[0].percent.toFixed(4),
  cutawayStoryPercentPer120px: +powerKey.travel.find((s) => s.at === 0.5).percent.toFixed(4),
  intermediateFrames: powerKey.travel.map((s) => s.intermediate),
};
// Wheel input and page travel remain 1:1. Only the depth / pixel slope changes.
result.cutaway = {};
for (const adapter of hostOnly ? ["host"] : ["host", "nvidia"]) {
  const scan = await read("cutaway/" + adapter + "/results");
  assert.equal(scan.build, result.build);
  assert.ok(scan.passed);
  assert.deepEqual(
    scan.profiles.map((p) => p.kind),
    ["reported", "desktop", "touch", "still"],
  );
  const [reported, , phone] = scan.profiles;
  for (const p of scan.profiles) {
    assert.ok(p.cleared && p.passes.length === 2);
    assert.deepEqual(
      p.manual.map((entry) => entry.output),
      ["3%", "97%"],
    );
    for (const { sign, samples } of p.passes) {
      assert.ok(samples.length >= 7);
      for (const [i, step] of samples.entries()) {
        assert.equal(step.y, p.center.y + sign * i * 120);
        assert.ok(step.peak < 100 && step.canvas === 1 && !step.overflow);
        if (step.mode === "Cutaway") assert.equal(step.output, Math.round(step.depth) + "%");
      }
    }
  }
  assert.equal(reported.entries.length, 2);
  assert.equal(phone.swipes.length, 2);
  const steps = reported.passes.map((pass) => pass.samples.map((s) => s.slider ?? s.mode));
  assert.deepEqual(steps, [
    [50, 55, 60, 65, 70, 74, "Thermal"],
    [50, 45, 40, 35, 30, 25, "X-ray"],
  ]);
  result.cutaway[adapter] = {
    gpu: reported.gpu,
    sku: reported.meta.sku,
    steps,
    entryDepths: reported.entries.map((e) => +e.first.depth.toFixed(2)),
    swipes: phone.swipes,
  };
}
const entrance = await read("direct/entry-timing");
const sectionProof = await read("sections/results");
assert.equal(sectionProof.build, result.build);
const delivery = await read("sections/served");
assert.equal(delivery.build, result.build);
assert.equal(delivery.documentHash, result.initial.htmlSHA256);
assert.ok(delivery.passed && delivery.files.length === 24);
assert.equal(delivery.files.filter(({ range }) => range === 206).length, 4);
for (const file of delivery.files) {
  assert.equal(file.revalidated, 304);
  assert.equal(file.sha256, digest(await readFile("public/sections/" + file.file)));
}
assert.ok(sectionProof.passed);
assert.equal(Object.keys(sectionProof.models).length, 4);
assert.equal(sectionProof.fallback.length, 3);
const review = await read("sections/review");
assert.equal(review.build, result.build);
assert.equal(review.sha256, digest(await readFile("artifacts/sections/inspect.html")));
assert.ok(review.passed && !review.requests.length);
assert.deepEqual(
  review.models.map((m) => m.sku),
  Object.values(sectionProof.models).map((m) => m.sku),
);
for (const m of review.models) {
  assert.ok(m.uniqueLid === 1 && m.frames === 95 && m.uniqueBays === 95 && !m.errors.length);
}
assert.ok(review.layouts.length >= 9 && review.layouts.every((p) => p.clearance >= 0 && p.overflow <= 0));
result.renderedSections = {
  served: delivery.files.length,
  previousBuild: sectionProof.previousBuild,
  models: sectionProof.models,
  offline: { layouts: review.layouts.length, frames: sum(review.models.map((m) => m.frames)) },
  adapters: {},
};
const filmAdapters = hostOnly ? ["host", "software"] : ["nvidia", "host", "software"];
assert.deepEqual(Object.keys(sectionProof.views), filmAdapters);
for (const adapter of filmAdapters) {
  const { sweeps, memory, profiles, orbitalPeak, crossings, meshFirstTextures, decoder } =
    sectionProof.views[adapter];
  assert.ok(decoder.compared || decoder.format === "bitmap");
  assert.equal(profiles, 13);
  assert.equal(crossings.stale, 0);
  assert.ok(crossings.draws >= 3);
  assert.equal(meshFirstTextures.length, 3);
  assert.ok(meshFirstTextures.every((n) => n === meshFirstTextures[0]));
  for (const view of Object.values(sweeps)) {
    assert.equal(view.maxLidPixelsChanged, 0);
    assert.ok(view.maxAdjacentInteriorChange > 0 && view.sameAtRest && view.returnedIdentical);
    assert.equal(view.reallocations, 0);
  }
  assert.equal(memory.length, 4);
  assert.ok(orbitalPeak < 100);
  result.renderedSections.adapters[adapter] = {
    profiles,
    decoder,
    orbitalPeak,
    crossings,
    meshFirstTextures,
    sweep: sweeps.reported,
    revisits: memory.length,
  };
  if (adapter === "software") continue;
  const residency = await read("sections/" + adapter + "/memory");
  assert.ok(residency.passed && residency.build === result.build && !residency.networkEnabled);
  assert.equal(residency.visits.length, 4);
  const windows = [];
  for (const [index, visit] of residency.visits.entries()) {
    const current = index % 2 === 1;
    assert.equal(visit.build, current ? result.build : sectionProof.previousBuild);
    assert.deepEqual(visit.errors, []);
    assert.equal(visit.cycles.length, 4);
    if (!current) continue;
    assert.equal(visit.documentHash, result.initial.htmlSHA256);
    assert.equal(visit.renderer, sectionProof.views[adapter].renderer);
    assert.equal(visit.renderer, residency.visits[index - 1].renderer);
    const { width, height } = visit.viewport;
    windows.push([width, height]);
    for (const cycle of visit.cycles) {
      assert.equal(cycle.exit.snap.film.allocation + cycle.exit.snap.film.indexBytes, 0);
      assert.ok(!cycle.exit.snap.film.orbit && cycle.orbit.snap.film.solid);
      assert.equal(cycle.fixed.snap.film.weight, 1);
    }
    for (const state of ["fixed", "orbit", "reset", "exit"]) {
      for (const row of visit.cycles.slice(1)) {
        assert.equal(row[state].webgl, visit.median[state].webgl);
        assert.ok(row[state].snap.peak < 100);
      }
    }
  }
  assert.deepEqual(windows, [
    [1190, 509],
    [1440, 900],
  ]);
}
assert.equal(entrance.build, result.build);
assert.equal(entrance.profiles.length, 4);
result.entrance = entrance.profiles.map(
  ({ width, action, changes, maxInterval, empty, erroneousReverse, thresholdFrames }) => {
    assert.equal(empty, 0);
    assert.equal(erroneousReverse, 0);
    assert.ok(thresholdFrames >= 5 && changes > 15);
    return { width, action, changes, maxInterval, thresholdFrames };
  },
);
const firstApproach = await read("direct/first-approach");
assert.equal(firstApproach.build, result.build);
assert.deepEqual(
  firstApproach.profiles.map((p) => p.path),
  ["current", "home"],
);
result.firstApproach = firstApproach.profiles.map(({ samples, ...metrics }) => {
  assert.equal(metrics.unready, 0);
  assert.equal(metrics.newPrograms, 0, "New shader programs during the utility bay approach");
  assert.equal(samples.length, metrics.frames);
  return metrics;
});
const edges = await read("direct/edge-checks");
assert.deepEqual(
  edges.scenes.map((s) => s.width),
  [1440, 390, 1024],
);
assert.ok(
  edges.scenes.every((s) => s.entryDuringLoad && s.offKeyIgnored && s.explicitReplay && s.singleCanvas),
);
assert.ok(edges.scenes[0].occludedLensIgnored);
for (const width of [1440, 390]) {
  for (const [hash, chapter] of [
    ["pedestal", 2],
    ["inside-nps", 4],
  ]) {
    assert.ok(
      edges.links.some((l) => l.hash === hash && l.chapter === chapter && l.width === width && l.top < 1.5),
    );
  }
}
const cycles = await read("direct/reduced-thermal");
assert.equal(cycles.length, 4);
assert.ok(cycles.every((c) => c.end === c.settled && c.settled === c.start + 1 && c.idleChecks >= 20));
result.regressions = {
  delayedLoads: edges.scenes.length,
  productionLinks: edges.links.length,
  reducedResizes: cycles.length,
};
const clip = await read("direct/capture");
assert.equal(clip.build, result.build);
assert.deepEqual(clip.flat, []);
assert.ok(clip.frames > 100 && (await stat("artifacts/direct/playthrough.mp4")).size > 100000);
result.recording = { frames: clip.frames, seconds: clip.seconds, flat: clip.flat.length };
const tour = await read("graphics/tour/capture");
assert.equal(tour.build, result.build);
assert.deepEqual([tour.width, tour.height], [1920, 1080]);
assert.deepEqual(tour.flat, []);
assert.deepEqual(tour.errors, []);
if (hostGraphics) {
  assert.equal(tour.renderer, result.motion.host.renderer);
  assert.doesNotMatch(tour.renderer, /SwiftShader|llvmpipe/i);
  assert.equal(tour.encoder, "libx264");
} else {
  assert.match(tour.renderer, /NVIDIA/i);
  assert.equal(tour.encoder, "h264_nvenc");
}
assert.ok(tour.frames > 100 && (await stat("artifacts/graphics/tour/playthrough.mp4")).size > 100000);
result.tour = tour;
const touchClip = await read("direct/capture-touch");
assert.equal(touchClip.build, result.build);
assert.deepEqual(touchClip.flat, []);
assert.ok(touchClip.width < touchClip.height && touchClip.frames > 100);
assert.ok((await stat("artifacts/direct/touch.mp4")).size > 100000);
result.touchRecording = { frames: touchClip.frames, seconds: touchClip.seconds, flat: touchClip.flat.length };
const switchClip = await read("direct/capture-switch");
const currentClip = await read("direct/capture-current");
assert.equal(currentClip.build, result.build);
assert.deepEqual(currentClip.flat, []);
assert.ok(currentClip.frames > 100 && (await stat("artifacts/direct/current.mp4")).size > 100000);
result.currentRecording = { frames: currentClip.frames, seconds: currentClip.seconds };
if (!hostOnly && existsSync("artifacts/direct/nvidia/capture-current.json")) {
  const shot = await read("direct/nvidia/capture-current");
  if (shot.build === result.build) {
    assert.match(shot.renderer, /NVIDIA/i);
    assert.equal(shot.encoder, "h264_nvenc");
    assert.deepEqual(shot.flat, []);
    assert.ok(shot.frames > 100 && (await stat("artifacts/direct/nvidia/current.mp4")).size > 100000);
    result.nvidiaRecording = { frames: shot.frames, seconds: shot.seconds, encoder: shot.encoder };
  }
}
assert.equal(switchClip.build, result.build);
assert.deepEqual(switchClip.flat, []);
assert.ok(switchClip.frames > 100 && (await stat("artifacts/direct/switch.mp4")).size > 100000);
result.switchRecording = {
  frames: switchClip.frames,
  seconds: switchClip.seconds,
  flat: switchClip.flat.length,
};
const acc = await read("audit/accessibility"),
  lay = await read("audit/layout");
const continuity = await read("audit/continuity/results"),
  actions = await read("audit/mechanisms/results");
const off = await read("audit/static"),
  gpu = await read("performance/host-gpu");
assert.equal(actions.build, result.build);
assert.deepEqual(
  actions.profiles.map((p) => p.width),
  [1440, 390],
);
for (const p of actions.profiles) {
  assert.equal(p.route.length, 5);
  assert.equal(p.laptop.watts, "273 W");
  assert.equal(p.laptop.packet, "tall200");
  assert.ok(Math.abs(p.laptop.native - 0.3) < 0.0001);
}
for (const p of acc.profiles) {
  assert.ok(p.sameCanvas);
  assert.deepEqual(
    p.stops.flatMap((s) => s.failures),
    [],
  );
}
assert.ok(off.every((p) => p.bounds.length === 7 && !p.overflowing && !p.incomplete.length));
assert.ok(gpu.profiles.every((p) => p.offscreenPause));
assert.ok(lay.switches.every((v) => v.overflow === 0 && v.textRanges > 0));
for (const width of [600, 680, 858]) {
  assert.equal(lay.switches.filter((v) => v.width === width).length, 6);
}
result.additional = {
  nativeSearches: sum(acc.profiles.map((p) => Object.keys(p.search).length)),
  accessibilityViews: sum(acc.profiles.map((p) => p.stops.length)),
  noJS: off.map((p) => p.variant),
  layouts: lay.results.length,
  layoutViews: sum(lay.results.map((p) => p.stops.length)),
  switchLayoutViews: lay.switches.length,
  applianceAndPartViews: sum(actions.profiles.map((p) => p.shots.length)),
  transitionViews: sum(continuity.profiles.map((p) => p.shots.length)),
  boundaryResizePx: Math.max(...continuity.profiles.flatMap((p) => p.aperture.map((s) => s.resize))),
};
for (const scope of ["production", "all"]) {
  const audit = await read("audit/npm-" + scope);
  assert.equal(audit.metadata.vulnerabilities.total, 0);
}
for (const folder of ["", "gpu/"]) {
  const repack = await read("audit/" + folder + "rebuild");
  assert.equal(Object.keys(repack).length, 7);
  for (const [file, record] of Object.entries(repack)) {
    assert.equal(record.after, digest(await readFile("public/" + folder + "models/" + file)));
    assert.ok(record.identical, file);
  }
}
const graphics = await read("graphics/comparison");
assert.equal(graphics.build, result.build);
assert.equal(graphics.documentHash, result.initial.htmlSHA256);
result.graphics = {};
const cadence = await read("performance/independent-refresh/blank");
assert.deepEqual(
  cadence.map((p) => p.independent),
  [false, true, false, true],
);
for (const p of cadence) {
  assert.equal(p.flags.includes("--disable-features=BatterySaverModeFollowsSystemPowerSaver"), p.independent);
  assert.ok(p.idleHz > 0 && p.medianMs > 0);
}
result.blankPageHz = cadence.map((v) => v.idleHz);
assert.deepEqual(Object.keys(graphics.adapters), graphicsAdapters);
for (const adapter of graphicsAdapters) {
  const quality = await read("graphics/quality/" + adapter + "/results");
  const temporal = await read("graphics/temporal/" + adapter + "/frames");
  const residency = await read("graphics/residency/" + adapter);
  assert.equal(residency.build, result.build);
  assert.ok(residency.passed && residency.models.length === 7);
  assert.deepEqual(residency.sections, ["/sections/section_pulse1600.glb"]);
  assert.equal(residency.swaps.length, 20);
  const decoder = residency.decoder;
  assert.ok(decoder.batches > 1);
  assert.deepEqual([decoder.peak, decoder.modules, decoder.scripts], [1, 1, 1]);
  assert.equal(residency.passes.length, 4);
  for (const p of residency.passes) {
    assert.equal(p.held.workers, 0);
    assert.deepEqual(p.held, residency.passes[0].held);
  }
  assert.ok(residency.swaps.every((s) => s.canvas && s.calls < 100 && !s.errors));
  assert.equal(quality.build, result.build);
  assert.ok(quality.passed);
  for (const mode of ["native", "portable", "interrupted"]) {
    const test = quality.tests[mode];
    assert.equal(test.pendingWorkers, 0);
    assert.ok(test.states.studio.calls < 100 && test.states.studio.activeLoop === false);
  }
  assert.equal(quality.tests.native.states.restored.restores, 1);
  const displays = quality.tests.native.displays;
  assert.deepEqual(
    displays.map((p) => p.name),
    ["uhd", "hd", "uhd-return", "compact-return"],
  );
  const native = quality.tests.native.states;
  for (const display of displays) {
    const info = native[display.name];
    assert.equal(info.active, 3);
    assert.ok(!info.activeLoop && info.calls < 100);
    assert.ok(display.extraHistoryBytes <= 6 * 1024 * 1024);
    if (display.name.startsWith("uhd")) {
      assert.deepEqual([display.width * display.scale, display.height * display.scale], [3840, 2160]);
      assert.equal(display.extraHistoryBytes, 0);
      assert.equal(info.dpr, 1.75);
    } else if (info.aa === "FXAA") {
      assert.equal(info.refinement, 9);
      assert.ok(display.extraHistoryBytes > 0);
    }
  }
  const sections = quality.tests.native.sections;
  assert.deepEqual(
    sections.map((s) => s.percent),
    [3, 50, 97],
  );
  for (const { center, radius, cap } of sections) {
    assert.ok(radius > 0 && Math.abs(center - radius + cap) < 0.00001);
    assert.ok(Math.abs(center + radius - 0.0945) < 0.00008);
  }
  assert.equal(temporal.build, result.build);
  assert.equal(temporal.tests.length, 12);
  const data = graphics.adapters[adapter];
  const memory = await read("graphics/memory/" + adapter);
  const scroll = await read("graphics/scroll/" + adapter);
  const independentScroll = await read("graphics/scroll/independent-refresh/" + adapter);
  for (const test of [memory, scroll, independentScroll]) {
    assert.equal(test.build, result.build);
    assert.equal(test.passed, true);
  }
  const builds = [graphics.previousBuild, result.build];
  assert.equal(memory.networkEnabled, false);
  assert.deepEqual(
    memory.visits.map((v) => v.build),
    builds,
  );
  assert.equal(memory.visits[1].documentHash, result.initial.htmlSHA256);
  for (const visit of memory.visits) {
    assert.deepEqual(visit.errors, []);
    assert.equal(visit.renderer, data.gpu);
    assert.equal(visit.swaps, 50);
    assert.equal(visit.cycles.length, 10);
    for (const p of visit.cycles.slice(1)) {
      assert.deepEqual(p.held, visit.cycles.at(-1).held);
      assert.ok(p.details.maxCalls < 100 && p.details.watts === "208 W");
      assert.deepEqual(
        p.rendered.map((frame) => frame[0]),
        [3, 3, 3, 4, 3],
      );
      assert.ok(p.firstPrograms > 0);
    }
  }
  assert.ok(memory.visits[1].cycles.every((p) => p.details.basis === 2));
  assert.ok(memory.reductionPercent.webgl > 0);
  const summarizeScroll = (report) => {
    assert.deepEqual(
      report.samples.map((s) => s.width),
      [609, 1440, 390],
    );
    return report.samples.map(({ width, visits, styleReductionPercent }) => {
      assert.deepEqual(
        visits.map((v) => v.build),
        builds,
      );
      assert.ok(styleReductionPercent > 0);
      for (const v of visits) {
        assert.equal(v.renderer, data.gpu);
        assert.equal(v.passes.length, 2);
        for (const p of v.passes) {
          assert.ok(p.events >= 120 && p.events <= 127 && p.plannerDrift < 0.5);
          assert.ok(p.draws > 0 && p.p95IntervalMs > 0);
          assert.ok(Math.abs(p.indicator - p.native) < 0.0001);
        }
      }
      const fps = visits.map(
        (visit) =>
          Math.round(
            (10000 * sum(visit.passes.map((s) => s.draws))) / sum(visit.passes.map((s) => s.elapsedMs)),
          ) / 10,
      );
      return { width, beforeMs: visits[0].styleMs, afterMs: visits[1].styleMs, styleReductionPercent, fps };
    });
  };
  const style = summarizeScroll(scroll);
  const independentStyle = summarizeScroll(independentScroll);
  for (const sample of independentStyle) {
    const view = Object.values(data.devices).find((d) => d.width === sample.width);
    assert.deepEqual(view.roomFPS, sample.fps);
  }
  const independent = {};
  for (const variant of ["circuits-gpu", "host-gpu"]) {
    const report = await read(
      "performance/independent-refresh/" + (adapter === "nvidia" ? "discrete/" : "") + variant,
    );
    assert.equal(report.build, result.build);
    assert.ok(report.flags.includes("--disable-features=BatterySaverModeFollowsSystemPowerSaver"));
    assert.ok(
      !report.flags.includes("--disable-frame-rate-limit") && !report.flags.includes("--disable-gpu-vsync"),
    );
    const wires = variant === "circuits-gpu";
    assert.deepEqual(
      report.profiles.map((p) => p.width),
      wires ? [609, 390, 1440] : [390, 1440],
    );
    independent[variant] = report.profiles.map((p) => {
      assert.equal(p.gpu, data.gpu);
      assert.ok(p.blankFPS > 50 && p.offscreenPause);
      assert.equal(p.samples.length, wires ? 7 : 6);
      for (const s of p.samples) {
        assert.ok(s.renderFPS > 0 && s.maxCalls < 100 && s.dpr <= 1.75);
        assert.ok(s.gpuTime?.p95Ms > 0);
      }
      return { width: p.width, idle: p.blankFPS, rates: p.samples.map((s) => s.renderFPS) };
    });
  }
  assert.equal(residency.gpu, data.gpu);
  assert.equal(quality.tests.native.renderer, data.gpu);
  for (const sample of temporal.tests) {
    assert.equal(sample.gpu, data.gpu);
    assert.equal(new Set(sample.ids).size, 16);
    assert.ok(sample.still.p99 <= 2 && sample.still.percentOver9 < 0.1 && sample.live.peak > 20);
  }
  const returns = {};
  for (const name of ["compact", "desktop", "phone"]) {
    const metrics = data.devices[name].holds.return;
    assert.ok(metrics.webglReductionPercent > 45 && metrics.rendererReductionPercent > 0);
    returns[name] = metrics;
  }
  result.graphics[adapter] = {
    gpu: data.gpu,
    decoder,
    sections,
    displays,
    style,
    independentStyle,
    independent,
    longVisit: {
      swaps: memory.visits[1].swaps,
      before: memory.visits[0].median,
      after: memory.visits[1].median,
      reductionPercent: memory.reductionPercent,
    },
    modelSwaps: residency.swaps.length,
    stableStudio: residency.passes[0].held,
    returns,
    testedFrames: sum(temporal.tests.map((s) => s.ids.length)),
    worstStationaryP99: Math.max(...temporal.tests.map((s) => s.still.p99)),
    worstStationaryPercentOver9: Math.max(...temporal.tests.map((s) => s.still.percentOver9)),
  };
}
await writeFile("artifacts/audit/acceptance.json", JSON.stringify(result, null, 2) + "\n");
console.log("Validated", result.build, result.initial, result.models, result.additional);
