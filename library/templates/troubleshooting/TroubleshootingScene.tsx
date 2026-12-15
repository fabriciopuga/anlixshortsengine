import React from "react";
import { TextReveal } from "../../animations/text-reveal/TextReveal";
import { SmoothTransition } from "../../transitions/SmoothTransition";
import { CalloutLabel } from "../../effects/CalloutLabel";
import brandColors from "../../../brand/colors.json";
import brandTypography from "../../../brand/typography.json";

export interface TroubleshootingSceneProps {
  symptom: string;
  cause: string;
  resolution: string;
  product: string;
  durationFrames: number;
}

/**
 * Reusable Troubleshooting Template for ISP operational problem-solving Shorts.
 */
export const TroubleshootingScene: React.FC<TroubleshootingSceneProps> = ({
  symptom,
  cause,
  resolution,
  product,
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
          gap: 28,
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
              color: brandColors.palette.pulseOrange.hex,
              textTransform: "uppercase",
            }}
          >
            DIAGNÓSTICO RÁPIDO • {product}
          </span>
        </TextReveal>

        <CalloutLabel
          label="Sintoma observado"
          detail={symptom}
          status="bad"
          startFrame={10}
          endFrame={durationFrames}
        />
        <CalloutLabel
          label="Causa operacional"
          detail={cause}
          status="medium"
          startFrame={26}
          endFrame={durationFrames}
        />
        <CalloutLabel
          label="Ação recomendada"
          detail={resolution}
          status="good"
          startFrame={42}
          endFrame={durationFrames}
        />
      </div>
    </SmoothTransition>
  );
};

