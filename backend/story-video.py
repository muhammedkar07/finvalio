#!/usr/bin/env python3
"""
FinValio Creative Royalty-Free Studio Music & Video Story Builder (Oracle Cloud VM)

1. Synthesizes 6 genuinely musical, modern, 100% royalty-free studio-mastered tracks (16s WAV -> M4A)
   into /opt/finvalio-api/audio/ (zero copyright risk, $0/month):
     0: Lo-Fi Chill Rhodes (88 BPM, swung groove, 808 kick, brush snare, warm FM Rhodes)
     1: Deep House Fintech (118 BPM, 4-on-the-floor kick, offbeat hats, snappy clap, house stabs)
     2: Marimba Broadcast (104 BPM, modern financial news marimba/kalimba pulse, shaker, deep swells)
     3: Neon Synthwave Drive (112 BPM, sidechained bass, retro snare, stereo ping-pong arp, lush pad)
     4: Minimal Dark Finance (132 BPM half-time, deep 808 bass, crisp snare, rolling hats, moody keys)
     5: Warm Acoustic Pluck (96 BPM, plucked harp/guitar harmonics, cajon thump & rim, soft bell lead)
2. Wraps a 1080x1920 Story PNG into a razor-sharp, Instagram-compliant 8-second MP4 Video Story.

Usage:
  python3 story-video.py <input.png> <output.mp4> [--mood morning|market]
  python3 story-video.py --regen-audio
"""
from __future__ import annotations

import datetime as dt
import math
import os
import random
import struct
import subprocess
import sys
import wave

AUDIO_DIR = os.environ.get("FINVALIO_AUDIO_DIR", "/opt/finvalio-api/audio")
STORY_DURATION_SEC = 8.0
TRACK_DURATION_SEC = 16.0
SAMPLE_RATE = 44100


def note_freq(midi: int) -> float:
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


TRACKS = [
    {
        "name": "lofi-fintech",
        "style": "lofi",
        "bpm": 88,
        "chords": [
            (48, [60, 64, 67, 71, 74]),  # Cmaj9
            (45, [57, 60, 64, 67, 71]),  # Am9
            (41, [53, 57, 60, 64, 69]),  # Fmaj9
            (43, [55, 59, 62, 65, 69]),  # G13
        ],
    },
    {
        "name": "deep-house-pulse",
        "style": "house",
        "bpm": 118,
        "chords": [
            (45, [57, 60, 64, 67, 71]),  # Am9
            (41, [53, 57, 60, 64, 67]),  # Fmaj7
            (48, [60, 64, 67, 71, 74]),  # Cmaj9
            (43, [55, 59, 62, 67, 71]),  # Gmaj7
        ],
    },
    {
        "name": "marimba-broadcast",
        "style": "marimba",
        "bpm": 104,
        "chords": [
            (50, [62, 65, 69, 72, 76]),  # Dm9
            (46, [58, 62, 65, 69, 72]),  # Bbmaj7
            (48, [60, 64, 67, 74, 76]),  # Cadd9
            (45, [57, 60, 64, 67, 72]),  # Am7
        ],
    },
    {
        "name": "synthwave-neon",
        "style": "synthwave",
        "bpm": 112,
        "chords": [
            (40, [52, 55, 59, 62, 66]),  # Em9
            (48, [60, 64, 67, 71, 74]),  # Cmaj9
            (43, [55, 59, 62, 66, 69]),  # Gmaj9
            (50, [62, 66, 69, 73, 76]),  # Dmaj9
        ],
    },
    {
        "name": "minimal-dark-beat",
        "style": "trap",
        "bpm": 132,
        "chords": [
            (48, [60, 63, 67, 70, 74]),  # Cm9
            (44, [56, 60, 63, 67, 70]),  # Abmaj7
            (46, [58, 62, 65, 68, 72]),  # Bb9
            (43, [55, 58, 62, 65, 67]),  # Gm7
        ],
    },
    {
        "name": "acoustic-chill-pluck",
        "style": "acoustic",
        "bpm": 96,
        "chords": [
            (43, [55, 59, 62, 66, 69]),  # Gmaj9
            (50, [62, 66, 69, 71, 76]),  # D6/9
            (40, [52, 55, 59, 62, 66]),  # Em9
            (48, [60, 64, 67, 71, 74]),  # Cmaj9
        ],
    },
]


