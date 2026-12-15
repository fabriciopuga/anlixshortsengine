import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export interface AudioBedProps {
  /** Path inside public/ for the background ambient track */
  bedSrc?: string;
  /** Frame positions where subtle institutional transition chimes should play */
  transitionFrames?: number[];
  /** Relative bed volume [0..1] */
  volume?: number;
}

/**
 * Reusable corporate ambient audio bed + soft transition cues.
 * Guarantees a valid AAC audio track in rendered MP4 outputs.
 */
export const AudioBed: React.FC<AudioBedProps> = ({
  bedSrc = "audio/anlix-corporate-bed.wav",
  transitionFrames = [],
  volume = 0.24,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, Math.round(fps * 1.2)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - Math.round(fps * 1.6), durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <>
      <Audio src={staticFile(bedSrc)} volume={volume * Math.min(fadeIn, fadeOut)} />
      {transitionFrames.map((cueFrame, idx) => (
        <Sequence key={`cue-${idx}-${cueFrame}`} from={cueFrame} durationInFrames={24}>
          <Audio src={staticFile("audio/anlix-soft-cue.wav")} volume={0.22} />
        </Sequence>
      ))}
    </>
  );
};

