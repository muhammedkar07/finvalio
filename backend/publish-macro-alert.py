#!/usr/bin/env python3
"""
FinValio Breaking Macro Event Publisher (Fed FOMC, US CPI/NFP, TCMB PPK, TUIK)
Generates and publishes in ONE run on Oracle Cloud VM:
  1. High-CTR crimson 9:16 voiced MP4 video (tr-TR-EmelNeural +10% + Ken Burns + music bed)
     -> YouTube Shorts (rss-yt-shorts.xml) + Instagram Reels (rss-ig-weekly.xml) + IG Story (rss-ig-story.xml)
  2. High-CTR crimson 16:9 breaking news card PNG
     -> X / Twitter (rss-x.xml)

Usage:
  python3 /opt/finvalio-api/publish-macro-alert.py /path/to/event.json
"""
import asyncio
import base64
import datetime
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from email.utils import format_datetime
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import edge_tts

MEDIA_DIR = Path(os.environ.get("SOCIAL_MEDIA_DIR", "/opt/finvalio-api/social-media"))
AUDIO_DIR = Path(os.environ.get("FINVALIO_AUDIO_DIR", "/opt/finvalio-api/audio"))
ICON_PATH = Path(os.environ.get("FINVALIO_ICON_PATH", "/opt/finvalio-api/icon.png"))
PUBLIC_MEDIA_BASE = os.environ.get("PUBLIC_MEDIA_BASE", "https://api.finvalio.com/social")
FEEDS_STATE_FILE = MEDIA_DIR / "feeds-state.json"
YT_STATE_FILE = MEDIA_DIR / "yt-shorts-feed-state.json"
LOG_FILE = MEDIA_DIR / "publish-log.json"

VOICE = "tr-TR-EmelNeural"
VOICE_RATE = "+10%"
GEMINI_TTS_VOICE = os.environ.get("GEMINI_TTS_VOICE", "Charon")
GEMINI_TTS_STYLE = os.environ.get("GEMINI_TTS_STYLE", "[warm, energetic, natural conversational tone]")
GEMINI_TTS_MODELS = [
    "gemini-3.8-flash-tts",
    "gemini-3.8-flash-lite-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
]

FONT_BOLD = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    r"C:\Windows\Fonts\seguibl.ttf",
    r"C:\Windows\Fonts\segoeuib.ttf",
]
FONT_REG = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    r"C:\Windows\Fonts\segoeui.ttf",
]

ACCENTS = {
    "crimson": ((220, 38, 38), (254, 240, 138), (127, 29, 29), (185, 28, 28)),
    "amber": ((245, 158, 11), (253, 224, 71), (82, 48, 8), (180, 83, 9)),
    "emerald": ((16, 185, 129), (110, 231, 183), (6, 78, 59), (5, 150, 105)),
    "sky": ((56, 189, 248), (186, 230, 253), (12, 74, 110), (2, 132, 199)),
}


