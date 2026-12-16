#!/usr/bin/env node
/**
 * ANLIX SHORTS ENGINE — Render Runner
 * Renders any project defined by projects/<id>/project.json into 9:16 (1080x1920)
 * or 16:9 (1920x1080) H.264/AAC MP4.
 * Supports --preview and --format=16x9 flags.
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

const args = process.argv.slice(2);
const projectArg = args.find((a) => !a.startsWith("--"));
const isPreview = args.includes("--preview");
const formatArg = args.find((a) => a.startsWith("--format="))?.split("=")[1] ?? "9x16";
const isLandscape = formatArg === "16x9" || formatArg === "16:9";

if (!projectArg) {
  console.error(
    "Uso: node engine/rendering/render-project.mjs <projects/.../project.json> [--preview] [--format=9x16|16x9]"
  );
  process.exit(1);
}

const projectPath = path.resolve(REPO_ROOT, projectArg);
const projectDir = path.dirname(projectPath);
const project = JSON.parse(fs.readFileSync(projectPath, "utf8"));

const outputDir = path.join(projectDir, "output");
fs.mkdirSync(outputDir, { recursive: true });

const compositionId = isLandscape
  ? `${project.compositionId}16x9`
  : project.compositionId;

const baseName = project.outputBasename ?? project.id;
const formatSuffix = isLandscape ? "-16x9" : "";
const previewSuffix = isPreview ? "-preview" : "";
const outputFileName = `${baseName}${formatSuffix}${previewSuffix}.mp4`;
const outputPath = path.join(outputDir, outputFileName);

const remotionBin = path.join(REPO_ROOT, "node_modules", ".bin", "remotion");
const chromePath = "/usr/bin/google-chrome";

const cmdArgs = [
  "render",
  "src/index.ts",
  compositionId,
  outputPath,
  "--image-format=png",
  "--codec=h264",
  "--audio-codec=aac",
  "--audio-bitrate=192k",
  "--enforce-audio-track",
  "--pixel-format=yuv420p",
  "--overwrite",
];

if (isPreview) {
  cmdArgs.push("--scale=0.5", "--crf=22");
} else {
  // ANLIX AUDIO & VISUAL QUALITY STANDARD: H.264 12–20 Mbps (target 16M)
  cmdArgs.push("--video-bitrate=16M");
}

if (fs.existsSync(chromePath)) {
  cmdArgs.push(`--browser-executable=${chromePath}`);
}

const label = isLandscape
  ? isPreview
    ? "PREVIEW 16:9 (960x540)"
    : "FINAL 16:9 (1920x1080)"
  : isPreview
    ? "PREVIEW 9:16 (540x960)"
    : "FINAL 9:16 (1080x1920)";

console.log(`[ANLIX ENGINE] Renderizando ${project.id} (${label})...`);
console.log(`[ANLIX ENGINE] Composição: ${compositionId}`);
console.log(`[ANLIX ENGINE] Saída: ${outputPath}`);

execFileSync(remotionBin, cmdArgs, {
  cwd: REPO_ROOT,
  stdio: "inherit",
});

console.log(`[ANLIX ENGINE] Render concluído com sucesso: ${outputPath}`);
