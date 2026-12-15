import type { SubtitleCue } from "../../library/types";

function formatSrtTimestamp(seconds: number): string {
  const totalMs = Math.round(seconds * 1000);
  const hrs = Math.floor(totalMs / 3600000);
  const mins = Math.floor((totalMs % 3600000) / 60000);
  const secs = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function cuesToSrt(cues: SubtitleCue[]): string {
  return cues
    .map(
      (cue, idx) =>
        `${idx + 1}\n${formatSrtTimestamp(cue.startSeconds)} --> ${formatSrtTimestamp(cue.endSeconds)}\n${cue.text}\n`
    )
    .join("\n");
}

export function validateSubtitles(
  cues: SubtitleCue[],
  durationSeconds: number
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    if (cue.startSeconds < 0 || cue.endSeconds > durationSeconds + 0.05) {
      issues.push(`Cue ${cue.id} fora dos limites do vídeo (${cue.startSeconds}s - ${cue.endSeconds}s).`);
    }
    if (cue.endSeconds <= cue.startSeconds) {
      issues.push(`Cue ${cue.id} possui duração inválida.`);
    }
    if (i > 0 && cue.startSeconds < cues[i - 1].endSeconds - 0.01) {
      issues.push(`Cue ${cue.id} sobrepõe cue anterior ${cues[i - 1].id}.`);
    }
    if (cue.text.length > 96) {
      issues.push(`Cue ${cue.id} excede 96 caracteres (${cue.text.length}), pode prejudicar leitura móvel.`);
    }
  }
  return { valid: issues.length === 0, issues };
}

