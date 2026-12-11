"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { cycles, samples, type Cycle, type Sample } from "./cellStudy";
import type { createCellBench } from "./cellBench";
import "./cellLab.css";

export default function CellLab({
  moving,
  close,
}: {
  moving: boolean;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    host = useRef<HTMLDivElement>(null);
  const bench = useRef<ReturnType<typeof createCellBench> | null>(null);
  const [cycle, setCycle] = useState<Cycle>("discharge"),
    [sample, setSample] = useState<Sample | null>(null);
  const [playing, setPlaying] = useState(moving),
    [status, setStatus] = useState<"loading" | "live" | "still">("loading");
  const latest = useRef({ cycle, sample, playing });
  latest.current = { cycle, sample, playing };
  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    let alive = true;
    import("./cellBench")
      .then(({ createCellBench }) => {
        if (!alive || !host.current) return;
        bench.current = createCellBench(host.current, setSample, () => {
          if (alive) setStatus("still");
        });
        const { cycle, sample, playing } = latest.current;
        bench.current.update(cycle, sample, playing);
        setStatus("live");
      })
      .catch(() => {
        if (alive) setStatus("still");
      });
    return () => {
      alive = false;
      bench.current?.dispose();
      bench.current = null;
      modal.close();
      document.documentElement.style.overflow = overflow;
    };
  }, []);
  useEffect(() => {
    bench.current?.update(cycle, sample, playing);
  }, [cycle, sample, playing]);
  const active = samples.find((s) => s.id === sample),
    details = cycles[cycle];
  const still = sample ?? cycle;
  return (
    <dialog
      ref={dialog}
      className="cell-lab"
      data-cycle={cycle}
      data-render={status}
      aria-labelledby="cell-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="lab-shell">
        <header className="lab-heading">
          <div>
            <span className="lab-eyebrow">Illustrative tubular cell</span>
            <h2 id="cell-title">Inside one cell</h2>
          </div>
          <button
            className="lab-close"
            onClick={close}
            aria-label="Return to the exploded view"
          >
            <X size={19} />
          </button>
        </header>
        <div className="lab-workspace">
          <div className="lab-viewport">
            <div
              className="lab-render"
              ref={host}
              aria-label="Three-dimensional lead-acid cell"
            />
            {status === "still" && (
              <img
                className="lab-plate"
                src={"/finder/cell/" + still + ".webp"}
                alt={
                  active?.title ??
                  "Positive and negative electrodes, separator and external circuit"
                }
              />
            )}
            {!sample && (
              <div className="lab-key">
                <span>
                  <i />
                  Electrons · wire
                </span>
                <span>
                  <i />
                  Sulfate · electrolyte
                </span>
              </div>
            )}
            {status === "live" && (
              <div className="lab-orbit" aria-label="View controls">
                <button
                  aria-label="Rotate cell left"
                  onClick={() => bench.current?.rotate(-0.24)}
                >
                  <ChevronLeft size={17} />
                </button>
                <span>Drag to orbit</span>
                <button
                  aria-label="Rotate cell right"
                  onClick={() => bench.current?.rotate(0.24)}
                >
                  <ChevronRight size={17} />
                </button>
                {!sample && (
                  <button
                    aria-label={
                      playing ? "Pause particle motion" : "Play particle motion"
                    }
                    onClick={() => setPlaying(!playing)}
                  >
                    {playing ? <Pause size={15} /> : <Play size={15} />}
                  </button>
                )}
                <button
                  aria-label="Reset cell view"
                  onClick={() => {
                    if (sample) setSample(null);
                    else bench.current?.reset();
                  }}
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            )}
          </div>
          <aside className="lab-controls">
            <div
              className="lab-modes"
              role="group"
              aria-label="Cell operating mode"
            >
              {(["discharge", "charge"] as const).map((key) => (
                <button
                  key={key}
                  aria-pressed={cycle === key}
                  onClick={() => {
                    setCycle(key);
                    setSample(null);
                  }}
                >
                  {cycles[key].label}
                </button>
              ))}
            </div>
            <div className="lab-reading" aria-live="polite">
              <h3>{active?.title ?? details.title}</h3>
              <p>{active?.detail ?? details.description}</p>
            </div>
            {!sample && (
              <dl className="lab-path">
                <div>
                  <dt>External electrons</dt>
                  <dd>{details.circuit}</dd>
                </div>
                <div>
                  <dt>Electrolyte</dt>
                  <dd>{details.ions}</dd>
                </div>
              </dl>
            )}
            <div className="lab-materials" aria-label="Cell materials">
              <h4>Inspect a layer</h4>
              {samples.map((item) => (
                <button
                  key={item.id}
                  aria-pressed={item.id === sample}
                  onClick={() => setSample(sample === item.id ? null : item.id)}
                >
                  <i className={"swatch-" + item.id} />
                  {item.title}
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>
            {sample && (
              <button className="lab-back" onClick={() => setSample(null)}>
                <ArrowLeft size={14} /> Whole cell
              </button>
            )}
          </aside>
        </div>
      </div>
    </dialog>
  );
}
