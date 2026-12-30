"use client";

import { useEffect, useState, type RefObject } from "react";
import { ArrowLeft } from "lucide-react";
import { brand } from "@/config/brand.config";
import "./entry.css";

export function LoadingScreen({ progress = 0, error = false, complete = false }) {
  const status = error
    ? "The scene couldn’t load"
    : complete
      ? "Ready"
      : progress >= 70
        ? "Finishing touches"
        : progress >= 25
          ? "Loading the scene"
          : "Preparing your experience";
  return (
    <div className="entry-loader" data-complete={complete}>
      <a href="/" className="entry-back">
        <ArrowLeft size={16} />
        Back to website
      </a>
      <div className="entry-content">
        <img width="172" height="33" src={brand.wordmark} alt="Heltron" />
        <div
          className="entry-charge"
          role="progressbar"
          aria-label="Loading experience"
          aria-valuenow={progress}
        >
          <div style={{ transform: "scaleX(" + progress / 100 + ")" }} />
        </div>
        <div className="entry-status">
          <span role="status">{status}</span>
          {!error && <span>{progress}%</span>}
        </div>
        {error && <button onClick={() => location.reload()}>Try again</button>}
      </div>
    </div>
  );
}

// Keep the stage measurable behind the overlay. The gate only runs on entry,
// never when the visitor loads another model or restores a lost context.
export default function EntryLoader({
  root,
  progress,
  ready,
  failed,
}: {
  root: RefObject<HTMLDivElement | null>;
  progress: number;
  ready: boolean;
  failed: boolean;
}) {
  const [phase, setPhase] = useState<"pending" | "error" | "complete" | "done">("pending");
  useEffect(() => {
    const stage = root.current!;
    if (phase === "done" || phase === "complete") return;
    stage.inert = true;
    const timeout = phase === "pending" ? window.setTimeout(() => setPhase("error"), 30000) : undefined;
    return () => {
      stage.inert = false;
      clearTimeout(timeout);
    };
  }, [root, phase]);

  useEffect(() => {
    if (phase !== "pending" && phase !== "error") return;
    let cancelled = false;
    async function reveal() {
      if (!ready) {
        if (!failed) return;
        const poster = root.current?.querySelector<HTMLImageElement>(".n-art img");
        if (!poster) return;
        try {
          await poster.decode();
        } catch {
          if (!cancelled) setPhase("error");
          return;
        }
      }
      await document.fonts.ready;
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      if (!cancelled) setPhase("complete");
    }
    void reveal();
    return () => {
      cancelled = true;
    };
  }, [root, ready, failed, phase]);

  useEffect(() => {
    if (phase !== "complete") return;
    const timer = window.setTimeout(
      () => setPhase("done"),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 600,
    );
    return () => clearTimeout(timer);
  }, [phase]);

  if (phase === "done") return null;
  return (
    <LoadingScreen
      progress={phase === "complete" ? 100 : progress}
      complete={phase === "complete"}
      error={phase === "error"}
    />
  );
}
