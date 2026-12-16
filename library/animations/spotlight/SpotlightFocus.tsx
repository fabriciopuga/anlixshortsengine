import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { windowVisibility } from "../../../engine/composition/motion";
import { HighlightArrow } from "../highlight/HighlightBox";
import type { ArrowDirection, NormalizedRect } from "../../types";
import brandColors from "../../../brand/colors.json";

export interface SpotlightFocusProps {
  rect: NormalizedRect;
  dimOpacity?: number;
  borderRadius?: number;
  glowColor?: string;
  padding?: number;
  showBorder?: boolean;
  startFrame?: number;
  endFrame?: number;
  enterDuration?: number;
  arrow?: ArrowDirection;
  arrowSize?: number;
}

/**
 * ANIMATION-003: Spotlight Focus
 * Dims surrounding UI while keeping the target card/control crisp with an optional institutional glow.
 * Set showBorder=false when highlighting inner elements individually so there are never 2 nested rings.
 */
export const SpotlightFocus: React.FC<SpotlightFocusProps> = ({
  rect,
  dimOpacity = 0.62,
  borderRadius = 12,
  glowColor = brandColors.palette.adaptiveGreen.hex,
  padding = 0.008,
  showBorder = true,
  startFrame = 0,
  endFrame = 9999,
  enterDuration = 18,
  arrow,
  arrowSize = 36,
}) => {
  const frame = useCurrentFrame();
  const maskId = useId().replace(/:/g, "");
  const visibility = windowVisibility(frame, startFrame, endFrame, enterDuration, 12);

  if (visibility <= 0.005) {
    return null;
  }

  const x = Math.max(0, rect.x - padding) * 1000;
  const y = Math.max(0, rect.y - padding) * 1000;
  const w = Math.min(1, rect.width + padding * 2) * 1000;
  const h = Math.min(1, rect.height + padding * 2) * 1000;

  const pulse = 0.5 + 0.5 * Math.sin(((frame - startFrame) / 16) * Math.PI);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: visibility,
      }}
    >
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        style={{ width: "100%", height: "100%", display: "block" }}
      >
        <defs>
          <mask id={`spot-${maskId}`}>
            <rect x="0" y="0" width="1000" height="1000" fill="white" />
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={borderRadius}
              ry={borderRadius}
              fill="black"
            />
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="1000"
          height="1000"
          fill={`rgba(18, 22, 17, ${dimOpacity})`}
          mask={`url(#spot-${maskId})`}
        />
      </svg>

      {/* High-contrast luminous outline around the spotlight window (disabled when inner HighlightBox is active) */}
      {showBorder ? (
        <div
          style={{
            position: "absolute",
            left: `${(x / 1000) * 100}%`,
            top: `${(y / 1000) * 100}%`,
            width: `${(w / 1000) * 100}%`,
            height: `${(h / 1000) * 100}%`,
            borderRadius,
            border: `4.5px solid ${glowColor}`,
            boxSizing: "border-box",
            boxShadow: `0 0 0 1.5px rgba(19, 20, 24, 0.72), 0 0 ${(14 + pulse * 10).toFixed(1)}px rgba(124, 179, 22, ${(0.62 + pulse * 0.25).toFixed(2)})`,
          }}
        >
          {arrow ? (
            <HighlightArrow
              direction={arrow}
              color={glowColor}
              frame={frame}
              startFrame={startFrame}
              size={arrowSize}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

