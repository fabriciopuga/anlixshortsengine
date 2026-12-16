import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import brandColors from "../../brand/colors.json";
import brandTypography from "../../brand/typography.json";

export interface StageChromeProps {
  productLabel?: string;
  stepTag?: string;
  stepIndex?: number;
  totalSteps?: number;
  showHeader?: boolean;
}

/**
 * Official Anlix Template Background & Minimal Step Chrome.
 * Uses the official Anlix dot-matrix template background (with top-left 'anlix | INTELIGÊNCIA QUE ACELERA FUTUROS'
 * on content scenes) without ever duplicating the Anlix logo.
 */
export const StageChrome: React.FC<StageChromeProps> = ({
  stepTag,
  stepIndex,
  totalSteps,
  showHeader = true,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const isLandscape = width > height;
  const globalProgress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));

  const bgSrc = showHeader
    ? isLandscape
      ? "brand/anlix-template-bg-16x9.png"
      : "brand/anlix-template-bg-9x16.png"
    : isLandscape
      ? "brand/anlix-template-bg-clean-16x9.png"
      : "brand/anlix-template-bg-clean-9x16.png";

  return (
    <>
      {/* Official Anlix Template Background (mandatory across all Shorts/videos) */}
      <Img
        src={staticFile(bgSrc)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          pointerEvents: "none",
        }}
      />

      {/* Non-redundant step counter aligned top-right opposite the official top-left Anlix lockup */}
      {showHeader && (stepIndex || stepTag) ? (
        <div
          style={{
            position: "absolute",
            top: isLandscape ? 114 : 92,
            right: isLandscape ? 72 : 48,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            zIndex: 40,
            fontFamily: brandTypography.families.mono.stack,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              backgroundColor: "rgba(26, 36, 20, 0.85)",
              border: "1px solid rgba(124, 179, 22, 0.50)",
              borderRadius: 999,
              padding: "8px 18px",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.35)",
            }}
          >
            {stepIndex && totalSteps ? (
              <>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    color: brandColors.semantic.textSecondaryDark,
                  }}
                >
                  ETAPA
                </span>
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: 700,
                    color: brandColors.palette.lime.hex,
                  }}
                >
                  {String(stepIndex).padStart(2, "0")}/{String(totalSteps).padStart(2, "0")}
                </span>
              </>
            ) : (
              <span
                style={{
                  fontSize: 17,
                  fontWeight: 600,
                  color: brandColors.palette.softSand.hex,
                }}
              >
                {stepTag}
              </span>
            )}
          </div>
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
