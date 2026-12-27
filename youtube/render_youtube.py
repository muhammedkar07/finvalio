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
import base64
import json
import math
import os
import re
import struct
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
try:
    import edge_tts
except ImportError:
    edge_tts = None

ROOT = Path(__file__).resolve().parent.parent
_ICON_CANDIDATES = [
    ROOT / "public" / "icon-512.png",
    Path(__file__).resolve().parent / "icon.png",
    Path("/opt/finvalio-api/icon.png"),
]
ICON_PATH = next((p for p in _ICON_CANDIDATES if p.exists()), _ICON_CANDIDATES[0])

# Wire in FinValio's upgraded Turkish+English yt-script & yt-package linters
sys.path.insert(0, str(ROOT / ".agent" / "skills" / "yt-script"))
sys.path.insert(0, str(ROOT / ".agent" / "skills" / "yt-package"))
try:
    import hookscore as _hookscore
    import title as _title_linter
except Exception:
    _hookscore = None
    _title_linter = None

FONT_BLACK = [
    r"C:\Windows\Fonts\seguibl.ttf",
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]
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

# (primary_accent, highlight_text, dark_pill_fill, bg_glow_rgb)
ACCENTS = {
    "crimson": ((220, 38, 38), (254, 240, 138), (127, 29, 29), (185, 28, 28)),
    "red": ((239, 68, 68), (254, 240, 138), (127, 29, 29), (185, 28, 28)),
    "amber": ((245, 158, 11), (253, 224, 71), (82, 48, 8), (180, 83, 9)),
    "emerald": ((16, 185, 129), (110, 231, 183), (6, 78, 59), (5, 150, 105)),
    "sky": ((56, 189, 248), (186, 230, 253), (12, 74, 110), (2, 132, 199)),
}


def load_font(size: int, bold: bool = False, black: bool = False):
    pool = FONT_BLACK if black else (FONT_BOLD if bold else FONT_REG)
    for p in pool:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def draw_shadow_text(
    draw: ImageDraw.ImageDraw,
    pos: tuple[float, float],
    text: str,
    font,
    fill=(255, 255, 255),
    shadow_fill=(0, 0, 0),
    offset: tuple[int, int] = (0, 4),
):
    x, y = pos
    draw.text((x + offset[0], y + offset[1]), text, font=font, fill=shadow_fill)
    draw.text((x, y), text, font=font, fill=fill)


def draw_glow_card(
    img: Image.Image,
    box: tuple[int, int, int, int],
    accent: tuple[int, int, int],
    radius: int = 32,
    fill: tuple[int, int, int, int] = (12, 22, 40, 238),
    border_width: int = 4,
    glow_strength: int = 95,
):
    """Draws a layered broadcast card with soft accent glow, drop shadow, and top highlight strip."""
    x0, y0, x1, y1 = box
    W, H = img.size
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    # Soft colored outer glow
    od.rounded_rectangle([(x0 - 6, y0 - 6), (x1 + 6, y1 + 6)], radius=radius + 6, fill=(*accent, glow_strength))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=22))
    # Drop shadow
    sd = ImageDraw.Draw(overlay)
    sd.rounded_rectangle([(x0 + 8, y0 + 14), (x1 + 8, y1 + 14)], radius=radius, fill=(0, 0, 0, 150))
    overlay = overlay.filter(ImageFilter.GaussianBlur(radius=10))
    # Crisp card body
    cd = ImageDraw.Draw(overlay)
    cd.rounded_rectangle([(x0, y0), (x1, y1)], radius=radius, fill=fill, outline=(*accent, 255), width=border_width)
    # Subtle top inner highlight stripe
    cd.rounded_rectangle([(x0 + 28, y0 + 2), (x1 - 28, y0 + 8)], radius=3, fill=(*accent, 220))
    img.paste(overlay, (0, 0), overlay)


_HIGHLIGHT_TOKEN_RE = re.compile(r"^(%[0-9.,]+|[0-9.,]+%|[\d.]+(?:\s*TL)?|202[67]|[0-9]+\s*OCAK|[0-9]+\s*ARALIK)$", re.IGNORECASE)


