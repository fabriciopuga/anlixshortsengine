import React from "react";
import { useCurrentFrame } from "remotion";
import { HighlightBox } from "../animations/highlight/HighlightBox";
import { SpotlightFocus } from "../animations/spotlight/SpotlightFocus";
import type { SectionFocusItem } from "../types";
import brandColors from "../../brand/colors.json";

export interface SectionFocusProps {
  sections: SectionFocusItem[];
  dimOthers?: boolean;
  dimOpacity?: number;
}

/**
 * ANIMATION-008: Section Focus
 * Sequentially spotlights and highlights multiple UI sections/groups in a single capture.
 */
export const SectionFocus: React.FC<SectionFocusProps> = ({
  sections,
  dimOthers = true,
  dimOpacity = 0.45,
}) => {
  const frame = useCurrentFrame();

  return (
    <>
      {sections.map((section) => {
        const isVisible = frame >= section.startFrame - 2 && frame <= section.endFrame + 2;
        if (!isVisible) return null;
        const accent = section.accentColor ?? brandColors.palette.adaptiveGreen.hex;

        return (
          <React.Fragment key={section.id}>
            {dimOthers ? (
              <SpotlightFocus
                rect={section.rect}
                dimOpacity={dimOpacity}
                glowColor={accent}
                borderRadius={10}
                padding={0.004}
                startFrame={section.startFrame}
                endFrame={section.endFrame}
                enterDuration={10}
              />
            ) : (
              <HighlightBox
                rect={section.rect}
                color={accent}
                borderWidth={3}
                borderRadius={10}
                fillOpacity={0.12}
                startFrame={section.startFrame}
                endFrame={section.endFrame}
              />
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

