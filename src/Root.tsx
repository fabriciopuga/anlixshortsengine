import React from "react";
import { Composition } from "remotion";
import { AnlixShortComposition } from "../engine/composition/AnlixShortComposition";
import type { ShortCompositionProps, TimelineConfig } from "../engine/timeline/schema";
import type { SubtitleCue } from "../library/types";
import timeline001 from "../projects/001-flashman-quality-configuration/timeline/timeline.json";
import subtitles001 from "../projects/001-flashman-quality-configuration/subtitles/subtitles.json";

const short001Props: ShortCompositionProps = {
  timeline: timeline001 as unknown as TimelineConfig,
  subtitles: subtitles001.cues as SubtitleCue[],
};

export const RemotionRoot: React.FC = () => {
  const duration001Frames = Math.round(
    short001Props.timeline.durationSeconds * short001Props.timeline.fps
  );

  return (
    <>
      <Composition
        id="Short001FlashmanQuality"
        component={AnlixShortComposition}
        durationInFrames={duration001Frames}
        fps={short001Props.timeline.fps}
        width={short001Props.timeline.width}
        height={short001Props.timeline.height}
        defaultProps={short001Props}
      />
    </>
  );
};

