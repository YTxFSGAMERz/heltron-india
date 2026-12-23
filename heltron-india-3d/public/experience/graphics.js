// Initialising a graphics driver can take seconds on a cold hybrid laptop.
// Do it off the main thread. Never keep a second drawing surface alive.
self.onmessage = () => {
  let gl;
  try {
    gl = new OffscreenCanvas(1, 1).getContext("webgl2", {
      powerPreference: "high-performance",
      stencil: true,
      antialias: false,
    });
    if (!gl) return self.postMessage("unavailable");
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    // A CPU rasterizer can accept WebGL yet block input for many seconds.
    // Return only a capability, never the adapter name.
    self.postMessage(/SwiftShader|llvmpipe|softpipe|software rasterizer|Microsoft Basic Render/i.test(name) ? "software" : "hardware");
  } catch {
    self.postMessage("unknown");
  } finally {
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
};