def _kick(dt_sec: float, punch: float = 155.0, base: float = 46.0, decay: float = 9.0) -> float:
    if dt_sec < 0.0 or dt_sec > 0.35:
        return 0.0
    env = math.exp(-dt_sec * decay)
    # Pitch drops exponentially from punch -> base for studio 808/house thump
    phase = 2.0 * math.pi * (base * dt_sec + (punch - base) * (1.0 - math.exp(-dt_sec * 38.0)) / 38.0)
    click = math.exp(-dt_sec * 160.0) * math.sin(2.0 * math.pi * 1200.0 * dt_sec) * 0.25
    return env * (math.sin(phase) + click)


def _snare(dt_sec: float, noise: float, decay: float = 16.0, body_hz: float = 195.0) -> float:
    if dt_sec < 0.0 or dt_sec > 0.25:
        return 0.0
    body = math.exp(-dt_sec * 24.0) * math.sin(2.0 * math.pi * body_hz * dt_sec) * 0.45
    wire = math.exp(-dt_sec * decay) * noise * 0.75
    return body + wire


def _hat(dt_sec: float, noise: float, decay: float = 55.0) -> float:
    if dt_sec < 0.0 or dt_sec > 0.12:
        return 0.0
    return math.exp(-dt_sec * decay) * noise


def _fm_rhodes(t: float, f: float, ct: float) -> float:
    # Warm electric piano: bell tine attack + smooth fundamental sustain
    tine_env = math.exp(-ct * 7.5)
    body_env = math.exp(-ct * 1.1)
    mod = 1.6 * tine_env * math.sin(2.0 * math.pi * f * 2.0 * t)
    return body_env * math.sin(2.0 * math.pi * f * t + mod)


def _fm_marimba(t: float, f: float, st: float) -> float:
    # Woody percussive marimba: fast attack, 4th-harmonic transient, crisp decay
    env = math.exp(-st * 11.5)
    mod = 0.85 * math.exp(-st * 30.0) * math.sin(2.0 * math.pi * f * 3.98 * t)
    return env * math.sin(2.0 * math.pi * f * t + mod)


def _pluck(t: float, f: float, st: float) -> float:
    # Warm acoustic-style harmonic pluck
    env = math.exp(-st * 6.5)
    h2 = math.exp(-st * 11.0) * 0.42 * math.sin(2.0 * math.pi * f * 2.0 * t)
    h3 = math.exp(-st * 17.0) * 0.20 * math.sin(2.0 * math.pi * f * 3.0 * t)
    return env * (math.sin(2.0 * math.pi * f * t) + h2 + h3)


