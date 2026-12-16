#!/usr/bin/env python3
"""
ANLIX SHORTS ENGINE — Institutional Corporate Technology Soundtrack Generator
Style: Modern corporate ambient, sophisticated minimal electronic, subtle cinematic warmth.
Tempo: 90 BPM (within 85-95 BPM standard) | Duration: 60.0 seconds | Sample Rate: 48 kHz Stereo.
Mastering: Vocal-pocket carved, stereo convolution reverb, soft-clipped, -1.5 dBFS true-peak ceiling (zero clipping).
"""

import json
import shutil
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve

SAMPLE_RATE = 48000
BPM = 90.0
BEAT_SEC = 60.0 / BPM          # 0.666667 s
BAR_SEC = BEAT_SEC * 4.0       # 2.666667 s
DURATION_SEC = 60.0            # 22.5 bars @ 90 BPM


def lowpass(sig: np.ndarray, cutoff_hz: float, order: int = 4) -> np.ndarray:
    sos = butter(order, min(cutoff_hz, SAMPLE_RATE * 0.45), btype="low", fs=SAMPLE_RATE, output="sos")
    return sosfilt(sos, sig)


def highpass(sig: np.ndarray, cutoff_hz: float, order: int = 2) -> np.ndarray:
    sos = butter(order, max(cutoff_hz, 10.0), btype="high", fs=SAMPLE_RATE, output="sos")
    return sosfilt(sos, sig)


def bandpass(sig: np.ndarray, low_hz: float, high_hz: float, order: int = 2) -> np.ndarray:
    sos = butter(order, [low_hz, min(high_hz, SAMPLE_RATE * 0.45)], btype="band", fs=SAMPLE_RATE, output="sos")
    return sosfilt(sos, sig)


def peaking_eq(sig: np.ndarray, freq_hz: float, q: float, gain_db: float) -> np.ndarray:
    """Biquad peaking EQ (zero-phase via sosfiltfilt for clean mastering)."""
    a = 10 ** (gain_db / 40.0)
    w0 = 2.0 * np.pi * freq_hz / SAMPLE_RATE
    alpha = np.sin(w0) / (2.0 * q)
    b0 = 1.0 + alpha * a
    b1 = -2.0 * np.cos(w0)
    b2 = 1.0 - alpha * a
    a0 = 1.0 + alpha / a
    a1 = -2.0 * np.cos(w0)
    a2 = 1.0 - alpha / a
    sos = np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]])
    return sosfiltfilt(sos, sig)


def make_stereo_reverb_ir(decay_sec: float = 2.1, predelay_ms: float = 18.0) -> tuple[np.ndarray, np.ndarray]:
    """Lush damped stereo velvet-noise impulse response for warm studio space."""
    rng = np.random.default_rng(42090)
    n = int(decay_sec * SAMPLE_RATE)
    predelay = int(predelay_ms * 0.001 * SAMPLE_RATE)
    t = np.linspace(0, decay_sec, n, endpoint=False)
    env = np.exp(-t * (6.2 / decay_sec))
    ir_l = rng.standard_normal(n) * env
    ir_r = rng.standard_normal(n) * env
    # Damp high frequencies in reverb tail for velvety corporate warmth
    ir_l = lowpass(highpass(ir_l, 160.0, 2), 4200.0, 2)
    ir_r = lowpass(highpass(ir_r, 160.0, 2), 4200.0, 2)
    ir_l = np.concatenate([np.zeros(predelay), ir_l])
    ir_r = np.concatenate([np.zeros(predelay + 24), ir_r])
    norm = max(np.sqrt(np.sum(ir_l ** 2)), np.sqrt(np.sum(ir_r ** 2)), 1e-8)
    return ir_l / norm, ir_r / norm


def apply_stereo_reverb(left: np.ndarray, right: np.ndarray, ir_l: np.ndarray, ir_r: np.ndarray, wet: float = 0.28) -> tuple[np.ndarray, np.ndarray]:
    n = left.size
    wl = fftconvolve(left, ir_l, mode="full")[:n]
    wr = fftconvolve(right, ir_r, mode="full")[:n]
    return left + wet * wl, right + wet * wr


