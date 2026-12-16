import React from "react";
import { Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SmartZoom } from "../../animations/smart-zoom/SmartZoom";
import { HighlightBox } from "../../animations/highlight/HighlightBox";
import { SpotlightFocus } from "../../animations/spotlight/SpotlightFocus";
import { BackgroundBlur } from "../../animations/focus-blur/BackgroundBlur";
import { TextReveal } from "../../animations/text-reveal/TextReveal";
import { SmoothTransition } from "../../transitions/SmoothTransition";
import { SectionFocus } from "../../effects/SectionFocus";
import type {
  BackgroundBlurConfig,
  CalloutItemConfig,
  ClickMarkerConfig,
  HighlightBoxConfig,
  SectionFocusItem,
  SmartZoomConfig,
  SpotlightConfig,
} from "../../types";
import brandColors from "../../../brand/colors.json";
import brandTypography from "../../../brand/typography.json";

export interface CaptureLayerConfig {
  /** Media path inside public/ (.png/.jpg or .mp4/.webm) */
  src: string;
  mediaType?: "image" | "video";
  /** Natural aspect ratio (width / height) of the capture so highlight coords map 1:1 */
  aspectRatio: number;
  /** Concise screen identifier shown only in the thin top window bar (outside the real UI) */
  screenLabel: string;
  startFrame?: number;
  endFrame?: number;
  /** Primary camera framing (used in 16:9 and as fallback for 9:16) */
  zoom: SmartZoomConfig;
  /** Optional dedicated camera framing for 9:16 vertical mobile layout */
  zoom9x16?: SmartZoomConfig;
  highlights?: HighlightBoxConfig[];
  spotlights?: SpotlightConfig[];
  blurs?: BackgroundBlurConfig[];
  sections?: SectionFocusItem[];
  clicks?: ClickMarkerConfig[];
}

export interface TutorialSceneProps {
  sceneTitle?: string;
  sceneKicker?: string;
  stepPath?: string[];
  durationFrames: number;
  captures: CaptureLayerConfig[];
  callouts?: CalloutItemConfig[];
  calloutColumns?: 1 | 2;
  groupChips?: Array<{ label: string; startFrame: number; activeUntil?: number }>;
  stageHeight?: number;
}

/**
 * High-Resolution, Zero-Overlap, Zero-Redundancy Tutorial Scene Template.
 * - Maximizes real capture resolution across full width in both 16:9 and 9:16.
 * - Never places text badges, labels, or cards over real UI fields.
 * - Eliminates duplicate side-column text so the single high-res explanation bar carries 100% focus.
 */
