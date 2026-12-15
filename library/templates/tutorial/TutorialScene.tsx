import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SmartZoom } from "../../animations/smart-zoom/SmartZoom";
import { HighlightBox } from "../../animations/highlight/HighlightBox";
import { SpotlightFocus } from "../../animations/spotlight/SpotlightFocus";
import { BackgroundBlur } from "../../animations/focus-blur/BackgroundBlur";
import { TextReveal } from "../../animations/text-reveal/TextReveal";
import { SmoothTransition } from "../../transitions/SmoothTransition";
import { CalloutLabel } from "../../effects/CalloutLabel";
import { SectionFocus } from "../../effects/SectionFocus";
import type {
  BackgroundBlurConfig,
  CalloutItemConfig,
  HighlightBoxConfig,
  SectionFocusItem,
  SmartZoomConfig,
  SpotlightConfig,
} from "../../types";
import brandColors from "../../../brand/colors.json";
import brandTypography from "../../../brand/typography.json";

export interface CaptureLayerConfig {
  /** Image path inside public/ */
  src: string;
  /** Natural aspect ratio (width / height) of the capture so highlight coords map 1:1 */
  aspectRatio: number;
  /** Optional breadcrumb label in stage chrome */
  screenLabel: string;
  /** Optional start/end frame inside the scene if crossfading multiple captures */
  startFrame?: number;
  endFrame?: number;
  zoom: SmartZoomConfig;
  highlights?: HighlightBoxConfig[];
  spotlights?: SpotlightConfig[];
  blurs?: BackgroundBlurConfig[];
  sections?: SectionFocusItem[];
}

export interface TutorialSceneProps {
  sceneTitle: string;
  sceneKicker?: string;
  durationFrames: number;
  captures: CaptureLayerConfig[];
  callouts?: CalloutItemConfig[];
  calloutColumns?: 1 | 2;
  /** Optional clean list of pills/chips (e.g. secondary groups in Flashboard) */
  groupChips?: Array<{ label: string; startFrame: number; activeUntil?: number }>;
  stageHeight?: number;
}

/**
 * Reusable Technical Tutorial Scene Template.
 * Preserves 100% UI fidelity of the original product capture while applying modular library animations.
 */