def stereo_ping_pong(left: np.ndarray, right: np.ndarray, delay_sec: float, feedback: float = 0.34, mix: float = 0.26) -> tuple[np.ndarray, np.ndarray]:
    d = int(delay_sec * SAMPLE_RATE)
    n = left.size
    dl = np.zeros(n)
    dr = np.zeros(n)
    src = 0.5 * (left + right)
    # 5 clean filtered delay taps alternating L/R
    gain = 1.0
    for tap in range(1, 6):
        shift = tap * d
        if shift >= n:
            break
        gain *= feedback
        tap_sig = lowpass(src[: n - shift], 2600.0, 2) * gain
        if tap % 2 == 1:
            dl[shift:] += tap_sig
        else:
            dr[shift:] += tap_sig
    return left + mix * dl, right + mix * dr


def felt_piano_note(freq: float, dur_sec: float, velocity: float = 0.7) -> np.ndarray:
    """Warm minimal felt-piano voice with soft hammer attack and natural harmonic decay."""
    n = int(dur_sec * SAMPLE_RATE)
    t = np.linspace(0, dur_sec, n, endpoint=False)
    attack = np.minimum(1.0, t / 0.012)
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 1.45)
        + 0.42 * np.sin(2 * np.pi * 2.001 * freq * t + 0.1) * np.exp(-t * 2.6)
        + 0.16 * np.sin(2 * np.pi * 3.002 * freq * t + 0.2) * np.exp(-t * 4.2)
        + 0.05 * np.sin(2 * np.pi * 4.004 * freq * t) * np.exp(-t * 6.5)
    )
    # Soft felt hammer thump
    thump = 0.08 * np.exp(-t * 45.0) * np.sin(2 * np.pi * 110.0 * t)
    out = (sig + thump) * attack * velocity
    # Smooth tail fade
    fade = min(int(0.08 * SAMPLE_RATE), n // 4)
    if fade > 0:
        out[-fade:] *= np.linspace(1.0, 0.0, fade)
    return lowpass(out, 3600.0, 2)


def synth_pulse_note(freq: float, dur_sec: float, brightness: float = 1.0) -> np.ndarray:
    """Delicate muted tech-pluck synth pulse (filtered triangle + sine harmonics)."""
    n = int(dur_sec * SAMPLE_RATE)
    t = np.linspace(0, dur_sec, n, endpoint=False)
    env = np.minimum(1.0, t / 0.008) * np.exp(-t * 8.5)
    # Warm band-limited saw/triangle blend
    sig = (
        0.70 * np.sin(2 * np.pi * freq * t)
        + 0.30 * np.sin(2 * np.pi * 2 * freq * t)
        + 0.12 * brightness * np.sin(2 * np.pi * 3 * freq * t)
    ) * env
    return lowpass(sig, 1800.0 + 700.0 * brightness, 2)


def soft_electronic_kick(dur_sec: float = 0.24) -> np.ndarray:
    """Subtle, warm, muted corporate pulse kick (no aggressive sub boom)."""
    n = int(dur_sec * SAMPLE_RATE)
    t = np.linspace(0, dur_sec, n, endpoint=False)
    freq_env = 54.0 + 78.0 * np.exp(-t * 36.0)
    phase = 2 * np.pi * np.cumsum(freq_env) / SAMPLE_RATE
    amp_env = np.minimum(1.0, t / 0.004) * np.exp(-t * 15.5)
    return lowpass(np.sin(phase) * amp_env, 190.0, 2)


def soft_rim_tick(rng: np.random.Generator, dur_sec: float = 0.07) -> np.ndarray:
    """Minimalist crisp-yet-soft electronic rim/wood click."""
    n = int(dur_sec * SAMPLE_RATE)
    t = np.linspace(0, dur_sec, n, endpoint=False)
    env = np.minimum(1.0, t / 0.002) * np.exp(-t * 62.0)
    tone = 0.65 * np.sin(2 * np.pi * 820.0 * t) + 0.35 * np.sin(2 * np.pi * 1640.0 * t)
    noise = bandpass(rng.standard_normal(n), 1400.0, 4800.0, 2) * 0.35
    return (tone + noise) * env


def soft_shaker(rng: np.random.Generator, dur_sec: float = 0.055, accent: float = 1.0) -> np.ndarray:
    """Silky high-passed electronic brush/hat pulse."""
    n = int(dur_sec * SAMPLE_RATE)
    t = np.linspace(0, dur_sec, n, endpoint=False)
    env = np.minimum(1.0, t / 0.004) * np.exp(-t * 58.0)
    noise = bandpass(rng.standard_normal(n), 5200.0, 10500.0, 2)
    return noise * env * accent


def add_stereo(dest_l: np.ndarray, dest_r: np.ndarray, mono: np.ndarray, start_s: float, pan: float = 0.5, gain: float = 1.0) -> None:
    i0 = int(round(start_s * SAMPLE_RATE))
    if i0 >= dest_l.size or i0 < 0:
        return
    seg = mono[: min(mono.size, dest_l.size - i0)] * gain
    # Constant-power pan
    ang = pan * (np.pi / 2.0)
    dest_l[i0 : i0 + seg.size] += seg * np.cos(ang)
    dest_r[i0 : i0 + seg.size] += seg * np.sin(ang)


def generate_corporate_soundtrack() -> tuple[np.ndarray, np.ndarray, dict]:
    """Generate 60-second 90 BPM premium corporate technology soundtrack."""
    rng = np.random.default_rng(2026090)
    n = int(SAMPLE_RATE * DURATION_SEC)
    t_all = np.linspace(0, DURATION_SEC, n, endpoint=False)

    # Chord progression in D Major (confident, intelligent, uplifting, modern)
    # Each entry: (root_bass_hz, pad_chord_hz, arp_notes_hz, piano_accent_hz)
    prog_a = [
        (73.42, [146.83, 220.00, 277.18, 329.63, 369.99], [293.66, 369.99, 440.00, 554.37], [587.33, 440.00]),  # Dmaj9
        (61.74, [123.47, 185.00, 220.00, 293.66, 369.99], [246.94, 293.66, 369.99, 440.00], [554.37, 440.00]),  # Bm7
        (49.00, [146.83, 196.00, 246.94, 293.66, 369.99], [293.66, 369.99, 493.88, 587.33], [493.88, 369.99]),  # Gmaj9
        (55.00, [110.00, 164.81, 220.00, 293.66, 329.63], [220.00, 293.66, 329.63, 440.00], [440.00, 329.63]),  # Asus4 -> A
    ]
    prog_b = [
        (73.42, [146.83, 220.00, 277.18, 369.99, 440.00], [293.66, 369.99, 554.37, 659.25], [659.25, 587.33]),  # Dmaj9 (open)
        (69.30, [138.59, 220.00, 277.18, 329.63, 440.00], [277.18, 329.63, 440.00, 554.37], [554.37, 440.00]),  # A/C#
        (61.74, [123.47, 185.00, 220.00, 293.66, 369.99], [246.94, 369.99, 440.00, 587.33], [587.33, 440.00]),  # Bm9
        (49.00, [146.83, 196.00, 246.94, 329.63, 369.99], [293.66, 369.99, 493.88, 659.25], [587.33, 493.88]),  # Gmaj13
    ]

    # Stems
    pad_l, pad_r = np.zeros(n), np.zeros(n)
    bass_l, bass_r = np.zeros(n), np.zeros(n)
    pulse_l, pulse_r = np.zeros(n), np.zeros(n)
    piano_l, piano_r = np.zeros(n), np.zeros(n)
    perc_l, perc_r = np.zeros(n), np.zeros(n)
    fx_l, fx_r = np.zeros(n), np.zeros(n)

    kick_sample = soft_electronic_kick()
    total_bars = 22  # 22 bars = 58.67s, final resolving tail 58.67..60.0s

    # Build gentle sidechain ducking envelope on beats 1 & 3 during rhythmic sections (bars 2..20)
    sc_env = np.ones(n, dtype=np.float64)

    for bar in range(total_bars):
        bar_start = bar * BAR_SEC
        bar_end = min(DURATION_SEC, (bar + 1) * BAR_SEC)
        i0 = int(round(bar_start * SAMPLE_RATE))
        i1 = int(round(bar_end * SAMPLE_RATE))
        seg_len = i1 - i0
        if seg_len <= 0:
            continue
        seg_t = t_all[i0:i1] - bar_start

        is_intro = bar < 2
        is_lift = 8 <= bar < 16
        is_outro = bar >= 20
        chord_set = prog_b if is_lift else prog_a
        root_hz, pad_notes, arp_notes, piano_notes = chord_set[bar % 4]

        # 1. ELEGANT AMBIENT PADS (warm detuned stereo voices + gentle slow LFO breathing)
        fade = min(int(0.45 * SAMPLE_RATE), seg_len // 3)
        pad_env = np.ones(seg_len)
        if fade > 0:
            ramp = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fade))
            pad_env[:fade] = ramp
            pad_env[-fade:] = ramp[::-1]

        pad_gain = 0.14 if is_intro else (0.19 if is_lift else (0.16 if not is_outro else 0.14))
        lfo = 0.90 + 0.10 * np.sin(2 * np.pi * 0.18 * t_all[i0:i1])
        pl = np.zeros(seg_len)
        pr = np.zeros(seg_len)
        for k, f in enumerate(pad_notes):
            w = 0.24 if k == 0 else (0.17 if k < 3 else 0.11)
            det = 0.22 * (k - 2)
            pl += w * (np.sin(2 * np.pi * (f + det) * seg_t) + 0.14 * np.sin(2 * np.pi * 2 * f * seg_t))
            pr += w * (np.sin(2 * np.pi * (f - det) * seg_t + 0.45) + 0.14 * np.sin(2 * np.pi * 2 * f * seg_t + 0.3))
        if is_lift:
            # Subtle airy octave shimmer during uplifting section
            shimmer_f = pad_notes[-1] * 2.0
            pl += 0.05 * np.sin(2 * np.pi * (shimmer_f + 0.3) * seg_t)
            pr += 0.05 * np.sin(2 * np.pi * (shimmer_f - 0.3) * seg_t + 0.8)
        pad_l[i0:i1] += pl * pad_env * lfo * pad_gain
        pad_r[i0:i1] += pr * pad_env * lfo * pad_gain

        # 2. SUBTLE WARM BASS (enters smoothly from bar 2, fades out by bar 20)
        if not is_intro and not is_outro:
            b_env = np.minimum(1.0, seg_t / 0.06) * np.exp(-seg_t * 0.45)
            # Soft fundamental + warm 2nd harmonic
            b_sig = (
                0.78 * np.sin(2 * np.pi * root_hz * seg_t)
                + 0.22 * np.sin(2 * np.pi * 2.0 * root_hz * seg_t)
            ) * b_env * (0.20 if is_lift else 0.17)
            bass_l[i0:i1] += b_sig
            bass_r[i0:i1] += b_sig

        # 3. DELICATE RHYTHMIC SYNTH PULSES (muted 8th/16th tech groove @ 90 BPM)
        if not is_outro:
            # Sparse during intro, steady refined pulse from bar 2..20
            steps = [0, 3, 6, 8, 11, 14] if not is_intro else [0, 6, 12]
            step_sec = BEAT_SEC / 4.0  # 16th note = 0.1667s
            for s_idx, step in enumerate(steps):
                note_f = arp_notes[(s_idx + bar) % len(arp_notes)]
                bright = 0.95 if is_lift else 0.65
                n_sig = synth_pulse_note(note_f, 0.32, brightness=bright)
                pan = 0.38 if s_idx % 2 == 0 else 0.62
                vol = 0.085 if is_intro else (0.115 if is_lift else 0.095)
                add_stereo(pulse_l, pulse_r, n_sig, bar_start + step * step_sec, pan=pan, gain=vol)

        # 4. MINIMAL FELT PIANO ACCENTS (tasteful sparse motifs, never busy)
        if bar % 2 == 0 and not is_outro:
            p1 = felt_piano_note(piano_notes[0], 2.2, velocity=0.72)
            add_stereo(piano_l, piano_r, p1, bar_start + 0.0, pan=0.44, gain=0.14)
            p2 = felt_piano_note(piano_notes[1], 1.9, velocity=0.60)
            add_stereo(piano_l, piano_r, p2, bar_start + 1.5 * BEAT_SEC, pan=0.56, gain=0.11)
        elif bar % 2 == 1 and is_lift:
            p3 = felt_piano_note(piano_notes[0] * 1.0, 2.0, velocity=0.55)
            add_stereo(piano_l, piano_r, p3, bar_start + 2.5 * BEAT_SEC, pan=0.52, gain=0.095)

        # 5. SOFT ELECTRONIC PERCUSSION (bars 2..20 only, tasteful minimal groove)
        if not is_intro and not is_outro:
            # Gentle warm kick on beats 1 and 3 (plus subtle pickup on bar 4n+3)
            kick_beats = [0.0, 2.0] if not is_lift else [0.0, 1.75, 2.0]
            for kb in kick_beats:
                k_time = bar_start + kb * BEAT_SEC
                k_gain = 0.19 if kb in (0.0, 2.0) else 0.11
                add_stereo(perc_l, perc_r, kick_sample, k_time, pan=0.5, gain=k_gain)
                # Subtle musical 1.5 dB sidechain dip
                ki = int(round(k_time * SAMPLE_RATE))
                sc_len = min(int(0.22 * SAMPLE_RATE), n - ki)
                if sc_len > 0:
                    st = np.linspace(0, sc_len / SAMPLE_RATE, sc_len, endpoint=False)
                    dip = 1.0 - 0.16 * np.exp(-st * 16.0)
                    sc_env[ki : ki + sc_len] = np.minimum(sc_env[ki : ki + sc_len], dip)

            # Soft rim click on beats 2 and 4
            for rb in [1.0, 3.0]:
                rim = soft_rim_tick(rng)
                add_stereo(perc_l, perc_r, rim, bar_start + rb * BEAT_SEC, pan=0.55, gain=0.068)

            # Delicate brushed shaker on 8th notes
            for eighth in range(8):
                acc = 0.85 if eighth % 2 == 0 else 0.48
                sh = soft_shaker(rng, accent=acc)
                pan = 0.46 if eighth % 2 == 0 else 0.54
                add_stereo(perc_l, perc_r, sh, bar_start + eighth * (BEAT_SEC / 2.0), pan=pan, gain=0.042)

        # 6. LIGHT TASTEFUL TRANSITION SWELLS (entering bar 2, bar 8, bar 16)
        if bar in (1, 7, 15):
            swell_dur = 1.35
            sn = int(swell_dur * SAMPLE_RATE)
            st = np.linspace(0, swell_dur, sn, endpoint=False)
            swell_env = (st / swell_dur) ** 2.4 * np.minimum(1.0, (swell_dur - st) / 0.08)
            air = bandpass(rng.standard_normal(sn), 800.0, 3600.0, 2) * swell_env
            add_stereo(fx_l, fx_r, air, bar_end - swell_dur, pan=0.5, gain=0.048)

    # Clean natural ending chord (bar 20..22.5 -> smooth piano resolution + warm Dmaj9 tail)
    end_start = 20 * BAR_SEC
    for idx, f in enumerate([293.66, 369.99, 440.00, 554.37]):
        note = felt_piano_note(f, 5.2, velocity=0.65 - idx * 0.06)
        add_stereo(piano_l, piano_r, note, end_start + idx * 0.14, pan=0.42 + idx * 0.06, gain=0.115)

    # Spatial effects & stem polish
    ir_l, ir_r = make_stereo_reverb_ir(decay_sec=2.0, predelay_ms=18.0)
    pulse_l, pulse_r = stereo_ping_pong(pulse_l, pulse_r, delay_sec=BEAT_SEC * 0.75, feedback=0.36, mix=0.28)
    piano_l, piano_r = apply_stereo_reverb(piano_l, piano_r, ir_l, ir_r, wet=0.38)
    pad_l, pad_r = apply_stereo_reverb(pad_l, pad_r, ir_l, ir_r, wet=0.25)
    pulse_l, pulse_r = apply_stereo_reverb(pulse_l, pulse_r, ir_l, ir_r, wet=0.22)

    # Apply subtle rhythmic sidechain breathing to pads & bass
    pad_l *= sc_env
    pad_r *= sc_env
    bass_l = lowpass(bass_l * sc_env, 170.0, 3)
    bass_r = lowpass(bass_r * sc_env, 170.0, 3)

    # Sum mix bus
    mix_l = pad_l + bass_l + pulse_l + piano_l + perc_l + fx_l
    mix_r = pad_r + bass_r + pulse_r + piano_r + perc_r + fx_r

    # Natural intro fade-in (1.2s) & clean ending fade-out (3.6s)
    fi = int(1.2 * SAMPLE_RATE)
    fo = int(3.6 * SAMPLE_RATE)
    mix_l[:fi] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fi))
    mix_r[:fi] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fi))
    mix_l[-fo:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fo))
    mix_r[-fo:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fo))

    # Mastering chain: DC-block HPF -> gentle vocal-pocket carve (-2.2 dB @ 2.8 kHz) -> silky air rolloff -> soft limiter
    mix_l = highpass(mix_l, 28.0, 2)
    mix_r = highpass(mix_r, 28.0, 2)
    mix_l = peaking_eq(mix_l, 2800.0, q=1.1, gain_db=-2.2)
    mix_r = peaking_eq(mix_r, 2800.0, q=1.1, gain_db=-2.2)
    mix_l = lowpass(mix_l, 12500.0, 2)
    mix_r = lowpass(mix_r, 12500.0, 2)

    # Target warm corporate RMS (-16 dBFS) with guaranteed -1.5 dBFS peak ceiling (ZERO clipping)
    rms = np.sqrt(0.5 * (np.mean(mix_l ** 2) + np.mean(mix_r ** 2)))
    target_rms = 10 ** (-16.0 / 20.0)
    gain = target_rms / max(rms, 1e-8)
    mix_l *= gain
    mix_r *= gain

    # Transparent soft-clipper & peak ceiling (-1.5 dBFS = 0.841)
    ceiling = 10 ** (-1.5 / 20.0)
    mix_l = ceiling * np.tanh(mix_l / ceiling)
    mix_r = ceiling * np.tanh(mix_r / ceiling)

    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))))
    peak_db = 20.0 * np.log10(max(peak, 1e-12))
    final_rms = np.sqrt(0.5 * (np.mean(mix_l ** 2) + np.mean(mix_r ** 2)))
    rms_db = 20.0 * np.log10(max(final_rms, 1e-12))

    meta = {
        "title": "Anlix University — Corporate Technology Bed",
        "bpm": BPM,
        "key": "D Major (Dmaj9)",
        "durationSeconds": DURATION_SEC,
        "sampleRateHz": SAMPLE_RATE,
        "channels": 2,
        "rmsDbfs": round(rms_db, 2),
        "truePeakDbfs": round(peak_db, 2),
        "clippingDetected": peak >= 0.99,
        "vocalPocketCarveHz": 2800,
    }
    return mix_l, mix_r, meta


