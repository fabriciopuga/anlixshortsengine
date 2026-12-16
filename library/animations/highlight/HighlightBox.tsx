import React from "react";
import { useCurrentFrame } from "remotion";
import { windowVisibility } from "../../../engine/composition/motion";
import type { ArrowDirection, NormalizedRect } from "../../types";
import brandColors from "../../../brand/colors.json";

export interface HighlightArrowProps {
  direction: ArrowDirection;
  color: string;
  frame: number;
  startFrame: number;
  size?: number;
}

/**
 * Reusable real-time animated directional pointer anchored outside the target box,
 * oscillating smoothly toward the target without obscuring internal UI text.
 */
export const HighlightArrow: React.FC<HighlightArrowProps> = ({
  direction,
  color,
  frame,
  startFrame,
  size = 34,
}) => {
  const pulse = 0.5 + 0.5 * Math.sin(((frame - startFrame) / 10) * Math.PI);
  const travel = pulse * 8;

  // Map placement side (where arrow sits relative to box) -> rotation pointing INWARD to box edge
  const config: Record<
    ArrowDirection,
    { pos: React.CSSProperties; deg: number; dx: number; dy: number }
  > = {
    bottom: {
      pos: { left: "50%", top: "100%", marginTop: 8, transformOrigin: "center" },
      deg: -90,
      dx: 0,
      dy: -travel,
    },
    top: {
      pos: { left: "50%", bottom: "100%", marginBottom: 8, transformOrigin: "center" },
      deg: 90,
      dx: 0,
      dy: travel,
    },
    right: {
      pos: { left: "100%", top: "50%", marginLeft: 10, transformOrigin: "center" },
      deg: 180,
      dx: -travel,
      dy: 0,
    },
    left: {
      pos: { right: "100%", top: "50%", marginRight: 10, transformOrigin: "center" },
      deg: 0,
      dx: travel,
      dy: 0,
    },
    "bottom-left": {
      pos: { right: "100%", top: "100%", marginRight: 6, marginTop: 6 },
      deg: -45,
      dx: travel * 0.7,
      dy: -travel * 0.7,
    },
    "bottom-right": {
      pos: { left: "100%", top: "100%", marginLeft: 6, marginTop: 6 },
      deg: -135,
      dx: -travel * 0.7,
      dy: -travel * 0.7,
    },
    "top-left": {
      pos: { right: "100%", bottom: "100%", marginRight: 6, marginBottom: 6 },
      deg: 45,
      dx: travel * 0.7,
      dy: travel * 0.7,
    },
    "top-right": {
      pos: { left: "100%", bottom: "100%", marginLeft: 6, marginBottom: 6 },
      deg: 135,
      dx: -travel * 0.7,
      dy: travel * 0.7,
    },
  };

  const cfg = config[direction];
  const centerShiftX = direction === "top" || direction === "bottom" ? "-50%" : "0px";
  const centerShiftY = direction === "left" || direction === "right" ? "-50%" : "0px";

  return (
    <div
      style={{
        position: "absolute",
        ...cfg.pos,
        width: size,
        height: size,
        pointerEvents: "none",
        zIndex: 12,
        transform: `translate(calc(${centerShiftX} + ${cfg.dx.toFixed(1)}px), calc(${centerShiftY} + ${cfg.dy.toFixed(1)}px)) rotate(${cfg.deg}deg)`,
        filter: `drop-shadow(0 2px 6px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 8px ${hexToRgba(color, 0.75)})`,
      }}
    >
      <svg viewBox="0 0 36 36" width={size} height={size} style={{ display: "block" }}>
        <path
          d="M5 18H27M27 18L18 9M27 18L18 27"
          fill="none"
          stroke="#131418"
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5 18H27M27 18L18 9M27 18L18 27"
          fill="none"
          stroke={color}
          strokeWidth={3.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export interface HighlightBoxProps {
  rect: NormalizedRect;
  color?: string;
  borderWidth?: number;
  borderRadius?: number;
  fillOpacity?: number;
  pulse?: boolean;
  startFrame?: number;
  endFrame?: number;
  badgeText?: string;
  arrow?: ArrowDirection;
  arrowSize?: number;
}

/**
 * ANIMATION-002: Highlight Box
 * High-contrast single-contour institutional highlight with optional real-time directional arrow.
 */
export const HighlightBox: React.FC<HighlightBoxProps> = ({
  rect,
  color = brandColors.palette.adaptiveGreen.hex,
  borderWidth = 4.5,
  borderRadius = 8,
  fillOpacity = 0.0,
  pulse = true,
  startFrame = 0,
  endFrame = 9999,
  arrow,
  arrowSize = 34,
}) => {
  const frame = useCurrentFrame();
  const visibility = windowVisibility(frame, startFrame, endFrame, 12, 10);

  if (visibility <= 0.005) {
    return null;
  }

  const pulseWave = pulse ? 0.5 + 0.5 * Math.sin(((frame - startFrame) / 14) * Math.PI) : 0;
  const glowSpread = 12 + pulseWave * 10;

  return (
    <div
      style={{
        position: "absolute",
        left: `${rect.x * 100}%`,
        top: `${rect.y * 100}%`,
        width: `${rect.width * 100}%`,
        height: `${rect.height * 100}%`,
        border: `${borderWidth}px solid ${color}`,
        borderRadius,
        boxSizing: "border-box",
        opacity: visibility,
        backgroundColor: fillOpacity > 0 ? hexToRgba(color, fillOpacity) : "transparent",
        boxShadow: `0 0 0 1.5px rgba(19, 20, 24, 0.72), 0 0 ${glowSpread.toFixed(1)}px ${hexToRgba(color, 0.85)}`,
        pointerEvents: "none",
      }}
    >
      {arrow ? (
        <HighlightArrow
          direction={arrow}
          color={color}
          frame={frame}
          startFrame={startFrame}
          size={arrowSize}
        />
      ) : null}
    </div>
  );
};

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(124, 179, 22, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
