import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { progressForWindow } from "../../../engine/composition/motion";
import type { EasingName, NormalizedPoint, SmartZoomPanStep } from "../../types";

export interface SmartZoomProps {
  children: React.ReactNode;
  focus: NormalizedPoint;
  startScale?: number;
  scale?: number;
  /** Subtle continuous drift added over the full scene so captures never look frozen */
  driftScale?: number;
  duration?: number;
  delay?: number;
  easing?: EasingName;
  /** Optional secondary focus point for smooth camera pan across a capture */
  panTo?: NormalizedPoint;
  panStartFrame?: number;
  panDuration?: number;
  /** Optional multi-step camera pan waypoints */
  panSequence?: SmartZoomPanStep[];
  /** Total scene frames used to compute subtle drift */
  sceneDurationFrames?: number;
  /** Viewport dimensions in px (used for exact camera framing & edge clamping) */
  viewportWidth?: number;
  viewportHeight?: number;
  /** Natural aspect ratio (width/height) of the content inside SmartZoom */
  contentAspectRatio?: number;
  style?: React.CSSProperties;
}

/**
 * ANIMATION-001: Smart Zoom
 * Precision digital camera zoom & pan anchored to normalized content coordinates [0..1],
 * with automatic edge clamping so zoomed captures fill the viewport cleanly.
 */
export const SmartZoom: React.FC<SmartZoomProps> = ({
  children,
  focus,
  startScale = 1.0,
  scale = 1.5,
  driftScale = 0.04,
  duration = 45,
  delay = 0,
  easing = "easeInOut",
  panTo,
  panStartFrame = 90,
  panDuration = 55,
  panSequence,
  sceneDurationFrames = 240,
  viewportWidth = 968,
  viewportHeight = 560,
  contentAspectRatio,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const zoomProgress = progressForWindow(frame, fps, delay, duration, easing);
  const driftProgress = interpolate(frame, [0, Math.max(1, sceneDurationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const currentScale = startScale + (scale - startScale) * zoomProgress + driftScale * driftProgress;

  let focusX = focus.x;
  let focusY = focus.y;

  if (panSequence && panSequence.length > 0) {
    for (const step of panSequence) {
      const p = progressForWindow(frame, fps, step.startFrame, step.duration ?? 45, "easeInOut");
      focusX = focusX + (step.to.x - focusX) * p;
      focusY = focusY + (step.to.y - focusY) * p;
    }
  } else if (panTo) {
    const panProgress = progressForWindow(frame, fps, panStartFrame, panDuration, "easeInOut");
    focusX = focus.x + (panTo.x - focus.x) * panProgress;
    focusY = focus.y + (panTo.y - focus.y) * panProgress;
  }

  // Exact fitted content dimensions inside the viewport at scale=1.0
  const aspect = contentAspectRatio ?? viewportWidth / viewportHeight;
  let contentW = viewportWidth;
  let contentH = viewportWidth / aspect;
  if (contentH > viewportHeight) {
    contentH = viewportHeight;
    contentW = viewportHeight * aspect;
  }

  // Bring normalized content point (focusX, focusY) smoothly toward viewport center
  const rawTx = -currentScale * (focusX - 0.5) * contentW * zoomProgress;
  const rawTy = -currentScale * (focusY - 0.5) * contentH * zoomProgress;

  // Clamp so zoomed edges do not pull away from viewport bounds unnecessarily
  const maxTx = Math.max(0, (currentScale * contentW - viewportWidth) / 2);
  const maxTy = Math.max(0, (currentScale * contentH - viewportHeight) / 2);

  const tx = Math.max(-maxTx, Math.min(maxTx, rawTx));
  const ty = Math.max(-maxTy, Math.min(maxTy, rawTy));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <div
        style={{
          width: contentW,
          height: contentH,
          position: "relative",
          flexShrink: 0,
          transformOrigin: "50% 50%",
          transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${currentScale.toFixed(4)})`,
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
};
