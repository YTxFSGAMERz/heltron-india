export type GraphicsQuality = "auto" | "efficient";

type Device = {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  connection?: { saveData?: boolean };
};

// Only downgrade on a positive signal. Safari does not report deviceMemory.
// The renderer measures sustained frame time for everything else.
export function automaticQuality(device: Device): GraphicsQuality {
  const cores = device.hardwareConcurrency || 8;
  const ram = device.deviceMemory || 8;
  return device.connection?.saveData || ram <= 2 || cores <= 2 ? "efficient" : "auto";
}

// The worker uses no scene, textures or GPU targets. On browsers without
// worker WebGL, let the real renderer attempt to attach in the usual way.
export function supportsScene(signal: AbortSignal): Promise<boolean> {
  if (typeof WebGL2RenderingContext === "undefined") return Promise.resolve(false);
  if (typeof OffscreenCanvas === "undefined" || typeof Worker === "undefined") return Promise.resolve(true);
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker("/experience/graphics.js");
    } catch {
      resolve(true);
      return;
    }
    const abort = () => finish(false);
    const finish = (capable: boolean) => {
      worker.terminate();
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
      resolve(capable);
    };
    const timer = setTimeout(() => finish(false), 10000);
    signal.addEventListener("abort", abort, { once: true });
    worker.onmessage = ({ data }) => {
      // Local graphics QA can explicitly exercise the full GL path on
      // SwiftShader. Never require GPU acceleration for the public page.
      const params = new URLSearchParams(location.search);
      const profileSoftware = params.has("audit") && params.get("software") === "webgl";
      finish(data !== "unavailable" && (data !== "software" || profileSoftware));
    };
    worker.onerror = (event) => {
      event.preventDefault();
      finish(true);
    };
    worker.postMessage(null);
  });
}
