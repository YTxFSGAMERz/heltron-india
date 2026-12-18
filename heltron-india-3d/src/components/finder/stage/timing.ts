/**
 * Sample real GPU work independently of the presentation interval. Production
 * automatic mode uses a small non-blocking queue only on high density screens.
 * Only the optional timing audit retains a history of individual frames.
 */
export function gpuTimer(gl: WebGL2RenderingContext, diagnostics: boolean) {
  const ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
  if (!ext) return;
  const capacity = diagnostics ? 12 : 4,
    history = diagnostics ? 4096 : 1;
  const queues = Array.from({ length: capacity }, () => gl.createQuery());
  const ids = new Uint32Array(capacity);
  const frames = new Uint32Array(history);
  const elapsed = new Float64Array(history);
  let start = 0,
    length = 0,
    cursor = 0,
    issued = false,
    recent = 0;
  function discard() {
    start = 0;
    length = 0;
    frames.fill(0);
    cursor = 0;
  }
  function poll() {
    recent = 0;
    if (gl.isContextLost()) return;
    if (gl.getParameter(ext.GPU_DISJOINT_EXT)) {
      discard();
      return;
    }
    while (length) {
      const q = queues[start];
      if (!q || !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
      const ns = Number(gl.getQueryParameter(q, gl.QUERY_RESULT));
      if (ns > 0 && Number.isFinite(ns)) {
        frames[cursor] = ids[start];
        recent = elapsed[cursor] = ns / 1e6;
        cursor = (cursor + 1) % history;
      }
      start = (start + 1) % capacity;
      length--;
    }
  }
  function summary(from: number, through: number) {
    poll();
    const values: number[] = [];
    for (let i = 0; i < history; i++) if (frames[i] > from && frames[i] <= through) values.push(elapsed[i]);
    if (values.length === 0) return;
    values.sort((a, b) => a - b);
    const q = (p: number) => Number(values[Math.floor((values.length - 1) * p)].toFixed(3));
    return { count: values.length, medianMs: q(0.5), p95Ms: q(0.95), maxMs: q(1) };
  }
  return {
    begin(frame: number) {
      poll();
      const i = (start + length) % capacity;
      const q = queues[i];
      issued = !!q && length < capacity && !gl.isContextLost();
      if (!q || !issued) return recent;
      ids[i] = frame;
      gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
      return recent;
    },
    end() {
      if (issued) {
        gl.endQuery(ext.TIME_ELAPSED_EXT);
        length++;
        issued = false;
      }
    },
    summary,
    dispose() {
      for (const q of queues) if (q) gl.deleteQuery(q);
      discard();
    },
  };
}
