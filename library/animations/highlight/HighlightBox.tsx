import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { windowVisibility } from "../../../engine/composition/motion";
import type { NormalizedRect } from "../../types";
import brandColors from "../../../brand/colors.json";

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
}

/**
 * ANIMATION-002: Highlight Box
 * Rounded institutional highlight rectangle aligned to normalized UI coordinates.
 */
export const HighlightBox: React.FC<HighlightBoxProps> = ({
  rect,
  color = brandColors.palette.adaptiveGreen.hex,
  borderWidth = 3,
  borderRadius = 10,
  fillOpacity = 0.14,
  pulse = true,
  startFrame = 0,
  endFrame = 9999,
  badgeText,
}) => {
  const frame = useCurrentFrame();
  const visibility = windowVisibility(frame, startFrame, endFrame, 12, 10);

  if (visibility <= 0.005) {
    return null;
  }

  const pulseWave = pulse ? 0.5 + 0.5 * Math.sin(((frame - startFrame) / 14) * Math.PI) : 0;
  const scale = interpolate(visibility, [0, 1], [0.96, 1]);
  const glowSpread = 6 + pulseWave * 8;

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
        transform: `scale(${scale.toFixed(4)})`,
        backgroundColor: hexToRgba(color, fillOpacity + pulseWave * 0.04),
        boxShadow: `0 0 ${glowSpread.toFixed(1)}px ${hexToRgba(color, 0.45)}, inset 0 0 12px ${hexToRgba(color, 0.12)}`,
        pointerEvents: "none",
      }}
    >
      {badgeText ? (
        <div
          style={{
            position: "absolute",
            top: -28,
            left: 0,
            backgroundColor: brandColors.palette.fakeBlack.hex,
            color: brandColors.palette.softSand.hex,
            border: `1.5px solid ${color}`,
            borderRadius: 6,
            padding: "2px 8px",
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.02em",
            whiteSpace: "nowrap",
            boxShadow: "0 4px 12px rgba(0,0,0,0.35)",
          }}
        >
          {badgeText}
        </div>
      ) : null}
    </div>
  );
};

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(124, 179, 22, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