export const TutorialScene: React.FC<TutorialSceneProps> = ({
  sceneTitle,
  sceneKicker,
  durationFrames,
  captures,
  callouts = [],
  calloutColumns = 1,
  groupChips = [],
  stageHeight = 690,
}) => {
  const frame = useCurrentFrame();

  // Determine which capture is currently dominant for the top browser chrome label
  const activeCapture =
    captures.find(
      (c) => frame >= (c.startFrame ?? 0) && frame < (c.endFrame ?? durationFrames + 1)
    ) ?? captures[0];

  return (
    <SmoothTransition
      durationFrames={durationFrames}
      type="fade-slide"
      enterFrames={14}
      exitFrames={12}
      shiftPx={18}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: "136px 56px 320px 56px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 30,
          fontFamily: brandTypography.families.display.stack,
        }}
      >
        {/* Scene Heading */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {sceneKicker ? (
            <TextReveal delay={2} duration={14} distance={14}>
              <span
                style={{
                  fontFamily: brandTypography.families.mono.stack,
                  fontSize: 19,
                  fontWeight: 600,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: brandColors.palette.lime.hex,
                }}
              >
                {sceneKicker}
              </span>
            </TextReveal>
          ) : null}

          <TextReveal delay={6} duration={16} distance={22}>
            <h2
              style={{
                margin: 0,
                fontSize: 42,
                fontWeight: 700,
                lineHeight: 1.15,
                letterSpacing: "-0.02em",
                color: brandColors.palette.softSand.hex,
              }}
            >
              {sceneTitle}
            </h2>
          </TextReveal>
        </div>

        {/* Authentic Product Capture Stage */}
        <div
          style={{
            width: "100%",
            height: stageHeight,
            borderRadius: 22,
            overflow: "hidden",
            border: "1.5px solid rgba(250, 247, 232, 0.16)",
            backgroundColor: "#141713",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
          }}
        >
          {/* Minimal Window Top Bar */}
          <div
            style={{
              height: 46,
              padding: "0 20px",
              backgroundColor: "#1E231D",
              borderBottom: "1px solid rgba(250, 247, 232, 0.09)",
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

            <span
              style={{
                fontFamily: brandTypography.families.mono.stack,
                fontSize: 17,
                fontWeight: 500,
                color: brandColors.semantic.textSecondaryDark,
                letterSpacing: "0.02em",
              }}
            >
              {activeCapture.screenLabel}
            </span>

            <span
              style={{
                fontFamily: brandTypography.families.mono.stack,
                fontSize: 15,
                fontWeight: 600,
                color: brandColors.palette.adaptiveGreen.hex,
                backgroundColor: "rgba(124, 179, 22, 0.14)",
                padding: "3px 10px",
                borderRadius: 6,
              }}
            >
              DEMO
            </span>
          </div>

          {/* Capture Viewport */}
          <div
            style={{
              flex: 1,
              position: "relative",
              overflow: "hidden",
              backgroundColor: "#121411",
            }}
          >
            {captures.map((cap, idx) => {
              const capStart = cap.startFrame ?? 0;
              const capEnd = cap.endFrame ?? durationFrames;
              const fadeIn =
                idx === 0
                  ? 1
                  : interpolate(frame, [capStart, capStart + 14], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    });
              const fadeOut =
                idx === captures.length - 1
                  ? 1
                  : interpolate(frame, [capEnd - 12, capEnd], [1, 0], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    });
              const layerOpacity = Math.min(fadeIn, fadeOut);
              if (layerOpacity <= 0.005) return null;

              return (
                <div
                  key={`${cap.src}-${idx}`}
                  style={{
                    position: "absolute",
                    inset: 0,
                    opacity: layerOpacity,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <SmartZoom
                    focus={cap.zoom.focus}
                    startScale={cap.zoom.startScale ?? 1.0}
                    scale={cap.zoom.scale}
                    driftScale={cap.zoom.driftScale ?? 0.04}
                    duration={cap.zoom.duration ?? 45}
                    delay={(cap.zoom.delay ?? 0) + capStart}
                    easing={cap.zoom.easing ?? "easeInOut"}
                    panTo={cap.zoom.panTo}
                    panStartFrame={
                      cap.zoom.panStartFrame !== undefined
                        ? cap.zoom.panStartFrame + capStart
                        : undefined
                    }
                    panDuration={cap.zoom.panDuration}
                    sceneDurationFrames={capEnd - capStart}
                    viewportWidth={968}
                    viewportHeight={stageHeight - 46}
                    contentAspectRatio={cap.aspectRatio}
                  >
                    {/* Exact content-fitted box so normalized [0..1] highlight rects match pixels 1:1 */}
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        height: "100%",
                      }}
                    >
                      <Img
                        src={staticFile(cap.src)}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "fill",
                          display: "block",
                        }}
                      />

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
                          startFrame={(s.startFrame ?? 0) + capStart}
                          endFrame={(s.endFrame ?? durationFrames) + capStart}
                          enterDuration={s.enterDuration}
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
                          borderWidth={h.borderWidth}
                          borderRadius={h.borderRadius}
                          fillOpacity={h.fillOpacity}
                          pulse={h.pulse}
                          startFrame={(h.startFrame ?? 0) + capStart}
                          endFrame={(h.endFrame ?? durationFrames) + capStart}
                          badgeText={h.badgeText}
                        />
                      ))}
                    </div>
                  </SmartZoom>
                </div>
              );
            })}
          </div>
        </div>

        {/* Callouts Area (only occupies space while at least one callout is active) */}
        {callouts.some(
          (c, i) =>
            frame >= (c.startFrame ?? 10 + i * 10) &&
            frame <= (c.endFrame ?? durationFrames)
        ) ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: calloutColumns === 2 ? "1fr 1fr" : "1fr",
              gap: 14,
              marginTop: 4,
            }}
          >
            {callouts.map((c, i) => (
              <CalloutLabel
                key={c.id ?? `${c.label}-${i}`}
                label={c.label}
                value={c.value}
                detail={c.detail}
                accentColor={c.accentColor}
                status={c.status}
                startFrame={c.startFrame ?? 10 + i * 10}
                endFrame={c.endFrame ?? durationFrames}
                index={i}
                compact={calloutColumns === 2 || callouts.length >= 4}
              />
            ))}
          </div>
        ) : null}

        {/* Secondary Groups Chip List (e.g., Scene 6 other Flashboard sections) */}
        {groupChips.some((chip) => frame >= chip.startFrame) ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 4 }}>
            {groupChips.map((chip) => {
              const appear = interpolate(frame, [chip.startFrame, chip.startFrame + 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              if (appear <= 0.01) return null;
              const isHighlighted =
                chip.activeUntil !== undefined &&
                frame >= chip.startFrame &&
                frame <= chip.activeUntil;

              return (
                <div
                  key={chip.label}
                  style={{
                    opacity: appear,
                    transform: `translateY(${((1 - appear) * 12).toFixed(1)}px)`,
                    padding: "11px 20px",
                    borderRadius: 12,
                    backgroundColor: isHighlighted
                      ? "rgba(42, 69, 24, 0.92)"
                      : "rgba(31, 37, 29, 0.90)",
                    border: `1.5px solid ${
                      isHighlighted
                        ? brandColors.palette.adaptiveGreen.hex
                        : "rgba(250, 247, 232, 0.16)"
                    }`,
                    color: brandColors.palette.softSand.hex,
                    fontSize: 21,
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      backgroundColor: isHighlighted
                        ? brandColors.palette.lime.hex
                        : brandColors.palette.adaptiveGreen.hex,
                    }}
                  />
                  {chip.label}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </SmoothTransition>
  );
};