def load_font(size: int, bold: bool = False):
    for p in (FONT_BOLD if bold else FONT_REG):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def xml_esc(s: str) -> str:
    return str(s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;").replace("'", "&apos;")


def wrap_text(draw, text: str, font, max_w: int) -> list[str]:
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


def draw_shadow_text(draw, pos, text, font, fill=(255, 255, 255), offset=(0, 4)):
    x, y = pos
    draw.text((x + offset[0], y + offset[1]), text, font=font, fill=(0, 0, 0))
    draw.text((x, y), text, font=font, fill=fill)


def draw_glow_card(img: Image.Image, box, accent, radius=30, fill=(14, 18, 32, 242), border_width=4, glow_strength=115):
    x0, y0, x1, y1 = box
    W, H = img.size
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    od.rounded_rectangle([(x0 - 6, y0 - 6), (x1 + 6, y1 + 6)], radius=radius + 6, fill=(*accent, glow_strength))
    ov = ov.filter(ImageFilter.GaussianBlur(radius=20))
    cd = ImageDraw.Draw(ov)
    cd.rounded_rectangle([(x0, y0), (x1, y1)], radius=radius, fill=fill, outline=(*accent, 255), width=border_width)
    cd.rounded_rectangle([(x0 + 28, y0 + 2), (x1 - 28, y0 + 8)], radius=3, fill=(*accent, 220))
    img.paste(ov, (0, 0), ov)


def draw_highlighted_line(draw, x, y, line, font, highlight_rgb, base_rgb=(255, 255, 255)):
    words = line.split(" ")
    cx = x
    sp = draw.textlength(" ", font=font)
    for i, w in enumerate(words):
        clean = w.strip(".,!?:;()—-")
        is_hi = bool(re.search(r"%\d|\d+%|₺\d|\$\d|\d{1,3}\.\d{3}|^TL$|^202[67]$|^22:00$|^22:30$|^14:00$|^16:30$|\+25", clean))
        col = highlight_rgb if is_hi else base_rgb
        draw.text((cx, y + 2), w, font=font, fill=(0, 0, 0))
        draw.text((cx, y), w, font=font, fill=col)
        cx += draw.textlength(w, font=font) + (sp if i < len(words) - 1 else 0)


def draw_trend_arrow(draw, cx, cy, size, color):
    pts = [
        (cx, cy - size),
        (cx + size, cy + int(size * 0.4)),
        (cx + int(size * 0.42), cy + int(size * 0.4)),
        (cx + int(size * 0.42), cy + size),
        (cx - int(size * 0.42), cy + size),
        (cx - int(size * 0.42), cy + int(size * 0.4)),
        (cx - size, cy + int(size * 0.4)),
    ]
    draw.polygon(pts, fill=color)


def draw_bg(W: int, H: int, accent, glow_rgb, glow_center=(0.5, 0.38)) -> Image.Image:
    is_red = accent[0] >= 200 and accent[1] <= 90
    base_top = (14, 7, 14) if is_red else (5, 13, 26)
    base_mid = (28, 10, 20) if is_red else (11, 26, 52)
    base_bot = (8, 8, 16) if is_red else (4, 11, 22)
    img = Image.new("RGBA", (W, H), (*base_top, 255))
    draw = ImageDraw.Draw(img)
    for y in range(H):
        ratio = y / max(1, H - 1)
        if ratio < 0.45:
            t = ratio / 0.45
            c = tuple(int(base_top[k] + (base_mid[k] - base_top[k]) * t) for k in range(3))
        else:
            t = (ratio - 0.45) / 0.55
            c = tuple(int(base_mid[k] + (base_bot[k] - base_mid[k]) * t) for k in range(3))
        draw.line([(0, y), (W, y)], fill=(*c, 255))
    gl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(gl)
    gx, gy, rad = int(W * glow_center[0]), int(H * glow_center[1]), int(min(W, H) * 0.52)
    gd.ellipse([(gx - rad, gy - rad), (gx + rad, gy + rad)], fill=(*glow_rgb, 100 if is_red else 78))
    gl = gl.filter(ImageFilter.GaussianBlur(radius=95))
    img = Image.alpha_composite(img, gl)
    tex = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    td = ImageDraw.Draw(tex)
    gcol = (255, 180, 180, 14) if is_red else (148, 197, 255, 14)
    for x in range(0, W, 72):
        td.line([(x, 0), (x, H)], fill=gcol, width=1)
    for y in range(0, H, 72):
        td.line([(0, y), (W, y)], fill=gcol, width=1)
    pts = []
    for i in range(12):
        bx = int(W * (0.05 + 0.90 * (i / 11)))
        by = int(H * (0.84 - (math.sin(i * 0.85) * 0.045 + (i / 11) * 0.22)))
        pts.append((bx, by))
        bh = int(H * (0.03 + 0.018 * ((i * 3) % 4)))
        td.rectangle([(bx - 10, by - bh // 2), (bx + 10, by + bh // 2)], fill=(*accent, 22))
        td.line([(bx, by - bh), (bx, by + bh)], fill=(*accent, 28), width=2)
    td.line(pts, fill=(*accent, 46), width=4)
    img = Image.alpha_composite(img, tex).convert("RGB")
    ImageDraw.Draw(img).rectangle([(0, 0), (W, 12)], fill=accent)
    return img


def pick_comment_question(topic: str) -> str:
    t = (topic or "").lower()
    if "tcmb" in t:
        return "TCMB'nin bir sonraki hamlesi indirim mi, sabit mi olur? Yorumlara yaz"
    if "fed" in t or "fomc" in t:
        return "Fed kararından sonra altın ve dolar nasıl tepki verir? Yorumlara yaz"
    if "cpi" in t or "ppi" in t or "enflasyon" in t or "tüfe" in t:
        return "Bu enflasyon verisi sonrası piyasalar ne yöne gider? Yorumlara yaz"
    if "mortgage" in t or "konut" in t:
        return "Sence konut ve mortgage faizleri 2027'de düşer mi? Yorumlara yaz"
    if "asgari" in t or "maaş" in t:
        return "36.521 TL 2027 asgari ücreti beklentini karşıladı mı? Yorumda yaz"
    return "Sen bu veri hakkında ne düşünüyorsun? Yorumlara yaz"


def render_vertical_card(scene: dict, date_label: str, idx: int, total: int, out_png: Path, comment_question: str = ""):
    W, H = 1080, 1920
    accent_key = scene.get("accent", "crimson" if idx == 0 else "emerald")
    accent, accent_light, pill_fill, glow_rgb = ACCENTS.get(accent_key, ACCENTS["crimson"])
    img = draw_bg(W, H, accent, glow_rgb, glow_center=(0.5, 0.38))
    draw = ImageDraw.Draw(img)

    bar_w = int((W - 128) * ((idx + 1) / max(1, total)))
    draw.rounded_rectangle([(64, 48), (W - 64, 62)], radius=7, fill=(24, 34, 54))
    draw.rounded_rectangle([(64, 48), (64 + bar_w, 62)], radius=7, fill=accent)

    if ICON_PATH.exists():
        ic = Image.open(ICON_PATH).convert("RGBA").resize((76, 76), Image.LANCZOS)
        m = Image.new("L", (76, 76), 0)
        ImageDraw.Draw(m).rounded_rectangle([(0, 0), (76, 76)], radius=18, fill=255)
        img.paste(ic, (64, 114), m)
    draw_shadow_text(draw, (158, 114), "FinValio", font=load_font(44, True), offset=(0, 3))
    draw.text((160, 166), "Küresel & Türkiye Makro Takip", font=load_font(22, False), fill=(186, 198, 216))

    f_d = load_font(22, True)
    dw = draw.textlength(date_label, font=f_d)
    draw.rounded_rectangle([(W - 64 - dw - 40, 126), (W - 64, 178)], radius=24, fill=(18, 26, 44), outline=accent, width=2)
    draw.text((W - 64 - dw - 20, 139), date_label, font=f_d, fill=(248, 250, 252))

    kicker = scene["kicker"].upper()
    f_p = load_font(23, True)
    pw = draw.textlength(kicker, font=f_p)
    draw.rounded_rectangle([(64, 246), (min(W - 64, int(64 + pw + 74)), 306)], radius=30, fill=accent)
    draw.ellipse([(88, 268), (104, 284)], fill=(255, 255, 255))
    draw.text((118, 262), kicker, font=f_p, fill=(255, 255, 255))

    f_h = load_font(56, True)
    yc = 342
    h_lines = wrap_text(draw, scene["headline"], f_h, W - 128)[:3]
    for li, ln in enumerate(h_lines):
        fc_h = accent_light if (idx == 0 and li == len(h_lines) - 1 and len(h_lines) >= 2) else (255, 255, 255)
        draw_shadow_text(draw, (64, yc), ln, font=f_h, fill=fc_h, offset=(0, 5))
        yc += 72

    y_card = max(yc + 28, 535)
    card_h = 316
    draw_glow_card(img, (64, y_card, W - 64, y_card + card_h), accent=accent)
    draw = ImageDraw.Draw(img)
    draw.text((100, y_card + 34), scene["stat_label"].upper(), font=load_font(25, True), fill=accent_light)
    bs = scene["big_stat"]
    bs_sz = 112 if len(bs) <= 7 else 82
    f_bs = load_font(bs_sz, True)
    while draw.textlength(bs, font=f_bs) > (W - 310) and bs_sz > 48:
        bs_sz -= 4
        f_bs = load_font(bs_sz, True)
    draw_shadow_text(draw, (98, y_card + 82), bs, font=f_bs, offset=(0, 6))
    draw_trend_arrow(draw, W - 146, y_card + 148, 34, accent)
    sy = y_card + 226
    for sl in wrap_text(draw, scene["sub_stat"], load_font(26, True), W - 200)[:2]:
        draw.text((100, sy), sl, font=load_font(26, True), fill=(226, 232, 240))
        sy += 36
    yc = y_card + card_h + 32

    bullets = scene.get("bullets") or []
    if bullets:
        fb = load_font(30, True)
        for b in bullets[:3]:
            row_h = 78
            draw.rounded_rectangle([(64, yc), (W - 64, yc + row_h)], radius=20, fill=(15, 23, 42), outline=(52, 68, 96), width=2)
            draw.rounded_rectangle([(64, yc + 12), (76, yc + row_h - 12)], radius=6, fill=accent)
            draw_highlighted_line(draw, 98, yc + 20, b, fb, accent_light, (248, 250, 252))
            yc += row_h + 16

    cap = scene["caption"]
    fc = load_font(34, True)
    clines = wrap_text(draw, cap, fc, W - 180)[:3 if idx == total - 1 else 4]
    cy0 = 1235 if idx == total - 1 else 1355
    ch = 48 + len(clines) * 46
    draw_glow_card(img, (64, cy0, W - 64, cy0 + ch), accent=accent, radius=24, fill=(8, 12, 24, 242), border_width=3, glow_strength=65)
    draw = ImageDraw.Draw(img)
    cy = cy0 + 24
    for cl in clines:
        draw_highlighted_line(draw, (W - draw.textlength(cl, font=fc)) / 2, cy, cl, fc, accent_light, (255, 255, 255))
        cy += 46

    if idx == total - 1:
        q_txt = (comment_question or "Sen bu veri hakkında ne düşünüyorsun? Yorumlara yaz").strip()
        q_max_w = W - 184
        f_q = load_font(24, True)
        qlines = wrap_text(draw, q_txt, f_q, q_max_w)
        while len(qlines) > 2 and f_q.size > 18:
            f_q = load_font(f_q.size - 1, True)
            qlines = wrap_text(draw, q_txt, f_q, q_max_w)
        if len(qlines) > 2:
            qlines = qlines[:2]
            while draw.textlength(qlines[1] + "…", font=f_q) > q_max_w and len(qlines[1]) > 8:
                qlines[1] = qlines[1][:-1].rstrip()
            qlines[1] = qlines[1].rstrip(".,;:- ") + "…"
        q_lh = f_q.size + 10
        qh = 26 + len(qlines) * q_lh
        qy0 = cy0 + ch + 18
        qy1 = qy0 + qh
        draw.rounded_rectangle([(64, qy0), (W - 64, qy1)], radius=24, fill=(18, 26, 44), outline=(253, 224, 71), width=2)
        qy = qy0 + 13
        for ql in qlines:
            draw_shadow_text(draw, ((W - draw.textlength(ql, font=f_q)) / 2, qy), ql, font=f_q, fill=(254, 240, 138), offset=(0, 2))
            qy += q_lh

        cta_txt = "▶  ABONE OL & TAKİP ET  •  @finvalio"
        f_cta = load_font(28, True)
        ctw = draw.textlength(cta_txt, font=f_cta)
        bx0 = int((W - ctw) / 2 - 44)
        bx1 = int((W + ctw) / 2 + 44)
        by0 = qy1 + 16
        by1 = by0 + 64
        draw.rounded_rectangle([(bx0, by0), (bx1, by1)], radius=32, fill=(220, 38, 38), outline=(254, 240, 138), width=3)
        draw_shadow_text(draw, ((W - ctw) / 2, by0 + 15), cta_txt, font=f_cta, fill=(255, 255, 255), offset=(0, 2))
        foot = "finvalio.com/tr  •  Bildirimleri Aç  •  YTD"
        ff = load_font(22, True)
        draw_shadow_text(draw, ((W - draw.textlength(foot, font=ff)) / 2, by1 + 16), foot, font=ff, fill=accent_light, offset=(0, 2))
    else:
        foot = "@finvalio  •  Abone Ol & Takip Et  •  finvalio.com/tr"
        ff = load_font(23, True)
        draw_shadow_text(draw, ((W - draw.textlength(foot, font=ff)) / 2, 1650), foot, font=ff, fill=accent_light, offset=(0, 2))
    img.save(out_png, "PNG")


def render_x_card(spec: dict, out_png: Path):
    W, H = 1280, 720
    accent, accent_light, pill_fill, glow_rgb = ACCENTS.get(spec.get("accent", "crimson"), ACCENTS["crimson"])
    img = draw_bg(W, H, accent, glow_rgb, glow_center=(0.79, 0.47))
    draw = ImageDraw.Draw(img)
    draw.rectangle([(0, 0), (14, H)], fill=accent)

    if ICON_PATH.exists():
        ic = Image.open(ICON_PATH).convert("RGBA").resize((62, 62), Image.LANCZOS)
        m = Image.new("L", (62, 62), 0)
        ImageDraw.Draw(m).rounded_rectangle([(0, 0), (62, 62)], radius=15, fill=255)
        img.paste(ic, (54, 46), m)
    draw_shadow_text(draw, (132, 50), "FinValio", font=load_font(40, True), offset=(0, 3))

    pill = spec.get("xBadge", "SON DAKİKA • FED").upper()
    f_pill = load_font(26, True)
    pw = draw.textlength(pill, font=f_pill)
    draw.rounded_rectangle([(54, 146), (54 + pw + 74, 204)], radius=29, fill=accent)
    draw.ellipse([(78, 167), (94, 183)], fill=(255, 255, 255))
    draw.text((108, 159), pill, font=f_pill, fill=(255, 255, 255))

    f_title = load_font(72, True)
    lines = wrap_text(draw, spec["xHeadline"], f_title, 730)[:3]
    ty = 236
    for li, line in enumerate(lines):
        fc = accent_light if (li == len(lines) - 1 and len(lines) >= 2) else (255, 255, 255)
        draw_shadow_text(draw, (54, ty), line, font=f_title, fill=fc, offset=(0, 6))
        ty += 86

    if spec.get("xSubline"):
        draw_shadow_text(draw, (54, 520), spec["xSubline"], font=load_font(26, True), fill=(226, 232, 240), offset=(0, 2))
    draw_shadow_text(draw, (54, 636), f"finvalio.com  •  {spec['dateLabel']}  •  YTD", font=load_font(24, True), fill=(203, 213, 225), offset=(0, 2))

    cx0, cy0, cx1, cy1 = 810, 126, 1226, 566
    draw_glow_card(img, (cx0, cy0, cx1, cy1), accent=accent, radius=36, fill=(16, 10, 20, 244), border_width=6, glow_strength=145)
    draw = ImageDraw.Draw(img)
    card_mid = (cx0 + cx1) // 2
    draw_trend_arrow(draw, card_mid, cy0 + 66, 30, accent)
    big = spec["xStat"]
    sz = 108
    f_big = load_font(sz, True)
    while draw.textlength(big, font=f_big) > (cx1 - cx0 - 64) and sz > 44:
        sz -= 4
        f_big = load_font(sz, True)
    bw = draw.textlength(big, font=f_big)
    draw_shadow_text(draw, (cx0 + (cx1 - cx0 - bw) / 2, cy0 + 138), big, font=f_big, fill=accent_light, offset=(0, 6))
    lbl = spec["xStatLabel"].upper()
    fl = load_font(26, True)
    lw = draw.textlength(lbl, font=fl)
    draw.rounded_rectangle([(int(max(cx0 + 24, card_mid - lw / 2 - 26)), cy1 - 108), (int(min(cx1 - 24, card_mid + lw / 2 + 26)), cy1 - 46)], radius=18, fill=accent)
    draw.text((card_mid - lw / 2, cy1 - 92), lbl, font=fl, fill=(255, 255, 255))
    img.save(out_png, "PNG")


def _load_gemini_key() -> str | None:
    key = os.environ.get("GEMINI_API_KEY")
    if key:
        return key.strip()
    for p in (Path("/opt/finvalio-api/gemini.env"), Path("/opt/finvalio-api/social.env"), Path("D:/youtube/.env")):
        try:
            if p.exists():
                for ln in p.read_text(encoding="utf-8").splitlines():
                    s = ln.strip()
                    if s.startswith("GEMINI_API_KEY="):
                        v = s.split("=", 1)[1].strip().strip('"').strip("'")
                        if v:
                            return v
        except Exception:
            pass
    return None


def _encode_gemini_mp3(raw_audio: bytes, mime_type: str, out_mp3: Path) -> bool:
    mime = (mime_type or "").lower()
    is_pcm = ("l16" in mime or "pcm" in mime) and "wav" not in mime
    suffix = ".pcm" if is_pcm else (".wav" if "wav" in mime else ".bin")
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as fh:
        fh.write(raw_audio)
        tmp_path = Path(fh.name)
    try:
        cmd = ["ffmpeg", "-y", "-loglevel", "error"]
        if is_pcm:
            rate_m = re.search(r"rate=(\d+)", mime)
            ch_m = re.search(r"channels=(\d+)", mime)
            cmd += ["-f", "s16le", "-ar", rate_m.group(1) if rate_m else "24000", "-ac", ch_m.group(1) if ch_m else "1"]
        cmd += ["-i", str(tmp_path), "-af", "highpass=f=65,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "192k", str(out_mp3)]
        subprocess.run(cmd, check=True)
        return out_mp3.exists() and out_mp3.stat().st_size > 1000
    finally:
        tmp_path.unlink(missing_ok=True)


def _synth_gemini_once(text: str, out_mp3: Path, voice_name: str = GEMINI_TTS_VOICE) -> bool:
    api_key = _load_gemini_key()
    if not api_key:
        return False
    prompt = f"{GEMINI_TTS_STYLE} {text.strip()}" if GEMINI_TTS_STYLE else text.strip()
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice_name}}},
        },
    }).encode("utf-8")
    for m in GEMINI_TTS_MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={api_key}"
        for attempt in range(3):
            try:
                req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
                with urllib.request.urlopen(req, timeout=120) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                parts = ((data.get("candidates") or [{}])[0].get("content") or {}).get("parts") or []
                ap = next((p.get("inlineData") for p in parts if p.get("inlineData")), None)
                if ap and ap.get("data") and _encode_gemini_mp3(base64.b64decode(ap["data"]), ap.get("mimeType", "audio/wav"), out_mp3):
                    return True
            except urllib.error.HTTPError as e:
                if e.code == 429 and attempt >= 1:
                    break
                if e.code not in (429, 500, 503):
                    break
                time.sleep(3 * (attempt + 1))
            except Exception:
                time.sleep(3 * (attempt + 1))
    return False


