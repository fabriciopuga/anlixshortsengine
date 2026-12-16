import type {
  CalloutItemConfig,
  SubtitleCue,
} from "../../library/types";
import type { CaptureLayerConfig } from "../../library/templates/tutorial/TutorialScene";

export interface IntroSceneData {
  id: string;
  type: "intro";
  startSeconds: number;
  endSeconds: number;
  /** Optional direct question/hook shown immediately below the official Chameleon + anlix logo */
  title?: string;
}

export interface TutorialSceneData {
  id: string;
  type: "tutorial";
  startSeconds: number;
  endSeconds: number;
  productLabel: string;
  stepTag: string;
  stepIndex: number;
  totalSteps: number;
  stepPath?: string[];
  sceneKicker?: string;
  sceneTitle: string;
  captures: CaptureLayerConfig[];
  callouts?: CalloutItemConfig[];
  calloutColumns?: 1 | 2;
  groupChips?: Array<{ label: string; startFrame: number; activeUntil?: number }>;
  stageHeight?: number;
}

export interface TroubleshootingSceneData {
  id: string;
  type: "troubleshooting";
  startSeconds: number;
  endSeconds: number;
  productLabel: string;
  stepTag?: string;
  symptom: string;
  cause: string;
  resolution: string;
}

export interface FeatureSceneData {
  id: string;
  type: "feature";
  startSeconds: number;
  endSeconds: number;
  productLabel: string;
  stepTag?: string;
  headline: string;
  highlights: Array<{ label: string; detail: string; value?: string }>;
}

export interface OutroSceneData {
  id: string;
  type: "outro";
  startSeconds: number;
  endSeconds: number;
  lines: string[];
  productsLabel?: string;
}

export type SceneDefinition =
  | IntroSceneData
  | TutorialSceneData
  | TroubleshootingSceneData
  | FeatureSceneData
  | OutroSceneData;

export interface TimelineConfig {
  projectId: string;
  fps: number;
  width: number;
  height: number;
  durationSeconds: number;
  audio?: {
    bedSrc?: string;
    narrationSrc?: string;
    narrationWindows?: Array<{ startSeconds: number; endSeconds: number }>;
    volume?: number;
    duckedVolume?: number;
    cueVolume?: number;
    enableTransitionCues?: boolean;
  };
  scenes: SceneDefinition[];
}

export interface ProjectSubtitleFile {
  projectId: string;
  language: string;
  cues: SubtitleCue[];
}

export type ShortCompositionProps = {
  timeline: TimelineConfig;
  subtitles: SubtitleCue[];
};
