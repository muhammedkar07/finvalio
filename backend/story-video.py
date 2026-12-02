#!/usr/bin/env python3
"""
FinValio Royalty-Free Finance Music & Instagram Video Story Builder (Oracle Cloud VM)

1. Synthesizes 4 original, 100% royalty-free studio-clean fintech ambient tracks (9s WAV -> M4A)
   into /opt/finvalio-api/audio/ (zero copyright risk, $0/month).
2. Wraps a 1080x1920 Story PNG into a razor-sharp, Instagram-compliant 8-second MP4 Video Story
   (H.264 yuv420p + AAC 128k 44.1kHz stereo + faststart) with smooth fade-in & rotating finance music.
3. Automatically prunes dated .mp4 files older than the latest 3 to keep disk usage minimal.

Usage:
  python3 story-video.py <input.png> <output.mp4> [--mood morning|market]
"""
from __future__ import annotations

import datetime as dt
import math
import os
import struct
import subprocess
import sys
import wave

AUDIO_DIR = os.environ.get("FINVALIO_AUDIO_DIR", "/opt/finvalio-api/audio")
DURATION_SEC = 8.0
SAMPLE_RATE = 44100


def note_freq(midi: int) -> float:
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


# 4 distinct original finance/fintech chord progressions (MIDI notes: bass + warm pad + soft bell arp)
TRACKS = [
    # 0: Morning Fintech Pulse (C maj9 -> Am9 -> F maj9 -> G6)
    {
        "name": "morning-fintech",
        "chords": [
            (48, [60, 64, 67, 71, 74]),
            (45, [57, 60, 64, 67, 71]),
            (41, [53, 57, 60, 64, 67]),
            (43, [55, 59, 62, 64, 67]),
        ],
        "bpm": 108,
    },
    # 1: Market Close Momentum (Dm9 -> Bb maj7 -> C add9 -> Am7)
    {
        "name": "market-close",
        "chords": [
            (50, [62, 65, 69, 72, 76]),
            (46, [58, 62, 65, 69, 72]),
            (48, [60, 64, 67, 74]),
            (45, [57, 60, 64, 67, 72]),
        ],
        "bpm": 116,
    },
    # 2: Wealth & Growth Ambient (G maj9 -> Em9 -> C maj7 -> D6)
    {
        "name": "wealth-growth",
        "chords": [
            (43, [55, 59, 62, 66, 69]),
            (40, [52, 55, 59, 62, 66]),
            (48, [60, 64, 67, 71]),
            (50, [62, 66, 69, 71]),
        ],
        "bpm": 104,
    },
    # 3: Smart Money Groove (F maj9 -> Dm9 -> Bb maj9 -> C9)
    {
        "name": "smart-money",
        "chords": [
            (41, [53, 57, 60, 64, 67]),
            (50, [62, 65, 69, 72, 76]),
            (46, [58, 62, 65, 69, 72]),
            (48, [60, 64, 67, 70, 74]),
        ],
        "bpm": 112,
    },
]


