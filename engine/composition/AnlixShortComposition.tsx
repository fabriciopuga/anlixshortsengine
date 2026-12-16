import React, { useEffect } from "react";
import { AbsoluteFill, Sequence, prefetch, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";
import {
  AudioBed,
  FeatureShowcaseScene,
  IntroScene,
  OutroScene,
  StageChrome,
  SubtitleOverlay,
  TroubleshootingScene,
  TutorialScene,
} from "../../library";
import type { SceneDefinition, ShortCompositionProps } from "../timeline/schema";
import brandColors from "../../brand/colors.json";

// Load approved institutional fallback fonts (DM Sans + JetBrains Mono) deterministically
loadDMSans("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});
loadJetBrainsMono("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

/**
 * Core data-driven composition engine for Universidade Anlix Shorts.
 */
export const AnlixShortComposition: React.FC<ShortCompositionProps> = ({
  timeline,
  subtitles,
}) => {
  const frame = useCurrentFrame();
  const fps = timeline.fps;
  const currentSeconds = frame / fps;

  const activeScene =
    timeline.scenes.find(
      (s) => currentSeconds >= s.startSeconds && currentSeconds < s.endSeconds
    ) ?? timeline.scenes[timeline.scenes.length - 1];

  const showHeader =
    activeScene.type !== "intro" && activeScene.type !== "outro";

  const productLabel =
    "productLabel" in activeScene ? activeScene.productLabel : "Anlix";
  const stepTag = "stepTag" in activeScene ? activeScene.stepTag : undefined;
  const stepIndex =
    activeScene.type === "tutorial" ? activeScene.stepIndex : undefined;
  const totalSteps =
    activeScene.type === "tutorial" ? activeScene.totalSteps : undefined;

  const transitionFrames =
    timeline.audio?.enableTransitionCues !== false
      ? timeline.scenes
          .slice(1)
          .map((s) => Math.round(s.startSeconds * fps))
      : [];

  // Preload all scene captures & audio beds upfront so live Remotion Studio playback never hits black decode frames
  useEffect(() => {
    const urls = new Set<string>();
    urls.add(timeline.audio?.bedSrc ?? "audio/anlix-official-background.mp3");
    if (timeline.audio?.narrationSrc) urls.add(timeline.audio.narrationSrc);
    for (const s of timeline.scenes) {
      if (s.type === "tutorial") {
        for (const cap of s.captures) {
          urls.add(cap.src);
        }
      }
    }
    const handles = Array.from(urls).map((u) => prefetch(staticFile(u)));
    return () => {
      for (const h of handles) {
        h.free();
      }
    };
  }, [timeline]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: brandColors.palette.fakeBlack.hex,
        overflow: "hidden",
      }}
    >
      <StageChrome
        productLabel={productLabel}
        stepTag={stepTag}
        stepIndex={stepIndex}
        totalSteps={totalSteps}
        showHeader={showHeader}
      />

      {timeline.scenes.map((scene) => {
        const from = Math.round(scene.startSeconds * fps);
        const durationInFrames = Math.max(
          1,
          Math.round((scene.endSeconds - scene.startSeconds) * fps)
        );

        return (
          <Sequence
            key={scene.id}
            name={scene.id}
            from={from}
            durationInFrames={durationInFrames}
          >
            {renderScene(scene, durationInFrames)}
          </Sequence>
        );
      })}

      <SubtitleOverlay cues={subtitles} bottomOffset={150} />

      <AudioBed
        bedSrc={timeline.audio?.bedSrc ?? "audio/anlix-official-background.mp3"}
        narrationSrc={timeline.audio?.narrationSrc}
        narrationWindows={timeline.audio?.narrationWindows}
        volume={timeline.audio?.volume ?? 0.32}
        duckedVolume={timeline.audio?.duckedVolume ?? 0.11}
        cueVolume={timeline.audio?.cueVolume ?? 0.18}
        transitionFrames={transitionFrames}
      />
    </AbsoluteFill>
  );
};

function renderScene(scene: SceneDefinition, durationFrames: number): React.ReactNode {
  switch (scene.type) {
    case "intro":
      return <IntroScene durationFrames={durationFrames} title={scene.title} />;
    case "tutorial":
      return (
        <TutorialScene
          sceneTitle={scene.sceneTitle}
          sceneKicker={scene.sceneKicker}
          stepPath={scene.stepPath}
          durationFrames={durationFrames}
          captures={scene.captures}
          callouts={scene.callouts}
          calloutColumns={scene.calloutColumns}
          groupChips={scene.groupChips}
          stageHeight={scene.stageHeight}
        />
      );
    case "troubleshooting":
      return (
        <TroubleshootingScene
          symptom={scene.symptom}
          cause={scene.cause}
          resolution={scene.resolution}
          product={scene.productLabel}
          durationFrames={durationFrames}
        />
      );
    case "feature":
      return (
        <FeatureShowcaseScene
          product={scene.productLabel}
          headline={scene.headline}
          highlights={scene.highlights}
          durationFrames={durationFrames}
        />
      );
    case "outro":
      return (
        <OutroScene
          lines={scene.lines}
          productsLabel={scene.productsLabel}
          durationFrames={durationFrames}
        />
      );
  }
}

