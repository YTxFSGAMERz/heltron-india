import * as T from "three";
import { roomAnchors } from "./roomScene";
import { inverterPosition } from "./homeCircuit";
import { cablePosition, inverterStop, throughInverter } from "./traceTimeline";
import type { ApplianceId } from "./sizing";

const deviceViews: Record<ApplianceId, T.Vector3> = {
  laptop: new T.Vector3(1.1, 0.35, 1.9),
  "ceiling-fan": new T.Vector3(1.3, -0.94, 2.6),
  "led-bulb-9w": new T.Vector3(1.18, 0.24, 2.22),
  "smart-tv": new T.Vector3(2.53, 0.3, 0.88),
  "wifi-router": new T.Vector3(1.22, 0.47, 0.67),
};
const wireView = new T.Vector3(1.4, 1.7, 2.8);
const inverterView = new T.Vector3(0.54, 0.49, 1.92);
const dcView = new T.Vector3(0.8, 0.65, 1.65);
const smooth = T.MathUtils.smoothstep;
export function createTraceCamera() {
  const offset = new T.Vector3(),
    port = new T.Vector3();
  return function frameTrace(
    device: ApplianceId,
    position: number,
    branch: T.CatmullRomCurve3,
    source: T.CatmullRomCurve3,
    batteryEye: T.Vector3,
    batteryAim: T.Vector3,
    eye: T.Vector3,
    aim: T.Vector3,
    marker: T.Vector3,
  ) {
    const u = cablePosition(position);
    if (position <= inverterStop) {
      branch.getPointAt(1 - u, marker);
      aim.copy(roomAnchors[device]).lerp(marker, smooth(position, 0, 0.09));
      aim.lerp(
        inverterPosition,
        smooth(position, inverterStop - 0.1, inverterStop),
      );
      offset
        .copy(deviceViews[device])
        .lerp(wireView, smooth(position, 0.02, 0.16));
      offset.lerp(
        inverterView,
        smooth(position, inverterStop - 0.14, inverterStop),
      );
      eye.copy(aim).add(offset);
    } else {
      source.getPointAt(1 - u, marker);
      aim
        .copy(inverterPosition)
        .lerp(marker, smooth(position, inverterStop, inverterStop + 0.08));
      offset
        .copy(inverterView)
        .lerp(dcView, smooth(position, inverterStop, inverterStop + 0.13));
      eye.copy(aim).add(offset);
      const reveal = smooth(position, 0.83, 1);
      eye.lerp(batteryEye, reveal);
      aim.lerp(batteryAim, reveal);
    }
    const crossing = throughInverter(position);
    if (crossing > 0 && crossing < 1) {
      branch.getPointAt(0, marker);
      marker.lerp(source.getPointAt(1, port), crossing);
    }
  };
}