def synthesize_track(track_idx: int, wav_path: str):
    spec = TRACKS[track_idx % len(TRACKS)]
    style = spec["style"]
    chords = spec["chords"]
    bpm = spec["bpm"]
    beat_sec = 60.0 / bpm
    sixteenth = beat_sec / 4.0
    total_samples = int(TRACK_DURATION_SEC * SAMPLE_RATE)

    # 2 bars (8 beats) per full 4-chord cycle, repeating seamlessly across 16s
    chord_dur = beat_sec * 2.0
    chord_freqs = [(note_freq(b), [note_freq(n) for n in notes]) for b, notes in chords]

    rng = random.Random(1000 + track_idx * 77)
    frames = bytearray(total_samples * 4)
    two_pi = 2.0 * math.pi

    # Simple 1-pole high-pass noise filter state for crisp hats/snares
    prev_n = 0.0
    lp_l = 0.0
    lp_r = 0.0

    for i in range(total_samples):
        t = i / SAMPLE_RATE
        raw_n = rng.uniform(-1.0, 1.0)
        hp_n = raw_n - 0.82 * prev_n
        prev_n = raw_n

        c_idx = int(t / chord_dur) % len(chord_freqs)
        ct = t % chord_dur
        bass_f, pad_fs = chord_freqs[c_idx]

        # Step counters inside a 16-step (1-bar) grid
        step_total = int(t / sixteenth)
        step = step_total % 16
        st = t - step_total * sixteenth

        # Calculate time since most recent kick / snare / hat triggers
        kick_v = 0.0
        snare_v = 0.0
        hat_v = 0.0
        sidechain = 1.0
        left_inst = 0.0
        right_inst = 0.0

        if style == "lofi":
            # Swung Lo-Fi groove: kick on 0, 7, 10; brush snare on 4, 12; swung 8th hats
            if step in (0, 7, 10):
                kick_v = 0.55 * _kick(st, punch=135.0, base=44.0, decay=10.0)
            if step in (4, 12):
                snare_v = 0.34 * _snare(st, hp_n, decay=18.0, body_hz=185.0)
            if step % 2 == 0:
                hat_v = 0.09 * _hat(st, hp_n, decay=58.0) * (1.0 if step % 4 == 2 else 0.65)
            # Sidechain duck on beat 0 and 10
            if step in (0, 10):
                sidechain = 0.55 + 0.45 * min(1.0, st / (sixteenth * 0.8))

            # Warm FM Rhodes chords (re-struck smoothly on each chord change)
            rh_l = rh_r = 0.0
            for k, f in enumerate(pad_fs):
                det = 0.0020 if (k % 2 == 0) else -0.0020
                rh_l += _fm_rhodes(t, f * (1.0 + det), ct)
                rh_r += _fm_rhodes(t, f * (1.0 - det), ct)
            rh_l *= 0.14 * sidechain
            rh_r *= 0.14 * sidechain

            # Warm walking sub-bass
            b_step_t = t % (beat_sec * 2.0)
            b_env = min(1.0, b_step_t / 0.02) * math.exp(-b_step_t * 1.4)
            bass = 0.32 * b_env * (math.sin(two_pi * bass_f * t) + 0.2 * math.sin(two_pi * bass_f * 2.0 * t))

            # Gentle melodic top-note bell every 4 steps
            mel_idx = (step_total // 4) % len(pad_fs)
            mel_t = t % (beat_sec)
            mel_f = pad_fs[mel_idx] * 2.0
            mel = 0.10 * _pluck(t, mel_f, mel_t)
            pan = 0.65 if (mel_idx % 2 == 0) else 0.35
            left_inst = bass + rh_l + mel * pan
            right_inst = bass + rh_r + mel * (1.0 - pan)

        elif style == "house":
            # Deep House 4-on-the-floor kick (0,4,8,12), clap on 4,12, offbeat open hat on 2,6,10,14
            if step % 4 == 0:
                kick_v = 0.62 * _kick(st, punch=165.0, base=48.0, decay=11.0)
                sidechain = 0.42 + 0.58 * min(1.0, st / (sixteenth * 0.95))
            if step in (4, 12):
                snare_v = 0.36 * _snare(st, hp_n, decay=20.0, body_hz=230.0)
            if step % 4 == 2:
                hat_v = 0.14 * _hat(st, hp_n, decay=26.0)
            elif step % 2 == 1:
                hat_v = 0.05 * _hat(st, hp_n, decay=70.0)

            # Syncopated house chord stabs on steps 0, 3, 6, 10, 14
            stab_v = 0.0
            if step in (0, 3, 6, 10, 14):
                stab_env = math.exp(-st * 11.0)
                for f in pad_fs[:4]:
                    stab_v += math.sin(two_pi * f * t) + 0.3 * math.sin(two_pi * f * 2.0 * t)
                stab_v *= 0.08 * stab_env

            # Groovy octave bassline
            b_mult = 2.0 if step in (2, 6, 10, 14) else 1.0
            b_env = math.exp(-st * 7.5) if step % 2 == 0 else math.exp(-st * 12.0)
            bass = 0.34 * sidechain * b_env * (math.sin(two_pi * bass_f * b_mult * t) + 0.25 * math.sin(two_pi * bass_f * b_mult * 2.0 * t))

            # Lush stereo pad underneath
            pad_l = pad_r = 0.0
            for k, f in enumerate(pad_fs[:4]):
                d = 0.003 if k % 2 == 0 else -0.003
                pad_l += math.sin(two_pi * f * (1.0 + d) * t)
                pad_r += math.sin(two_pi * f * (1.0 - d) * t)
            pad_l *= 0.055 * sidechain
            pad_r *= 0.055 * sidechain

            left_inst = bass + pad_l + stab_v * 0.62
            right_inst = bass + pad_r + stab_v * 0.38

        elif style == "marimba":
            # Modern financial broadcast pulse (Bloomberg/CNBC style)
            if step in (0, 6, 8, 14):
                kick_v = 0.44 * _kick(st, punch=125.0, base=50.0, decay=12.0)
            if step in (4, 12):
                snare_v = 0.18 * _snare(st, hp_n, decay=32.0, body_hz=260.0)
            # Crisp 16th shaker groove
            shaker_accent = 1.0 if step % 4 == 2 else (0.55 if step % 2 == 0 else 0.3)
            hat_v = 0.065 * shaker_accent * _hat(st, hp_n, decay=62.0)

            # Syncopated marimba arpeggio pattern
            pattern = [0, 2, 1, 3, 2, 4, 3, 1, 0, 3, 2, 4, 1, 2, 4, 3]
            m_note = pad_fs[pattern[step] % len(pad_fs)]
            m_oct = 2.0 if step in (5, 11, 14) else 1.0
            mar = 0.22 * _fm_marimba(t, m_note * m_oct, st)
            pan = 0.35 + 0.30 * ((step % 4) / 3.0)

            # Deep warm broadcast sub-swell
            swell = 0.28 * (0.7 + 0.3 * math.sin(two_pi * (t / chord_dur))) * math.sin(two_pi * bass_f * t)
            left_inst = swell + mar * pan
            right_inst = swell + mar * (1.0 - pan)

        elif style == "synthwave":
            # Retro-modern fintech drive
            if step in (0, 4, 8, 12):
                kick_v = 0.58 * _kick(st, punch=160.0, base=45.0, decay=10.5)
                sidechain = 0.45 + 0.55 * min(1.0, st / (sixteenth * 0.9))
            if step in (4, 12):
                snare_v = 0.38 * _snare(st, hp_n, decay=14.0, body_hz=210.0)
            if step % 2 == 1:
                hat_v = 0.09 * _hat(st, hp_n, decay=48.0)

            # Driving 8th-note pulsing bass
            eig_t = t % (beat_sec / 2.0)
            b_env = math.exp(-eig_t * 8.0)
            bass = 0.34 * sidechain * b_env * (math.sin(two_pi * bass_f * t) + 0.45 * math.sin(two_pi * bass_f * 2.0 * t) + 0.2 * math.sin(two_pi * bass_f * 3.0 * t))

            # Sparkling stereo ping-pong 16th arpeggio
            arp_f = pad_fs[step % len(pad_fs)] * (2.0 if step >= 8 else 1.0)
            arp = 0.16 * _pluck(t, arp_f, st)
            pan = 0.74 if (step % 2 == 0) else 0.26

            # Lush detuned wide pad
            pad_l = pad_r = 0.0
            for k, f in enumerate(pad_fs):
                d = 0.0035 if k % 2 == 0 else -0.0035
                pad_l += math.sin(two_pi * f * (1.0 + d) * t)
                pad_r += math.sin(two_pi * f * (1.0 - d) * t)
            pad_l *= 0.06 * sidechain
            pad_r *= 0.06 * sidechain

            left_inst = bass + pad_l + arp * pan
            right_inst = bass + pad_r + arp * (1.0 - pan)

        elif style == "trap":
            # Minimal dark finance beat (half-time 132 BPM = 66 BPM groove)
            if step in (0, 10, 14):
                kick_v = 0.62 * _kick(st, punch=150.0, base=40.0, decay=7.5)
            if step == 8:
                snare_v = 0.42 * _snare(st, hp_n, decay=16.0, body_hz=205.0)
            # Rolling trap hi-hats (fast 32nd roll on steps 12-13)
            if step in (12, 13):
                roll_t = st % (sixteenth / 2.0)
                hat_v = 0.11 * _hat(roll_t, hp_n, decay=75.0)
            elif step % 2 == 0:
                hat_v = 0.09 * _hat(st, hp_n, decay=60.0)

            # Deep 808 sub bass
            b_env = math.exp(-ct * 1.1)
            bass = 0.36 * b_env * (math.sin(two_pi * bass_f * t) + 0.18 * math.sin(two_pi * bass_f * 2.0 * t))

            # Atmospheric moody minor-9th electric keys
            k_l = k_r = 0.0
            for k, f in enumerate(pad_fs):
                d = 0.0025 if k % 2 == 0 else -0.0025
                k_l += _fm_rhodes(t, f * (1.0 + d), ct)
                k_r += _fm_rhodes(t, f * (1.0 - d), ct)
            k_l *= 0.11
            k_r *= 0.11

            left_inst = bass + k_l
            right_inst = bass + k_r

        else:  # acoustic
            # Warm acoustic pluck + cajon-style thump & rim
            if step in (0, 6, 10):
                kick_v = 0.42 * _kick(st, punch=110.0, base=52.0, decay=13.0)
            if step in (4, 12):
                snare_v = 0.22 * _snare(st, hp_n, decay=30.0, body_hz=310.0)
            if step % 2 == 0:
                hat_v = 0.05 * _hat(st, hp_n, decay=65.0)

            # Strummed plucked chord arpeggio (gentle acoustic feel)
            strum_l = strum_r = 0.0
            for k, f in enumerate(pad_fs):
                offset = k * 0.032
                dt_k = ct - offset
                if dt_k >= 0.0:
                    v = _pluck(t, f, dt_k)
                    p = 0.35 + 0.30 * (k / max(1, len(pad_fs) - 1))
                    strum_l += v * p
                    strum_r += v * (1.0 - p)
            strum_l *= 0.16
            strum_r *= 0.16

            # Soft melodic fingerpick every quarter note
            q_idx = int(t / beat_sec) % len(pad_fs)
            q_t = t % beat_sec
            lead = 0.12 * _pluck(t, pad_fs[q_idx] * 2.0, q_t)
            bass = 0.24 * math.exp(-ct * 1.5) * math.sin(two_pi * bass_f * t)

            left_inst = bass + strum_l + lead * 0.58
            right_inst = bass + strum_r + lead * 0.42

        # Smooth global fade-in (0.25s) and gentle tail fade-out (0.45s) for seamless looping
        fade_in = min(1.0, t / 0.25)
        fade_out = min(1.0, max(0.0, (TRACK_DURATION_SEC - t) / 0.45))
        master = 0.78 * fade_in * fade_out

        raw_l = master * (left_inst + kick_v + snare_v * 0.95 + hat_v * 0.85)
        raw_r = master * (right_inst + kick_v + snare_v * 1.05 + hat_v * 1.15)

        # Gentle warmth smoothing + soft tape saturation limiter
        lp_l = 0.86 * raw_l + 0.14 * lp_l
        lp_r = 0.86 * raw_r + 0.14 * lp_r
        out_l = math.tanh(lp_l * 1.12)
        out_r = math.tanh(lp_r * 1.12)

        li = max(-32767, min(32767, int(out_l * 31500)))
        ri = max(-32767, min(32767, int(out_r * 31500)))
        struct.pack_into("<hh", frames, i * 4, li, ri)

    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(frames)


def _master_to_m4a(wav_path: str, m4a_path: str):
    # Studio mastering: clean sub-32Hz rumble, silky top, subtle stereo room ambience, balanced loudness
    af = "highpass=f=32,lowpass=f=15500,aecho=0.8:0.86:38|68:0.15|0.09,dynaudnorm=f=150:g=11:p=0.92"
    subprocess.run(
        [
            "ffmpeg", "-nostdin", "-y", "-loglevel", "error",
            "-i", wav_path,
            "-af", af,
            "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2",
            m4a_path,
        ],
        check=True,
    )
    try:
        os.remove(wav_path)
    except OSError:
        pass


def regenerate_all_tracks():
    os.makedirs(AUDIO_DIR, exist_ok=True)
    # Remove any old legacy track-*.m4a files first
    for f in os.listdir(AUDIO_DIR):
        if f.startswith("track-") and (f.endswith(".m4a") or f.endswith(".wav")):
            try:
                os.remove(os.path.join(AUDIO_DIR, f))
            except OSError:
                pass
    for idx, spec in enumerate(TRACKS):
        name = spec["name"]
        wav_path = os.path.join(AUDIO_DIR, f"track-{idx}-{name}.wav")
        m4a_path = os.path.join(AUDIO_DIR, f"track-{idx}-{name}.m4a")
        print(f"[story-video] Synthesizing studio track {idx + 1}/{len(TRACKS)}: {name} ({spec['bpm']} BPM)...")
        synthesize_track(idx, wav_path)
        _master_to_m4a(wav_path, m4a_path)
        print(f"[story-video] Ready: {m4a_path} ({os.path.getsize(m4a_path) / 1024.0:.1f} KB)")


def ensure_audio_track(mood: str) -> str:
    os.makedirs(AUDIO_DIR, exist_ok=True)
    ist = dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=3)
    doy = ist.timetuple().tm_yday
    if mood == "market":
        # Rotate between energetic/broadcast styles: deep-house (1), marimba (2), synthwave (3), trap (4)
        pool = [1, 2, 3, 4]
        track_idx = pool[doy % len(pool)]
    else:
        track_idx = doy % len(TRACKS)

    name = TRACKS[track_idx]["name"]
    m4a_path = os.path.join(AUDIO_DIR, f"track-{track_idx}-{name}.m4a")
    if os.path.exists(m4a_path) and os.path.getsize(m4a_path) > 20000:
        return m4a_path

    wav_path = os.path.join(AUDIO_DIR, f"track-{track_idx}-{name}.wav")
    print(f"[story-video] Synthesizing studio track: {name}...")
    synthesize_track(track_idx, wav_path)
    _master_to_m4a(wav_path, m4a_path)
    return m4a_path


