import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AnlixLogo } from "../../effects/AnlixLogo";
import { TextReveal } from "../../animations/text-reveal/TextReveal";
import { SmoothTransition } from "../../transitions/SmoothTransition";
import { progressForWindow } from "../../../engine/composition/motion";
import brandColors from "../../../brand/colors.json";
import brandTypography from "../../../brand/typography.json";

export interface OutroSceneProps {
  lines: string[];
  signature?: string;
  tagline?: string;
  productsLabel?: string;
  durationFrames: number;
}

/**
 * Institutional Closing Template — Universidade Anlix
 */
export const OutroScene: React.FC<OutroSceneProps> = ({
  lines,
  signature = "Universidade Anlix",
  tagline = "Automação e visibilidade para provedores de internet",
  productsLabel = "Flashman + Flashboard",
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lineWidth = progressForWindow(frame, fps, 18, 28, "easeOut");
  const bgScale = interpolate(frame, [0, durationFrames], [1.04, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SmoothTransition
      durationFrames={durationFrames}
      type="scale-soft"
      enterFrames={16}
      exitFrames={12}
      skipExit
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          backgroundColor: brandColors.palette.fakeBlack.hex,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          textAlign: "center",
          padding: "170px 72px 170px 72px",
          boxSizing: "border-box",
          fontFamily: brandTypography.families.display.stack,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -40,
            transform: `scale(${bgScale.toFixed(4)})`,
            background: `radial-gradient(ellipse at 50% 35%, rgba(42, 69, 24, 0.92) 0%, rgba(27, 46, 16, 0.5) 48%, rgba(24, 24, 24, 1) 82%)`,
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "absolute",
            inset: 44,
            borderRadius: 28,
            border: "1px solid rgba(124, 179, 22, 0.25)",
            pointerEvents: "none",
          }}
        />

        {/* Top badge */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <TextReveal delay={8} duration={16} distance={18}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(42, 69, 24, 0.72)",
                border: "1px solid rgba(124, 179, 22, 0.55)",
              }}
            >
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  backgroundColor: brandColors.palette.lime.hex,
                }}
              />
              <span
                style={{
                  fontSize: 21,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: brandColors.palette.softSand.hex,
                }}
              >
                {productsLabel}
              </span>
            </div>
          </TextReveal>
        </div>

        {/* Center main message */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            maxWidth: 900,
          }}
        >
          {lines.map((line, idx) => (
            <TextReveal key={line} delay={14 + idx * 14} duration={22} distance={34}>
              <div
                style={{
                  fontSize: 56,
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: "-0.025em",
                  color:
                    idx === 0
                      ? brandColors.palette.softSand.hex
                      : brandColors.palette.lime.hex,
                }}
              >
                {line}
              </div>
            </TextReveal>
          ))}

          <div
            style={{
              marginTop: 18,
              width: `${Math.round(lineWidth * 180)}px`,
              height: 5,
              borderRadius: 99,
              background: `linear-gradient(90deg, ${brandColors.palette.adaptiveGreen.hex}, ${brandColors.palette.lime.hex})`,
            }}
          />
        </div>

        {/* Institutional signature */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 22,
          }}
        >
          <TextReveal delay={42} duration={20} distance={22}>
            <AnlixLogo
              width={250}
              color={brandColors.palette.softSand.hex}
              accentColor={brandColors.palette.adaptiveGreen.hex}
            />
          </TextReveal>

          <TextReveal delay={52} duration={18} distance={18}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  color: brandColors.palette.softSand.hex,
                }}
              >
                {signature}
              </div>
              <div
                style={{
                  fontSize: 21,
                  fontWeight: 400,
                  color: brandColors.semantic.textSecondaryDark,
                }}
              >
                {tagline}
              </div>
            </div>
          </TextReveal>
        </div>
      </div>
    </SmoothTransition>
  );
};