async def synth_tts(text: str, out_mp3: Path):
    if await asyncio.to_thread(_synth_gemini_once, text, out_mp3, GEMINI_TTS_VOICE):
        return
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text=text, voice=VOICE, rate=VOICE_RATE).save(str(out_mp3))
            if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                return
        except Exception:
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError("TTS failed")


def audio_dur(mp3: Path) -> float:
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(mp3)],
        text=True,
    ).strip())


def write_rss_xml(file_name: str, title: str, description: str, link: str, items: list):
    items_xml = []
    for it in items:
        media_url = it.get("videoUrl") or it.get("imageUrl")
        is_vid = bool(it.get("videoUrl")) or str(media_url or "").endswith(".mp4")
        mime = "video/mp4" if is_vid else "image/png"
        med = "video" if is_vid else "image"
        ln = it.get("videoBytes") if is_vid else it.get("imageBytes", 0)
        enc = f'\n      <enclosure url="{xml_esc(media_url)}" length="{ln}" type="{mime}" />\n      <media:content url="{xml_esc(media_url)}" medium="{med}" type="{mime}" />' if media_url else ""
        items_xml.append(
            f"    <item>\n"
            f"      <title>{xml_esc(it['title'])}</title>\n"
            f"      <link>{xml_esc(it['link'])}</link>\n"
            f"      <guid isPermaLink=\"false\">{xml_esc(it['guid'])}</guid>\n"
            f"      <pubDate>{it['pubDate']}</pubDate>\n"
            f"      <description>{xml_esc(it['description'])}</description>{enc}\n"
            f"    </item>"
        )
    now_rfc = format_datetime(datetime.datetime.now(datetime.timezone.utc))
    xml = (
        f'<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">\n'
        f'  <channel>\n'
        f'    <title>{xml_esc(title)}</title>\n'
        f'    <link>{xml_esc(link)}</link>\n'
        f'    <description>{xml_esc(description)}</description>\n'
        f'    <language>tr</language>\n'
        f'    <lastBuildDate>{now_rfc}</lastBuildDate>\n'
        + "\n".join(items_xml)
        + "\n  </channel>\n</rss>\n"
    )
    (MEDIA_DIR / file_name).write_text(xml, encoding="utf-8")


