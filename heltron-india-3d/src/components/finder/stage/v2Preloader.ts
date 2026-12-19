/**
 * Deduplicated byte-weighted preloader for v2 ("After dusk") 3D assets.
 *
 * Preloads the active WebP GLB stack, sky backdrop, and active section cutaway
 * assets once behind a crisp progress indicator so scrolling never triggers
 * mid-journey network fetches or duplicate status-0 requests.
 */
export const V2_ASSET_VERSION = "opt1";

export const withV2Version = (path: string) =>
  path.includes("?") ? path : `${path}?v=${V2_ASSET_VERSION}`;

const bufferCache = new Map<string, Promise<ArrayBuffer>>();
const rawCache = new Map<string, ArrayBuffer>();

const SIZE_ESTIMATES: Record<string, number> = {
  "/models/dusk_home_stage.glb": 2_848_000,
  "/models/pulse1600.glb": 343_000,
  "/models/compact100.glb": 346_000,
  "/models/jumbo220.glb": 339_000,
  "/models/tall200.glb": 341_000,
  "/models/auto_smf.glb": 200_000,
  "/models/smart_lifepo4.glb": 276_000,
  "/experience/foothills.webp": 14_000,
  "/sections/section_pulse1600.glb": 320_000,
  "/sections/section_compact100.glb": 323_000,
  "/sections/section_jumbo220.glb": 320_000,
  "/sections/section_tall200.glb": 320_000,
  "/sections/pulse1600-lite.bin": 583_000,
  "/sections/pulse1600-small.bin": 840_000,
};

export function getPreloadedBuffer(path: string): ArrayBuffer | undefined {
  return rawCache.get(path);
}

export function fetchDedupedBuffer(
  path: string,
  signal?: AbortSignal,
  onDelta?: (delta: number, expectedTotalDelta: number) => void,
): Promise<ArrayBuffer> {
  const existing = bufferCache.get(path);
  if (existing) return existing;

  const fallbackBytes = SIZE_ESTIMATES[path] ?? 250_000;
  const work = (async () => {
    const res = await fetch(withV2Version(path), {
      signal,
      credentials: "same-origin",
    });
    if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status}`);
    const headerLen = Number(res.headers.get("content-length") || 0);
    const expected = headerLen > 0 ? headerLen : fallbackBytes;
    if (headerLen > 0 && headerLen !== fallbackBytes) {
      onDelta?.(0, headerLen - fallbackBytes);
    }
    if (!res.body) {
      const buf = await res.arrayBuffer();
      onDelta?.(buf.byteLength, buf.byteLength - expected);
      rawCache.set(path, buf);
      return buf;
    }
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.byteLength;
      onDelta?.(value.byteLength, 0);
    }
    if (received !== expected) onDelta?.(0, received - expected);
    const merged = new Uint8Array(received);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    rawCache.set(path, merged.buffer);
    return merged.buffer;
  })();

  bufferCache.set(path, work);
  work.catch(() => {
    bufferCache.delete(path);
    rawCache.delete(path);
  });
  return work;
}

export async function preloadV2Bundle(
  skuModel: string,
  sectionVariant: "-lite" | "-small" | "",
  onProgress?: (ratio: number, label: string) => void,
): Promise<void> {
  const paths = [
    "/models/dusk_home_stage.glb",
    `/models/${skuModel}.glb`,
    "/models/auto_smf.glb",
    "/models/smart_lifepo4.glb",
    "/experience/foothills.webp",
    `/sections/section_${skuModel}.glb`,
    `/sections/${skuModel}${sectionVariant}.bin`,
  ];

  // Skip progress bar work if every file is already cached.
  if (paths.every((p) => rawCache.has(p))) {
    onProgress?.(1, "Ready");
    return;
  }

  let loaded = 0;
  let total = paths.reduce((sum, p) => sum + (SIZE_ESTIMATES[p] ?? 250_000), 0);
  const delta = (d: number, td: number) => {
    loaded += d;
    total = Math.max(loaded, total + td);
    const ratio = total > 0 ? Math.min(0.96, loaded / total) : 0;
    onProgress?.(ratio, `Loading 3D experience… ${Math.round(ratio * 100)}%`);
  };

  onProgress?.(0.02, "Loading 3D experience…");
  await Promise.all(
    paths.map((p) =>
      fetchDedupedBuffer(p, undefined, delta).catch(() => {
        // Individual optional section/model failures are handled by the caller.
        return undefined;
      }),
    ),
  );
  onProgress?.(0.98, "Preparing stage…");
}
