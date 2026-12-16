import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { progressForWindow, windowVisibility } from "../../../engine/composition/motion";
import brandColors from "../../../brand/colors.json";
import brandTypography from "../../../brand/typography.json";

export interface CursorIndicatorProps {
  x: number;
  y: number;
  /** Frame when the real recorded click occurs */
  frame?: number;
  durationFrames?: number;
  label?: string;
  color?: string;
  visible?: boolean;
}

/**
 * ANIMATION-009: Real Screen-Recording Click Indicator
 * Highlights real operator clicks documented in screen recordings with a clean ripple
 * and contextual explanation badge (never used to invent clicks on static screenshots).
 */
export const CursorIndicator: React.FC<CursorIndicatorProps> = ({
  x,
  y,
  frame: clickFrame = 0,
  durationFrames = 54,
  label,
  color = brandColors.palette.pulseOrange.hex,
  visible = true,
}) => {
  const currentFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!visible) return null;

  const startFrame = Math.max(0, clickFrame - 6);
  const endFrame = clickFrame + durationFrames;
  const vis = windowVisibility(currentFrame, startFrame, endFrame, 8, 10);
  if (vis <= 0.005) return null;

  const rippleT = progressForWindow(currentFrame, fps, clickFrame, 26, "easeOut");
  const ripple2T = progressForWindow(currentFrame, fps, clickFrame + 7, 28, "easeOut");

  const ringScale = interpolate(rippleT, [0, 1], [0.45, 2.35]);
  const ringOpacity = interpolate(rippleT, [0, 0.25, 1], [0.0, 0.95, 0.0]);

  const ring2Scale = interpolate(ripple2T, [0, 1], [0.45, 2.85]);
  const ring2Opacity = interpolate(ripple2T, [0, 0.25, 1], [0.0, 0.65, 0.0]);

  // Smart badge placement so labels near right/bottom edges never clip
  const placeLeft = x > 0.66;
  const placeAbove = y > 0.80;

  return (
    <div
      style={{
        position: "absolute",
        left: `${(x * 100).toFixed(3)}%`,
        top: `${(y * 100).toFixed(3)}%`,
        width: 0,
        height: 0,
        opacity: vis,
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      {/* Outer expanding ripple 1 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 34,
          height: 34,
          borderRadius: "50%",
          border: `2.5px solid ${color}`,
          transform: `translate(-50%, -50%) scale(${ringScale.toFixed(3)})`,
          opacity: ringOpacity,
          boxShadow: `0 0 14px ${color}`,
        }}
      />

      {/* Outer expanding ripple 2 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 34,
          height: 34,
          borderRadius: "50%",
          border: `1.5px solid ${brandColors.palette.lime.hex}`,
          transform: `translate(-50%, -50%) scale(${ring2Scale.toFixed(3)})`,
          opacity: ring2Opacity,
        }}
      />

      {/* Crisp center target dot */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 18,
          height: 18,
          borderRadius: "50%",
          backgroundColor: "rgba(255, 146, 21, 0.28)",
          border: `2.5px solid ${brandColors.palette.softSand.hex}`,
          boxShadow: `0 0 12px ${color}, 0 2px 8px rgba(0,0,0,0.65)`,
          transform: "translate(-50%, -50%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: color,
            transform: "translate(-50%, -50%)",
          }}
        />
      </div>

      {/* Contextual click explanation tag */}
      {label ? (
        <div
          style={{
            position: "absolute",
            ...(placeLeft ? { right: 18 } : { left: 18 }),
            ...(placeAbove ? { bottom: 14 } : { top: -16 }),
            backgroundColor: "rgba(24, 24, 24, 0.94)",
            border: `1.5px solid ${color}`,
            borderRadius: 9,
            padding: "5px 12px",
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            whiteSpace: "nowrap",
            boxShadow: "0 8px 22px rgba(0, 0, 0, 0.55)",
            fontFamily: brandTypography.families.body.stack,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              backgroundColor: color,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: brandColors.palette.softSand.hex,
              letterSpacing: "-0.01em",
            }}
          >
            {label}
          </span>
        </div>
      ) : null}
    </div>
  );
};
