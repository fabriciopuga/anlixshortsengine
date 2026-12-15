#!/usr/bin/env node
/**
 * ANLIX SHORTS ENGINE — Render Runner
 * Renders any project defined by projects/<id>/project.json into 1080x1920 H.264/AAC MP4.
 * Supports --preview for fast half-res review renders.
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

if (!projectArg) {
  console.error("Uso: node engine/rendering/render-project.mjs <projects/.../project.json> [--preview]");
  process.exit(1);
}

const projectPath = path.resolve(REPO_ROOT, projectArg);
const projectDir = path.dirname(projectPath);
const project = JSON.parse(fs.readFileSync(projectPath, "utf8"));

const outputDir = path.join(projectDir, "output");
fs.mkdirSync(outputDir, { recursive: true });

const outputFileName = isPreview
  ? `${project.outputBasename ?? project.id}-preview.mp4`
  : `${project.outputBasename ?? project.id}.mp4`;
const outputPath = path.join(outputDir, outputFileName);

const remotionBin = path.join(REPO_ROOT, "node_modules", ".bin", "remotion");
const chromePath = "/usr/bin/google-chrome";

const cmdArgs = [
  "render",
  "src/index.ts",
  project.compositionId,
  outputPath,
  "--codec=h264",
  "--audio-codec=aac",
  "--pixel-format=yuv420p",
  `--crf=${isPreview ? 24 : 18}`,
  "--overwrite",
];

if (isPreview) {
  cmdArgs.push("--scale=0.5");
}

if (fs.existsSync(chromePath)) {
  cmdArgs.push(`--browser-executable=${chromePath}`);
}

console.log(`[ANLIX ENGINE] Renderizando ${project.id} (${isPreview ? "PREVIEW 540x960" : "FINAL 1080x1920"})...`);
console.log(`[ANLIX ENGINE] Saída: ${outputPath}`);

execFileSync(remotionBin, cmdArgs, {
  cwd: REPO_ROOT,
  stdio: "inherit",
});

console.log(`[ANLIX ENGINE] Render concluído com sucesso: ${outputPath}`);

