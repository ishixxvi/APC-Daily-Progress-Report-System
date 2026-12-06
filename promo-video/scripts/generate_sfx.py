import math
import os
import random
import struct
import wave

SAMPLE_RATE = 44100
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")


def write_wav_mono(filename: str, samples: list[float]) -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    peak = max((abs(s) for s in samples), default=1.0)
    scale = (0.91 / peak) if peak > 1e-6 else 1.0
    frames = bytearray()
    for s in samples:
        v = max(-1.0, min(1.0, s * scale))
        frames.extend(struct.pack("<h", int(round(v * 32767.0))))
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(bytes(frames))


def write_wav_stereo(filename: str, left: list[float], right: list[float]) -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    peak = max(
        max((abs(s) for s in left), default=1.0),
        max((abs(s) for s in right), default=1.0),
    )
    scale = min(1.0, 0.88 / peak) if peak > 1e-6 else 1.0
    frames = bytearray()
    for l_val, r_val in zip(left, right):
        vl = max(-1.0, min(1.0, l_val * scale))
        vr = max(-1.0, min(1.0, r_val * scale))
        frames.extend(struct.pack("<hh", int(round(vl * 32767.0)), int(round(vr * 32767.0))))
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(bytes(frames))


def synth_click() -> None:
    dur = 0.075
    n = int(SAMPLE_RATE * dur)
    samples = []
    phase_body = 0.0
    phase_tick = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq_body = 480.0 + 780.0 * math.exp(-t * 145.0)
        freq_tick = 720.0 + 1650.0 * math.exp(-t * 245.0)
        phase_body += 2.0 * math.pi * freq_body / SAMPLE_RATE
        phase_tick += 2.0 * math.pi * freq_tick / SAMPLE_RATE
        attack = min(1.0, t / 0.0012)
        tail_fade = min(1.0, (dur - t) / 0.012)
        body = math.sin(phase_body) * math.exp(-t * 78.0)
        tick = math.sin(phase_tick) * math.exp(-t * 210.0) * 0.45
        samples.append((body + tick) * attack * tail_fade * 0.72)
    write_wav_mono("click.wav", samples)


def synth_type() -> None:
    dur = 0.055
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(42)
    samples = []
    lp = 0.0
    alpha = 2.0 * math.pi * 2200.0 / (SAMPLE_RATE + 2.0 * math.pi * 2200.0)
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        lp = lp + alpha * (noise - lp)
        freq = 240.0 + 140.0 * math.exp(-t * 185.0)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        attack = min(1.0, t / 0.001)
        tail_fade = min(1.0, (dur - t) / 0.01)
        tap = math.sin(phase) * math.exp(-t * 135.0) * 0.65
        key_click = lp * math.exp(-t * 175.0) * 0.55
        samples.append((tap + key_click) * attack * tail_fade * 0.6)
    write_wav_mono("type.wav", samples)


def synth_whoosh() -> None:
    dur = 0.38
    n = int(SAMPLE_RATE * dur)
    rng = random.Random(108)
    samples = []
    lp1 = 0.0
    lp2 = 0.0
    phase_sub = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        norm = t / dur
        cutoff = 240.0 + 1150.0 * (math.sin(math.pi * norm) ** 1.15)
        alpha = (2.0 * math.pi * cutoff) / (SAMPLE_RATE + 2.0 * math.pi * cutoff)
        noise = rng.uniform(-1.0, 1.0)
        lp1 = lp1 + alpha * (noise - lp1)
        lp2 = lp2 + alpha * (lp1 - lp2)
        env = math.sin(math.pi * norm) ** 1.35
        phase_sub += 2.0 * math.pi * (150.0 + 55.0 * math.sin(math.pi * norm)) / SAMPLE_RATE
        sub = math.sin(phase_sub) * env * 0.14
        samples.append((lp2 * 1.45 * env + sub) * 0.72)
    write_wav_mono("whoosh.wav", samples)


