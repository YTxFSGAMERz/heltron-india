import { useEffect, useRef, useState, type RefObject } from "react";
import type { SectionPosition } from "./SectionStill";

import { stackedStage as portrait } from "./journey";
import { releaseVideo } from "./videoSurface";
const cinema = "(min-aspect-ratio: 19/10)";

// These come from the same locked, exterior camera as the WebGL entrance.
// Keep the still as first paint, including browsers that disallow autoplay.
export default function Arrival({
  ready,
  enter,
  reduced,
  position,
}: {
  position: RefObject<SectionPosition>;
  ready: boolean;
  enter: () => void;
  reduced: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [animatedImage, setAnimatedImage] = useState(false);
  const [clip, setClip] = useState("");
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (ready) return;
    // The native timeline can outrun the graphics driver. Use a real
    // approach pose during that gap, including on devices without WebGL.
    const sampling = position.current;
    let last = -1;
    const refresh = () => {
      const next = Math.min(7, Math.round(sampling.at / 0.016));
      if (last === next) return;
      last = next;
      setStep(next);
    };
    sampling.refresh = refresh;
    refresh();
    return () => {
      if (sampling.refresh === refresh) sampling.refresh = undefined;
    };
  }, [position, ready]);
  // Give the matching image priority over the entire clip on slow networks.
  // CSS starts the headline immediately, independent of either decode.
  useEffect(() => {
    // A skipped <source media> can emit an error even when the next
    // candidate plays. Pick one URL so only a real failure uses WebP.
    if (ready || animatedImage) return;
    const narrow = matchMedia(portrait);
    const broad = matchMedia(cinema);
    const refresh = () => {
      const shape = narrow.matches ? "portrait" : broad.matches ? "cinema" : "wide";
      setClip("/experience/arrival-" + shape + ".mp4");
    };
    const id = requestAnimationFrame(refresh);
    narrow.addEventListener("change", refresh);
    broad.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(id);
      narrow.removeEventListener("change", refresh);
      broad.removeEventListener("change", refresh);
    };
  }, [ready, animatedImage]);
  const [released, setReleased] = useState(ready);
  useEffect(() => {
    if (!ready) {
      setReleased(false);
      return;
    }
    const timer = window.setTimeout(() => setReleased(true), 240);
    return () => clearTimeout(timer);
  }, [ready]);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    el.playbackRate = reduced ? 0.65 : 1;
    // The muted attribute must also be a property on hydrated iOS video.
    el.muted = true;
    const play = () => {
      if (document.hidden || step > 0) el.pause();
      else if (el.paused)
        void el.play().catch((error) => {
          if (error.name !== "AbortError" && el.isConnected) setAnimatedImage(true);
        });
    };
    play();
    document.addEventListener("visibilitychange", play);
    return () => {
      document.removeEventListener("visibilitychange", play);
      releaseVideo(el);
    };
  }, [released, reduced, clip, animatedImage, step]);
  if (released && ready) return null;
  return (
    <div
      className="n-poster n-arrival"
      data-poster="garden"
      data-live={ready}
      data-approach={step}
      onClick={(event) => {
        if (posterDoor(event.currentTarget, event.clientX, event.clientY)) enter();
      }}
      onPointerMove={(event) => {
        event.currentTarget.style.cursor = posterDoor(event.currentTarget, event.clientX, event.clientY)
          ? "pointer"
          : "";
      }}
    >
      <picture>
        <source media={portrait} srcSet="/experience/arrival-portrait.avif" type="image/avif" />
        <source media={cinema} srcSet="/experience/arrival-cinema.avif" type="image/avif" />
        <source srcSet="/experience/arrival-wide.avif" type="image/avif" />
        <img
          src="/experience/garden.webp"
          width={1320}
          height={825}
          alt="A timber and glass home at dusk"
          fetchPriority="high"
        />
      </picture>
      {animatedImage ? (
        <picture aria-hidden="true" data-loop="animated">
          <source media={portrait} srcSet="/experience/arrival-portrait.webp" />
          <source media={cinema} srcSet="/experience/arrival-cinema.webp" />
          <img src="/experience/arrival-wide.webp" alt="" width={736} height={616} />
        </picture>
      ) : (
        clip && (
          <video
            src={clip}
            onError={() => setAnimatedImage(true)}
            aria-hidden="true"
            ref={video}
            muted
            autoPlay
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
          ></video>
        )
      )}
      {step > 0 && (
        <picture aria-hidden="true" data-approach-pose>
          <source media={portrait} srcSet={"/experience/frames/approach-portrait-" + step + ".webp"} />
          <img src={"/experience/frames/approach-wide-" + step + ".webp"} alt="" width={1056} height={686} />
        </picture>
      )}
    </div>
  );
}

// Match the object-fit:cover crop before the first live frame.
function posterDoor(picture: HTMLElement, x: number, y: number) {
  const step = Number(picture.dataset.approach);
  const image =
    (picture.querySelector("[data-approach-pose] img") as HTMLImageElement | null) ??
    picture.querySelector("img");
  if (!image?.naturalWidth) return false;
  const rect = image.getBoundingClientRect();
  const scale = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
  const u = (x - rect.left - rect.width / 2) / (image.naturalWidth * scale) + 0.5;
  const v = (y - rect.top - rect.height / 2) / (image.naturalHeight * scale) + 0.5;
  if (step >= 6) return u > 0.1 && u < 0.92 && v > 0.15 && v < 0.88;
  if (step >= 4) return u > 0.42 && u < 0.82 && v > 0.25 && v < 0.84;
  return image.naturalWidth < image.naturalHeight
    ? u > 0.65 && u < 0.778 && v > 0.44 && v < 0.644
    : u > 0.65 && u < 0.778 && v > 0.412 && v < 0.702;
}
