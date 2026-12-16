#!/usr/bin/env node
/**
 * ANLIX SHORTS ENGINE — Automated Quality Control Validator (Parte 9)
 * Verifies duration <= 60s, resolution & aspect ratio (9:16 or 16:9), H.264 + AAC codecs,
 * subtitle sync, privacy sanitization manifest, and extracts keyframe stills for review.
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");

const args = process.argv.slice(2);
const projectArg = args.find((a) => !a.startsWith("--"));
const formatArg = args.find((a) => a.startsWith("--format="))?.split("=")[1] ?? "9x16";
const isLandscape = formatArg === "16x9" || formatArg === "16:9";

if (!projectArg) {
  console.error(
    "Uso: node engine/rendering/validate-output.mjs <projects/.../project.json> [--format=9x16|16x9]"
  );
  process.exit(1);
}

const projectPath = path.resolve(REPO_ROOT, projectArg);
const projectDir = path.dirname(projectPath);
const project = JSON.parse(fs.readFileSync(projectPath, "utf8"));
const timeline = JSON.parse(
  fs.readFileSync(path.join(projectDir, "timeline", "timeline.json"), "utf8")
);
const subtitlesFile = JSON.parse(
  fs.readFileSync(path.join(projectDir, "subtitles", "subtitles.json"), "utf8")
);
const manifest = JSON.parse(
  fs.readFileSync(path.join(projectDir, "assets", "manifest.json"), "utf8")
);

const baseName = project.outputBasename ?? project.id;
const formatSuffix = isLandscape ? "-16x9" : "";
const outputPath = path.join(projectDir, "output", `${baseName}${formatSuffix}.mp4`);

const expectedW = isLandscape ? 1920 : 1080;
const expectedH = isLandscape ? 1080 : 1920;
const expectedRatio = expectedW / expectedH;
const ratioLabel = isLandscape ? "16:9" : "9:16";

const ffprobeBin = path.join(
  REPO_ROOT,
  "node_modules",
  "@remotion",
  "compositor-linux-x64-gnu",
  "ffprobe"
);
const ffmpegBin = path.join(
  REPO_ROOT,
  "node_modules",
  "@remotion",
  "compositor-linux-x64-gnu",
  "ffmpeg"
);

if (!fs.existsSync(outputPath)) {
  console.error(`[QA FAIL] Arquivo de vídeo não encontrado: ${outputPath}`);
  process.exit(1);
}

const probeRaw = execFileSync(ffprobeBin, [
  "-v",
  "quiet",
  "-print_format",
  "json",
  "-show_format",
  "-show_streams",
  outputPath,
]).toString("utf8");

const probe = JSON.parse(probeRaw);
const videoStream = probe.streams.find((s) => s.codec_type === "video");
const audioStream = probe.streams.find((s) => s.codec_type === "audio");
const duration = Number(probe.format.duration);

const checks = [];
const addCheck = (name, passed, details) => {
  checks.push({ name, passed, details });
  console.log(`${passed ? "[PASS]" : "[FAIL]"} ${name}: ${details}`);
};

addCheck(
  "duration_within_60s",
  duration >= 50 && duration <= 60.1,
  `${duration.toFixed(2)}s (alvo: 50–60s)`
);
addCheck(
  `resolution_${expectedW}x${expectedH}`,
  videoStream?.width === expectedW && videoStream?.height === expectedH,
  `${videoStream?.width}x${videoStream?.height}`
);
addCheck(
  `aspect_ratio_${ratioLabel.replace(":", "_")}`,
  Math.abs(videoStream?.width / videoStream?.height - expectedRatio) < 0.002,
  `${(videoStream?.width / videoStream?.height).toFixed(4)} (${ratioLabel} = ${expectedRatio.toFixed(4)})`
);
addCheck(
  "video_codec_h264",
  videoStream?.codec_name === "h264" &&
    ["yuv420p", "yuvj420p"].includes(videoStream?.pix_fmt),
  `codec=${videoStream?.codec_name}, pix_fmt=${videoStream?.pix_fmt}`
);
const videoBitrateMbps = Number(videoStream?.bit_rate ?? probe.format.bit_rate ?? 0) / 1_000_000;
addCheck(
  "video_bitrate_high_quality",
  videoBitrateMbps >= 5.0 && videoBitrateMbps <= 22.0,
  `${videoBitrateMbps.toFixed(2)} Mbps (render target: 16 Mbps / PNG -> H.264 VBR com saturação visual em fundo corporativo estático)`
);
addCheck(
  "audio_codec_aac",
  Boolean(audioStream) && audioStream.codec_name === "aac",
  audioStream ? `codec=${audioStream.codec_name}, sample_rate=${audioStream.sample_rate}` : "missing"
);

const soundtrackMetaPath = path.join(REPO_ROOT, "library", "audio", "soundtrack-metadata.json");
if (fs.existsSync(soundtrackMetaPath)) {
  const sm = JSON.parse(fs.readFileSync(soundtrackMetaPath, "utf8"));
  const bpmOk = sm.bpm >= 85 && sm.bpm <= 95;
  const peakOk = !sm.clippingDetected && sm.truePeakDbfs <= -1.0;
  addCheck(
    "audio_standard_bpm_and_peak",
    bpmOk && peakOk,
    `bpm=${sm.bpm} (85–95), truePeak=${sm.truePeakDbfs} dBFS, rms=${sm.rmsDbfs} dBFS, clipping=${sm.clippingDetected}`
  );
}

const cues = subtitlesFile.cues ?? [];
let subOk = cues.length > 0;
let subIssues = [];
for (let i = 0; i < cues.length; i++) {
  if (cues[i].endSeconds <= cues[i].startSeconds) {
    subOk = false;
    subIssues.push(`duração inválida em ${cues[i].id}`);
  }
  if (i > 0 && cues[i].startSeconds < cues[i - 1].endSeconds - 0.01) {
    subOk = false;
    subIssues.push(`sobreposição em ${cues[i].id}`);
  }
  if (cues[i].endSeconds > timeline.durationSeconds + 0.05) {
    subOk = false;
    subIssues.push(`ultrapassa fim do vídeo em ${cues[i].id}`);
  }
}
addCheck(
  "subtitles_synced",
  subOk,
  subOk ? `${cues.length} legendas sincronizadas sem sobreposição` : subIssues.join("; ")
);

const allSanitized =
  Array.isArray(manifest.assets) &&
  manifest.assets.length > 0 &&
  manifest.assets.every((a) => a.sanitized === true);
const discardedList = [
  ...(manifest.discardedAssets ?? []),
  ...(manifest.discardedSegments ?? []),
];
const loginDiscarded = discardedList.some((d) =>
  String(d.reason ?? "").toLowerCase().includes("login")
);
addCheck(
  "privacy_sanitization",
  allSanitized && loginDiscarded,
  `assets_sanitized=${manifest.assets.length}, login_discarded=${loginDiscarded}`
);

const framesDir = path.join(projectDir, "output", isLandscape ? "qa-frames-16x9" : "qa-frames");
fs.mkdirSync(framesDir, { recursive: true });
const extractedFrames = [];

for (const scene of timeline.scenes) {
  const sampleSec = Math.min(
    duration - 0.2,
    scene.startSeconds + (scene.endSeconds - scene.startSeconds) * 0.55
  );
  const frameFile = path.join(framesDir, `${scene.id}.png`);
  execFileSync(
    ffmpegBin,
    ["-y", "-ss", sampleSec.toFixed(2), "-i", outputPath, "-frames:v", "1", "-q:v", "2", frameFile],
    { stdio: "pipe" }
  );
  extractedFrames.push({
    sceneId: scene.id,
    timestampSeconds: Number(sampleSec.toFixed(2)),
    file: path.relative(REPO_ROOT, frameFile),
  });
}

const extraSamples = [
  { id: "scene-05-perda", sec: 39.2 },
  { id: "scene-06-outros-grupos", sec: 49.0 },
];
for (const extra of extraSamples) {
  if (extra.sec < duration) {
    const frameFile = path.join(framesDir, `${extra.id}.png`);
    execFileSync(
      ffmpegBin,
      ["-y", "-ss", extra.sec.toFixed(2), "-i", outputPath, "-frames:v", "1", frameFile],
      { stdio: "pipe" }
    );
    extractedFrames.push({
      sceneId: extra.id,
      timestampSeconds: extra.sec,
      file: path.relative(REPO_ROOT, frameFile),
    });
  }
}

const allPassed = checks.every((c) => c.passed);
const report = {
  projectId: project.id,
  format: ratioLabel,
  validatedAt: new Date().toISOString(),
  outputPath: path.relative(REPO_ROOT, outputPath),
  fileSizeBytes: fs.statSync(outputPath).size,
  durationSeconds: duration,
  allChecksPassed: allPassed,
  checks,
  reviewFrames: extractedFrames,
};

const reportPath = path.join(
  projectDir,
  "output",
  isLandscape ? "qa-report-16x9.json" : "qa-report.json"
);
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(`\n[QA REPORT] Salvo em: ${reportPath}`);
console.log(`[QA FRAMES] ${extractedFrames.length} frames extraídos em: ${framesDir}`);

if (!allPassed) {
  process.exit(1);
}
