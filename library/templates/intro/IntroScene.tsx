import React from "react";
import { useVideoConfig } from "remotion";
import { AnlixLogo } from "../../effects/AnlixLogo";
import { TextReveal } from "../../animations/text-reveal/TextReveal";
import { SmoothTransition } from "../../transitions/SmoothTransition";
import brandColors from "../../../brand/colors.json";
import brandTypography from "../../../brand/typography.json";

export interface IntroSceneProps {
  durationFrames: number;
  /** Concise opening question/hook rendered directly below the single Chameleon + 'anlix' logo */
  title?: string;
}

/**
 * Official Opening Cover Template — ANLIX
 * Renders over the official Anlix dot-matrix background and displays EXCLUSIVELY
 * the Chameleon Icon + 'anlix' wordmark ONE SINGLE TIME, with an optional opening
 * topic question directly below (zero duplicated brand name, zero institutional slogans).
 */
export const IntroScene: React.FC<IntroSceneProps> = ({ durationFrames, title }) => {
  const { width, height } = useVideoConfig();
  const isLandscape = width > height;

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
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: isLandscape ? "0 180px" : "0 72px",
          gap: isLandscape ? 40 : 44,
          boxSizing: "border-box",
        }}
      >
        {/* Subtle Canopy Green center glow framing the single Anlix logo + wordmark */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 50% 48%, rgba(42, 69, 24, 0.46) 0%, rgba(19, 20, 24, 0) 60%)",
            pointerEvents: "none",
          }}
        />

        {/* Single Chameleon + 'anlix' lockup — never repeated */}
        <div style={{ position: "relative", zIndex: 2 }}>
          <TextReveal delay={4} duration={20} distance={20}>
            <AnlixLogo
              width={isLandscape ? 450 : 390}
              color={brandColors.palette.softSand.hex}
              accentColor={brandColors.palette.adaptiveGreen.hex}
            />
          </TextReveal>
        </div>

        {/* Direct opening question positioned right below the official logo + name */}
        {title ? (
          <div
            style={{
              position: "relative",
              zIndex: 2,
              maxWidth: isLandscape ? 1160 : 880,
              textAlign: "center",
            }}
          >
            <TextReveal delay={14} duration={20} distance={18}>
              <h1
                style={{
                  margin: 0,
                  fontFamily: brandTypography.families.display.stack,
                  fontSize: isLandscape ? 48 : 46,
                  fontWeight: 700,
                  lineHeight: 1.24,
                  letterSpacing: "-0.02em",
                  color: brandColors.palette.softSand.hex,
                }}
              >
                {renderQuestionEmphasis(title)}
              </h1>
            </TextReveal>
          </div>
        ) : null}
      </div>
    </SmoothTransition>
  );
};

function renderQuestionEmphasis(title: string): React.ReactNode {
  const target = "Qualidade do ACS";
  const idx = title.toLowerCase().indexOf(target.toLowerCase());
  if (idx === -1) return title;
  const before = title.slice(0, idx);
  const match = title.slice(idx, idx + target.length);
  const after = title.slice(idx + target.length);
  return (
    <>
      {before}
      <span style={{ color: brandColors.palette.lime.hex }}>{match}</span>
      {after}
    </>
  );
}
