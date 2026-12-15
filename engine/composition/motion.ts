import { Easing, interpolate, spring } from "remotion";
import type { EasingName } from "../../library/types";

export function resolveEasing(name: EasingName = "easeInOut") {
  switch (name) {
    case "linear":
      return (t: number) => t;
    case "easeOut":
      return Easing.bezier(0.16, 1, 0.3, 1);
    case "easeIn":
      return Easing.bezier(0.7, 0, 0.84, 0);
    case "easeInOut":
    default:
      return Easing.bezier(0.42, 0, 0.18, 1);
  }
}

export function progressForWindow(
  frame: number,
  fps: number,
  startFrame: number,
  durationFrames: number,
  easing: EasingName = "easeInOut"
): number {
  if (durationFrames <= 0) {
    return frame >= startFrame ? 1 : 0;
  }
  if (easing === "spring") {
    return spring({
      frame: Math.max(0, frame - startFrame),
      fps,
      durationInFrames: durationFrames,
      config: { damping: 200, stiffness: 120, mass: 0.9 },
    });
  }
  return interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: resolveEasing(easing),
  });
}

export function windowVisibility(
  frame: number,
  startFrame: number,
  endFrame: number,
  enterFrames = 12,
  exitFrames = 10
): number {
  const enter = interpolate(frame, [startFrame, startFrame + enterFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const exit = interpolate(frame, [endFrame - exitFrames, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.4, 0, 0.2, 1),
  });
  return Math.min(enter, exit);
}
