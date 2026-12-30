"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const photos = [
  "/images/hero/city-at-dusk.webp",
  "/images/corporate/factory-spine-casting.jpg",
  "/images/corporate/solar-rooftop-residential.jpg",
];
const holdMs = 5500;

export default function HeroBackdrop() {
  const frame = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [moving, setMoving] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const playing = visible && !paused && !reduced;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const update = () => {
      setReduced(motion.matches);
      setVisible(inView && !document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(frame.current!);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Request one more photograph only after the storefront has settled.
  useEffect(() => {
    if (!playing || incoming !== null) return;
    const timer = window.setTimeout(
      () => setIncoming((current + 1) % photos.length),
      holdMs,
    );
    return () => window.clearTimeout(timer);
  }, [playing, current, incoming]);

  return (
    <>
      <div ref={frame} className="hero-backdrop" aria-hidden="true">
        <div
          className="hero-track"
          data-moving={moving}
          style={{ animationPlayState: playing ? "running" : "paused" }}
          onAnimationEnd={() => {
            if (incoming === null) return;
            setCurrent(incoming);
            setIncoming(null);
            setMoving(false);
          }}
        >
          {[current, incoming].map((index) =>
            index === null ? null : (
              <Image
                key={index}
                src={photos[index]}
                alt=""
                width={1440}
                height={800}
                loading="eager"
                fetchPriority={index === current ? "high" : "low"}
                sizes="100vw"
                onLoad={() => {
                  if (index === incoming) setMoving(true);
                }}
                onError={() => {
                  if (index === incoming) setIncoming(null);
                }}
              />
            ),
          )}
        </div>
      </div>
      <button
        type="button"
        className="hero-pause"
        onClick={() => setPaused(!paused)}
        aria-label={
          paused ? "Play background slideshow" : "Pause background slideshow"
        }
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </>
  );
}
