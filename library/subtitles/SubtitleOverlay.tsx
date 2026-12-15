import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { resolveEasing } from "../../engine/composition/motion";
import type { SubtitleCue } from "../types";
import brandColors from "../../brand/colors.json";
import brandTypography from "../../brand/typography.json";

export interface SubtitleOverlayProps {
  cues: SubtitleCue[];
  bottomOffset?: number;
}

/**
 * Synchronized, high-legibility subtitle overlay positioned inside the vertical 9:16 safe zone.
 */
export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({
  cues,
  bottomOffset = 158,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSeconds = frame / fps;

  const activeCue = cues.find(
    (c) => currentSeconds >= c.startSeconds && currentSeconds < c.endSeconds
  );

  if (!activeCue) {
    return null;
  }

  const startFrame = Math.round(activeCue.startSeconds * fps);
  const endFrame = Math.round(activeCue.endSeconds * fps);

  const enter = interpolate(frame, [startFrame, startFrame + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: resolveEasing("easeOut"),
  });

  const exit = interpolate(frame, [endFrame - 7, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: resolveEasing("easeInOut"),
  });

  const opacity = Math.min(enter, exit);
  const translateY = interpolate(enter, [0, 1], [12, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        bottom: bottomOffset,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 968,
          backgroundColor: "rgba(24, 24, 24, 0.90)",
          border: "1.5px solid rgba(124, 179, 22, 0.45)",
          borderRadius: 18,
          padding: "20px 30px",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.48)",
          opacity,
          transform: `translateY(${translateY.toFixed(2)}px)`,
          textAlign: "center",
          fontFamily: brandTypography.families.display.stack,
        }}
      >
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            lineHeight: 1.28,
            letterSpacing: "-0.012em",
            color: brandColors.palette.softSand.hex,
          }}
        >
          {renderWithEmphasis(activeCue.text, activeCue.emphasis)}
        </div>
      </div>
    </div>
  );
};

function renderWithEmphasis(text: string, emphasis?: string): React.ReactNode {
  if (!emphasis) return text;
  const idx = text.toLowerCase().indexOf(emphasis.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + emphasis.length);
  const after = text.slice(idx + emphasis.length);
  return (
    <>
      {before}
      <span style={{ color: brandColors.palette.lime.hex, fontWeight: 700 }}>{match}</span>
      {after}
    </>
  );
}

