#!/usr/bin/env python3
"""
ANLIX SHORTS ENGINE — Reusable Corporate Audio Bed & Cue Generator
Synthesizes minimalist, warm, clean corporate ambient underscore and subtle UI transition cues.
Outputs stereo 48kHz 16-bit WAV assets for deterministic Remotion AAC encoding.
"""

import os
import shutil
import wave
import numpy as np
from pathlib import Path

SAMPLE_RATE = 48000


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray) -> None:
    peak = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))), 1e-6)
    scale = min(1.0, 0.88 / peak)
    l_i16 = np.clip(left * scale * 32767.0, -32767, 32767).astype(np.int16)
    r_i16 = np.clip(right * scale * 32767.0, -32767, 32767).astype(np.int16)
    interleaved = np.empty((l_i16.size + r_i16.size,), dtype=np.int16)
    interleaved[0::2] = l_i16
    interleaved[1::2] = r_i16
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(interleaved.tobytes())


def generate_corporate_bed(duration_sec: float = 62.0) -> tuple[np.ndarray, np.ndarray]:
    """Minimalist modern corporate ambient pad + subtle soft pulse (Dmaj9 -> Bm7 -> Gmaj9 -> Asus4)."""
    n = int(SAMPLE_RATE * duration_sec)
    t = np.linspace(0, duration_sec, n, endpoint=False)

    # Warm chord progression (Hz), 4 seconds per chord, smoothly crossfaded
    chords = [
        [146.83, 220.00, 277.18, 329.63, 369.99],  # Dmaj9
        [123.47, 185.00, 220.00, 293.66, 369.99],  # Bm7
        [98.00, 196.00, 246.94, 293.66, 369.99],   # Gmaj9
        [110.00, 164.81, 220.00, 293.66, 329.63],  # Asus4
    ]
    bar_sec = 4.0
    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    for idx in range(int(np.ceil(duration_sec / bar_sec))):
        chord = chords[idx % len(chords)]
        start_s = idx * bar_sec
        end_s = min(duration_sec, (idx + 1) * bar_sec)
        i0 = int(start_s * SAMPLE_RATE)
        i1 = int(end_s * SAMPLE_RATE)
        seg_t = t[i0:i1] - start_s
        seg_len = i1 - i0

        # Smooth raised-cosine pad envelope
        fade = min(int(0.65 * SAMPLE_RATE), seg_len // 3)
        env = np.ones(seg_len, dtype=np.float64)
        if fade > 0:
            ramp = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fade))
            env[:fade] = ramp
            env[-fade:] = ramp[::-1]

        pad_l = np.zeros(seg_len, dtype=np.float64)
        pad_r = np.zeros(seg_len, dtype=np.float64)
        for k, freq in enumerate(chord):
            amp = 0.16 if k == 0 else (0.11 if k < 3 else 0.065)
            detune = 0.25 * (k - 2)
            # Subtle warm harmonic richness
            pad_l += amp * (
                np.sin(2 * np.pi * (freq + detune) * seg_t)
                + 0.18 * np.sin(2 * np.pi * (2 * freq) * seg_t)
            )
            pad_r += amp * (
                np.sin(2 * np.pi * (freq - detune) * seg_t + 0.35)
                + 0.18 * np.sin(2 * np.pi * (2 * freq) * seg_t + 0.2)
            )

        # Gentle rhythmic technical shimmer (2 beats per bar, very soft)
        pulse_freq = chord[-1] * 2.0
        for beat in [0.0, 1.0, 2.0, 3.0]:
            if beat >= (end_s - start_s):
                break
            b0 = int(beat * SAMPLE_RATE)
            blen = min(int(0.55 * SAMPLE_RATE), seg_len - b0)
            bt = np.linspace(0, blen / SAMPLE_RATE, blen, endpoint=False)
            b_env = np.exp(-bt * 7.5) * np.minimum(1.0, bt / 0.015)
            tone = 0.045 * b_env * np.sin(2 * np.pi * (pulse_freq if beat in (0.0, 2.0) else chord[2] * 2.0) * bt)
            pan = 0.42 if beat in (0.0, 2.0) else 0.58
            pad_l[b0 : b0 + blen] += tone * (1.0 - pan)
            pad_r[b0 : b0 + blen] += tone * pan

        left[i0:i1] += pad_l * env
        right[i0:i1] += pad_r * env

    return left * 0.65, right * 0.65


def generate_soft_cue(duration_sec: float = 0.7) -> tuple[np.ndarray, np.ndarray]:
    """Minimalist two-note muted institutional chime for scene transitions."""
    n = int(SAMPLE_RATE * duration_sec)
    t = np.linspace(0, duration_sec, n, endpoint=False)
    env1 = np.exp(-t * 9.0) * np.minimum(1.0, t / 0.012)
    t2 = np.maximum(0.0, t - 0.075)
    env2 = np.where(t >= 0.075, np.exp(-t2 * 8.5) * np.minimum(1.0, t2 / 0.012), 0.0)

    sig_l = 0.38 * env1 * np.sin(2 * np.pi * 587.33 * t) + 0.34 * env2 * np.sin(2 * np.pi * 880.0 * t2)
    sig_r = 0.34 * env1 * np.sin(2 * np.pi * 587.33 * t + 0.15) + 0.38 * env2 * np.sin(2 * np.pi * 880.0 * t2)
    return sig_l, sig_r


def main() -> None:
    repo_root = Path(__file__).resolve().parents[2]
    lib_audio = repo_root / "library" / "audio"
    pub_audio = repo_root / "public" / "audio"
    pub_audio.mkdir(parents=True, exist_ok=True)

    bed_l, bed_r = generate_corporate_bed(62.0)
    bed_path = lib_audio / "anlix-corporate-bed.wav"
    write_wav_stereo(bed_path, bed_l, bed_r)
    shutil.copy2(bed_path, pub_audio / bed_path.name)

    cue_l, cue_r = generate_soft_cue(0.7)
    cue_path = lib_audio / "anlix-soft-cue.wav"
    write_wav_stereo(cue_path, cue_l, cue_r)
    shutil.copy2(cue_path, pub_audio / cue_path.name)

    print(f"[OK] Generated {bed_path.name} and {cue_path.name} in library/audio and public/audio.")


if __name__ == "__main__":
    main()

