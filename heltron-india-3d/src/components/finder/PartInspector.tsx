import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Play,
} from "lucide-react";
import { anatomy, type PartId } from "./anatomy";

export default function PartInspector({
  part,
  select,
  resume,
  nudge,
}: {
  part: PartId;
  select: (id: PartId) => void;
  resume: () => void;
  nudge: (angle: number, zoom: number) => void;
}) {
  const index = anatomy.findIndex((p) => p.id === part);
  function next(delta: number) {
    select(anatomy[(index + delta + anatomy.length) % anatomy.length].id);
  }
  return (
    <div className="part-panel" aria-label="Part inspection">
      <div className="part-selector">
        <button aria-label="Previous part" onClick={() => next(-1)}>
          <ArrowLeft size={15} />
        </button>
        <label>
          <span className="sr-only">Part to inspect</span>
          <select
            value={part}
            onChange={(e) => select(e.target.value as PartId)}
          >
            {anatomy.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <button aria-label="Next part" onClick={() => next(1)}>
          <ArrowRight size={15} />
        </button>
      </div>
      <div className="orbit-tools">
        <button aria-label="Orbit left" onClick={() => nudge(-0.25, 1)}>
          <RotateCcw size={16} />
        </button>
        <button aria-label="Orbit right" onClick={() => nudge(0.25, 1)}>
          <RotateCw size={16} />
        </button>
        <button aria-label="Zoom out" onClick={() => nudge(0, 1.15)}>
          <Minus size={16} />
        </button>
        <button aria-label="Zoom in" onClick={() => nudge(0, 0.87)}>
          <Plus size={16} />
        </button>
        <button className="resume" onClick={resume}>
          <Play size={12} /> Resume story
        </button>
      </div>
    </div>
  );
}