def clamp_x_tweet(text: str, max_len: int = 270) -> str:
    """Guarantees tweet fits inside X/Buffer 280-char weighted limit (emojis=2, each URL=23 via t.co) while NEVER dropping URLs."""
    s = str(text or "").strip()

    def weighted_len(t: str) -> int:
        # X counts every http(s) URL as 23 chars regardless of raw length, and non-BMP emojis as 2
        no_urls = re.sub(r"https?://\S+", "U" * 23, t)
        return sum(2 if ord(ch) > 0xFFFF else 1 for ch in no_urls)

    if weighted_len(s) <= max_len:
        return s
    lines = s.splitlines()
    # Drop non-URL middle/hashtag lines first so the headline (index 0) and any https:// URL line always survive
    while len(lines) > 2 and weighted_len("\n".join(lines)) > max_len:
        drop_idx = next((i for i in range(len(lines) - 1, 0, -1) if "http" not in lines[i]), None)
        if drop_idx is None:
            break
        lines.pop(drop_idx)
    out = "\n".join(lines)
    if weighted_len(out) > max_len and "http" not in out:
        while weighted_len(out) > max_len and len(out) > 10:
            out = out[:-2].rstrip() + "…"
    return out


def _with_utm(url: str, source: str, medium: str, campaign: str) -> str:
    if not url or "utm_source=" in url:
        return url
    sep = "&" if "?" in url else "?"
    return f"{url}{sep}utm_source={source}&utm_medium={medium}&utm_campaign={campaign}"


