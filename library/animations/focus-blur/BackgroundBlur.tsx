import React from "react";
import { useCurrentFrame } from "remotion";
import { windowVisibility } from "../../../engine/composition/motion";
import type { NormalizedRect } from "../../types";

export interface BackgroundBlurProps {
  rect: NormalizedRect;
  blurRadius?: number;
  dimOpacity?: number;
  startFrame?: number;
  endFrame?: number;
  enterDuration?: number;
}

/**
 * ANIMATION-007: Background Blur
 * Applies selective backdrop blur to four surrounding regions while leaving the target rect 100% sharp.
 */
export const BackgroundBlur: React.FC<BackgroundBlurProps> = ({
  rect,
  blurRadius = 5,
  dimOpacity = 0.28,
  startFrame = 0,
  endFrame = 9999,
  enterDuration = 16,
}) => {
  const frame = useCurrentFrame();
  const visibility = windowVisibility(frame, startFrame, endFrame, enterDuration, 12);

  if (visibility <= 0.005) {
    return null;
  }

  const topPct = rect.y * 100;
  const leftPct = rect.x * 100;
  const widthPct = rect.width * 100;
  const heightPct = rect.height * 100;
  const bottomStartPct = (rect.y + rect.height) * 100;
  const rightStartPct = (rect.x + rect.width) * 100;

  const paneStyle: React.CSSProperties = {
    position: "absolute",
    backdropFilter: `blur(${(blurRadius * visibility).toFixed(2)}px)`,
    WebkitBackdropFilter: `blur(${(blurRadius * visibility).toFixed(2)}px)`,
    backgroundColor: `rgba(18, 22, 17, ${(dimOpacity * visibility).toFixed(3)})`,
    pointerEvents: "none",
  };

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* Top strip */}
      <div style={{ ...paneStyle, top: 0, left: 0, width: "100%", height: `${Math.max(0, topPct)}%` }} />
      {/* Bottom strip */}
      <div
        style={{
          ...paneStyle,
          top: `${Math.min(100, bottomStartPct)}%`,
          left: 0,
          width: "100%",
          height: `${Math.max(0, 100 - bottomStartPct)}%`,
        }}
      />
      {/* Left strip */}
      <div
        style={{
          ...paneStyle,
          top: `${topPct}%`,
          left: 0,
          width: `${Math.max(0, leftPct)}%`,
          height: `${heightPct}%`,
        }}
      />
      {/* Right strip */}
      <div
        style={{
          ...paneStyle,
          top: `${topPct}%`,
          left: `${Math.min(100, rightStartPct)}%`,
          width: `${Math.max(0, 100 - rightStartPct)}%`,
          height: `${heightPct}%`,
        }}
      />
    </div>
  );
};