def generate_soft_cue(duration_sec: float = 0.65) -> tuple[np.ndarray, np.ndarray]:
    """Subtle, minimalist two-note institutional transition chime (D5 -> A5, soft felt timbre)."""
    n = int(SAMPLE_RATE * duration_sec)
    t = np.linspace(0, duration_sec, n, endpoint=False)
    e1 = np.exp(-t * 10.5) * np.minimum(1.0, t / 0.012)
    t2 = np.maximum(0.0, t - 0.085)
    e2 = np.where(t >= 0.085, np.exp(-t2 * 9.5) * np.minimum(1.0, t2 / 0.012), 0.0)
    sig_l = 0.24 * e1 * np.sin(2 * np.pi * 587.33 * t) + 0.20 * e2 * np.sin(2 * np.pi * 880.0 * t2)
    sig_r = 0.20 * e1 * np.sin(2 * np.pi * 587.33 * t + 0.12) + 0.24 * e2 * np.sin(2 * np.pi * 880.0 * t2)
    return lowpass(sig_l, 4500.0, 2), lowpass(sig_r, 4500.0, 2)


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray) -> None:
    l_i16 = np.clip(left * 32767.0, -32767, 32767).astype(np.int16)
    r_i16 = np.clip(right * 32767.0, -32767, 32767).astype(np.int16)
    interleaved = np.empty((l_i16.size + r_i16.size,), dtype=np.int16)
    interleaved[0::2] = l_i16
    interleaved[1::2] = r_i16
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(interleaved.tobytes())


def main() -> None:
    repo_root = Path(__file__).resolve().parents[2]
    lib_audio = repo_root / "library" / "audio"
    pub_audio = repo_root / "public" / "audio"
    pub_audio.mkdir(parents=True, exist_ok=True)

    bed_l, bed_r, meta = generate_corporate_soundtrack()
    bed_path = lib_audio / "anlix-corporate-bed.wav"
    write_wav_stereo(bed_path, bed_l, bed_r)
    shutil.copy2(bed_path, pub_audio / bed_path.name)

    cue_l, cue_r = generate_soft_cue(0.65)
    cue_path = lib_audio / "anlix-soft-cue.wav"
    write_wav_stereo(cue_path, cue_l, cue_r)
    shutil.copy2(cue_path, pub_audio / cue_path.name)

    meta_path = lib_audio / "soundtrack-metadata.json"
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2, ensure_ascii=False)

    print(f"[OK] Generated 90 BPM corporate soundtrack: {bed_path.name}")
    print(f"     RMS={meta['rmsDbfs']} dBFS | TruePeak={meta['truePeakDbfs']} dBFS | Clipping={meta['clippingDetected']}")


if __name__ == "__main__":
    main()
