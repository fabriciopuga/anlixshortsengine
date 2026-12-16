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

const short001LandscapeProps: ShortCompositionProps = {
  timeline: {
    ...(timeline001 as unknown as TimelineConfig),
    width: 1920,
    height: 1080,
  },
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
        width={1080}
        height={1920}
        defaultProps={short001Props}
      />
      <Composition
        id="Short001FlashmanQuality16x9"
        component={AnlixShortComposition}
        durationInFrames={duration001Frames}
        fps={short001LandscapeProps.timeline.fps}
        width={1920}
        height={1080}
        defaultProps={short001LandscapeProps}
      />
    </>
  );
};
