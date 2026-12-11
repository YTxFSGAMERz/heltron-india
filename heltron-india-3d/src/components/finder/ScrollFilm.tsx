import { useEffect, useLayoutEffect, useRef } from "react";
import { paintInverterDisplay } from "./inverterDisplay";
import { doorway, insideTime, gentle } from "./storyTimeline";
import { appliances, type ApplianceId, type Quantities } from "./sizing";

type Point = [number, number];
type Frame = {
  t: number;
  anchors: Record<ApplianceId, Point>;
  door: Point;
  meter: [Point, Point, Point, Point] | null;
};
type Film = {
  width: number;
  height: number;
  frames: Frame[];
  litCount: number;
};
const base = "/finder/entrance/";
const manifests = new Map<string, Promise<Film>>();

function nearest(frames: Frame[], time: number) {
  let low = 0,
    high = frames.length - 1;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (frames[mid].t < time) low = mid + 1;
    else high = mid;
  }
  return low && time - frames[low - 1].t < frames[low].t - time ? low - 1 : low;
}

function drawMeter(
  ctx: CanvasRenderingContext2D,
  frame: Frame,
  film: Film,
  backup: boolean,
  watts: number,
) {
  const local = insideTime(frame.t);
  if (!frame.meter || frame.t < doorway || local > 0.58 || (!backup && !watts))
    return;
  const [a, b, c, d] = frame.meter.map(([x, y]) => [
    x * film.width,
    y * film.height,
  ]);
  ctx.save();
  ctx.globalAlpha = 1 - gentle((local - 0.44) / 0.14);
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(d[0], d[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.closePath();
  ctx.clip();
  ctx.transform(
    (b[0] - a[0]) / 256,
    (b[1] - a[1]) / 256,
    (c[0] - a[0]) / 104,
    (c[1] - a[1]) / 104,
    a[0],
    a[1],
  );
  paintInverterDisplay(ctx, backup, watts);
  ctx.restore();
}

export function ScrollFilm({
  time,
  pins,
  quantities,
  backup,
  watts,
}: {
  time: number;
  pins: Partial<Record<ApplianceId, HTMLButtonElement>>;
  quantities: Quantities;
  backup: boolean;
  watts: number;
}) {
  const art = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lit = quantities["led-bulb-9w"] > 0;
  const latest = useRef({ time, backup, watts, lit });
  const redraw = useRef(() => {});
  useLayoutEffect(() => {
    latest.current = { time, backup, watts, lit };
    redraw.current();
  }, [time, backup, watts, lit]);
  useEffect(() => {
    const plate = art.current!,
      paint = canvas.current!,
      stage = plate.parentElement!;
    const ctx = paint.getContext("2d");
    if (!ctx) return;
    const media = window.matchMedia("(max-width:760px)");
    let dead = false,
      version = 0,
      film: Film | undefined,
      format = "";
    let previousIndex = -1;
    const sheets = new Map<string, HTMLImageElement>();
    function sheet(index: number, light: boolean) {
      const key =
        format + "-" + (light ? "lit" : "off") + "-" + Math.floor(index / 6);
      let img = sheets.get(key);
      if (!img) {
        img = new Image();
        sheets.set(key, img);
        img.onload = () => {
          if (!dead) draw();
        };
        img.src = base + key + ".webp";
      }
      // Each decoded sheet can occupy several MB. Keep a small working set when scrubbing.
      sheets.delete(key);
      sheets.set(key, img);
      if (sheets.size > 5) {
        const first = sheets.keys().next().value!;
        sheets.get(first)!.onload = null;
        sheets.delete(first);
      }
      return img;
    }
    function draw() {
      if (dead || !ctx || !film) return;
      const { time, backup, watts, lit } = latest.current;
      const index = nearest(film.frames, time),
        frame = film.frames[index];
      const light = lit && index < film.litCount;
      const img = sheet(index, light);
      if (!img.complete || !img.naturalWidth) return;
      const w = film.width,
        h = film.height;
      if (paint.width !== w || paint.height !== h) {
        paint.width = w;
        paint.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(
        img,
        (index % 3) * w,
        (Math.floor(index / 3) % 2) * h,
        w,
        h,
        0,
        0,
        w,
        h,
      );
      drawMeter(ctx, frame, film, backup, watts);
      const sw = plate.clientWidth,
        sh = plate.clientHeight,
        scale = Math.max(sw / w, sh / h);
      const x = (u: number) => (sw - w * scale) / 2 + u * w * scale;
      const y = (v: number) => (sh - h * scale) / 2 + v * h * scale;
      if (time < doorway) {
        stage.style.setProperty("--door-x", x(frame.door[0]) + "px");
        stage.style.setProperty("--door-y", y(frame.door[1]) + "px");
      }
      for (const { id } of appliances) {
        const button = pins[id];
        if (!button) continue;
        const [u, v] = frame.anchors[id],
          px = x(u),
          py = y(v);
        button.dataset.onScreen = String(
          time >= doorway && px > 0 && px < sw && py > 0 && py < sh,
        );
        button.style.left = px + "px";
        button.style.top = py + "px";
        plate.style.setProperty("--" + id + "-x", px + "px");
        plate.style.setProperty("--" + id + "-y", py + "px");
      }
      plate.dataset.frame = String(index);
      if (index !== previousIndex) {
        const next = index + (index < previousIndex ? -3 : 3);
        previousIndex = index;
        if (
          next >= 0 &&
          next < film.frames.length &&
          Math.floor(next / 6) !== Math.floor(index / 6)
        )
          sheet(next, lit && next < film.litCount);
      }
    }
    function load() {
      const ticket = ++version;
      format = media.matches ? "portrait" : "landscape";
      film = undefined;
      previousIndex = -1;
      const variant = format;
      let pending = manifests.get(variant);
      if (!pending) {
        pending = fetch(base + variant + ".json").then((r) => {
          if (!r.ok) throw Error("Missing entrance frames");
          return r.json() as Promise<Film>;
        });
        manifests.set(variant, pending);
      }
      pending
        .then((data) => {
          if (!dead && ticket === version) {
            film = data;
            draw();
          }
        })
        .catch(() => manifests.delete(variant));
    }
    redraw.current = draw;
    const resize = new ResizeObserver(draw);
    resize.observe(plate);
    media.addEventListener("change", load);
    load();
    return () => {
      dead = true;
      redraw.current = () => {};
      resize.disconnect();
      media.removeEventListener("change", load);
      sheets.forEach((img) => (img.onload = null));
      sheets.clear();
    };
  }, [pins]);
  return (
    <div className="entrance-film" ref={art} aria-hidden="true">
      <canvas ref={canvas} />
      {time >= doorway &&
        time < 0.33 &&
        appliances
          .filter((a) => a.id !== "led-bulb-9w" && quantities[a.id] > 0)
          .map((a) => (
            <i
              key={a.id}
              className={"film-live fx-" + a.id}
              style={{
                left: "var(--" + a.id + "-x)",
                top: "var(--" + a.id + "-y)",
              }}
            />
          ))}
    </div>
  );
}
