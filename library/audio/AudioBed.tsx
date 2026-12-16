import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export interface NarrationWindow {
  startSeconds: number;
  endSeconds: number;
}

export interface AudioBedProps {
  /** Path inside public/ for the background ambient track */
  bedSrc?: string;
  /** Optional voiceover / narration track path inside public/ */
  narrationSrc?: string;
  /** Speech intervals used to automatically duck music volume during narration */
  narrationWindows?: NarrationWindow[];
  /** Frame positions where subtle institutional transition chimes should play */
  transitionFrames?: number[];
  /** Base bed volume when no narration is active [0..1] */
  volume?: number;
  /** Automatic ducked volume during spoken narration [0..1] */
  duckedVolume?: number;
  /** Relative cue volume [0..1] */
  cueVolume?: number;
}

/**
 * Reusable corporate ambient audio bed with automatic narration ducking and soft transition cues.
 * Follows ANLIX SHORTS ENGINE — AUDIO & VISUAL QUALITY STANDARD (85-95 BPM, zero clipping, voice priority).
 */
export const AudioBed: React.FC<AudioBedProps> = ({
  bedSrc = "audio/anlix-official-background.mp3",
  narrationSrc,
  narrationWindows = [],
  transitionFrames = [],
  volume = 0.32,
  duckedVolume = 0.11,
  cueVolume = 0.18,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const currentSec = frame / fps;

  const fadeIn = interpolate(frame, [0, Math.round(fps * 1.1)], [0, 1], {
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

  // Smooth automatic ducking envelope (250ms attack, 420ms release) during spoken narration
  let duckFactor = 0;
  if (narrationSrc || narrationWindows.length > 0) {
    const attackSec = 0.25;
    const releaseSec = 0.42;
    for (const win of narrationWindows) {
      if (currentSec >= win.startSeconds - attackSec && currentSec <= win.endSeconds + releaseSec) {
        const rampIn = interpolate(
          currentSec,
          [win.startSeconds - attackSec, win.startSeconds],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        const rampOut = interpolate(
          currentSec,
          [win.endSeconds, win.endSeconds + releaseSec],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        duckFactor = Math.max(duckFactor, Math.min(rampIn, rampOut));
      }
    }
    // If a narration audio file is provided without explicit windows, keep constant voice-safe ducking
    if (narrationSrc && narrationWindows.length === 0) {
      duckFactor = 1;
    }
  }

  const effectiveBaseVolume = volume + (duckedVolume - volume) * duckFactor;

  return (
    <>
      <Audio
        src={staticFile(bedSrc)}
        volume={Math.max(0, Math.min(1, effectiveBaseVolume * Math.min(fadeIn, fadeOut)))}
      />

      {narrationSrc ? <Audio src={staticFile(narrationSrc)} volume={0.95} /> : null}

      {transitionFrames.map((cueFrame, idx) => (
        <Sequence key={`cue-${idx}-${cueFrame}`} from={cueFrame} durationInFrames={22}>
          <Audio src={staticFile("audio/anlix-soft-cue.wav")} volume={cueVolume} />
        </Sequence>
      ))}
    </>
  );
};
