import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { resolveEasing } from "../../engine/composition/motion";

export interface SmoothTransitionProps {
  children: React.ReactNode;
  durationFrames: number;
  type?: "fade-slide" | "crossfade" | "scale-soft";
  enterFrames?: number;
  exitFrames?: number;
  shiftPx?: number;
  skipEnter?: boolean;
  skipExit?: boolean;
}

/**
 * ANIMATION-005: Smooth Transition
 * Clean editorial scene transition with gentle opacity, subtle slide, or soft scale.
 */
export const SmoothTransition: React.FC<SmoothTransitionProps> = ({
  children,
  durationFrames,
  type = "fade-slide",
  enterFrames = 14,
  exitFrames = 12,
  shiftPx = 22,
  skipEnter = false,
  skipExit = false,
}) => {
  const frame = useCurrentFrame();

  const enterT = skipEnter
    ? 1
    : interpolate(frame, [0, enterFrames], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: resolveEasing("easeOut"),
      });

  const exitT = skipExit
    ? 1
    : interpolate(frame, [durationFrames - exitFrames, durationFrames], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: resolveEasing("easeInOut"),
      });

  const opacity = Math.min(enterT, exitT);
  let transform = "none";

  if (type === "fade-slide") {
    const enterY = interpolate(enterT, [0, 1], [shiftPx, 0]);
    const exitY = interpolate(exitT, [0, 1], [-shiftPx * 0.5, 0]);
    transform = `translateY(${(enterY + exitY).toFixed(2)}px)`;
  } else if (type === "scale-soft") {
    const scale = interpolate(enterT, [0, 1], [0.975, 1]) * interpolate(exitT, [0, 1], [1.015, 1]);
    transform = `scale(${scale.toFixed(4)})`;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        opacity,
        transform,
        willChange: "opacity, transform",
      }}
    >
      {children}
    </div>
  );
};