def synth_chime() -> None:
    dur = 0.90
    n = int(SAMPLE_RATE * dur)
    notes = [
        (783.99, 0.000, 0.34),
        (987.77, 0.042, 0.28),
        (1174.66, 0.084, 0.26),
        (1567.98, 0.132, 0.22),
    ]
    samples = [0.0] * n
    for freq, start, amp in notes:
        start_idx = int(start * SAMPLE_RATE)
        for i in range(start_idx, n):
            lt = (i - start_idx) / SAMPLE_RATE
            attack = min(1.0, lt / 0.006)
            tail = min(1.0, (dur - i / SAMPLE_RATE) / 0.06)
            env = math.exp(-lt * 4.5) * attack * tail
            val = (
                math.sin(2.0 * math.pi * freq * lt)
                + 0.24 * math.sin(2.0 * math.pi * freq * 2.0 * lt) * math.exp(-lt * 4.2)
            )
            samples[i] += val * env * amp
    write_wav_mono("chime.wav", samples)


def add_marimba(
    raw_l: list[float],
    raw_r: list[float],
    n: int,
    start_sec: float,
    freq: float,
    amp: float,
    pan: float,
    decay: float = 8.5,
) -> None:
    start_idx = int(round(start_sec * SAMPLE_RATE))
    dur_samples = int(round(0.46 * SAMPLE_RATE))
    gl = math.sqrt(max(0.0, 0.5 * (1.0 - pan)))
    gr = math.sqrt(max(0.0, 0.5 * (1.0 + pan)))
    for k in range(dur_samples):
        lt = k / SAMPLE_RATE
        att = min(1.0, lt / 0.003)
        tail = min(1.0, (dur_samples - k) / (0.04 * SAMPLE_RATE))
        body = math.sin(2.0 * math.pi * freq * lt) * math.exp(-lt * decay)
        mallet = math.sin(2.0 * math.pi * freq * 3.98 * lt) * math.exp(-lt * 34.0) * 0.26
        shimmer = math.sin(2.0 * math.pi * freq * 2.0 * lt) * math.exp(-lt * 16.0) * 0.14
        val = (body + mallet + shimmer) * att * tail * amp
        idx = (start_idx + k) % n
        raw_l[idx] += val * gl
        raw_r[idx] += val * gr


def add_pluck(
    raw_l: list[float],
    raw_r: list[float],
    n: int,
    start_sec: float,
    freq: float,
    amp: float,
    pan: float,
) -> None:
    start_idx = int(round(start_sec * SAMPLE_RATE))
    dur_samples = int(round(0.42 * SAMPLE_RATE))
    gl = math.sqrt(max(0.0, 0.5 * (1.0 - pan)))
    gr = math.sqrt(max(0.0, 0.5 * (1.0 + pan)))
    for k in range(dur_samples):
        lt = k / SAMPLE_RATE
        att = min(1.0, lt / 0.0025)
        tail = min(1.0, (dur_samples - k) / (0.04 * SAMPLE_RATE))
        h1 = math.sin(2.0 * math.pi * freq * lt) * math.exp(-lt * 6.8)
        h2 = math.sin(2.0 * math.pi * freq * 2.0 * lt) * math.exp(-lt * 11.5) * 0.42
        h3 = math.sin(2.0 * math.pi * freq * 3.0 * lt) * math.exp(-lt * 18.0) * 0.18
        h4 = math.sin(2.0 * math.pi * freq * 4.0 * lt) * math.exp(-lt * 26.0) * 0.08
        val = (h1 + h2 + h3 + h4) * att * tail * amp
        idx = (start_idx + k) % n
        raw_l[idx] += val * gl
        raw_r[idx] += val * gr