def draw_highlighted_caption_line(
    draw: ImageDraw.ImageDraw,
    x: float,
    y: float,
    line: str,
    font,
    highlight_rgb: tuple[int, int, int],
    base_rgb: tuple[int, int, int] = (255, 255, 255),
):
    """Renders a caption line while highlighting numbers, percentages, and key dates."""
    words = line.split(" ")
    cx = x
    space_w = draw.textlength(" ", font=font)
    for i, w in enumerate(words):
        clean = w.strip(".,!?:;()—-")
        is_hi = bool(re.search(r"%\d|\d+%|\d{1,3}\.\d{3}|^TL$|^202[67]$", clean))
        color = highlight_rgb if is_hi else base_rgb
        draw.text((cx, y + 2), w, font=font, fill=(0, 0, 0))
        draw.text((cx, y), w, font=font, fill=color)
        cx += draw.textlength(w, font=font) + (space_w if i < len(words) - 1 else 0)


def draw_trend_arrow(draw: ImageDraw.ImageDraw, cx: int, cy: int, size: int, color: tuple[int, int, int]):
    """Draws a crisp upward financial trend chevron/arrow badge."""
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


def draw_bg(
    w: int,
    h: int,
    accent_rgb=(220, 38, 38),
    glow_rgb=None,
    glow_center: tuple[float, float] = (0.78, 0.48),
) -> Image.Image:
    glow = glow_rgb or accent_rgb
    is_red = accent_rgb[0] >= 200 and accent_rgb[1] <= 90
    base_top = (14, 7, 14) if is_red else (6, 14, 28)
    base_mid = (28, 10, 20) if is_red else (12, 28, 54)
    base_bot = (8, 8, 16) if is_red else (5, 12, 24)

    img = Image.new("RGBA", (w, h), (*base_top, 255))
    draw = ImageDraw.Draw(img)
    for y in range(h):
        ratio = y / max(1, h - 1)
        if ratio < 0.45:
            t = ratio / 0.45
            r = int(base_top[0] + (base_mid[0] - base_top[0]) * t)
            g = int(base_top[1] + (base_mid[1] - base_top[1]) * t)
            b = int(base_top[2] + (base_mid[2] - base_top[2]) * t)
        else:
            t = (ratio - 0.45) / 0.55
            r = int(base_mid[0] + (base_bot[0] - base_mid[0]) * t)
            g = int(base_mid[1] + (base_bot[1] - base_mid[1]) * t)
            b = int(base_mid[2] + (base_bot[2] - base_mid[2]) * t)
        draw.line([(0, y), (w, y)], fill=(r, g, b, 255))

    # Subtle radial spotlight glow behind key focal point
    glow_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    gx, gy = int(w * glow_center[0]), int(h * glow_center[1])
    rad = int(min(w, h) * 0.55)
    gd.ellipse([(gx - rad, gy - rad), (gx + rad, gy + rad)], fill=(*glow, 95 if is_red else 72))
    # Secondary subtle opposite-corner glow
    rad2 = int(min(w, h) * 0.36)
    gd.ellipse([(-rad2 // 2, h - rad2), (rad2, h + rad2 // 2)], fill=(*accent_rgb, 48))
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=max(60, int(min(w, h) * 0.12))))
    img = Image.alpha_composite(img, glow_layer)

    # Subtle grid + faint financial trend silhouette
    tex = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    td = ImageDraw.Draw(tex)
    grid_color = (255, 180, 180, 14) if is_red else (148, 197, 255, 14)
    step = 72
    for x in range(0, w, step):
        td.line([(x, 0), (x, h)], fill=grid_color, width=1)
    for y in range(0, h, step):
        td.line([(0, y), (w, y)], fill=grid_color, width=1)

    # Faint rising financial line & candlesticks in background
    pts = []
    bars = 14
    for i in range(bars):
        bx = int(w * (0.04 + 0.92 * (i / (bars - 1))))
        wave_y = math.sin(i * 0.85) * 0.055 + (i / (bars - 1)) * 0.28
        by = int(h * (0.86 - wave_y))
        pts.append((bx, by))
        bh = int(h * (0.04 + 0.025 * ((i * 3) % 4)))
        td.rectangle([(bx - 10, by - bh // 2), (bx + 10, by + bh // 2)], fill=(*accent_rgb, 24))
        td.line([(bx, by - bh), (bx, by + bh)], fill=(*accent_rgb, 30), width=2)
    if len(pts) >= 2:
        td.line(pts, fill=(*accent_rgb, 48), width=4)
    img = Image.alpha_composite(img, tex)

    # Top broadcast accent bar
    d_final = ImageDraw.Draw(img)
    d_final.rectangle([(0, 0), (w, 12)], fill=(*accent_rgb, 255))
    d_final.rectangle([(0, 12), (w, 15)], fill=(255, 255, 255, 70))
    return img.convert("RGB")


def paste_logo(img: Image.Image, x: int, y: int, size: int = 72):
    if ICON_PATH.exists():
        icon = Image.open(ICON_PATH).convert("RGBA").resize((size, size), Image.LANCZOS)
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).rounded_rectangle([(0, 0), (size, size)], radius=size // 4, fill=255)
        img.paste(icon, (x, y), mask)


def render_shorts_scene(scene: dict, meta: dict, idx: int, total: int, out_png: Path):
    W, H = 1080, 1920
    # Default hook scene (idx 0) to crimson if accent isn't explicitly emerald/sky for maximum scroll-stop
    default_accent = "crimson" if idx == 0 else "emerald"
    accent_key = scene.get("accent", default_accent)
    accent, accent_light, pill_fill, glow_rgb = ACCENTS.get(accent_key, ACCENTS["crimson"])
    img = draw_bg(W, H, accent, glow_rgb, glow_center=(0.5, 0.38))
    draw = ImageDraw.Draw(img)

    # Progress bar at top
    bar_w = int((W - 128) * ((idx + 1) / max(1, total)))
    draw.rounded_rectangle([(64, 48), (W - 64, 62)], radius=7, fill=(24, 34, 54))
    draw.rounded_rectangle([(64, 48), (64 + bar_w, 62)], radius=7, fill=accent)

    # Brand header (safe below Shorts top UI)
    paste_logo(img, 64, 114, 76)
    draw_shadow_text(draw, (158, 112), "FinValio", font=load_font(44, black=True), fill=(255, 255, 255), offset=(0, 3))
    draw.text((160, 166), meta.get("subtitle", "Resmî Veri & Finans Analizi"), font=load_font(22, False), fill=(186, 198, 216))

    date_txt = meta.get("dateLabel", "")
    if date_txt:
        f_date = load_font(22, True)
        dw = draw.textlength(date_txt, font=f_date)
        draw.rounded_rectangle([(W - 64 - dw - 40, 126), (W - 64, 178)], radius=24, fill=(18, 26, 44), outline=accent, width=2)
        draw.text((W - 64 - dw - 20, 139), date_txt, font=f_date, fill=(248, 250, 252))

    # High-contrast broadcast kicker pill with live dot
    kicker = (scene.get("kicker") or meta.get("badge", "FİNVALİO ÖZET")).upper()
    f_pill = load_font(24, True)
    pw = draw.textlength(kicker, font=f_pill)
    pill_x1 = min(W - 64, int(64 + pw + 74))
    draw.rounded_rectangle([(64, 246), (pill_x1, 308)], radius=30, fill=accent)
    draw.ellipse([(88, 269), (104, 285)], fill=(255, 255, 255))
    draw.text((118, 262), kicker, font=f_pill, fill=(255, 255, 255))

    # Bold punchy headline with shadow
    f_head = load_font(58, black=True)
    y_cur = 342
    head_lines = wrap_text(draw, scene.get("headline", ""), f_head, W - 128)[:3]
    for li, line in enumerate(head_lines):
        fill_c = accent_light if (idx == 0 and li == len(head_lines) - 1 and len(head_lines) >= 2) else (255, 255, 255)
        draw_shadow_text(draw, (64, y_cur), line, font=f_head, fill=fill_c, offset=(0, 5))
        y_cur += 74

    # Glowing Hero Stat Card
    y_card = max(y_cur + 28, 540)
    big_stat = scene.get("big_stat", "")
    sub_stat = scene.get("sub_stat", "")
    if big_stat:
        card_h = 324 if sub_stat else 260
        draw_glow_card(
            img,
            (64, y_card, W - 64, y_card + card_h),
            accent=accent,
            radius=32,
            fill=(14, 18, 32, 240),
            border_width=4,
            glow_strength=110,
        )
        draw = ImageDraw.Draw(img)
        if scene.get("stat_label"):
            draw.text((100, y_card + 34), scene["stat_label"].upper(), font=load_font(26, True), fill=accent_light)
        f_big = load_font(124 if len(big_stat) <= 7 else 88, black=True)
        draw_shadow_text(draw, (98, y_card + 78), big_stat, font=f_big, fill=(255, 255, 255), offset=(0, 6))
        # Trend chevron on right of hero stat card
        draw_trend_arrow(draw, W - 146, y_card + 148, 34, accent)
        if sub_stat:
            f_sub = load_font(27, True)
            sub_lines = wrap_text(draw, sub_stat, f_sub, W - 200)[:2]
            sy = y_card + 232
            for sl in sub_lines:
                draw.text((100, sy), sl, font=f_sub, fill=(226, 232, 240))
                sy += 36
        y_cur = y_card + card_h + 32
    else:
        y_cur = y_card

    # Styled individual glass bullet cards
    bullets = scene.get("bullets") or []
    if bullets:
        f_b = load_font(31, True)
        for b in bullets[:4]:
            row_h = 78
            draw.rounded_rectangle(
                [(64, y_cur), (W - 64, y_cur + row_h)],
                radius=20,
                fill=(15, 23, 42),
                outline=(52, 68, 96),
                width=2,
            )
            draw.rounded_rectangle([(64, y_cur + 12), (76, y_cur + row_h - 12)], radius=6, fill=accent)
            draw_highlighted_caption_line(draw, 98, y_cur + 20, b, f_b, accent_light, (248, 250, 252))
            y_cur += row_h + 16

    # Synced Caption Box (positioned in Shorts safe zone above bottom overlay)
    caption = scene.get("caption") or scene.get("narration", "")
    f_cap = load_font(35, True)
    cap_lines = wrap_text(draw, caption, f_cap, W - 180)[:4]
    cap_y0 = 1350
    cap_h = 52 + len(cap_lines) * 48
    draw_glow_card(
        img,
        (64, cap_y0, W - 64, cap_y0 + cap_h),
        accent=accent,
        radius=24,
        fill=(8, 12, 24, 242),
        border_width=3,
        glow_strength=65,
    )
    draw = ImageDraw.Draw(img)
    cy = cap_y0 + 26
    for cl in cap_lines:
        lw = draw.textlength(cl, font=f_cap)
        draw_highlighted_caption_line(draw, (W - lw) / 2, cy, cl, f_cap, accent_light, (255, 255, 255))
        cy += 48

    # Footer strip (above YouTube Shorts bottom bar)
    foot = "finvalio.com/tr  •  Ücretsiz Hesaplayıcılar  •  YTD"
    f_foot = load_font(23, True)
    draw_shadow_text(draw, ((W - draw.textlength(foot, font=f_foot)) / 2, 1650), foot, font=f_foot, fill=accent_light, offset=(0, 2))

    img.save(out_png, "PNG")


def render_long_scene(scene: dict, meta: dict, idx: int, total: int, out_png: Path):
    W, H = 1920, 1080
    accent_key = scene.get("accent", "crimson" if idx == 0 else "emerald")
    accent, accent_light, pill_fill, glow_rgb = ACCENTS.get(accent_key, ACCENTS["crimson"])
    img = draw_bg(W, H, accent, glow_rgb, glow_center=(0.76, 0.46))
    draw = ImageDraw.Draw(img)

    # Header
    paste_logo(img, 72, 50, 64)
    draw_shadow_text(draw, (152, 48), "FinValio", font=load_font(38, black=True), fill=(255, 255, 255), offset=(0, 3))
    draw.text((154, 96), meta.get("subtitle", "Resmî Veri & Finans Analizi"), font=load_font(18, False), fill=(186, 198, 216))

    # Section counter pill on right
    sec_txt = f"BÖLÜM {idx + 1} / {total}   •   {meta.get('dateLabel', '')}"
    f_sec = load_font(21, True)
    sw = draw.textlength(sec_txt, font=f_sec)
    draw.rounded_rectangle([(W - 72 - sw - 40, 58), (W - 72, 106)], radius=24, fill=accent)
    draw.text((W - 72 - sw - 20, 70), sec_txt, font=f_sec, fill=(255, 255, 255))

    # Left column: Kicker + Headline + Glass Bullet Cards
    lx, lw = 72, 1010
    kicker = (scene.get("kicker") or meta.get("badge", "ANALİZ")).upper()
    f_kick = load_font(23, True)
    kw = draw.textlength(kicker, font=f_kick)
    draw.rounded_rectangle([(lx, 162), (lx + kw + 44, 206)], radius=22, fill=pill_fill, outline=accent, width=2)
    draw.text((lx + 22, 172), kicker, font=f_kick, fill=accent_light)

    f_head = load_font(58, black=True)
    hy = 224
    for line in wrap_text(draw, scene.get("headline", ""), f_head, lw)[:3]:
        draw_shadow_text(draw, (lx, hy), line, font=f_head, fill=(255, 255, 255), offset=(0, 4))
        hy += 70

    bullets = scene.get("bullets") or []
    by = max(hy + 28, 438)
    f_b = load_font(29, True)
    for b in bullets[:4]:
        blines = wrap_text(draw, b, f_b, lw - 64)[:2]
        row_h = 34 + len(blines) * 38
        draw.rounded_rectangle([(lx, by), (lx + lw - 10, by + row_h)], radius=16, fill=(14, 22, 40), outline=(48, 64, 92), width=2)
        draw.rounded_rectangle([(lx, by + 10), (lx + 10, by + row_h - 10)], radius=5, fill=accent)
        ty_b = by + 16
        for bl in blines:
            draw_highlighted_caption_line(draw, lx + 28, ty_b, bl, f_b, accent_light, (241, 245, 249))
            ty_b += 38
        by += row_h + 14

    # Right column: Glowing Big Metric Card
    rx0, rx1 = 1130, W - 72
    draw_glow_card(
        img,
        (rx0, 178, rx1, 796),
        accent=accent,
        radius=34,
        fill=(14, 18, 32, 242),
        border_width=4,
        glow_strength=115,
    )
    draw = ImageDraw.Draw(img)
    if scene.get("stat_label"):
        draw.text((rx0 + 44, 230), scene["stat_label"].upper(), font=load_font(26, True), fill=accent_light)
    draw_trend_arrow(draw, rx1 - 74, 246, 26, accent)

    big_stat = scene.get("big_stat", "")
    if big_stat:
        f_big = load_font(118 if len(big_stat) <= 7 else 78, black=True)
        draw_shadow_text(draw, (rx0 + 42, 300), big_stat, font=f_big, fill=(255, 255, 255), offset=(0, 6))
    sub_stat = scene.get("sub_stat", "")
    if sub_stat:
        sy = 480
        f_sub = load_font(29, True)
        for sl in wrap_text(draw, sub_stat, f_sub, (rx1 - rx0) - 88)[:4]:
            draw.text((rx0 + 44, sy), sl, font=f_sub, fill=(226, 232, 240))
            sy += 42

    # Bottom caption bar with highlighted figures
    caption = scene.get("caption") or scene.get("narration", "")
    draw_glow_card(img, (72, 856, W - 72, 986), accent=accent, radius=20, fill=(8, 12, 24, 242), border_width=3, glow_strength=55)
    draw = ImageDraw.Draw(img)
    f_cap = load_font(29, True)
    cy = 884
    for cl in wrap_text(draw, caption, f_cap, W - 200)[:2]:
        draw_highlighted_caption_line(draw, 106, cy, cl, f_cap, accent_light, (255, 255, 255))
        cy += 42

    # Progress bar bottom
    bar_w = int((W - 144) * ((idx + 1) / max(1, total)))
    draw.rounded_rectangle([(72, 1018), (W - 72, 1032)], radius=7, fill=(24, 34, 54))
    draw.rounded_rectangle([(72, 1018), (72 + bar_w, 1032)], radius=7, fill=accent)

    img.save(out_png, "PNG")


def render_overlay_bar(scene: dict, meta: dict, idx: int, total: int, out_png: Path):
    """Transparent 1920x1080 RGBA broadcast overlay (top brand pill + lower-third caption + progress bar) for live site demo clips."""
    W, H = 1920, 1080
    accent, accent_light, pill_fill, _ = ACCENTS.get(scene.get("accent", "crimson"), ACCENTS["crimson"])
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Top accent line
    draw.rectangle([(0, 0), (W, 10)], fill=(*accent, 255))

    # Top-right live demo badge (solid high-contrast pill with live dot)
    pill = f"CANLI HESAPLAMA  •  {scene.get('kicker') or 'FİNVALİO.COM/TR'}"
    f_pill = load_font(21, True)
    pw = draw.textlength(pill, font=f_pill)
    bx0 = int(W - 44 - pw - 68)
    draw.rounded_rectangle([(bx0, 26), (W - 44, 74)], radius=24, fill=(*accent, 240), outline=(255, 255, 255, 160), width=2)
    draw.ellipse([(bx0 + 20, 42), (bx0 + 36, 58)], fill=(255, 255, 255, 255))
    draw.text((bx0 + 48, 37), pill, font=f_pill, fill=(255, 255, 255, 255))

    # Lower-third caption strip (semi-transparent dark glass + bright left stripe)
    caption = scene.get("caption") or scene.get("narration", "")
    f_cap = load_font(31, True)
    lines = wrap_text(draw, caption, f_cap, W - 260)[:2]
    box_h = 38 + len(lines) * 44
    y0 = H - box_h - 32
    draw.rounded_rectangle([(44, y0), (W - 44, y0 + box_h)], radius=20, fill=(8, 12, 24, 236), outline=(*accent, 245), width=3)
    draw.rounded_rectangle([(44, y0 + 12), (56, y0 + box_h - 12)], radius=6, fill=(*accent, 255))

    # Small FinValio badge on left of lower third
    paste_logo(img, 70, y0 + (box_h - 54) // 2, 54)
    cy = y0 + 18
    for cl in lines:
        draw.text((144, cy), cl, font=f_cap, fill=(255, 255, 255, 255))
        cy += 44

    # Progress bar along bottom edge
    bar_w = int((W - 88) * ((idx + 1) / max(1, total)))
    draw.rectangle([(44, H - 14), (W - 44, H - 6)], fill=(24, 34, 54, 210))
    draw.rectangle([(44, H - 14), (44 + bar_w, H - 6)], fill=(*accent, 255))

    img.save(out_png, "PNG")


def render_thumbnail(meta: dict, out_png: Path):
    """High-CTR 1280x720 YouTube thumbnail with crimson broadcast accent theme, deep contrast, and mobile-legible typography."""
    W, H = 1280, 720
    # Default to high-CTR crimson theme unless thumbAccent is explicitly overridden
    accent_key = meta.get("thumbAccent", "crimson")
    accent, accent_light, pill_fill, glow_rgb = ACCENTS.get(accent_key, ACCENTS["crimson"])
    img = draw_bg(W, H, accent, glow_rgb, glow_center=(0.79, 0.47))
    draw = ImageDraw.Draw(img)

    # Bold left-edge vertical crimson broadcast stripe
    draw.rectangle([(0, 0), (14, H)], fill=accent)

    # Compact top-left FinValio brand lockup
    paste_logo(img, 54, 46, 62)
    draw_shadow_text(draw, (132, 50), "FinValio", font=load_font(40, black=True), fill=(255, 255, 255), offset=(0, 3))

    # High-urgency solid crimson alert pill with live white dot
    pill = (meta.get("thumbBadge") or meta.get("badge") or "RESMÎ VERİ").upper()
    f_pill = load_font(27, black=True)
    pw = draw.textlength(pill, font=f_pill)
    draw.rounded_rectangle([(54, 146), (54 + pw + 74, 206)], radius=30, fill=accent)
    draw.ellipse([(78, 168), (94, 184)], fill=(255, 255, 255))
    draw.text((108, 159), pill, font=f_pill, fill=(255, 255, 255))

    # Left headline: huge black font, high contrast, last line emphasized in warm gold
    thumb_text = meta.get("thumbText") or meta.get("title") or ""
    f_title = load_font(86 if len(thumb_text) <= 28 else 74, black=True)
    lines = wrap_text(draw, thumb_text, f_title, 730)[:3]
    ty = 236 if len(lines) <= 2 else 224
    line_step = 98 if len(thumb_text) <= 28 else 86
    for li, line in enumerate(lines):
        fill_c = accent_light if (li == len(lines) - 1 and len(lines) >= 2) else (255, 255, 255)
        draw_shadow_text(draw, (54, ty), line, font=f_title, fill=fill_c, offset=(0, 6))
        ty += line_step

    # Bottom-left subtle trust badge (clear of bottom-right YouTube timestamp)
    date_lbl = meta.get("dateLabel", "")
    trust = f"finvalio.com  •  {date_lbl}" if date_lbl else "finvalio.com  •  RESMÎ HESAP"
    draw_shadow_text(draw, (56, 636), trust, font=load_font(24, True), fill=(226, 232, 240), offset=(0, 2))

    # Right Hero Stat Card (glowing crimson frame, upward chevron, giant stat, solid ribbon label)
    big = meta.get("thumbStat", "")
    if big:
        cx0, cy0, cx1, cy1 = 810, 126, 1226, 566
        draw_glow_card(
            img,
            (cx0, cy0, cx1, cy1),
            accent=accent,
            radius=36,
            fill=(16, 10, 20, 244),
            border_width=6,
            glow_strength=145,
        )
        draw = ImageDraw.Draw(img)

        # Upward trend arrow at top of card
        card_mid = (cx0 + cx1) // 2
        draw_trend_arrow(draw, card_mid, cy0 + 66, 30, accent)

        # Giant stat number (auto-fitted inside card with generous horizontal padding)
        max_stat_w = (cx1 - cx0) - 64
        stat_size = 116 if len(big) <= 6 else 96
        f_big = load_font(stat_size, black=True)
        while draw.textlength(big, font=f_big) > max_stat_w and stat_size > 44:
            stat_size -= 4
            f_big = load_font(stat_size, black=True)
        bw = draw.textlength(big, font=f_big)
        draw_shadow_text(draw, (cx0 + (cx1 - cx0 - bw) / 2, cy0 + 136), big, font=f_big, fill=accent_light, offset=(0, 7))

        # Solid crimson ribbon label underneath
        if meta.get("thumbStatLabel"):
            lbl = meta["thumbStatLabel"].upper()
            fl = load_font(28, black=True)
            lw = draw.textlength(lbl, font=fl)
            rx0 = int(max(cx0 + 24, card_mid - lw / 2 - 28))
            rx1 = int(min(cx1 - 24, card_mid + lw / 2 + 28))
            draw.rounded_rectangle([(rx0, cy1 - 108), (rx1, cy1 - 46)], radius=18, fill=accent)
            draw.text((card_mid - lw / 2, cy1 - 94), lbl, font=fl, fill=(255, 255, 255))

    img.save(out_png, "PNG")


GEMINI_TTS_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
GEMINI_TTS_MODELS = [
    "gemini-3.8-flash-tts",
    "gemini-3.8-flash-lite-tts",
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
]


def _load_gemini_api_key() -> str | None:
    key = os.getenv("GEMINI_API_KEY")
    if key:
        return key.strip()
    for candidate in (
        Path("/opt/finvalio-api/gemini.env"),
        Path(__file__).resolve().parent / "gemini.env",
        ROOT / ".env",
        Path("D:/youtube/.env"),
    ):
        try:
            if candidate.exists():
                for line in candidate.read_text(encoding="utf-8").splitlines():
                    s = line.strip()
                    if s.startswith("GEMINI_API_KEY="):
                        val = s.split("=", 1)[1].strip().strip('"').strip("'")
                        if val:
                            return val
        except Exception:
            pass
    return None


def _encode_gemini_audio_to_mp3(raw_audio: bytes, mime_type: str, out_mp3: Path) -> bool:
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
            sample_rate = rate_m.group(1) if rate_m else "24000"
            channels = ch_m.group(1) if ch_m else "1"
            cmd += ["-f", "s16le", "-ar", sample_rate, "-ac", channels]
        cmd += [
            "-i", str(tmp_path),
            "-af", "highpass=f=65,loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar", "44100",
            "-ac", "2",
            "-c:a", "libmp3lame",
            "-b:a", "192k",
            str(out_mp3),
        ]
        subprocess.run(cmd, check=True)
        return out_mp3.exists() and out_mp3.stat().st_size > 1000
    finally:
        tmp_path.unlink(missing_ok=True)


def _synth_gemini_tts(text: str, voice_name: str, style: str, out_mp3: Path, model: str | None = None) -> str:
    api_key = _load_gemini_api_key()
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY not found in env, .env, or D:/youtube/.env")
    primary = model or os.getenv("GEMINI_TTS_MODEL") or GEMINI_TTS_MODELS[0]
    models = [primary] + [m for m in GEMINI_TTS_MODELS if m != primary]
    clean_style = (style or "").strip()
    if clean_style and not (clean_style.startswith("[") and clean_style.endswith("]")):
        clean_style = f"[{clean_style}]"
    prompt = f"{clean_style} {text.strip()}" if clean_style else text.strip()
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice_name},
                }
            },
        },
    }).encode("utf-8")

    last_err = None
    for m in models:
        url = f"{GEMINI_TTS_URL.format(model=m)}?key={api_key}"
        for attempt in range(3):
            try:
                req = urllib.request.Request(
                    url,
                    data=payload,
                    headers={"Content-Type": "application/json"},
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=120) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                candidates = data.get("candidates") or []
                parts = (candidates[0].get("content") or {}).get("parts") or [] if candidates else []
                audio_part = next((p.get("inlineData") for p in parts if p.get("inlineData")), None)
                if audio_part and audio_part.get("data"):
                    raw = base64.b64decode(audio_part["data"])
                    mime = audio_part.get("mimeType", "audio/wav")
                    if _encode_gemini_audio_to_mp3(raw, mime, out_mp3):
                        return m
                last_err = RuntimeError(f"Gemini TTS empty audio ({m})")
                time.sleep(2)
            except urllib.error.HTTPError as e:
                body_txt = ""
                try:
                    body_txt = e.read().decode("utf-8", errors="ignore")[:250]
                except Exception:
                    pass
                last_err = RuntimeError(f"Gemini TTS HTTP {e.code} ({m}): {body_txt}")
                if e.code == 429:
                    if "quota" in body_txt.lower() and attempt >= 1:
                        break
                    time.sleep(3 * (attempt + 1))
                    continue
                if e.code in (500, 503):
                    time.sleep(4 * (attempt + 1))
                    continue
                break
            except Exception as e:
                last_err = e
                time.sleep(3 * (attempt + 1))
    raise RuntimeError(f"Gemini TTS failed ({voice_name}): {last_err}")