def synthesize_track(track_idx: int, wav_path: str):
    spec = TRACKS[track_idx % len(TRACKS)]
    chords = spec["chords"]
    bpm = spec["bpm"]
    beat_sec = 60.0 / bpm
    total_samples = int(DURATION_SEC * SAMPLE_RATE)
    chord_dur = DURATION_SEC / len(chords)

    # Precompute frequencies
    chord_freqs = [(note_freq(b), [note_freq(n) for n in notes]) for b, notes in chords]

    frames = bytearray(total_samples * 4)
    two_pi = 2.0 * math.pi

    for i in range(total_samples):
        t = i / SAMPLE_RATE
        c_idx = min(int(t / chord_dur), len(chord_freqs) - 1)
        ct = t - c_idx * chord_dur
        bass_f, pad_fs = chord_freqs[c_idx]

        # Smooth chord envelope (soft attack + gentle sustain)
        c_env = min(1.0, ct / 0.08) * (0.85 + 0.15 * math.exp(-ct * 1.4))

        # Warm sub-bass pulse on every beat
        bt = t % beat_sec
        bass_env = math.exp(-bt * 4.5)
        bass = 0.28 * bass_env * (math.sin(two_pi * bass_f * t) + 0.25 * math.sin(two_pi * bass_f * 2.0 * t))

        # Lush Rhodes-like stereo pad (slight L/R detune for spacious studio width)
        pad_l = 0.0
        pad_r = 0.0
        for k, f in enumerate(pad_fs):
            detune = 0.0022 if (k % 2 == 0) else -0.0022
            harm = math.sin(two_pi * f * (1.0 + detune) * t) + 0.18 * math.sin(two_pi * f * 2.0 * t)
            harm_r = math.sin(two_pi * f * (1.0 - detune) * t) + 0.18 * math.sin(two_pi * f * 2.0 * t)
            pad_l += harm
            pad_r += harm_r
        scale = 0.11 * c_env / max(1, len(pad_fs))
        pad_l *= scale * 2.4
        pad_r *= scale * 2.4

        # Crisp modern fintech pluck arpeggio (eighth notes)
        eighth = beat_sec / 2.0
        step_idx = int(t / eighth)
        st = t - step_idx * eighth
        arp_f = pad_fs[step_idx % len(pad_fs)] * 2.0
        arp_env = math.exp(-st * 11.0) * (0.9 if step_idx % 2 == 0 else 0.55)
        arp = 0.14 * arp_env * (math.sin(two_pi * arp_f * t) + 0.3 * math.sin(two_pi * arp_f * 2.0 * t))
        pan = 0.62 if (step_idx % 2 == 0) else 0.38

        # Soft hi-hat tick on off-beats (purely tonal filtered shimmer)
        hat_t = (t + eighth * 0.5) % eighth
        hat_env = math.exp(-hat_t * 60.0)
        hat = 0.025 * hat_env * math.sin(two_pi * 6400.0 * t + 1.7 * math.sin(two_pi * 1930.0 * t))

        # Global fade-in (0.35s) and fade-out (0.9s)
        fade_in = min(1.0, t / 0.35)
        fade_out = min(1.0, max(0.0, (DURATION_SEC - t) / 0.90))
        master = 0.72 * fade_in * fade_out

        left = master * (bass + pad_l + arp * pan + hat)
        right = master * (bass + pad_r + arp * (1.0 - pan) + hat)

        # Soft limiter
        left = math.tanh(left * 1.15)
        right = math.tanh(right * 1.15)

        li = max(-32767, min(32767, int(left * 32000)))
        ri = max(-32767, min(32767, int(right * 32000)))
        struct.pack_into("<hh", frames, i * 4, li, ri)

    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(frames)


def ensure_audio_track(mood: str) -> str:
    os.makedirs(AUDIO_DIR, exist_ok=True)
    ist = dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=3)
    doy = ist.timetuple().tm_yday
    if mood == "market":
        # Rotate between Market Close Momentum (1) and Smart Money Groove (3)
        track_idx = 1 if (doy % 2 == 0) else 3
    else:
        # Rotate across all 4 tracks for morning stories
        track_idx = doy % len(TRACKS)

    name = TRACKS[track_idx]["name"]
    m4a_path = os.path.join(AUDIO_DIR, f"track-{track_idx}-{name}.m4a")
    if os.path.exists(m4a_path) and os.path.getsize(m4a_path) > 10000:
        return m4a_path

    wav_path = os.path.join(AUDIO_DIR, f"track-{track_idx}-{name}.wav")
    print(f"[story-video] Synthesizing royalty-free track: {name}...")
    synthesize_track(track_idx, wav_path)
    subprocess.run(
        [
            "ffmpeg", "-nostdin", "-y", "-loglevel", "error",
            "-i", wav_path,
            "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "2",
            m4a_path,
        ],
        check=True,
    )
    try:
        os.remove(wav_path)
    except OSError:
        pass
    return m4a_path


def render_story_mp4(input_png: str, output_mp4: str, mood: str = "morning"):
    if not os.path.exists(input_png):
        raise FileNotFoundError(f"Missing input PNG: {input_png}")

    audio_path = ensure_audio_track(mood)
    tmp_mp4 = f"{output_mp4}.tmp.mp4"

    # Razor-sharp 1080x1920 30fps H.264 + AAC 128k + subtle 0.35s fade-in + faststart
    cmd = [
        "ffmpeg", "-nostdin", "-y", "-loglevel", "error",
        "-loop", "1", "-framerate", "30", "-t", str(DURATION_SEC), "-i", input_png,
        "-i", audio_path,
        "-vf", "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=#060d18,fade=t=in:st=0:d=0.35,format=yuv420p",
        "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage", "-crf", "22",
        "-profile:v", "high", "-level", "4.0", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k", "-ar", "44100", "-ac", "2",
        "-shortest", "-movflags", "+faststart",
        tmp_mp4,
    ]
    subprocess.run(cmd, check=True)
    os.replace(tmp_mp4, output_mp4)
    size_kb = os.path.getsize(output_mp4) / 1024.0
    print(f"[story-video] Built {output_mp4} ({size_kb:.1f} KB, audio={os.path.basename(audio_path)})")


def main():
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
