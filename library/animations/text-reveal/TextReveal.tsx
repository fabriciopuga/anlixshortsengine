import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { progressForWindow } from "../../../engine/composition/motion";

export interface TextRevealProps {
  children: React.ReactNode;
  variant?: "mask-up" | "fade-slide";
  delay?: number;
  duration?: number;
  distance?: number;
  style?: React.CSSProperties;
}

/**
 * ANIMATION-004: Text Reveal
 * Minimalist editorial typography reveal with masked vertical motion.
 */
export const TextReveal: React.FC<TextRevealProps> = ({
  children,
  variant = "mask-up",
  delay = 0,
  duration = 18,
  distance = 28,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = progressForWindow(frame, fps, delay, duration, "easeOut");
  const translateY = interpolate(progress, [0, 1], [distance, 0]);
  const opacity = interpolate(progress, [0, 0.7, 1], [0, 0.95, 1]);

  if (variant === "mask-up") {
    return (
      <div style={{ overflow: "hidden", ...style }}>
        <div
          style={{
            transform: `translateY(${translateY.toFixed(2)}px)`,
            opacity,
          }}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        transform: `translateY(${translateY.toFixed(2)}px)`,
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

