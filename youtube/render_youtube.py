#!/usr/bin/env python3
"""
FinValio Autonomous YouTube Video Engine (Shorts 9:16 + Long-Form 16:9 + Thumbnail + Chapters)
Uses 100% free tools:
  - Microsoft Azure Neural Turkish TTS via edge-tts (tr-TR-AhmetNeural / tr-TR-EmelNeural)
  - Pillow for crisp Bloomberg/FinValio broadcast cards & 1280x720 thumbnails
  - FFmpeg for smooth Ken Burns motion, synced audio, subtitles, and H.264/AAC MP4 output

Usage:
  python youtube/render_youtube.py youtube/scripts/kasim-2026-enflasyon-shorts.json
"""
import asyncio
import json
import math
import os
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
ICON_PATH = ROOT / "public" / "icon-512.png"

# Wire in FinValio's upgraded Turkish+English yt-script & yt-package linters
sys.path.insert(0, str(ROOT / ".agent" / "skills" / "yt-script"))
sys.path.insert(0, str(ROOT / ".agent" / "skills" / "yt-package"))
try:
    import hookscore as _hookscore
    import title as _title_linter
except Exception:
    _hookscore = None
    _title_linter = None

FONT_BOLD = [
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
FONT_REG = [
    r"C:\Windows\Fonts\segoeui.ttf",
    r"C:\Windows\Fonts\arial.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]

ACCENTS = {
    "amber": ((245, 158, 11), (253, 224, 71), (82, 48, 8)),
    "emerald": ((16, 185, 129), (110, 231, 183), (6, 78, 59)),
    "sky": ((56, 189, 248), (186, 230, 253), (12, 74, 110)),
}


def load_font(size: int, bold: bool = False):
    for p in (FONT_BOLD if bold else FONT_REG):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font, max_w: int) -> list[str]:
    words = text.split()
    lines, cur = [], []
    for w in words:
        trial = " ".join(cur + [w])
        if draw.textlength(trial, font=font) <= max_w or not cur:
            cur.append(w)
        else:
            lines.append(" ".join(cur))
            cur = [w]
    if cur:
        lines.append(" ".join(cur))
    return lines


def draw_bg(w: int, h: int, accent_rgb=(16, 185, 129)) -> Image.Image:
    img = Image.new("RGB", (w, h), (5, 15, 30))
    draw = ImageDraw.Draw(img)
    for y in range(h):
        ratio = y / max(1, h - 1)
        r = int(5 + (14 - 5) * (1 - abs(ratio - 0.30)))
        g = int(16 + (38 - 16) * (1 - abs(ratio - 0.28)))
        b = int(32 + (68 - 32) * (1 - abs(ratio - 0.32)))
        draw.line([(0, y), (w, y)], fill=(r, g, b))
    for x in range(0, w, 64):
        draw.line([(x, 0), (x, h)], fill=(12, 36, 56), width=1)
    for y in range(0, h, 64):
        draw.line([(0, y), (w, y)], fill=(12, 36, 56), width=1)
    draw.rectangle([(0, 0), (w, 14)], fill=accent_rgb)
    return img


def paste_logo(img: Image.Image, x: int, y: int, size: int = 72):
    if ICON_PATH.exists():
        icon = Image.open(ICON_PATH).convert("RGBA").resize((size, size), Image.LANCZOS)
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).rounded_rectangle([(0, 0), (size, size)], radius=size // 4, fill=255)
        img.paste(icon, (x, y), mask)


def render_shorts_scene(scene: dict, meta: dict, idx: int, total: int, out_png: Path):
    W, H = 1080, 1920
    accent, accent_light, pill_fill = ACCENTS.get(scene.get("accent", "emerald"), ACCENTS["emerald"])
    img = draw_bg(W, H, accent)
    draw = ImageDraw.Draw(img)

    # Progress bar at top
    bar_w = int((W - 128) * ((idx + 1) / max(1, total)))
    draw.rounded_rectangle([(64, 48), (W - 64, 60)], radius=6, fill=(20, 46, 76))
    draw.rounded_rectangle([(64, 48), (64 + bar_w, 60)], radius=6, fill=accent)

    # Brand header (safe below Shorts top UI)
    paste_logo(img, 64, 118, 76)
    draw.text((160, 118), "FinValio", font=load_font(44, True), fill=(255, 255, 255))
    draw.text((162, 168), meta.get("subtitle", "Resmî Veri & Finans Analizi"), font=load_font(22, False), fill=(148, 163, 184))

    date_txt = meta.get("dateLabel", "")
    if date_txt:
        f_date = load_font(22, True)
        dw = draw.textlength(date_txt, font=f_date)
        draw.rounded_rectangle([(W - 64 - dw - 40, 130), (W - 64, 180)], radius=24, fill=(15, 38, 66), outline=(51, 90, 128), width=2)
        draw.text((W - 64 - dw - 20, 142), date_txt, font=f_date, fill=(226, 232, 240))

    # Pill
    kicker = scene.get("kicker") or meta.get("badge", "FİNVALİO ÖZET")
    f_pill = load_font(24, True)
    pw = draw.textlength(kicker, font=f_pill)
    draw.rounded_rectangle([(64, 250), (min(W - 64, 64 + pw + 48), 308)], radius=28, fill=pill_fill, outline=accent, width=2)
    draw.text((88, 265), kicker, font=f_pill, fill=accent_light)

    # Headline
    f_head = load_font(56, True)
    y_cur = 345
    for line in wrap_text(draw, scene.get("headline", ""), f_head, W - 128)[:3]:
        draw.text((64, y_cur), line, font=f_head, fill=(255, 255, 255))
        y_cur += 70

    # Hero Stat Card
    y_card = max(y_cur + 30, 540)
    big_stat = scene.get("big_stat", "")
    sub_stat = scene.get("sub_stat", "")
    if big_stat:
        card_h = 310 if sub_stat else 250
        draw.rounded_rectangle([(64, y_card), (W - 64, y_card + card_h)], radius=32, fill=(11, 31, 58), outline=accent, width=3)
        if scene.get("stat_label"):
            draw.text((100, y_card + 34), scene["stat_label"].upper(), font=load_font(24, True), fill=accent_light)
        f_big = load_font(112 if len(big_stat) <= 8 else 82, True)
        draw.text((100, y_card + 86), big_stat, font=f_big, fill=(255, 255, 255))
        if sub_stat:
            f_sub = load_font(26, False)
            sub_lines = wrap_text(draw, sub_stat, f_sub, W - 200)[:2]
            sy = y_card + 225
            for sl in sub_lines:
                draw.text((100, sy), sl, font=f_sub, fill=(203, 213, 225))
                sy += 34
        y_cur = y_card + card_h + 36
    else:
        y_cur = y_card

    # Bullet Rows
    bullets = scene.get("bullets") or []
    if bullets:
        box_h = 56 + len(bullets) * 86
        draw.rounded_rectangle([(64, y_cur), (W - 64, y_cur + box_h)], radius=28, fill=(11, 31, 58), outline=(38, 72, 108), width=2)
        by = y_cur + 34
        f_b = load_font(30, True)
        for b in bullets[:4]:
            draw.ellipse([(96, by + 12), (112, by + 28)], fill=accent)
            draw.text((132, by), b, font=f_b, fill=(241, 245, 249))
            by += 82
        y_cur = y_cur + box_h + 36

    # Synced Caption Box (positioned in Shorts safe zone above bottom overlay)
    caption = scene.get("caption") or scene.get("narration", "")
    f_cap = load_font(34, True)
    cap_lines = wrap_text(draw, caption, f_cap, W - 180)[:4]
    cap_y0 = 1360
    cap_h = 48 + len(cap_lines) * 46
    draw.rounded_rectangle([(64, cap_y0), (W - 64, cap_y0 + cap_h)], radius=24, fill=(7, 20, 38), outline=(51, 90, 128), width=2)
    cy = cap_y0 + 24
    for cl in cap_lines:
        lw = draw.textlength(cl, font=f_cap)
        draw.text(((W - lw) / 2, cy), cl, font=f_cap, fill=(255, 255, 255))
        cy += 46

    # Footer strip (above YouTube Shorts bottom bar)
    foot = "finvalio.com/tr  •  Ücretsiz Hesaplayıcılar  •  YTD"
    f_foot = load_font(22, True)
    draw.text(((W - draw.textlength(foot, font=f_foot)) / 2, 1650), foot, font=f_foot, fill=accent_light)

    img.save(out_png, "PNG")


def render_long_scene(scene: dict, meta: dict, idx: int, total: int, out_png: Path):
    W, H = 1920, 1080
    accent, accent_light, pill_fill = ACCENTS.get(scene.get("accent", "emerald"), ACCENTS["emerald"])
    img = draw_bg(W, H, accent)
    draw = ImageDraw.Draw(img)

    # Header
    paste_logo(img, 72, 54, 64)
    draw.text((152, 54), "FinValio", font=load_font(36, True), fill=(255, 255, 255))
    draw.text((154, 96), meta.get("subtitle", "Resmî Veri & Finans Analizi"), font=load_font(18, False), fill=(148, 163, 184))

    # Section counter pill on right
    sec_txt = f"BÖLÜM {idx + 1} / {total}   •   {meta.get('dateLabel', '')}"
    f_sec = load_font(20, True)
    sw = draw.textlength(sec_txt, font=f_sec)
    draw.rounded_rectangle([(W - 72 - sw - 36, 62), (W - 72, 106)], radius=22, fill=pill_fill, outline=accent, width=2)
    draw.text((W - 72 - sw - 18, 72), sec_txt, font=f_sec, fill=accent_light)

    # Left column: Kicker + Headline + Bullets
    lx, lw = 72, 1020
    kicker = scene.get("kicker") or meta.get("badge", "ANALİZ")
    draw.text((lx, 178), kicker.upper(), font=load_font(24, True), fill=accent_light)

    f_head = load_font(56, True)
    hy = 220
    for line in wrap_text(draw, scene.get("headline", ""), f_head, lw)[:3]:
        draw.text((lx, hy), line, font=f_head, fill=(255, 255, 255))
        hy += 68

    bullets = scene.get("bullets") or []
    by = max(hy + 36, 440)
    f_b = load_font(30, False)
    for b in bullets[:5]:
        draw.ellipse([(lx, by + 12), (lx + 14, by + 26)], fill=accent)
        for bl in wrap_text(draw, b, f_b, lw - 36)[:2]:
            draw.text((lx + 30, by), bl, font=f_b, fill=(226, 232, 240))
            by += 42
        by += 18

    # Right column: Big Metric Card
    rx0, rx1 = 1140, W - 72
    draw.rounded_rectangle([(rx0, 190), (rx1, 790)], radius=32, fill=(11, 31, 58), outline=accent, width=3)
    if scene.get("stat_label"):
        draw.text((rx0 + 44, 240), scene["stat_label"].upper(), font=load_font(24, True), fill=accent_light)
    big_stat = scene.get("big_stat", "")
    if big_stat:
        f_big = load_font(104 if len(big_stat) <= 8 else 72, True)
        draw.text((rx0 + 44, 310), big_stat, font=f_big, fill=(255, 255, 255))
    sub_stat = scene.get("sub_stat", "")
    if sub_stat:
        sy = 470
        f_sub = load_font(28, False)
        for sl in wrap_text(draw, sub_stat, f_sub, (rx1 - rx0) - 88)[:4]:
            draw.text((rx0 + 44, sy), sl, font=f_sub, fill=(203, 213, 225))
            sy += 40

    # Bottom caption bar
    caption = scene.get("caption") or scene.get("narration", "")
    draw.rounded_rectangle([(72, 860), (W - 72, 985)], radius=20, fill=(7, 20, 38), outline=(38, 72, 108), width=2)
    f_cap = load_font(28, True)
    cy = 886
    for cl in wrap_text(draw, caption, f_cap, W - 200)[:2]:
        draw.text((104, cy), cl, font=f_cap, fill=(255, 255, 255))
        cy += 40

    # Progress bar bottom
    bar_w = int((W - 144) * ((idx + 1) / max(1, total)))
    draw.rectangle([(72, 1022), (W - 72, 1032)], fill=(20, 46, 76))
    draw.rectangle([(72, 1022), (72 + bar_w, 1032)], fill=accent)

    img.save(out_png, "PNG")


def render_overlay_bar(scene: dict, meta: dict, idx: int, total: int, out_png: Path):
    """Transparent 1920x1080 RGBA broadcast overlay (top brand pill + lower-third caption + progress bar) for live site demo clips."""
    W, H = 1920, 1080
    accent, accent_light, pill_fill = ACCENTS.get(scene.get("accent", "emerald"), ACCENTS["emerald"])
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Top accent line
    draw.rectangle([(0, 0), (W, 8)], fill=(*accent, 255))

    # Top-right live demo badge
    pill = f"CANLI HESAPLAMA  •  {scene.get('kicker') or 'FİNVALİO.COM/TR'}"
    f_pill = load_font(20, True)
    pw = draw.textlength(pill, font=f_pill)
    draw.rounded_rectangle([(W - 44 - pw - 40, 26), (W - 44, 72)], radius=22, fill=(*pill_fill, 235), outline=(*accent, 255), width=2)
    draw.text((W - 44 - pw - 20, 37), pill, font=f_pill, fill=(*accent_light, 255))

    # Lower-third caption strip (semi-transparent navy)
    caption = scene.get("caption") or scene.get("narration", "")
    f_cap = load_font(30, True)
    lines = wrap_text(draw, caption, f_cap, W - 260)[:2]
    box_h = 34 + len(lines) * 42
    y0 = H - box_h - 32
    draw.rounded_rectangle([(44, y0), (W - 44, y0 + box_h)], radius=20, fill=(5, 16, 32, 228), outline=(*accent, 220), width=2)

    # Small FinValio badge on left of lower third
    paste_logo(img, 64, y0 + (box_h - 54) // 2, 54)
    cy = y0 + 16
    for cl in lines:
        draw.text((138, cy), cl, font=f_cap, fill=(255, 255, 255, 255))
        cy += 42

    # Progress bar along bottom edge
    bar_w = int((W - 88) * ((idx + 1) / max(1, total)))
    draw.rectangle([(44, H - 14), (W - 44, H - 6)], fill=(20, 46, 76, 200))
    draw.rectangle([(44, H - 14), (44 + bar_w, H - 6)], fill=(*accent, 255))

    img.save(out_png, "PNG")


def render_thumbnail(meta: dict, out_png: Path):
    W, H = 1280, 720
    accent, accent_light, pill_fill = ACCENTS.get(meta.get("accent", "amber"), ACCENTS["amber"])
    img = draw_bg(W, H, accent)
    draw = ImageDraw.Draw(img)

    paste_logo(img, 60, 54, 72)
    draw.text((150, 62), "FinValio", font=load_font(44, True), fill=(255, 255, 255))

    pill = meta.get("thumbBadge", meta.get("badge", "RESMÎ VERİ"))
    f_pill = load_font(28, True)
    pw = draw.textlength(pill, font=f_pill)
    draw.rounded_rectangle([(60, 170), (60 + pw + 48, 228)], radius=28, fill=pill_fill, outline=accent, width=3)
    draw.text((84, 184), pill, font=f_pill, fill=accent_light)

    thumb_text = meta.get("thumbText", meta.get("title", ""))
    f_title = load_font(84, True)
    ty = 265
    for line in wrap_text(draw, thumb_text, f_title, 760)[:3]:
        draw.text((60, ty), line, font=f_title, fill=(255, 255, 255))
        ty += 98

    big = meta.get("thumbStat", "")
    if big:
        draw.rounded_rectangle([(850, 170), (1220, 560)], radius=32, fill=(11, 31, 58), outline=accent, width=4)
        f_big = load_font(104 if len(big) <= 7 else 74, True)
        bw = draw.textlength(big, font=f_big)
        draw.text((850 + (370 - bw) / 2, 290), big, font=f_big, fill=accent_light)
        if meta.get("thumbStatLabel"):
            fl = load_font(28, True)
            lw = draw.textlength(meta["thumbStatLabel"], font=fl)
            draw.text((850 + (370 - lw) / 2, 430), meta["thumbStatLabel"], font=fl, fill=(255, 255, 255))

    img.save(out_png, "PNG")


async def synth_tts(text: str, voice: str, rate: str, out_mp3: Path):
    last_err = None
    for attempt in range(4):
        try:
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
            await comm.save(str(out_mp3))
            if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                return
        except Exception as e:
            last_err = e
        await asyncio.sleep(1.2 * (attempt + 1))
    raise RuntimeError(f"TTS failed after retries for voice={voice}: {last_err}")


def get_audio_duration(mp3_path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(mp3_path),
        ],
        text=True,
    ).strip()
    return float(out)


def fmt_chapter_ts(sec: float) -> str:
    m = int(sec // 60)
    s = int(sec % 60)
    return f"{m:02d}:{s:02d}"


def fmt_srt_ts(sec: float) -> str:
    ms = int(round((sec - int(sec)) * 1000))
    total_s = int(sec)
    h = total_s // 3600
    m = (total_s % 3600) // 60
    s = total_s % 60
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def run_quality_gate(spec: dict) -> dict:
    gate = {"hook": None, "packaging": None}
    first_narration = (spec.get("scenes") or [{}])[0].get("narration", "")
    if _hookscore and first_narration:
        parts, verdict, formula, hits = _hookscore.score(first_narration)
        gate["hook"] = {
            "verdict": verdict,
            "band": _hookscore.band(verdict),
            "weakest": min(parts, key=parts.get),
            "properties": parts,
        }
    yt_title = spec.get("ytTitle") or spec.get("title") or ""
    thumb_text = spec.get("thumbText") or ""
    if _title_linter and yt_title:
        gate["packaging"] = _title_linter.check(yt_title, thumb_text or None)
    return gate


def synth_ambient_bed(wav_path: Path, duration_sec: float = 12.0, sr: int = 44100):
    """Synthesizes a warm, royalty-free fintech Rhodes pad loop (zero copyright risk)."""
    chords = [
        (48, [60, 64, 67, 71, 74]),
        (45, [57, 60, 64, 67, 71]),
        (41, [53, 57, 60, 64, 67]),
        (43, [55, 59, 62, 64, 67]),
    ]
    def nfreq(m): return 440.0 * (2.0 ** ((m - 69) / 12.0))
    cf = [(nfreq(b), [nfreq(n) for n in ns]) for b, ns in chords]
    total = int(duration_sec * sr)
    cdur = duration_sec / len(chords)
    two_pi = 2.0 * math.pi
    frames = bytearray(total * 4)
    for i in range(total):
        t = i / sr
        ci = min(int(t / cdur), len(cf) - 1)
        ct = t - ci * cdur
        bf, pfs = cf[ci]
        env = min(1.0, ct / 0.12) * min(1.0, (cdur - ct) / 0.12)
        bass = 0.22 * math.sin(two_pi * bf * t) * env
        pl = pr = 0.0
        for k, f in enumerate(pfs):
            det = 0.002 if k % 2 == 0 else -0.002
            pl += math.sin(two_pi * f * (1.0 + det) * t)
            pr += math.sin(two_pi * f * (1.0 - det) * t)
        s = 0.18 * env / len(pfs)
        l_val = max(-0.95, min(0.95, bass + pl * s))
        r_val = max(-0.95, min(0.95, bass + pr * s))
        struct.pack_into("<hh", frames, i * 4, int(l_val * 32767), int(r_val * 32767))
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(frames)


async def build_video(spec_path: Path):
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    mode = spec.get("mode", "shorts")
    voice = spec.get("voice", "en-AU-WilliamMultilingualNeural")
    rate = spec.get("voiceRate", "+2%")
    slug = spec.get("slug", spec_path.stem)
    out_dir = ROOT / "youtube" / "output"
    out_dir.mkdir(parents=True, exist_ok=True)
    final_mp4 = out_dir / f"{slug}.mp4"

    scenes = spec["scenes"]
    total = len(scenes)
    W, H = (1080, 1920) if mode == "shorts" else (1920, 1080)

    chapters = []
    chapter_durs = []
    srt_blocks = []
    elapsed = 0.0
    quality_gate = run_quality_gate(spec)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        seg_files = []

        for idx, sc in enumerate(scenes):
            png = tmp / f"scene_{idx:02d}.png"
            mp3 = tmp / f"scene_{idx:02d}.mp3"
            seg = tmp / f"seg_{idx:02d}.mp4"

            clip_path = sc.get("clipPath")
            clip_file = (ROOT / clip_path) if clip_path else None
            use_live_clip = (mode == "long" and clip_file is not None and clip_file.exists())

            if use_live_clip:
                render_overlay_bar(sc, spec, idx, total, png)
            elif mode == "shorts":
                render_shorts_scene(sc, spec, idx, total, png)
            else:
                render_long_scene(sc, spec, idx, total, png)

            await synth_tts(sc["narration"], voice=voice, rate=rate, out_mp3=mp3)
            dur = get_audio_duration(mp3) + 0.35

            start_ts = elapsed
            chapters.append(f"{fmt_chapter_ts(start_ts)} {sc.get('chapter') or sc.get('headline', f'Bölüm {idx+1}')}")
            chapter_durs.append(dur)
            srt_blocks.append(f"{idx + 1}\n{fmt_srt_ts(start_ts)} --> {fmt_srt_ts(start_ts + dur - 0.1)}\n{sc.get('caption') or sc['narration']}\n")
            elapsed += dur

            voice_fx = (
                "highpass=f=75,"
                "equalizer=f=180:t=q:w=1.2:g=2.5,"
                "equalizer=f=3200:t=q:w=1.5:g=-1.5,"
                "acompressor=threshold=-18dB:ratio=2.8:attack=15:release=140,"
                "loudnorm=I=-14:TP=-1.5:LRA=8"
            )

            if use_live_clip:
                # Composite real recorded FinValio website screen recording + transparent broadcast overlay + Emel audio
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-loglevel", "error",
                        "-stream_loop", "-1", "-i", str(clip_file),
                        "-loop", "1", "-i", str(png),
                        "-i", str(mp3),
                        "-t", f"{dur:.3f}",
                        "-filter_complex",
                        f"[0:v]scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2,fps=30,format=rgba[bg];"
                        f"[1:v]format=rgba[ov];"
                        f"[bg][ov]overlay=0:0,format=yuv420p,fade=t=in:st=0:d=0.22[vout]",
                        "-map", "[vout]", "-map", "2:a",
                        "-af", voice_fx,
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-r", "30",
                        "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2",
                        "-shortest",
                        str(seg),
                    ],
                    check=True,
                )
            else:
                # Render crisp graphic card with subtle Ken Burns zoom motion + studio broadcast voice mastering
                frames_cnt = max(30, int(round(dur * 30)))
                vf_motion = (
                    f"scale={W}:{H},zoompan=z='min(zoom+0.00045,1.055)':"
                    f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames_cnt}:s={W}x{H}:fps=30,"
                    f"format=yuv420p,fade=t=in:st=0:d=0.18"
                )
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-loglevel", "error",
                        "-loop", "1", "-i", str(png),
                        "-i", str(mp3),
                        "-t", f"{dur:.3f}",
                        "-vf", vf_motion,
                        "-af", voice_fx,
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-r", "30",
                        "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2",
                        "-shortest",
                        str(seg),
                    ],
                    check=True,
                )
            seg_files.append(seg)

        concat_list = tmp / "concat.txt"
        concat_list.write_text(
            "\n".join(f"file '{f.as_posix()}'" for f in seg_files),
            encoding="utf-8",
        )

        raw_concat = tmp / "raw_concat.mp4"
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-f", "concat", "-safe", "0", "-i", str(concat_list),
                "-c", "copy",
                str(raw_concat),
            ],
            check=True,
        )

        # Mix subtle studio fintech ambient bed (-23 dB) underneath narrator
        bed_wav = tmp / "bed.wav"
        synth_ambient_bed(bed_wav, duration_sec=12.0)
        fade_out_st = max(0.0, elapsed - 1.5)
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(raw_concat),
                "-stream_loop", "-1", "-i", str(bed_wav),
                "-t", f"{elapsed:.3f}",
                "-filter_complex",
                f"[1:a]volume=0.075,afade=t=in:st=0:d=0.8,afade=t=out:st={fade_out_st:.2f}:d=1.4[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[aout]",
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
                "-movflags", "+faststart",
                str(final_mp4),
            ],
            check=True,
        )

    chapters_path = out_dir / f"{slug}.chapters.txt"
    chapters_path.write_text("\n".join(chapters) + "\n", encoding="utf-8")

    srt_path = out_dir / f"{slug}.srt"
    srt_path.write_text("\n".join(srt_blocks), encoding="utf-8")

    thumb_path = out_dir / f"{slug}-thumb.png"
    render_thumbnail(spec, thumb_path)

    chapters_valid = len(chapters) >= 3 and chapters[0].startswith("00:00") and all(d >= 10.0 for d in chapter_durs)

    # Optional: Auto-extract up to 3 vertical 9:16 Shorts from a long-form video (--extract-shorts)
    extracted_shorts = []
    if mode == "long" and "--extract-shorts" in sys.argv:
        short_candidates = [sc for sc in scenes if sc.get("shortWorthy")][:3]
        for s_idx, sc in enumerate(short_candidates, start=1):
            sub_spec = {
                **spec,
                "slug": f"{slug}-short-{s_idx}",
                "mode": "shorts",
                "scenes": [
                    {**sc, "narration": sc.get("shortHook") or sc["narration"]},
                    {
                        "chapter": "FinValio ile Hesapla",
                        "kicker": "ÜCRETSİZ HESAPLAYICI",
                        "headline": "Tam Analiz ve Kendi Hesabın FinValio'da",
                        "stat_label": "Web & YouTube",
                        "big_stat": "finvalio.com",
                        "sub_stat": "Videonun tamamı kanalımızda, hesaplayıcılar finvalio.com'da.",
                        "accent": "emerald",
                        "narration": "Bu hesabın tamamı kanalımızdaki uzun videoda. Kendi rakamınızı ücretsiz hesaplamak için finvalio.com'a bakabilirsiniz.",
                    },
                ],
            }
            tmp_spec = out_dir / f".tmp_{slug}_short_{s_idx}.json"
            tmp_spec.write_text(json.dumps(sub_spec, ensure_ascii=False, indent=2), encoding="utf-8")
            extracted_shorts.append(str(out_dir / f"{slug}-short-{s_idx}.mp4"))
            await build_video(tmp_spec)
            tmp_spec.unlink(missing_ok=True)

    print(json.dumps({
        "ok": True,
        "mode": mode,
        "voice": voice,
        "durationSec": round(elapsed, 2),
        "videoPath": str(final_mp4),
        "sizeBytes": final_mp4.stat().st_size,
        "thumbnailPath": str(thumb_path),
        "chaptersPath": str(chapters_path),
        "chaptersValid": chapters_valid,
        "srtPath": str(srt_path),
        "qualityGate": quality_gate,
        "extractedShorts": extracted_shorts,
        "chapters": chapters,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python youtube/render_youtube.py <script.json>")
        sys.exit(1)
    asyncio.run(build_video(Path(sys.argv[1])))
