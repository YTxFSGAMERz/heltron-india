import { watchVideo } from "./videoSurface";
import { useEffect, useRef, useState, type RefObject } from "react";
import { frameAt, type Angle } from "./FrameView";
import { circuitId, isPowered } from "./energyState";
import { doorway, wire } from "./checkpoints";
import { type SceneState, stackedStage } from "./journey";
import type { SectionPosition } from "./SectionStill";

type Props = {
  state: SceneState;
  model: string;
  active: number;
  phase: number;
  angle: Angle;
  position: RefObject<SectionPosition>;
};

// The rendered edition shares the production camera. Every shot is a real
// take of the scene. A moving camera uses a seekable take, a stationary
// subject a closed loop. Neither needs an extra canvas or a frame cache.
function selectTake(props: Props, at: number, portrait: boolean) {
  const { active, state, phase, angle, model } = props;
  if (active < 3 || active === 6) {
    if (!isPowered(state.output)) return "";
    const fan = state.energy.quantities["ceiling-fan"] > 0;
    if (!active || (active === 1 && at < 0.173 && !state.bayView && !state.reduce)) {
      if (at < 0.003) return ""; // Arrival is the first, immediately playing shot
      const shape = portrait ? "portrait" : "wide";
      if (Math.abs(at - doorway) < 0.002) return fan ? "door-" + shape : "";
      return !state.reduce && fan ? "walk-" + shape : "";
    }
    if (active === 2 && at < 0.374 && state.match.watts) {
      const selected = circuitId(state.energy);
      if (at > wire - 0.004) return "trunk";
      if (!state.reduce && at > 0.303) return "path-" + selected;
      return "wire-" + selected;
    }
    const still = frameAt(props, at);
    if (still.startsWith("room") && !fan) return "";
    return still;
  }
  if (active === 3) return angle === "front" ? frameAt(props, at) : "";
  if (active === 4) {
    if (state.focus !== null || state.spread !== null) return "";
    if (at < 0.647) return state.reduce ? "" : model + "-open";
    if (at > 0.713 || (!state.match.dc && state.cycle === "discharge")) return "";
    return model + "-" + state.cycle;
  }
  if (phase === 1) return model + "-tubular";
  if (phase === 3 && !state.balance) return "";
  return frameAt(props, at);
}

function frame(take: string, p: number) {
  if (take.startsWith("walk-")) return Math.round(72 * Math.min(1, p / 0.18));
  if (take.startsWith("path-")) return Math.round(32 * Math.min(1, Math.max(0, (p - 0.3) / (wire - 0.3))));
  if (take.endsWith("-open")) return Math.round(36 * Math.min(1, Math.max(0, (p - 0.563) / 0.085)));
  return -1;
}

export function ShotFilm(props: Props) {
  const movie = useRef<HTMLVideoElement>(null);
  const refresh = useRef<(() => void) | null>(null);
  const [take, setTake] = useState("");
  const { state, position } = props;

  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const gate = window.matchMedia(stackedStage);
    const sampling = position.current;
    let selected = take;
    const next = () => {
      const key = selectTake(props, sampling.at, gate.matches);
      if (key !== selected) {
        selected = key;
        setTake(key);
      } else refresh.current?.();
    };
    sampling.film = next;
    next();
    gate.addEventListener("change", next);
    return () => {
      gate.removeEventListener("change", next);
      if (sampling.film === next) sampling.film = undefined;
    };
  }, [props, position, take]);

  const rate = state.reduce
    ? 0.46
    : take.endsWith("-discharge")
      ? Math.max(0.45, Math.min(1.8, 0.24 + (1.88 * state.match.dc) / 55))
      : take.startsWith("room") && state.energy.fan === "bldc"
        ? 1.12
        : 1;
  useEffect(() => {
    const el = movie.current;
    if (!el || !take) return;
    const sampling = position.current;
    const scrub = frame(take, sampling.at) >= 0;
    let alive = true;
    const seek = () => {
      if (!alive || document.hidden || el.error || !el.readyState || el.seeking) return;
      if (scrub) {
        const wanted = frame(take, sampling.at);
        if (Math.floor(el.currentTime * 24) !== wanted) {
          el.currentTime = (wanted + 0.5) / 24;
          return;
        }
      }
      if (el.readyState >= 2) el.dataset.show = "";
    };
    if (scrub) refresh.current = seek;
    const play = () => {
      if (document.hidden) {
        el.pause();
      } else if (scrub) {
        seek();
      } else {
        el.muted = true;
        el.playbackRate = rate;
        void el.play().catch(() => {
          if (alive) delete el.dataset.show;
        });
      }
    };
    el.addEventListener("seeked", seek);
    el.addEventListener(scrub ? "loadeddata" : "playing", seek);
    document.addEventListener("visibilitychange", play);
    const release = watchVideo(el, play);
    return () => {
      alive = false;
      if (refresh.current === seek) refresh.current = null;
      document.removeEventListener("visibilitychange", play);
      el.removeEventListener("seeked", seek);
      el.removeEventListener(scrub ? "loadeddata" : "playing", seek);
      el.pause();
      release();
    };
  }, [take, position, rate]);

  if (!take) return null;
  const fit = /^(wire-|path-|door-|walk-|room|trunk)/.test(take)
    ? "cover"
    : take.endsWith("-bay")
      ? "bay"
      : "studio";
  return (
    <div className="n-shot-film" aria-hidden="true" data-fit={fit} data-take={take}>
      <video
        key={take}
        ref={movie}
        src={"/experience/motion/" + take + ".mp4"}
        disablePictureInPicture
        disableRemotePlayback
        preload="auto"
        playsInline
        muted
        loop
      />
    </div>
  );
}
