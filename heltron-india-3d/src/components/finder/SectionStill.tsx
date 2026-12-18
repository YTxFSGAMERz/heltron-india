import { useEffect, useRef, type RefObject } from "react";
import apertures from "@/config/sectionWindows.json";
import { sectionDepth } from "./journey";

export type SectionPosition = { at: number; refresh?: () => void };

// The poster is also the first paint for a cold Cutaway link. In a browser
// without WebGL the silent clip only draws the interior. A static transparent
// rim hides codec changes outside the six bays and preserves the silhouette.
export function SectionStill({
  model,
  position,
  fallback,
  manual,
  reduced,
}: {
  model: string;
  position: RefObject<SectionPosition>;
  fallback: boolean;
  manual: number | null;
  reduced: boolean;
}) {
  const key = Object.hasOwn(apertures, model) ? (model as keyof typeof apertures) : "pulse1600";
  const src = "/sections/" + key;
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!fallback || !video) return;
    const target = position.current;
    const sheet = video.closest(".nexus")?.querySelector(".n-studio");
    const range = sheet?.querySelector<HTMLInputElement>('input[type="range"]');
    const output = sheet?.querySelector("output");
    let wanted = 50;
    function seek() {
      if (!video || video.error || !video.readyState || video.seeking) return;
      const shown = 3 + Math.floor(video.currentTime * 24);
      if (shown !== wanted) {
        // Aim at the centre of the frame, away from decoder time rounding.
        video.currentTime = (wanted - 3 + 0.5) / 24;
      } else if (video.readyState >= 2) {
        video.dataset.frame = String(wanted);
      }
    }
    function update() {
      wanted = Math.round(100 * (manual ?? (reduced ? 0.5 : sectionDepth(target.at))));
      if (manual === null && range && output && range.valueAsNumber !== wanted) {
        range.value = String(wanted);
        output.value = wanted + "%";
      }
      seek();
    }
    target.refresh = update;
    video.addEventListener("loadedmetadata", seek);
    video.addEventListener("loadeddata", seek);
    video.addEventListener("seeked", seek);
    update();
    return () => {
      target.refresh = undefined;
      video.removeEventListener("loadedmetadata", seek);
      video.removeEventListener("loadeddata", seek);
      video.removeEventListener("seeked", seek);
    };
  }, [key, position, fallback, manual, reduced]);
  return (
    <div className="n-poster n-section-still">
      <div>
        <img
          src={src + ".webp"}
          width={768}
          height={768}
          alt="Six cells with tubular plates, envelopes and grids"
          fetchPriority="high"
        />
        {fallback && (
          <video
            key={key}
            ref={ref}
            aria-hidden="true"
            src={src + ".mp4"}
            style={apertures[key]}
            preload="auto"
            muted
            playsInline
            disablePictureInPicture
          />
        )}
      </div>
    </div>
  );
}
