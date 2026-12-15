import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { progressForWindow, windowVisibility } from "../../engine/composition/motion";
import brandColors from "../../brand/colors.json";
import brandTypography from "../../brand/typography.json";

export interface CalloutLabelProps {
  label: string;
  value?: string;
  detail?: string;
  accentColor?: string;
  status?: "good" | "medium" | "bad" | "neutral";
  startFrame?: number;
  endFrame?: number;
  index?: number;
  compact?: boolean;
}

const STATUS_COLOR_MAP: Record<NonNullable<CalloutLabelProps["status"]>, string> = {
  good: brandColors.palette.adaptiveGreen.hex,
  medium: brandColors.palette.lime.hex,
  bad: brandColors.palette.pulseOrange.hex,
  neutral: brandColors.palette.softSand.hex,
};

/**
 * ANIMATION-006: Callout Label
 * Crisp institutional data card surfacing exact field names and values without cluttering the UI capture.
 */
export const CalloutLabel: React.FC<CalloutLabelProps> = ({
  label,
  value,
  detail,
  accentColor,
  status = "good",
  startFrame = 0,
  endFrame = 9999,
  index = 0,
  compact = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedAccent = accentColor ?? STATUS_COLOR_MAP[status];
  const enterProgress = progressForWindow(frame, fps, startFrame, 15, "easeOut");
  const visibility = windowVisibility(frame, startFrame, endFrame, 12, 10);

  if (visibility <= 0.005) {
    return null;
  }

  const translateY = interpolate(enterProgress, [0, 1], [16, 0]);
  const isActive = frame >= startFrame && frame <= endFrame;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: compact ? "14px 20px" : "18px 24px",
        borderRadius: 14,
        backgroundColor: "rgba(31, 37, 29, 0.94)",
        border: `1.5px solid ${isActive ? resolvedAccent : "rgba(250, 247, 232, 0.14)"}`,
        boxShadow: "0 10px 28px rgba(0, 0, 0, 0.34)",
        opacity: visibility,
        transform: `translateY(${translateY.toFixed(2)}px)`,
        fontFamily: brandTypography.families.body.stack,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0, flex: 1 }}>
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: resolvedAccent,
            boxShadow: `0 0 10px ${resolvedAccent}`,
            flexShrink: 0,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <span
            style={{
              fontSize: compact ? 21 : 23,
              fontWeight: 600,
              color: brandColors.palette.softSand.hex,
              lineHeight: 1.22,
              letterSpacing: "-0.01em",
            }}
          >
            {label}
          </span>
          {detail ? (
            <span
              style={{
                fontSize: 17,
                fontWeight: 400,
                color: brandColors.semantic.textSecondaryDark,
                lineHeight: 1.25,
              }}
            >
              {detail}
            </span>
          ) : null}
        </div>
      </div>

      {value ? (
        <div
          style={{
            fontFamily: brandTypography.families.mono.stack,
            fontSize: compact ? 23 : 26,
            fontWeight: 700,
            color: brandColors.palette.fakeBlack.hex,
            backgroundColor: resolvedAccent,
            padding: compact ? "6px 14px" : "7px 16px",
            borderRadius: 9,
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
          data-callout-index={index}
        >
          {value}
        </div>
      ) : null}
    </div>
  );
};