export const TutorialScene: React.FC<TutorialSceneProps> = ({
  stepPath = [],
  durationFrames,
  captures,
  stageHeight = 760,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isLandscape = width > height;

  const activeCapture =
    captures.find(
      (c) => frame >= (c.startFrame ?? 0) && frame < (c.endFrame ?? durationFrames + 1)
    ) ?? captures[0];

  // Full-width, high-resolution stage dimensions (zero side-column squeezing!)
  const viewportWidth = isLandscape ? 1792 : 996;
  const resolvedStageHeight = isLandscape ? 732 : stageHeight;
  const headerHeight = 46;
  const viewportHeight = resolvedStageHeight - headerHeight;

  return (
    <SmoothTransition
      durationFrames={durationFrames}
      type="crossfade"
      enterFrames={14}
      exitFrames={12}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: isLandscape ? "214px 64px 132px 64px" : "216px 42px 326px 42px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: brandTypography.families.display.stack,
        }}
      >
        {/* Full-Resolution Authentic Product Capture Stage */}
        <div
          style={{
            width: viewportWidth,
            height: resolvedStageHeight,
            borderRadius: 18,
            overflow: "hidden",
            border: "1.5px solid rgba(250, 247, 232, 0.20)",
            backgroundColor: "#141713",
            boxShadow: "0 24px 64px rgba(0, 0, 0, 0.60)",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
          }}
        >
          {/* Thin Minimal Window Header Bar (outside the product capture — single breadcrumb location) */}
          <div
            style={{
              height: headerHeight,
              padding: "0 20px",
              backgroundColor: "#1C211B",
              borderBottom: "1px solid rgba(250, 247, 232, 0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "rgba(250,247,232,0.22)" }} />
              <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "rgba(250,247,232,0.22)" }} />
              <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: brandColors.palette.adaptiveGreen.hex }} />
            </div>

            {stepPath.length > 0 ? (
              <TextReveal delay={2} duration={12} distance={6}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontFamily: brandTypography.families.mono.stack,
                    fontSize: isLandscape ? 17 : 16,
                    fontWeight: 600,
                  }}
                >
                  {stepPath.map((node, idx) => {
                    const isLast = idx === stepPath.length - 1;
                    return (
                      <React.Fragment key={`${node}-${idx}`}>
                        <span
                          style={{
                            color: isLast
                              ? brandColors.palette.lime.hex
                              : brandColors.palette.softSand.hex,
                          }}
                        >
                          {node}
                        </span>
                        {!isLast ? (
                          <span style={{ color: brandColors.palette.adaptiveGreen.hex }}>→</span>
                        ) : null}
                      </React.Fragment>
                    );
                  })}
                </div>
              </TextReveal>
            ) : (
              <span
                style={{
                  fontFamily: brandTypography.families.mono.stack,
                  fontSize: 16,
                  fontWeight: 500,
                  color: brandColors.semantic.textSecondaryDark,
                }}
              >
                {activeCapture.screenLabel}
              </span>
            )}

            <span style={{ width: 42 }} />
          </div>

          {/* Unobstructed Native Capture Viewport */}
          <div
            style={{
              flex: 1,
              position: "relative",
              overflow: "hidden",
              backgroundColor: "#141614",
            }}
          >
            {captures.map((cap, idx) => {
              const isVideo =
                (cap.mediaType ?? (/\.(mp4|webm|mov)$/i.test(cap.src) ? "video" : "image")) ===
                "video";
              const capStart = cap.startFrame ?? 0;
              const capEnd = cap.endFrame ?? durationFrames;
              const fadeIn =
                idx === 0
                  ? 1
                  : interpolate(frame, [capStart, capStart + 18], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    });
              const fadeOut =
                idx === captures.length - 1
                  ? 1
                  : interpolate(frame, [capEnd - 6, capEnd], [1, 0], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    });
              const layerOpacity = Math.min(fadeIn, fadeOut);
              if (isVideo && layerOpacity <= 0.005) return null;

              const activeZoom = !isLandscape && cap.zoom9x16 ? cap.zoom9x16 : cap.zoom;

              return (
                <div
                  key={`${cap.src}-${idx}`}
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: layerOpacity,
                    zIndex: idx + 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    pointerEvents: "none",
                  }}
                >
                  <SmartZoom
                    focus={activeZoom.focus}
                    startScale={activeZoom.startScale ?? 1.0}
                    scale={activeZoom.scale}
                    driftScale={activeZoom.driftScale ?? 0.02}
                    duration={activeZoom.duration ?? 65}
                    delay={(activeZoom.delay ?? 0) + capStart}
                    easing={activeZoom.easing ?? "easeInOut"}
                    panTo={activeZoom.panTo}
                    panStartFrame={
                      activeZoom.panStartFrame !== undefined
                        ? activeZoom.panStartFrame + capStart
                        : undefined
                    }
                    panDuration={activeZoom.panDuration ?? 75}
                    panSequence={activeZoom.panSequence?.map((step) => ({
                      ...step,
                      startFrame: step.startFrame + capStart,
                    }))}
                    sceneDurationFrames={capEnd - capStart}
                    viewportWidth={viewportWidth}
                    viewportHeight={viewportHeight}
                    contentAspectRatio={cap.aspectRatio}
                  >
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        height: "100%",
                      }}
                    >
                      {(cap.mediaType ?? (/\.(mp4|webm|mov)$/i.test(cap.src) ? "video" : "image")) === "video" ? (
                        <Sequence from={capStart} durationInFrames={Math.max(1, capEnd - capStart)} layout="none">
                          <OffthreadVideo
                            src={staticFile(cap.src)}
                            muted
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "contain",
                              display: "block",
                            }}
                          />
                        </Sequence>
                      ) : (
                        <Img
                          src={staticFile(cap.src)}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                            display: "block",
                          }}
                        />
                      )}

                      {cap.blurs?.map((b, bIdx) => (
                        <BackgroundBlur
                          key={`blur-${bIdx}`}
                          rect={b.rect}
                          blurRadius={b.blurRadius}
                          dimOpacity={b.dimOpacity}
                          startFrame={(b.startFrame ?? 0) + capStart}
                          endFrame={(b.endFrame ?? durationFrames) + capStart}
                          enterDuration={b.enterDuration}
                        />
                      ))}

                      {cap.spotlights?.map((s, sIdx) => (
                        <SpotlightFocus
                          key={`spot-${sIdx}`}
                          rect={s.rect}
                          dimOpacity={s.dimOpacity}
                          borderRadius={s.borderRadius}
                          glowColor={s.glowColor}
                          padding={s.padding}
                          showBorder={s.showBorder ?? true}
                          startFrame={(s.startFrame ?? 0) + capStart}
                          endFrame={(s.endFrame ?? durationFrames) + capStart}
                          enterDuration={s.enterDuration}
                          arrow={s.arrow}
                          arrowSize={s.arrowSize}
                        />
                      ))}

                      {cap.sections && cap.sections.length > 0 ? (
                        <SectionFocus
                          sections={cap.sections.map((sec) => ({
                            ...sec,
                            startFrame: sec.startFrame + capStart,
                            endFrame: sec.endFrame + capStart,
                          }))}
                        />
                      ) : null}

                      {cap.highlights?.map((h, hIdx) => (
                        <HighlightBox
                          key={h.id ?? `hl-${hIdx}`}
                          rect={h.rect}
                          color={h.color}
                          borderWidth={h.borderWidth ?? 4.5}
                          borderRadius={h.borderRadius ?? 8}
                          fillOpacity={0}
                          pulse={h.pulse}
                          startFrame={(h.startFrame ?? 0) + capStart}
                          endFrame={(h.endFrame ?? durationFrames) + capStart}
                          arrow={h.arrow}
                          arrowSize={h.arrowSize}
                        />
                      ))}
                    </div>
                  </SmartZoom>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SmoothTransition>
  );
};
