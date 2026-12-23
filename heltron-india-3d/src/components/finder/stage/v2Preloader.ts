export const V2_ASSET_VERSION = "opt1";
export const withV2Version = (path: string) => (path.includes("?") ? path : path + "?v=" + V2_ASSET_VERSION);

// Share only live requests. Retaining the completed GLBs and section
// sequences here duplicates decoded assets and defeats scene disposal.
// Abortable reads belong to their individual viewer and can be cancelled.
const inflight = new Map<string, Promise<ArrayBuffer>>();
export function fetchDedupedBuffer(path: string, signal?: AbortSignal) {
  const existing = !signal && inflight.get(path);
  if (existing) return existing;
  const task = fetch(withV2Version(path), { signal, credentials: "same-origin" }).then((response) => {
    if (!response.ok) throw new Error("Failed to fetch " + path + ": " + response.status);
    return response.arrayBuffer();
  });
  if (signal) return task;
  const shared = task.finally(() => inflight.delete(path));
  inflight.set(path, shared);
  return shared;
}
