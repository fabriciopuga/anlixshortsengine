import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { resolveEasing } from "../../../engine/composition/motion";

export interface SmoothZoomProps {
  children: React.ReactNode;
  fromScale?: number;
  toScale?: number;
  panX?: [number, number];
  panY?: [number, number];
  durationFrames: number;
  style?: React.CSSProperties;
}

/**
 * Smooth Zoom (Ken Burns)
 * Gentle continuous camera motion for editorial clarity on static frames.
 */
export const SmoothZoom: React.FC<SmoothZoomProps> = ({
  children,
  fromScale = 1.0,
  toScale = 1.08,
  panX = [0, 0],
  panY = [0, 0],
  durationFrames,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: resolveEasing("easeInOut"),
  });

  const scale = fromScale + (toScale - fromScale) * t;
  const tx = panX[0] + (panX[1] - panX[0]) * t;
  const ty = panY[0] + (panY[1] - panY[0]) * t;

  return (
    <div style={{ width: "100%", height: "100%", overflow: "hidden", position: "relative", ...style }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          transformOrigin: "50% 50%",
          transform: `scale(${scale.toFixed(4)}) translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