def render_story_mp4(input_png: str, output_mp4: str, mood: str = "morning"):
    if not os.path.exists(input_png):
        raise FileNotFoundError(f"Missing input PNG: {input_png}")

    audio_path = ensure_audio_track(mood)
    tmp_mp4 = f"{output_mp4}.tmp.mp4"

    cmd = [
        "ffmpeg", "-nostdin", "-y", "-loglevel", "error",
        "-loop", "1", "-framerate", "30", "-t", str(STORY_DURATION_SEC), "-i", input_png,
        "-i", audio_path,
        "-vf", "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=#060d18,fade=t=in:st=0:d=0.35,format=yuv420p",
        "-af", f"afade=t=out:st={STORY_DURATION_SEC - 0.8:.2f}:d=0.8",
        "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage", "-crf", "22",
        "-profile:v", "high", "-level", "4.0", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2",
        "-shortest", "-movflags", "+faststart",
        tmp_mp4,
    ]
    subprocess.run(cmd, check=True)
    os.replace(tmp_mp4, output_mp4)
    size_kb = os.path.getsize(output_mp4) / 1024.0
    print(f"[story-video] Built {output_mp4} ({size_kb:.1f} KB, audio={os.path.basename(audio_path)})")


def main():
    if "--regen-audio" in sys.argv:
        regenerate_all_tracks()
        return
    if len(sys.argv) < 3:
        print("Usage: python3 story-video.py <input.png> <output.mp4> [--mood morning|market]", file=sys.stderr)
        sys.exit(2)
    input_png = sys.argv[1]
    output_mp4 = sys.argv[2]
    mood = "morning"
    if "--mood" in sys.argv:
        idx = sys.argv.index("--mood")
        if idx + 1 < len(sys.argv):
            mood = sys.argv[idx + 1]
    render_story_mp4(input_png, output_mp4, mood=mood)


if __name__ == "__main__":
    main()
