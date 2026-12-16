export type EasingName = "easeInOut" | "easeOut" | "easeIn" | "linear" | "spring";

export type ArrowDirection =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export interface NormalizedPoint {
  /** Horizontal normalized coordinate in [0..1] */
  x: number;
  /** Vertical normalized coordinate in [0..1] */
  y: number;
}

export interface NormalizedRect {
  /** Left normalized coordinate in [0..1] */
  x: number;
  /** Top normalized coordinate in [0..1] */
  y: number;
  /** Width normalized in [0..1] */
  width: number;
  /** Height normalized in [0..1] */
  height: number;
}

export interface SmartZoomPanStep {
  to: NormalizedPoint;
  startFrame: number;
  duration?: number;
}

export interface SmartZoomConfig {
  animation?: "smart-zoom";
  duration?: number;
  delay?: number;
  startScale?: number;
  scale: number;
  driftScale?: number;
  easing?: EasingName;
  focus: NormalizedPoint;
  panTo?: NormalizedPoint;
  panStartFrame?: number;
  panDuration?: number;
  panSequence?: SmartZoomPanStep[];
}

export interface HighlightBoxConfig {
  id?: string;
  animation?: "highlight-box";
  rect: NormalizedRect;
  color?: string;
  borderWidth?: number;
  borderRadius?: number;
  fillOpacity?: number;
  pulse?: boolean;
  startFrame?: number;
  endFrame?: number;
  badgeText?: string;
  arrow?: ArrowDirection;
  arrowSize?: number;
}

export interface SpotlightConfig {
  animation?: "spotlight-focus";
  rect: NormalizedRect;
  dimOpacity?: number;
  borderRadius?: number;
  glowColor?: string;
  padding?: number;
  showBorder?: boolean;
  startFrame?: number;
  endFrame?: number;
  enterDuration?: number;
  arrow?: ArrowDirection;
  arrowSize?: number;
}

export interface BackgroundBlurConfig {
  animation?: "background-blur";
  rect: NormalizedRect;
  blurRadius?: number;
  dimOpacity?: number;
  borderRadius?: number;
  startFrame?: number;
  endFrame?: number;
  enterDuration?: number;
}

export interface CalloutItemConfig {
  id?: string;
  label: string;
  value?: string;
  detail?: string;
  accentColor?: string;
  status?: "good" | "medium" | "bad" | "neutral";
  startFrame?: number;
  endFrame?: number;
  /** Optional anchor coordinate on capture [0..1] */
  anchor?: NormalizedPoint;
}

export interface SectionFocusItem {
  id: string;
  title: string;
  subtitle?: string;
  rect: NormalizedRect;
  startFrame: number;
  endFrame: number;
  accentColor?: string;
}

export interface ClickMarkerConfig {
  id?: string;
  /** Normalized click coordinate [0..1] on the video/capture */
  x: number;
  y: number;
  /** Frame (relative to capture start) when the real click occurs */
  frame: number;
  /** How long the click badge & marker remain visible (default 52 frames) */
  durationFrames?: number;
  /** Concise explanation badge next to the click point */
  label?: string;
  color?: string;
}

export interface SubtitleCue {
  id: string;
  startSeconds: number;
  endSeconds: number;
  text: string;
  emphasis?: string;
}

