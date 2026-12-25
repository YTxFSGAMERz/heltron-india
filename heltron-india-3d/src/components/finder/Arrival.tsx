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
    const narrow = matchMedia(portrait);
    const broad = matchMedia(cinema);
    const play = () => {
      if (document.hidden || step > 0) el.pause();
      else if (el.error) setAnimatedImage(true);
      else
        void el.play().catch((error) => {
          if (error.name !== "AbortError" && el.isConnected) setAnimatedImage(true);
        });
    };
    // Let the browser start the matching film before hydration. Re-select
    // only when crossing to a different crop after a viewport change.
    let requested = "";
    const updateCrop = () => {
      const kind = narrow.matches ? "portrait" : broad.matches ? "cinema" : "wide";
      if (kind === requested) return;
      requested = kind;
      const file = "/experience/arrival-" + kind + ".mp4";
      if (el.currentSrc && !el.currentSrc.endsWith(file)) {
        el.src = file;
      }
      play();
    };
    updateCrop();
    // During source selection Chrome briefly reports NETWORK_NO_SOURCE.
    // Check in the next task, including a failure before hydration.
    const check = window.setTimeout(() => {
      if (el.networkState === el.NETWORK_NO_SOURCE && el.isConnected) setAnimatedImage(true);
    }, 0);
    narrow.addEventListener("change", updateCrop);
    broad.addEventListener("change", updateCrop);
    document.addEventListener("visibilitychange", play);
    return () => {
      clearTimeout(check);
      narrow.removeEventListener("change", updateCrop);
      broad.removeEventListener("change", updateCrop);
      document.removeEventListener("visibilitychange", play);
      releaseVideo(el);
    };
  }, [released, reduced, animatedImage, step]);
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
        <video
          aria-hidden="true"
          ref={video}
          muted
          autoPlay
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onError={(event) => {
            // Some browsers emit error on skipped candidates. The video
            // itself or the last source is the end of the fallback chain.
            if (event.target === event.currentTarget || event.target === event.currentTarget.lastElementChild)
              setAnimatedImage(true);
          }}
        >
          <source media={portrait} src="/experience/arrival-portrait.mp4" type="video/mp4" />
          <source media={cinema} src="/experience/arrival-cinema.mp4" type="video/mp4" />
          <source src="/experience/arrival-wide.mp4" type="video/mp4" />
        </video>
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
