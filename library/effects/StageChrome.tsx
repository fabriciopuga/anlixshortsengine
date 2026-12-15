import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { AnlixLogo } from "./AnlixLogo";
import brandColors from "../../brand/colors.json";
import brandTypography from "../../brand/typography.json";

export interface StageChromeProps {
  productLabel: string;
  stepTag?: string;
  stepIndex?: number;
  totalSteps?: number;
  showHeader?: boolean;
}

/**
 * Persistent subtle institutional frame: top brand/product bar + thin global progress bar.
 */
export const StageChrome: React.FC<StageChromeProps> = ({
  productLabel,
  stepTag,
  stepIndex,
  totalSteps,
  showHeader = true,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const globalProgress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));

  return (
    <>
      {/* Subtle ambient background architectural grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(circle at 18% 12%, rgba(42, 69, 24, 0.42) 0%, rgba(24, 24, 24, 0) 52%), radial-gradient(circle at 86% 88%, rgba(124, 179, 22, 0.14) 0%, rgba(24, 24, 24, 0) 45%)",
          pointerEvents: "none",
        }}
      />

      {showHeader ? (
        <div
          style={{
            position: "absolute",
            top: 54,
            left: 56,
            right: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 40,
            fontFamily: brandTypography.families.body.stack,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <AnlixLogo width={114} color={brandColors.palette.softSand.hex} accentColor={brandColors.palette.adaptiveGreen.hex} />
            <div style={{ width: 1.5, height: 24, backgroundColor: "rgba(250, 247, 232, 0.22)" }} />
            <span
              style={{
                fontSize: 19,
                fontWeight: 600,
                color: brandColors.palette.lime.hex,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {productLabel}
            </span>
          </div>

          {stepTag ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                backgroundColor: "rgba(42, 69, 24, 0.65)",
                border: "1px solid rgba(124, 179, 22, 0.4)",
                borderRadius: 999,
                padding: "8px 18px",
              }}
            >
              {stepIndex && totalSteps ? (
                <span
                  style={{
                    fontFamily: brandTypography.families.mono.stack,
                    fontSize: 17,
                    fontWeight: 700,
                    color: brandColors.palette.adaptiveGreen.hex,
                  }}
                >
                  {String(stepIndex).padStart(2, "0")}/{String(totalSteps).padStart(2, "0")}
                </span>
              ) : null}
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: brandColors.palette.softSand.hex,
                }}
              >
                {stepTag}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Minimal top progress indicator */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          backgroundColor: "rgba(250, 247, 232, 0.08)",
          zIndex: 50,
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${(globalProgress * 100).toFixed(3)}%`,
            background: `linear-gradient(90deg, ${brandColors.palette.adaptiveGreen.hex}, ${brandColors.palette.lime.hex})`,
          }}
        />
      </div>
    </>
  );
};