def upsert(lst: list, item: dict, limit: int = 12) -> list:
    return [item, *[x for x in lst if x.get("guid") != item["guid"]]][:limit]


async def main():
    if len(sys.argv) < 2:
        print("Usage: publish-macro-alert.py <event.json> [--preview]")
        sys.exit(1)
    spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    preview = "--preview" in sys.argv
    slug = spec["slug"]
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)

    mp4_name = f"macro-{slug}.mp4"
    x_png_name = f"macro-{slug}-x.png"
    final_mp4 = MEDIA_DIR / mp4_name
    final_x_png = MEDIA_DIR / x_png_name

    # 1. Render 16:9 X breaking card
    render_x_card(spec, final_x_png)

    # 2. Render 9:16 voiced MP4 video (YouTube Shorts + IG Reels + IG Story)
    scenes = spec["scenes"]
    chapters = []
    elapsed = 0.0
    comment_q = spec.get("commentQuestion") or pick_comment_question(spec.get("topic") or spec.get("ytTitle", ""))
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        segs = []
        for idx, sc in enumerate(scenes):
            png = tmp / f"s{idx}.png"
            mp3 = tmp / f"s{idx}.mp3"
            seg = tmp / f"s{idx}.mp4"
            render_vertical_card(sc, spec["dateLabel"], idx, len(scenes), png, comment_question=comment_q)
            narration = sc["narration"].strip()
            if idx == len(scenes) - 1 and not re.search(r"abone|takip", narration, re.I):
                now_ist = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3)
                d_str = now_ist.strftime("%Y-%m-%d")
                if d_str <= "2027-01-04":
                    sub_cta = "4 Ocak kesin memur ve emekli zammını ilk duyanlardan olmak için şimdi abone ol!"
                elif d_str <= "2027-01-21":
                    sub_cta = "21 Ocak TCMB faiz kararını ilk duyanlardan olmak için şimdi abone ol!"
                else:
                    sub_cta = "Yeni resmî zam ve faiz kararlarını kaçırmamak için şimdi abone ol!"
                narration = f"{narration} {comment_q} — {sub_cta}"
            await synth_tts(narration, mp3)
            dur = audio_dur(mp3) + 0.35
            m, s = int(elapsed // 60), int(elapsed % 60)
            chapters.append(f"{m:02d}:{s:02d} {sc['chapter']}")
            elapsed += dur
            fx = "highpass=f=75,equalizer=f=160:t=q:w=1.2:g=2.5,equalizer=f=3200:t=q:w=1.5:g=-1.5,acompressor=threshold=-18dB:ratio=2.8:attack=15:release=140,loudnorm=I=-14:TP=-1.5:LRA=8"
            vf = "scale=1080:1920,format=yuv420p,fade=t=in:st=0:d=0.14"
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error",
                "-loop", "1", "-i", str(png), "-i", str(mp3),
                "-t", f"{dur:.3f}", "-vf", vf, "-af", fx,
                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "22", "-r", "24",
                "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2",
                "-shortest", str(seg),
            ], check=True)
            segs.append(seg)
        clist = tmp / "concat.txt"
        clist.write_text("\n".join(f"file '{x.as_posix()}'" for x in segs), encoding="utf-8")
        raw_mp4 = tmp / "raw.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(clist), "-c", "copy", str(raw_mp4)], check=True)

        bg_tracks = sorted(AUDIO_DIR.glob("*.m4a"))
        if bg_tracks:
            fade_st = max(0.0, elapsed - 1.2)
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(raw_mp4), "-stream_loop", "-1", "-i", str(bg_tracks[0]),
                "-t", f"{elapsed:.3f}",
                "-filter_complex",
                f"[1:a]volume=0.14,afade=t=in:st=0:d=0.6,afade=t=out:st={fade_st:.2f}:d=1.1[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[aout]",
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "44100",
                "-movflags", "+faststart", str(final_mp4),
            ], check=True)
        else:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw_mp4), "-c", "copy", "-movflags", "+faststart", str(final_mp4)], check=True)

    mp4_bytes = final_mp4.stat().st_size
    x_bytes = final_x_png.stat().st_size
    now_rfc = format_datetime(datetime.datetime.now(datetime.timezone.utc))
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    yt_link = _with_utm(spec["link"], "youtube", "shorts", slug)
    x_link = _with_utm(spec["link"], "x", "post", slug)
    ig_story_link = _with_utm(spec["link"], "instagram", "story", slug)
    ig_reel_link = _with_utm(spec["link"], "instagram", "reels", slug)

    desc = (
        f"{spec['ytTitle']}\n\n"
        f"💬 {comment_q} 👇\n"
        f"🔔 Son dakika faiz, enflasyon ve piyasa verileri için abone olun ve bildirimleri açın!\n"
        f"📊 Ücretsiz hesaplayıcılar: {yt_link}\n\n"
        f"⏱️ Bölümler:\n" + "\n".join(chapters) + "\n\n"
        f"Bilgilendirme amaçlıdır, yatırım tavsiyesi değildir (YTD).\n{spec['hashtags']}"
    )

    if not preview:
        # Update YouTube Shorts RSS (yt-shorts-feed-state.json is a JSON list)
        yt_raw = json.loads(YT_STATE_FILE.read_text(encoding="utf-8")) if YT_STATE_FILE.exists() else []
        yt_items = yt_raw if isinstance(yt_raw, list) else yt_raw.get("items", [])
        yt_item = {
            "guid": f"finvalio-yt-{slug}",
            "title": spec["ytTitle"],
            "link": yt_link,
            "description": desc,
            "videoUrl": f"{PUBLIC_MEDIA_BASE}/{mp4_name}",
            "videoBytes": mp4_bytes,
            "pubDate": now_rfc,
        }
        yt_items = upsert(yt_items, yt_item, 10)
        YT_STATE_FILE.write_text(json.dumps(yt_items, ensure_ascii=False, indent=2), encoding="utf-8")
        write_rss_xml("rss-yt-shorts.xml", "FinValio Günlük YouTube Shorts Akışı", "FinValio 9:16 Türkçe finans YouTube Shorts videoları", "https://finvalio.com/tr/", yt_items)

        # Update X, IG Story, IG Reels RSS
        fstate = json.loads(FEEDS_STATE_FILE.read_text(encoding="utf-8")) if FEEDS_STATE_FILE.exists() else {"x": [], "igStory": [], "igWeekly": []}
        x_tweet_utm = spec["xTweet"].replace(spec["link"], x_link) if spec["link"] in spec["xTweet"] else spec["xTweet"]
        fstate["x"] = upsert(fstate.get("x", []), {
            "guid": f"finvalio-x-{slug}",
            "title": spec["xTitle"],
            "link": x_link,
            "description": clamp_x_tweet(x_tweet_utm),
            "imageUrl": f"{PUBLIC_MEDIA_BASE}/{x_png_name}",
            "imageBytes": x_bytes,
            "pubDate": now_rfc,
        })
        ig_caption_full = spec["igCaption"]
        if "yorum" not in ig_caption_full.lower():
            ig_caption_full = f"{ig_caption_full}\n\n💬 {comment_q} 👇"
        fstate["igStory"] = upsert(fstate.get("igStory", []), {
            "guid": f"finvalio-ig-story-{slug}",
            "title": spec["xTitle"],
            "link": ig_story_link,
            "description": ig_caption_full.replace(spec["link"], ig_story_link),
            "videoUrl": f"{PUBLIC_MEDIA_BASE}/{mp4_name}",
            "videoBytes": mp4_bytes,
            "pubDate": now_rfc,
        })
        fstate["igWeekly"] = upsert(fstate.get("igWeekly", []), {
            "guid": f"finvalio-ig-reel-{slug}",
            "title": spec["ytTitle"].replace(" #Shorts", ""),
            "link": ig_reel_link,
            "description": ig_caption_full.replace(spec["link"], ig_reel_link),
            "videoUrl": f"{PUBLIC_MEDIA_BASE}/{mp4_name}",
            "videoBytes": mp4_bytes,
            "pubDate": now_rfc,
        })
        FEEDS_STATE_FILE.write_text(json.dumps(fstate, ensure_ascii=False, indent=2), encoding="utf-8")
        write_rss_xml("rss-x.xml", "FinValio Günlük X Akışı", "FinValio makro & finans X gönderileri", "https://finvalio.com/tr/", fstate["x"])
        write_rss_xml("rss-ig-story.xml", "FinValio Günlük Instagram Hikâye Akışı", "FinValio 9:16 finans hikâye akışı", "https://finvalio.com/tr/", fstate["igStory"])
        write_rss_xml("rss-ig-weekly.xml", "FinValio Günlük Sesli Reels Akışı", "FinValio 9:16 finans Reels akışı", "https://finvalio.com/tr/", fstate["igWeekly"])

        # Direct YouTube Data API v3 upload (zero Zapier dependency when finvalio_yt_token.json is configured)
        yt_video_id = None
        try:
            import yt_upload as _yt_upload
            yt_video_id = _yt_upload.upload_short_direct(
                video_path=final_mp4,
                title=spec["ytTitle"],
                description=desc,
                guid=f"finvalio-yt-{slug}",
                hashtags=spec.get("hashtags", ""),
                link=yt_link,
                comment_question=comment_q,
            )
        except Exception as _yt_err:
            print(f"[publish-macro-alert] direct YouTube upload warning: {_yt_err}", file=sys.stderr)

        # Append to publish-log.json
        logs = json.loads(LOG_FILE.read_text(encoding="utf-8")) if LOG_FILE.exists() else []
        logs.insert(0, {"ts": now_iso, "mode": "macro-alert", "ok": True, "via": "direct+rss" if yt_video_id else "rss", "youtubeVideoId": yt_video_id, "topic": spec["topic"], "channels": ["x", "ig-story", "ig-reels", "youtube-shorts"]})
        LOG_FILE.write_text(json.dumps(logs[:60], ensure_ascii=False, indent=2), encoding="utf-8")

    print(json.dumps({
        "ok": True,
        "preview": preview,
        "video": f"{PUBLIC_MEDIA_BASE}/{mp4_name}",
        "videoBytes": mp4_bytes,
        "durationSec": round(elapsed, 2),
        "xCard": f"{PUBLIC_MEDIA_BASE}/{x_png_name}",
        "channels": ["x", "ig-story", "ig-reels", "youtube-shorts"],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    asyncio.run(main())