def synth_bg_upbeat_corporate() -> None:
    bpm = 118.0
    beat_sec = 60.0 / bpm
    sixteenth_sec = beat_sec * 0.25
    bar_sec = beat_sec * 4.0
    total_bars = 16
    total_sec = bar_sec * total_bars
    n = int(round(SAMPLE_RATE * total_sec))

    chords = [
        (98.00, [293.66, 392.00, 493.88, 587.33]),
        (73.42, [293.66, 369.99, 440.00, 587.33]),
        (82.41, [293.66, 329.63, 392.00, 493.88]),
        (65.41, [261.63, 329.63, 392.00, 587.33]),
    ]

    melody_a = [
        (0, 783.99, 0.24),
        (3, 987.77, 0.20),
        (6, 1174.66, 0.25),
        (8, 987.77, 0.21),
        (10, 783.99, 0.22),
        (12, 880.00, 0.23),
        (14, 987.77, 0.20),
    ]
    melody_b = [
        (0, 1174.66, 0.25),
        (3, 987.77, 0.20),
        (6, 880.00, 0.22),
        (8, 783.99, 0.23),
        (11, 880.00, 0.21),
        (14, 987.77, 0.24),
    ]
    melody_c = [
        (0, 1567.98, 0.23),
        (2, 1318.51, 0.19),
        (4, 1174.66, 0.22),
        (6, 987.77, 0.21),
        (8, 1174.66, 0.24),
        (11, 1318.51, 0.22),
        (14, 1174.66, 0.21),
    ]

    raw_l = [0.0] * n
    raw_r = [0.0] * n
    rng = random.Random(2026)

    for bar_idx in range(total_bars):
        bass_f, freqs = chords[bar_idx % 4]
        bar_start = bar_idx * bar_sec
        bar_start_idx = int(round(bar_start * SAMPLE_RATE))

        pad_len = int(round((bar_sec + 0.18) * SAMPLE_RATE))
        for k in range(pad_len):
            lt = k / SAMPLE_RATE
            att = min(1.0, lt / 0.08)
            rel = 1.0 if lt < bar_sec else max(0.0, 1.0 - (lt - bar_sec) / 0.18)
            env = (0.5 - 0.5 * math.cos(math.pi * att)) * (0.5 - 0.5 * math.cos(math.pi * rel)) * 0.095
            l_val = 0.0
            r_val = 0.0
            for f_idx, f in enumerate(freqs):
                pan = -0.35 + (f_idx / max(1, len(freqs) - 1)) * 0.7
                gl = math.sqrt(0.5 * (1.0 - pan))
                gr = math.sqrt(0.5 * (1.0 + pan))
                tone = math.sin(2.0 * math.pi * f * lt) + 0.14 * math.sin(2.0 * math.pi * f * 2.0 * lt)
                l_val += tone * gl
                r_val += tone * gr
            idx = (bar_start_idx + k) % n
            raw_l[idx] += l_val * env
            raw_r[idx] += r_val * env

        for eighth in range(8):
            step_sec = bar_start + eighth * (beat_sec * 0.5)
            pf = freqs[eighth % len(freqs)] * (2.0 if eighth in (2, 5, 7) else 1.0)
            pan = -0.34 if eighth % 2 == 0 else 0.34
            add_pluck(raw_l, raw_r, n, step_sec, pf, 0.165, pan)

        melody = melody_a if (bar_idx % 4 in (0, 2)) else melody_b
        if bar_idx >= 8 and bar_idx % 2 == 1:
            melody = melody_c
        for step_idx, m_freq, m_amp in melody:
            m_sec = bar_start + step_idx * sixteenth_sec
            pan = -0.22 + 0.44 * ((step_idx % 3) / 2.0)
            add_marimba(raw_l, raw_r, n, m_sec, m_freq, m_amp, pan)

        for beat_pos in (0.0, 1.5, 2.0, 3.0):
            b_sec = bar_start + beat_pos * beat_sec
            b_start = int(round(b_sec * SAMPLE_RATE))
            b_dur = 0.24 if beat_pos != 1.5 else 0.16
            b_len = int(round(b_dur * SAMPLE_RATE))
            b_amp = 0.18 if beat_pos in (0.0, 2.0) else 0.13
            for k in range(b_len):
                lt = k / SAMPLE_RATE
                att = min(1.0, lt / 0.008)
                rel = min(1.0, (b_dur - lt) / 0.04)
                env = math.exp(-lt * 6.5) * att * rel * b_amp
                val = (
                    math.sin(2.0 * math.pi * bass_f * lt)
                    + 0.32 * math.sin(2.0 * math.pi * bass_f * 2.0 * lt) * math.exp(-lt * 10.0)
                ) * env
                idx = (b_start + k) % n
                raw_l[idx] += val
                raw_r[idx] += val

        for kick_beat in (0.0, 2.0, 3.5):
            if kick_beat == 3.5 and bar_idx % 2 == 0:
                continue
            k_sec = bar_start + kick_beat * beat_sec
            k_start = int(round(k_sec * SAMPLE_RATE))
            k_len = int(round(0.11 * SAMPLE_RATE))
            k_phase = 0.0
            k_gain = 0.28 if kick_beat in (0.0, 2.0) else 0.16
            for k in range(k_len):
                lt = k / SAMPLE_RATE
                kf = 58.0 + 96.0 * math.exp(-lt * 48.0)
                k_phase += 2.0 * math.pi * kf / SAMPLE_RATE
                kenv = math.exp(-lt * 24.0) * min(1.0, lt / 0.003) * k_gain
                kv = math.sin(k_phase) * kenv
                idx = (k_start + k) % n
                raw_l[idx] += kv
                raw_r[idx] += kv

        for clap_beat in (1.0, 3.0):
            c_sec = bar_start + clap_beat * beat_sec
            c_start = int(round(c_sec * SAMPLE_RATE))
            c_len = int(round(0.085 * SAMPLE_RATE))
            hp_prev = 0.0
            lp_prev = 0.0
            for k in range(c_len):
                lt = k / SAMPLE_RATE
                noise = rng.uniform(-1.0, 1.0)
                hp = noise - 0.85 * hp_prev
                hp_prev = noise
                lp_prev = lp_prev + 0.35 * (hp - lp_prev)
                burst_mul = 1.0 + 0.45 * math.exp(-abs(lt - 0.011) * 320.0)
                cenv = math.exp(-lt * 34.0) * min(1.0, lt / 0.0015) * 0.095 * burst_mul
                snap = math.sin(2.0 * math.pi * 245.0 * lt) * math.exp(-lt * 55.0) * 0.065
                cv = lp_prev * cenv + snap
                idx = (c_start + k) % n
                raw_l[idx] += cv * 0.94
                raw_r[idx] += cv * 1.06

        for step16 in range(16):
            s_sec = bar_start + step16 * sixteenth_sec
            s_start = int(round(s_sec * SAMPLE_RATE))
            s_len = int(round(0.032 * SAMPLE_RATE))
            accent = 1.35 if (step16 % 4 == 2) else 0.72
            prev_n = 0.0
            pan = -0.22 if step16 % 2 == 0 else 0.22
            gl = math.sqrt(0.5 * (1.0 - pan))
            gr = math.sqrt(0.5 * (1.0 + pan))
            for k in range(s_len):
                lt = k / SAMPLE_RATE
                noise = rng.uniform(-1.0, 1.0)
                hp = noise - 0.90 * prev_n
                prev_n = noise
                senv = math.exp(-lt * 115.0) * min(1.0, lt / 0.0015) * 0.036 * accent
                sv = hp * senv
                idx = (s_start + k) % n
                raw_l[idx] += sv * gl
                raw_r[idx] += sv * gr

    alpha = (2.0 * math.pi * 6500.0) / (SAMPLE_RATE + 2.0 * math.pi * 6500.0)
    lp_l = raw_l[-1]
    lp_r = raw_r[-1]
    for pass_i in range(2):
        for i in range(n):
            lp_l = lp_l + alpha * (raw_l[i] - lp_l)
            lp_r = lp_r + alpha * (raw_r[i] - lp_r)
            if pass_i == 1:
                raw_l[i] = lp_l
                raw_r[i] = lp_r

    write_wav_stereo("bg-upbeat-corporate.wav", raw_l, raw_r)


if __name__ == "__main__":
    synth_click()
    synth_type()
    synth_whoosh()
    synth_chime()
    synth_bg_upbeat_corporate()
    print("Generated upbeat corporate WAV assets in", os.path.abspath(OUT_DIR))
