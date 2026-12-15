import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AnlixLogo } from "../../effects/AnlixLogo";
import { TextReveal } from "../../animations/text-reveal/TextReveal";
import { SmoothTransition } from "../../transitions/SmoothTransition";
import { progressForWindow } from "../../../engine/composition/motion";
import brandColors from "../../../brand/colors.json";
import brandTypography from "../../../brand/typography.json";

export interface IntroSceneProps {
  title: string;
  subtitle: string;
  eyebrow?: string;
  category?: string;
  durationFrames: number;
}

/**
 * Institutional Opening Template — Universidade Anlix
 */
export const IntroScene: React.FC<IntroSceneProps> = ({
  title,
  subtitle,
  eyebrow = "UNIVERSIDADE ANLIX",
  category = "Tutorial Técnico",
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barProgress = progressForWindow(frame, fps, 14, 24, "easeOut");
  const bgScale = interpolate(frame, [0, durationFrames], [1.0, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SmoothTransition
      durationFrames={durationFrames}
      type="scale-soft"
      enterFrames={12}
      exitFrames={14}
      skipEnter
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
          padding: "130px 72px 210px 72px",
          boxSizing: "border-box",
          fontFamily: brandTypography.families.display.stack,
        }}
      >
        {/* Subtle institutional Canopy Green radial ambient layer */}
        <div
          style={{
            position: "absolute",
            inset: -40,
            transform: `scale(${bgScale.toFixed(4)})`,
            background: `radial-gradient(ellipse at 25% 20%, rgba(42, 69, 24, 0.88) 0%, rgba(27, 46, 16, 0.45) 45%, rgba(24, 24, 24, 1) 80%)`,
            pointerEvents: "none",
          }}
        />

        {/* Subtle geometric hairline frame */}
        <div
          style={{
            position: "absolute",
            inset: 44,
            borderRadius: 28,
            border: "1px solid rgba(250, 247, 232, 0.10)",
            pointerEvents: "none",
          }}
        />

        {/* Top institutional header */}
        <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: 28 }}>
          <TextReveal delay={4} duration={16} distance={20}>
            <AnlixLogo
              width={215}
              color={brandColors.palette.softSand.hex}
              accentColor={brandColors.palette.adaptiveGreen.hex}
            />
          </TextReveal>

          <TextReveal delay={10} duration={16} distance={18}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
              <span
                style={{
                  display: "inline-block",
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  backgroundColor: brandColors.palette.adaptiveGreen.hex,
                }}
              />
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 600,
                  letterSpacing: "0.14em",
                  color: brandColors.palette.lime.hex,
                  textTransform: "uppercase",
                }}
              >
                {eyebrow}
              </span>
              <span style={{ color: "rgba(250, 247, 232, 0.35)", fontSize: 22 }}>•</span>
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 500,
                  color: brandColors.semantic.textSecondaryDark,
                }}
              >
                {category}
              </span>
            </div>
          </TextReveal>
        </div>

        {/* Center hero title block */}
        <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: 34 }}>
          <div
            style={{
              width: `${Math.round(barProgress * 116)}px`,
              height: 6,
              borderRadius: 99,
              background: `linear-gradient(90deg, ${brandColors.palette.adaptiveGreen.hex}, ${brandColors.palette.lime.hex})`,
            }}
          />

          <TextReveal delay={14} duration={22} distance={42}>
            <h1
              style={{
                margin: 0,
                fontSize: 66,
                fontWeight: 700,
                lineHeight: 1.09,
                letterSpacing: "-0.028em",
                color: brandColors.palette.softSand.hex,
              }}
            >
              {title}
            </h1>
          </TextReveal>

          <TextReveal delay={26} duration={18} distance={24}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 14,
                backgroundColor: "rgba(42, 69, 24, 0.78)",
                border: "1.5px solid rgba(124, 179, 22, 0.65)",
                borderRadius: 14,
                padding: "16px 26px",
              }}
            >
              <span
                style={{
                  fontFamily: brandTypography.families.mono.stack,
                  fontSize: 18,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  color: brandColors.palette.lime.hex,
                  textTransform: "uppercase",
                }}
              >
                PRODUTOS
              </span>
              <span style={{ width: 1.5, height: 22, backgroundColor: "rgba(250, 247, 232, 0.25)" }} />
              <span
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  color: brandColors.palette.softSand.hex,
                  letterSpacing: "-0.01em",
                }}
              >
                {subtitle}
              </span>
            </div>
          </TextReveal>
        </div>

        {/* Bottom subtle guidance */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <TextReveal delay={38} duration={18} distance={16}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                color: brandColors.semantic.textMutedDark,
                fontSize: 22,
                fontWeight: 500,
              }}
            >
              <span>Guia prático para operação de provedores</span>
            </div>
          </TextReveal>
        </div>
      </div>
    </SmoothTransition>
  );
};

