import React from "react";
import { TextReveal } from "../../animations/text-reveal/TextReveal";
import { SmoothTransition } from "../../transitions/SmoothTransition";
import { CalloutLabel } from "../../effects/CalloutLabel";
import brandColors from "../../../brand/colors.json";
import brandTypography from "../../../brand/typography.json";

export interface FeatureShowcaseSceneProps {
  product: string;
  headline: string;
  highlights: Array<{ label: string; detail: string; value?: string }>;
  durationFrames: number;
}

/**
 * Reusable Feature Showcase Template for Anlix product launch & overview Shorts.
 */
export const FeatureShowcaseScene: React.FC<FeatureShowcaseSceneProps> = ({
  product,
  headline,
  highlights,
  durationFrames,
}) => {
  return (
    <SmoothTransition durationFrames={durationFrames} type="fade-slide">
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: "180px 64px 320px 64px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 26,
          fontFamily: brandTypography.families.display.stack,
        }}
      >
        <TextReveal delay={4} duration={16}>
          <span
            style={{
              fontFamily: brandTypography.families.mono.stack,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: "0.12em",
              color: brandColors.palette.lime.hex,
              textTransform: "uppercase",
            }}
          >
            FUNCIONALIDADE • {product}
          </span>
        </TextReveal>

        <TextReveal delay={10} duration={18}>
          <h2
            style={{
              margin: 0,
              fontSize: 48,
              fontWeight: 700,
              lineHeight: 1.15,
              color: brandColors.palette.softSand.hex,
            }}
          >
            {headline}
          </h2>
        </TextReveal>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 10 }}>
          {highlights.map((item, i) => (
            <CalloutLabel
              key={item.label}
              label={item.label}
              detail={item.detail}
              value={item.value}
              status="good"
              startFrame={20 + i * 14}
              endFrame={durationFrames}
            />
          ))}
        </div>
      </div>
    </SmoothTransition>
  );
};

