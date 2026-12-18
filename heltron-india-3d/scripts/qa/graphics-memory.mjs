// QA instrumentation shared by the before/after comparison and model swap test.
// The website never loads this code.
import { readFile } from "node:fs/promises";

export function ledger() {
  const proto = WebGL2RenderingContext.prototype;
  // Observe allocation calls only. No getParameter(), readbacks or fences.
  const info = new WeakMap(),
    allocations = [],
    unknown = new Set();
  const bound = new Map();
  let unit = 0;
  const sizes = {
    [proto.R8]: 1,
    [proto.R16UI]: 2,
    [proto.RG8]: 2,
    [proto.RGB8]: 3,
    [proto.RGBA8]: 4,
    [proto.SRGB8_ALPHA8]: 4,
    [proto.SRGB8]: 3,
    [proto.R16F]: 2,
    [proto.RG16F]: 4,
    [proto.RGB16F]: 6,
    [proto.RGBA16F]: 8,
    [proto.R32F]: 4,
    [proto.RG32F]: 8,
    [proto.RGB32F]: 12,
    [proto.RGBA32F]: 16,
    [proto.DEPTH_COMPONENT16]: 2,
    [proto.DEPTH_COMPONENT24]: 4,
    [proto.DEPTH_COMPONENT32F]: 4,
    [proto.DEPTH24_STENCIL8]: 4,
    [proto.RGBA]: 4,
    [proto.RGB]: 3,
  };
  function storage(fmt, w, h, levels = 1) {
    let bytes = 0;
    const stride = sizes[fmt],
      small = [0x83f0, 0x83f1, 0x8c4c, 0x8c4d, 0x9274, 0x9275, 0x9270, 0x8dbb].includes(fmt);
    if (
      !stride &&
      !small &&
      ![0x8e8c, 0x8e8d, 0x83f2, 0x83f3, 0x8c4e, 0x8c4f, 0x9278, 0x9279, 0x93b0, 0x93d0, 0x8dbd].includes(fmt)
    )
      unknown.add(fmt);
    for (let i = 0; i < Math.floor(levels); i++) {
      bytes += stride ? w * h * stride : Math.ceil(w / 4) * Math.ceil(h / 4) * (small ? 8 : 16);
      w = Math.max(1, w >> 1);
      h = Math.max(1, h >> 1);
    }
    return bytes;
  }
  function put(key, type, bytes, descriptor) {
    const obj = bound.get(key);
    if (!obj || !Number.isFinite(bytes)) return;
    let row = info.get(obj);
    if (!row) {
      row = { ref: new WeakRef(obj), type };
      allocations.push(row);
      info.set(obj, row);
    }
    row.size = bytes;
    row.descriptor = descriptor;
  }
  function hook(method, cb) {
    const prev = proto[method];
    proto[method] = function (...args) {
      const result = prev.apply(this, args);
      cb(...args);
      return result;
    };
  }
  const tex = (t) => t + unit * 100000;
  hook("activeTexture", (id) => (unit = id - proto.TEXTURE0));
  hook("bindTexture", (t, v) => bound.set(tex(t), v));
  hook("texStorage2D", (t, m, f, w, h) =>
    put(tex(t), "textures", storage(f, w, h, m) * (t === proto.TEXTURE_CUBE_MAP ? 6 : 1), [w, h, m, f]),
  );
  hook("texImage2D", (t, l, f, w, h) => {
    if (!l && t === proto.TEXTURE_2D && h > 0) put(tex(t), "textures", storage(f, w, h), [w, h, 1, f]);
  });
  hook("bindRenderbuffer", (t, v) => bound.set(t, v));
  hook("renderbufferStorage", (t, f, w, h) => put(t, "renderbuffers", storage(f, w, h), [w, h, f]));
  hook("renderbufferStorageMultisample", (t, s, f, w, h) =>
    put(t, "renderbuffers", storage(f, w, h) * s, [w, h, s, f]),
  );
  hook("bindBuffer", (t, v) => bound.set(t, v));
  hook("bufferData", (t, v) => put(t, "buffers", typeof v === "number" ? v : v.byteLength));
  for (const kind of ["Texture", "Buffer", "Renderbuffer"])
    hook("delete" + kind, (obj) => {
      const row = info.get(obj);
      if (row) row.size = 0;
    });
  window.graphicsLedger = () => {
    const summary = { buffers: 0, textures: 0, renderbuffers: 0, all: 0, unknown: [...unknown], maps: [] };
    for (const row of allocations) {
      if (!row.ref.deref() || !row.size) continue;
      summary[row.type] += row.size;
      summary.all += row.size;
      if (row.type === "textures") summary.maps.push([row.size, ...row.descriptor]);
    }
    summary.maps.sort((a, b) => b[0] - a[0]);
    return summary;
  };
}
export async function memory(browserSession, session, page) {
  await session.send("HeapProfiler.collectGarbage");
  const { processInfo } = await browserSession.send("SystemInfo.getProcessInfo");
  const memory = {};
  for (const { type, id } of processInfo) {
    if (!/^(renderer|gpu|browser)$/i.test(type)) continue;
    try {
      const text = await readFile("/proc/" + id + "/smaps_rollup", "utf8");
      const key = type.toLowerCase();
      const pss = Number(text.match(/^Pss:\s+(\d+) kB/m)?.[1] || 0);
      memory[key] = (memory[key] || 0) + pss * 1024;
    } catch {
      /* procfs might be unavailable or a process has exited */
    }
  }
  const heap = await session.send("Runtime.getHeapUsage");
  return { pss: memory, heap, ledger: await page.evaluate(() => window.graphicsLedger()) };
}
export function snapshot() {
  const s = window.__heltron(),
    c = document.querySelector("canvas"),
    box = document.querySelector(".n-art").getBoundingClientRect();
  const {
    dpr,
    slow,
    width,
    height,
    maxCalls,
    drawCalls,
    geometry,
    textures,
    programs,
    frames,
    reallocations,
    antialias,
    appliedOptical,
  } = s;
  return {
    dpr,
    slow,
    width,
    height,
    canvas: [c.width, c.height],
    rect: [box.left, box.top, box.width, box.height],
    samples: s.refinement,
    maxCalls,
    drawCalls,
    geometry,
    textures,
    programs,
    frames,
    reallocations,
    antialias,
    appliedOptical,
  };
}