async def synth_tts(
    text: str,
    voice: str,
    rate: str,
    out_mp3: Path,
    provider: str | None = None,
    style: str = "[warm, energetic, natural conversational tone]",
    tts_model: str | None = None,
):
    use_gemini = (provider or "").strip().lower() == "gemini" or not re.match(r"^[a-z]{2}-[A-Z]{2}-", voice or "")
    if use_gemini:
        try:
            await asyncio.to_thread(_synth_gemini_tts, text, voice or "Charon", style, out_mp3, tts_model)
            return
        except Exception as e:
            print(f"[render_youtube] Gemini TTS fallback to edge-tts ({e})", file=sys.stderr)
            voice = "tr-TR-EmelNeural"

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
    voice = spec.get("voice", "Charon")
    tts_provider = spec.get("ttsProvider")
    voice_style = spec.get("voiceStyle", "[warm, energetic, natural conversational tone]")
    tts_model = spec.get("ttsModel")
    rate = spec.get("voiceRate", "+2%")
    slug = spec.get("slug", spec_path.stem)
    out_dir = Path(spec.get("outputDir") or (ROOT / "youtube" / "output"))
    out_dir.mkdir(parents=True, exist_ok=True)
    final_mp4 = out_dir / f"{slug}.mp4"
    low_ram = os.name != "nt"
    x264_preset = "ultrafast" if low_ram else "veryfast"
    ff_threads = ["-threads", "2"] if low_ram else []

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

            await synth_tts(
                sc["narration"],
                voice=voice,
                rate=rate,
                out_mp3=mp3,
                provider=tts_provider,
                style=voice_style,
                tts_model=tts_model,
            )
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
                        "-c:v", "libx264", "-preset", x264_preset, *ff_threads, "-crf", "22", "-r", "30",
                        "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2",
                        "-shortest",
                        str(seg),
                    ],
                    check=True,
                )
            else:
                # Render crisp, rock-solid static graphic card (no zoompan jitter) + broadcast mastering
                vf_motion = f"scale={W}:{H},format=yuv420p,fade=t=in:st=0:d=0.14"
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-loglevel", "error",
                        "-loop", "1", "-i", str(png),
                        "-i", str(mp3),
                        "-t", f"{dur:.3f}",
                        "-vf", vf_motion,
                        "-af", voice_fx,
                        "-c:v", "libx264", "-preset", x264_preset, *ff_threads, "-crf", "22", "-r", "30",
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
        print("Usage: python youtube/render_youtube.py <script.json> [--thumb-only] [--extract-shorts]")
        sys.exit(1)
    spec_file = Path(sys.argv[1])
    if "--thumb-only" in sys.argv:
        spec = json.loads(spec_file.read_text(encoding="utf-8"))
        slug = spec.get("slug", spec_file.stem)
        out_dir = ROOT / "youtube" / "output"
        out_dir.mkdir(parents=True, exist_ok=True)
        thumb_path = out_dir / f"{slug}-thumb.png"
        render_thumbnail(spec, thumb_path)
        print(json.dumps({"ok": True, "thumbnailPath": str(thumb_path)}, ensure_ascii=False, indent=2))
    else:
        asyncio.run(build_video(spec_file))
