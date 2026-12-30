#!/usr/bin/env python3
"""
FinValio 24/7 Autonomous YouTube Shorts Producer (Oracle Cloud Always Free VM)
Runs Mon-Fri at 12:00 TRT (09:00 UTC) via Linux crontab.

- Reads live /v1/rates, /v1/bank-rates, and data/economic-calendar.json
- Rotates 5 high-retention Turkish finance topics (or highlights today's macro calendar event)
- Narrates with William (en-AU-WilliamMultilingualNeural) + studio broadcast EQ + royalty-free fintech ambient bed
- Renders low-RAM 1080x1920 H.264/AAC MP4 (<58s) -> /opt/finvalio-api/social-media/yt-shorts-YYYY-MM-DD.mp4
- Updates /opt/finvalio-api/social-media/rss-yt-shorts.xml for 24/7 Zapier -> Buffer -> YouTube @finvalio publishing
"""
import asyncio
import base64
import datetime
import json
import math
import os
import re
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import edge_tts

API_BASE = os.environ.get("FINVALIO_LOCAL_API", "http://127.0.0.1:4000")
MEDIA_DIR = Path(os.environ.get("SOCIAL_MEDIA_DIR", "/opt/finvalio-api/social-media"))
AUDIO_DIR = Path(os.environ.get("FINVALIO_AUDIO_DIR", "/opt/finvalio-api/audio"))
ICON_PATH = Path(os.environ.get("FINVALIO_ICON_PATH", "/opt/finvalio-api/icon.png"))
CAL_PATH = Path(os.environ.get("FINVALIO_CALENDAR_PATH", "/opt/finvalio-api/data/economic-calendar.json"))
PUBLIC_MEDIA_BASE = os.environ.get("PUBLIC_MEDIA_BASE", "https://api.finvalio.com/social")
STATE_FILE = MEDIA_DIR / "yt-shorts-feed-state.json"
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

MEDIA_DIR.mkdir(parents=True, exist_ok=True)

FONT_BOLD = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    r"C:\Windows\Fonts\segoeuib.ttf",
]
FONT_REG = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    r"C:\Windows\Fonts\segoeui.ttf",
]
TR_MONTHS = ["OCAK", "ŞUBAT", "MART", "NİSAN", "MAYIS", "HAZİRAN", "TEMMUZ", "AĞUSTOS", "EYLÜL", "EKİM", "KASIM", "ARALIK"]
ACCENTS = {
    "crimson": ((220, 38, 38), (254, 240, 138), (127, 29, 29), (185, 28, 28)),
    "red": ((239, 68, 68), (254, 240, 138), (127, 29, 29), (185, 28, 28)),
    "amber": ((245, 158, 11), (253, 224, 71), (82, 48, 8), (180, 83, 9)),
    "emerald": ((16, 185, 129), (110, 231, 183), (6, 78, 59), (5, 150, 105)),
    "sky": ((56, 189, 248), (186, 230, 253), (12, 74, 110), (2, 132, 199)),
}


def load_font(size: int, bold: bool = False):
    for p in (FONT_BOLD if bold else FONT_REG):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def fmt_tr(val: float, dec: int = 0) -> str:
    s = f"{float(val):,.{dec}f}"
    return s.replace(",", "_").replace(".", ",").replace("_", ".")


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "FinValio-YTBot/1.0"})
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.loads(r.read().decode("utf-8"))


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


def draw_glow_card(img: Image.Image, box, accent, radius=30, fill=(14, 18, 32, 240), border_width=4, glow_strength=105):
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
        is_hi = bool(re.search(r"%\d|\d+%|₺\d|\d{1,3}\.\d{3}|^TL$|^202[67]$", clean))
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


def next_milestone_cta(ist_dt: datetime.datetime | None = None) -> str:
    now = ist_dt or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3))
    d = now.strftime("%Y-%m-%d")
    if d <= "2027-01-04":
        return "4 Ocak'ta kesin memur ve emekli zammını ilk duyanlardan olmak için şimdi abone ol!"
    if d <= "2027-01-21":
        return "21 Ocak TCMB faiz kararını ilk duyanlardan olmak için şimdi abone ol!"
    if d <= "2027-02-03":
        return "3 Şubat yeni kira artış tavanını kaçırmamak için şimdi abone ol!"
    return "Yeni resmî zam ve faiz kararlarını kaçırmamak için şimdi abone ol!"


def pick_comment_question(title: str) -> str:
    t = (title or "").lower()
    if any(k in t for k in ("fire", "emeklilik", "özgürlük", "bileşik", "bes")):
        return "2027'de paranı BES'e mi, altına mı, mevduata mı koyarsın? Yorumda yaz"
    if any(k in t for k in ("asgari", "maaş", "vergi", "bordro")):
        return "36.521 TL asgari ücret sence yeterli mi? Yorumda yaz"
    if any(k in t for k in ("kira", "enflasyon", "tüfe", "cpi")):
        return "Ev sahibi misin kiracı mı? Yeni kira zammı sence adil mi? Yorumda yaz"
    if any(k in t for k in ("mevduat", "stopaj", "faiz")):
        return "1 milyon TL'n olsa %45 mevduat mı, altın mı seçersin? Yorumda yaz"
    if any(k in t for k in ("konut", "mortgage", "tapu")):
        return "Şu an krediyle ev almak mantıklı mı, kirada kalmak mı? Yorumda yaz"
    if any(k in t for k in ("yapılandırma", "kart", "borç")):
        return "Kredi kartı yapılandırması fırsat mı, tuzak mı? Yorumda yaz"
    if any(k in t for k in ("kredi", "erken kapama", "taksit")):
        return "Bu faizlerle kredi çekilir mi, beklenir mi? Yorumda yaz"
    if any(k in t for k in ("kıdem", "tazminat")):
        return "Kıdem tazminatı tavanı sence kaldırılmalı mı? Yorumda yaz"
    return "2027'de en çok hangi yatırım kazandırır: Mevduat mı, Altın mı? Yorumda yaz"


def render_card(scene: dict, date_label: str, idx: int, total: int, out_png: Path, comment_question: str = ""):
    W, H = 1080, 1920
    # Hook slide (idx 0) always uses high-CTR crimson theme for scroll-stop in Shorts feed & cover frame
    accent_key = "crimson" if idx == 0 else scene.get("accent", "emerald")
    accent, accent_light, pill_fill, glow_rgb = ACCENTS.get(accent_key, ACCENTS["crimson"])
    is_red = accent[0] >= 200 and accent[1] <= 90

    base_top = (14, 7, 14) if is_red else (5, 13, 26)
    base_mid = (28, 10, 20) if is_red else (11, 26, 52)
    base_bot = (8, 8, 16) if is_red else (4, 11, 22)

    img = Image.new("RGBA", (W, H), (*base_top, 255))
    draw = ImageDraw.Draw(img)
    for y in range(H):
        ratio = y / (H - 1)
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
        draw.line([(0, y), (W, y)], fill=(r, g, b, 255))

    # Radial glow behind hero card
    glow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    gx, gy, rad = W // 2, int(H * 0.38), 520
    gd.ellipse([(gx - rad, gy - rad), (gx + rad, gy + rad)], fill=(*glow_rgb, 95 if is_red else 75))
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=110))
    img = Image.alpha_composite(img, glow_layer)

    # Subtle grid + financial candlestick silhouette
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
    td.line(pts, fill=(*accent, 44), width=4)
    img = Image.alpha_composite(img, tex).convert("RGB")
    draw = ImageDraw.Draw(img)

    # Top broadcast stripe
    draw.rectangle([(0, 0), (W, 12)], fill=accent)

    # Progress bar
    bar_w = int((W - 128) * ((idx + 1) / max(1, total)))
    draw.rounded_rectangle([(64, 48), (W - 64, 62)], radius=7, fill=(24, 34, 54))
    draw.rounded_rectangle([(64, 48), (64 + bar_w, 62)], radius=7, fill=accent)

    # Brand header
    if ICON_PATH.exists():
        ic = Image.open(ICON_PATH).convert("RGBA").resize((76, 76), Image.LANCZOS)
        m = Image.new("L", (76, 76), 0)
        ImageDraw.Draw(m).rounded_rectangle([(0, 0), (76, 76)], radius=18, fill=255)
        img.paste(ic, (64, 114), m)
    draw_shadow_text(draw, (158, 114), "FinValio", font=load_font(44, True), fill=(255, 255, 255), offset=(0, 3))
    draw.text((160, 166), "Resmî Veri & Finans Hesaplama", font=load_font(22, False), fill=(186, 198, 216))

    f_d = load_font(22, True)
    dw = draw.textlength(date_label, font=f_d)
    draw.rounded_rectangle([(W - 64 - dw - 40, 126), (W - 64, 178)], radius=24, fill=(18, 26, 44), outline=accent, width=2)
    draw.text((W - 64 - dw - 20, 139), date_label, font=f_d, fill=(248, 250, 252))

    # Solid broadcast kicker pill with white live dot
    kicker = scene["kicker"].upper()
    f_p = load_font(23, True)
    pw = draw.textlength(kicker, font=f_p)
    draw.rounded_rectangle([(64, 246), (min(W - 64, int(64 + pw + 74)), 306)], radius=30, fill=accent)
    draw.ellipse([(88, 268), (104, 284)], fill=(255, 255, 255))
    draw.text((118, 262), kicker, font=f_p, fill=(255, 255, 255))

    # Bold headline with shadow + final line highlight on hook
    f_h = load_font(56, True)
    yc = 342
    h_lines = wrap_text(draw, scene["headline"], f_h, W - 128)[:3]
    for li, ln in enumerate(h_lines):
        fc_h = accent_light if (idx == 0 and li == len(h_lines) - 1 and len(h_lines) >= 2) else (255, 255, 255)
        draw_shadow_text(draw, (64, yc), ln, font=f_h, fill=fc_h, offset=(0, 5))
        yc += 72

    # Glowing Hero Stat Card
    y_card = max(yc + 28, 535)
    card_h = 316
    draw_glow_card(img, (64, y_card, W - 64, y_card + card_h), accent=accent, radius=32, fill=(14, 18, 32, 242), border_width=4, glow_strength=110)
    draw = ImageDraw.Draw(img)
    draw.text((100, y_card + 34), scene["stat_label"].upper(), font=load_font(25, True), fill=accent_light)
    bs = scene["big_stat"]
    bs_sz = 112 if len(bs) <= 7 else 82
    f_bs = load_font(bs_sz, True)
    while draw.textlength(bs, font=f_bs) > (W - 310) and bs_sz > 48:
        bs_sz -= 4
        f_bs = load_font(bs_sz, True)
    draw_shadow_text(draw, (98, y_card + 82), bs, font=f_bs, fill=(255, 255, 255), offset=(0, 6))
    draw_trend_arrow(draw, W - 146, y_card + 148, 34, accent)
    sy = y_card + 226
    for sl in wrap_text(draw, scene["sub_stat"], load_font(26, True), W - 200)[:2]:
        draw.text((100, sy), sl, font=load_font(26, True), fill=(226, 232, 240))
        sy += 36
    yc = y_card + card_h + 32

    # Individual dark-glass bullet rows with bright vertical accent bar
    bullets = scene.get("bullets") or []
    if bullets:
        fb = load_font(30, True)
        for b in bullets[:3]:
            row_h = 78
            draw.rounded_rectangle([(64, yc), (W - 64, yc + row_h)], radius=20, fill=(15, 23, 42), outline=(52, 68, 96), width=2)
            draw.rounded_rectangle([(64, yc + 12), (76, yc + row_h - 12)], radius=6, fill=accent)
            draw_highlighted_line(draw, 98, yc + 20, b, fb, accent_light, (248, 250, 252))
            yc += row_h + 16

    # Synced Caption Box with auto-highlighted figures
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
        q_txt = (comment_question or "Sen bu konuda ne düşünüyorsun? Yorumlara yaz").strip()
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


def build_daily_spec(rates: dict, bank: dict, ist_dt: datetime.datetime) -> dict:
    day_idx = ist_dt.timetuple().tm_yday % 12
    tr = rates.get("tr", {})
    deps = sorted(bank.get("tr", {}).get("deposits32Day", []), key=lambda x: -x["ratePct"])
    houses = sorted(bank.get("tr", {}).get("housingLoans", []), key=lambda x: x["monthlyRatePct"])
    pers = sorted(bank.get("tr", {}).get("personalLoans", []), key=lambda x: x["monthlyRatePct"])
    stopaj = float(bank.get("tr", {}).get("defaultDepositStopajPct", 17.5))
    if day_idx == 0 and len(deps) < 3:
        day_idx = 1

    if day_idx == 0 and len(deps) >= 3:
        p = [500000, 250000, 750000][ist_dt.isocalendar().week % 3]
        net1 = p * (deps[0]["ratePct"] / 100) * (32 / 365) * (1 - stopaj / 100)
        net2 = p * (deps[1]["ratePct"] / 100) * (32 / 365) * (1 - stopaj / 100)
        net3 = p * (deps[2]["ratePct"] / 100) * (32 / 365) * (1 - stopaj / 100)
        return {
            "title": f"{fmt_tr(p)} TL 32 Günde Net Ne Kazandırır? #Shorts",
            "link": "https://finvalio.com/tr/banka-faiz-oranlari/",
            "hashtags": "#Shorts #MevduatFaizi #BankaFaizleri #Stopaj #FinValio",
            "scenes": [
                {
                    "chapter": "32 Günlük Net Mevduat Getirisi",
                    "kicker": "GÜNCEL BANKA MEVDUAT YARIŞI",
                    "headline": f"{fmt_tr(p)} TL 32 Günde Stopaj Sonrası Ne Getirir?",
                    "stat_label": f"Lider: {deps[0]['bank']}",
                    "big_stat": f"%{fmt_tr(deps[0]['ratePct'], 2)}",
                    "sub_stat": f"6 aya kadar vadede %{fmt_tr(stopaj, 1)} stopaj kesilir.",
                    "accent": "emerald",
                    "caption": f"{fmt_tr(p)} TL 32 günde %{fmt_tr(stopaj, 1)} stopaj sonrası net ne kazandırır?",
                    "narration": f"Senin {fmt_tr(p)} liran 32 günde stopaj sonrası net kaç lira kazandırıyor? Gelin 13 bankanın güncel oranlarıyla hemen bakalım.",
                },
                {
                    "chapter": "En Yüksek Veren İlk 3 Banka",
                    "kicker": "STOPAJ SONRASI NET KAZANÇ",
                    "headline": "İlk 3 Bankada 32 Günlük Net Getiri",
                    "stat_label": "En Yüksek 32 Gün Net",
                    "big_stat": f"₺{fmt_tr(net1)}",
                    "sub_stat": f"{deps[0]['bank']} %{fmt_tr(deps[0]['ratePct'], 2)} oranıyla ilk sırada.",
                    "accent": "amber",
                    "bullets": [
                        f"1. {deps[0]['bank']} (%{fmt_tr(deps[0]['ratePct'], 2)}) → ₺{fmt_tr(net1)}",
                        f"2. {deps[1]['bank']} (%{fmt_tr(deps[1]['ratePct'], 2)}) → ₺{fmt_tr(net2)}",
                        f"3. {deps[2]['bank']} (%{fmt_tr(deps[2]['ratePct'], 2)}) → ₺{fmt_tr(net3)}",
                    ],
                    "caption": f"Lider {deps[0]['bank']}: ₺{fmt_tr(net1)} net! 2. {deps[1]['bank']} ₺{fmt_tr(net2)}.",
                    "narration": f"Lider {deps[0]['bank']} yüzde {fmt_tr(deps[0]['ratePct'], 2)} ile net {fmt_tr(net1)} lira veriyor. {deps[1]['bank']} {fmt_tr(net2)} lira, {deps[2]['bank']} ise {fmt_tr(net3)} lira net getiri sağlıyor.",
                },
                {
                    "chapter": "Kendi Anaparanı Karşılaştır",
                    "kicker": "ÜCRETSİZ BANKA KARŞILAŞTIRMA",
                    "headline": "13 Bankayı Tek Ekranda Karşılaştır",
                    "stat_label": "Her Sabah Güncel",
                    "big_stat": "finvalio.com",
                    "sub_stat": "Anaparanı gir, stopaj sonrası net kazancını 5 saniyede gör.",
                    "accent": "sky",
                    "caption": "Kendi tutarınla 13 bankayı karşılaştırmak için: finvalio.com/tr",
                    "narration": "Kendi tutarınla tüm bankaları tek ekranda karşılaştırmak için finvalio.com adresini ücretsiz kullanabilirsin.",
                },
            ],
        }

    if day_idx == 1:
        memur5 = float(tr.get("jan2027Memur4MonthConfirmedTotalPct", 7.45))
        diff5 = float(tr.get("jan2027Memur4MonthInflationDiffPct", 2.33))
        return {
            "title": f"Ocak 2027 Memur & Emekli Zammı: %{fmt_tr(memur5, 2)} Kesinleşti! #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama/",
            "hashtags": "#Shorts #2027Zam #MemurZammı #EmekliZammı #FinValio",
            "scenes": [
                {
                    "chapter": "5 Aylık Kesinleşen Zam Oranı",
                    "kicker": "OCAK 2027 RESMÎ ZAM TABLOSU",
                    "headline": "Ocak 2027 Maaş Zammında Son Durum Ne?",
                    "stat_label": "5 Aylık Memur Toplam",
                    "big_stat": f"%{fmt_tr(memur5, 2)}",
                    "sub_stat": f"%5 Toplu Sözleşme + %{fmt_tr(diff5, 2)} Enflasyon Farkı.",
                    "accent": "amber",
                    "caption": f"5 aylık verilerle memurda %{fmt_tr(memur5, 2)}, SSK/Bağ-Kur'da %9,49 şimdiden kesinleşti!",
                    "narration": f"Ocak 2027 maaş zammında 5 aylık tablo netleşti. Memurlarda yüzde 5 toplu sözleşme artı yüzde {fmt_tr(diff5, 2)} farkla şimdiden yüzde {fmt_tr(memur5, 2)} zam kesinleşti.",
                },
                {
                    "chapter": "Emekli & Kıdem Tazminatı Etkisi",
                    "kicker": "SSK, BAĞ-KUR & KIDEM TAVANI",
                    "headline": "Emekli Zammı ve Yeni Kıdem Tavanı",
                    "stat_label": "5 Aylık SSK & Bağ-Kur",
                    "big_stat": "%9,49",
                    "sub_stat": "2026 2. yarı kıdem tavanı (73.730 TL) Ocak memur zammıyla artacak.",
                    "accent": "emerald",
                    "bullets": [
                        "SSK & Bağ-Kur (5 aylık): %9,49",
                        f"Memur & Memur Emeklisi: %{fmt_tr(memur5, 2)}",
                        "Kesin 6 aylık oran: 4 Ocak 2027",
                    ],
                    "caption": "SSK ve Bağ-Kur emeklileri %9,49'u garantiledi; kesin oran 4 Ocak'ta!",
                    "narration": "SSK ve Bağ-Kur emeklileri ise yüzde 9,49'luk artışı şimdiden garantiledi. Kesin 6 aylık oran ve yeni kıdem tazminatı tavanı 4 Ocak 2027'de belli olacak.",
                },
                {
                    "chapter": "Kendi Maaşını Hemen Hesapla",
                    "kicker": "ÜCRETSİZ ZAM HESAPLAYICI",
                    "headline": "Yeni Net Maaşını 5 Saniyede Gör",
                    "stat_label": "Öğretmen • Polis • Mühendis",
                    "big_stat": "finvalio.com",
                    "sub_stat": "2027 memur, emekli ve asgari ücret senaryoları finvalio.com'da.",
                    "accent": "sky",
                    "caption": "Kendi mesleğine göre Ocak 2027 maaşını hesapla: finvalio.com/tr",
                    "narration": "Kendi maaşını ve 2027 asgari ücret senaryolarını saniyeler içinde hesaplamak için finvalio.com adresini ziyaret edebilirsin.",
                },
            ],
        }

    if day_idx == 2:
        ydo = float(tr.get("ydo2027OfficialPct", 27.83))
        return {
            "title": f"2027 %{fmt_tr(ydo, 2)} YDO: IMEI, Pasaport ve MTV Ne Kadar Oldu? #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama/",
            "hashtags": "#Shorts #YDO #Pasaport #IMEI #MTV #FinValio",
            "scenes": [
                {
                    "chapter": "2027 Resmî Yeniden Değerleme Oranı",
                    "kicker": "RESMÎ GAZETE 2027 YDO",
                    "headline": "31 Aralık'tan Önce Ödemezsen Ne Kadar Fazla Çıkar?",
                    "stat_label": "2027 Resmî YDO",
                    "big_stat": f"%{fmt_tr(ydo, 2)}",
                    "sub_stat": "1 Ocak 2027'de tüm harç, ceza ve vergiler bu oranda artıyor.",
                    "accent": "amber",
                    "caption": f"Resmî Gazete 2027 YDO %{fmt_tr(ydo, 2)}! İşte yeni pasaport, IMEI ve ehliyet harçları.",
                    "narration": f"31 Aralık gelmeden pasaport veya telefon kaydı yaptırmazsan cebinden ne kadar fazla çıkacak? 2027 Yeniden Değerleme Oranı yüzde {fmt_tr(ydo, 2)} olarak kesinleşti.",
                },
                {
                    "chapter": "2027 Yeni Harç Tablosu",
                    "kicker": "IMEI • PASAPORT • EHLİYET",
                    "headline": "1 Ocak 2027 Yeni Harç Tutarları",
                    "stat_label": "2027 IMEI Kayıt Harcı",
                    "big_stat": "₺69.358",
                    "sub_stat": "2026'da 54.258 TL olan IMEI harcı 15.100 TL artıyor!",
                    "accent": "emerald",
                    "bullets": [
                        "IMEI Kayıt: 54.258 TL → ~69.358 TL",
                        "10 Yıllık Pasaport: ~17.142 TL",
                        "B Sınıfı Ehliyet: ~8.634 TL",
                    ],
                    "caption": "IMEI ~69.358 TL, 10 yıllık pasaport ~17.142 TL, B ehliyet ~8.634 TL!",
                    "narration": "Bu oranla IMEI kayıt harcı yaklaşık 69 bin 358 liraya, 10 yıllık pasaport harcı 17 bin 142 liraya, B sınıfı ehliyet harcı ise 8 bin 634 liraya yükseliyor.",
                },
                {
                    "chapter": "Aracının 2027 MTV'sini Hesapla",
                    "kicker": "ÜCRETSİZ YDO & MTV ARACI",
                    "headline": "Kendi Aracının 2027 MTV'sini Gör",
                    "stat_label": "2 Taksit Planı",
                    "big_stat": "finvalio.com",
                    "sub_stat": "2026 MTV tutarını gir, 2027 yeni vergini anında hesapla.",
                    "accent": "sky",
                    "caption": "2027 MTV ve tüm harç tablosu için: finvalio.com/tr",
                    "narration": "Kendi aracının 2027 MTV tutarını ve tüm yeni harçları hesaplamak için finvalio.com adresini ücretsiz kullanabilirsin.",
                },
            ],
        }

    if day_idx == 3:
        rent_cap = float(tr.get("legalRentIncreaseCapPct", 31.13))
        rent_mo = tr.get("legalRentIncreaseMonth", "Aralık 2026")
        r25 = 25000 * (1 + rent_cap / 100)
        r35 = 35000 * (1 + rent_cap / 100)
        return {
            "title": f"{rent_mo} Kira Artış Tavanı %{fmt_tr(rent_cap, 2)}! Yeni Kiran Ne? #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/kira-artis-orani-ve-ev-alma-hesaplama/",
            "hashtags": "#Shorts #KiraZammı #TÜFE #Emlak #FinValio",
            "scenes": [
                {
                    "chapter": f"{rent_mo} Yasal Kira Üst Sınırı",
                    "kicker": "TÜİK 12 AYLIK TÜFE ORTALAMASI",
                    "headline": f"{rent_mo} Kira Zammı En Fazla Ne Kadar Olabilir?",
                    "stat_label": "Yasal Azami Artış",
                    "big_stat": f"%{fmt_tr(rent_cap, 2)}",
                    "sub_stat": "Konut ve iş yeri yenilemelerinde yasal tavan oran.",
                    "accent": "emerald",
                    "caption": f"{rent_mo} yasal kira artış tavanı %{fmt_tr(rent_cap, 2)} — bunun üzerinde zam yapılamaz.",
                    "narration": f"{rent_mo} ayında kira sözleşmen yenileniyorsa ev sahibinin uygulayabileceği yasal üst sınır yüzde {fmt_tr(rent_cap, 2)}. Bu oranın üzerinde zam yapılamaz.",
                },
                {
                    "chapter": "Örnek Kira Hesaplamaları",
                    "kicker": "25.000 TL & 35.000 TL SENARYOLARI",
                    "headline": "Yeni Aylık Kiran Kaç TL Oluyor?",
                    "stat_label": "25.000 TL Mevcut Kira",
                    "big_stat": f"₺{fmt_tr(r25)}",
                    "sub_stat": f"Aylık artış: +₺{fmt_tr(r25 - 25000)} | 35.000 TL kira → ₺{fmt_tr(r35)}.",
                    "accent": "amber",
                    "bullets": [
                        f"15.000 TL → ₺{fmt_tr(15000 * (1 + rent_cap / 100))}",
                        f"25.000 TL → ₺{fmt_tr(r25)}",
                        f"35.000 TL → ₺{fmt_tr(r35)}",
                    ],
                    "caption": f"25.000 TL kira en fazla ₺{fmt_tr(r25)}, 35.000 TL kira en fazla ₺{fmt_tr(r35)} olur.",
                    "narration": f"Mevcut kiran 25 bin liraysa yeni kira en fazla {fmt_tr(r25)} lira, 35 bin liraysa en fazla {fmt_tr(r35)} lira olabilir.",
                },
                {
                    "chapter": "Kendi Kiranı Hemen Hesapla",
                    "kicker": "KİRA ARTIŞI & EV ALMA ARACI",
                    "headline": "Ev Almak mı Kiralamak mı Daha Kârlı?",
                    "stat_label": "Ücretsiz Hesaplayıcı",
                    "big_stat": "finvalio.com",
                    "sub_stat": "Kira artışını ve 10 yıllık ev alma kıyaslamasını hemen yap.",
                    "accent": "sky",
                    "caption": "Kendi kiranı hesaplamak için: finvalio.com/tr",
                    "narration": "Kendi kira artışını ve ev almak mı kiralamak mı hesabını ücretsiz yapmak için finvalio.com'a göz atabilirsin.",
                },
            ],
        }

    if day_idx == 4:
        # Housing & Personal Loans
        h0 = houses[0] if houses else {"bank": "Ziraat Bankası", "monthlyRatePct": 2.89}
        p0 = pers[0] if pers else {"bank": "Fenerpara", "monthlyRatePct": 2.49}
        rm = h0["monthlyRatePct"] / 100.0
        amt = 2000000
        m_pay = amt * (rm * ((1 + rm) ** 120)) / (((1 + rm) ** 120) - 1)
        return {
            "title": f"2 Milyon TL Konut Kredisi Aylık Taksiti Ne? (%{fmt_tr(h0['monthlyRatePct'], 2)}) #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/kredi-ve-konut-kredisi-hesaplama/",
            "hashtags": "#Shorts #KonutKredisi #KrediFaizi #Emlak #FinValio",
            "scenes": [
                {
                    "chapter": "En Uygun Konut Kredisi Oranı",
                    "kicker": "GÜNÜN ARACI: KONUT KREDİSİ",
                    "headline": "2 Milyon TL Konut Kredisinde Aylık Taksit Ne Kadar?",
                    "stat_label": f"En Uygun: {h0['bank']}",
                    "big_stat": f"%{fmt_tr(h0['monthlyRatePct'], 2)}",
                    "sub_stat": "120 ay vadede KKDF ve BSMV konut kredisinde %0 uygulanır.",
                    "accent": "sky",
                    "caption": f"En uygun konut kredisi {h0['bank']} %{fmt_tr(h0['monthlyRatePct'], 2)}! İşte 120 ay taksiti.",
                    "narration": f"2 milyon lira konut kredisi çekersen aylık taksitin ne kadar olur? Güncel banka oranlarına göre en uygun oran {h0['bank']} tarafında aylık yüzde {fmt_tr(h0['monthlyRatePct'], 2)}.",
                },
                {
                    "chapter": "120 Ay Taksit & Vergi Farkı",
                    "kicker": "KONUT vs İHTİYAÇ KREDİSİ",
                    "headline": "Aylık Taksit ve %30 Vergi Farkı!",
                    "stat_label": "2.000.000 TL • 120 Ay",
                    "big_stat": f"₺{fmt_tr(m_pay)}",
                    "sub_stat": f"İhtiyaç kredisinde en uygun oran {p0['bank']} %{fmt_tr(p0['monthlyRatePct'], 2)} (+%30 KKDF/BSMV).",
                    "accent": "amber",
                    "bullets": [
                        f"Konut ({h0['bank']}): %{fmt_tr(h0['monthlyRatePct'], 2)} → ₺{fmt_tr(m_pay)}/ay",
                        f"İhtiyaç ({p0['bank']}): %{fmt_tr(p0['monthlyRatePct'], 2)} (+%30 vergi)",
                        "Konutta KKDF ve BSMV kesintisi %0!",
                    ],
                    "caption": f"2 milyon TL 120 ay taksit: ₺{fmt_tr(m_pay)}/ay. İhtiyaç kredisinde %30 vergi eklenir!",
                    "narration": f"Bu oranla 120 ay vadede aylık taksit {fmt_tr(m_pay)} lira oluyor. İhtiyaç kredisinde ise faizin üzerine yüzde 30 KKDF ve BSMV vergisi eklendiğini unutmayın.",
                },
                {
                    "chapter": "Ödeme Planını FinValio'da Çıkar",
                    "kicker": "ÜCRETSİZ KONUT KREDİSİ ARACI",
                    "headline": "Tüm Bankaları Tek Ekranda Kıyasla",
                    "stat_label": "Üyelik Yok • Anlık Plan",
                    "big_stat": "finvalio.com",
                    "sub_stat": "Kendi kredi tutarını ve vadeni gir, ödeme planını 5 saniyede gör.",
                    "accent": "emerald",
                    "caption": "Güncel kredi oranları ve tam ödeme planı: finvalio.com/tr",
                    "narration": "Kendi kredi tutarınla tüm bankaları ve aylık ödeme planını ücretsiz görmek için finvalio.com adresini hemen kullanabilirsin.",
                },
            ],
        }

    if day_idx == 5:
        # Gross to Net Salary & 2026 Tax Brackets
        return {
            "title": "2026 Brüt-Net Maaş: Vergi Dilimi Maaşını Ne Kadar Kesiyor? #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/brutten-nete-maas-hesaplama/",
            "hashtags": "#Shorts #MaaşHesaplama #VergiDilimi #BrütNet #FinValio",
            "scenes": [
                {
                    "chapter": "Vergi Dilimi Maaşını Nasıl Etkiler?",
                    "kicker": "GÜNÜN ARACI: BRÜT-NET MAAŞ",
                    "headline": "Aynı Brüt Maaşla Yıl Sonunda Neden Daha Az Alıyorsun?",
                    "stat_label": "2026 Gelir Vergisi",
                    "big_stat": "%15 → %40",
                    "sub_stat": "Kümülatif vergi matrahı arttıkça net maaş ay ay değişir.",
                    "accent": "amber",
                    "caption": "Brütten nete 12 aylık kümülatif vergi dilimi tablosunu 5 saniyede çıkar!",
                    "narration": "Aynı brüt maaşı almana rağmen yılın ikinci yarısında eline neden daha az para geçiyor? Çünkü kümülatif gelir vergisi matrahın üst dilime geçiyor.",
                },
                {
                    "chapter": "SGK, Damga & Asgari Ücret İstisnası",
                    "kicker": "12 AYLIK TAM MAAŞ TABLOSU",
                    "headline": "Tüm Kesintileri Ay Ay Net Gör",
                    "stat_label": "Ücretsiz 12 Ay Dökümü",
                    "big_stat": "0₺ Ücret",
                    "sub_stat": "SGK işçi payı, işsizlik, gelir vergisi ve istisna otomatik hesaplanır.",
                    "accent": "emerald",
                    "bullets": [
                        "12 aylık net maaş & vergi dilimi geçiş ayı",
                        "Asgari ücret gelir & damga vergisi istisnası",
                        "İşveren toplam maliyeti tek tıkla görünür",
                    ],
                    "caption": "Hangi ay üst vergi dilimine gireceğini önceden gör: finvalio.com/tr",
                    "narration": "FinValio Brüt-Net Maaş hesaplayıcısı; SGK, damga vergisi ve asgari ücret istisnasını düşerek 12 aylık tam maaş tablonu saniyeler içinde çıkarıyor.",
                },
                {
                    "chapter": "Kendi Maaşını Hemen Hesapla",
                    "kicker": "ÜYELİKSİZ & ANLIK",
                    "headline": "Brüt veya Net Tutarını Gir, Anında Gör",
                    "stat_label": "FinValio Maaş Aracı",
                    "big_stat": "finvalio.com",
                    "sub_stat": "Hiçbir veri kaydetmeden tarayıcında anlık hesapla.",
                    "accent": "sky",
                    "caption": "12 aylık 2026 maaş tablon için: finvalio.com/tr",
                    "narration": "Hangi ay ne kadar net maaş alacağını ücretsiz ve üyelik açmadan görmek için finvalio.com adresini ziyaret et.",
                },
            ],
        }

    if day_idx == 6:
        # Severance & Notice Pay
        sev_cap = float(tr.get("severanceCeilingTry", 73729.87))
        return {
            "title": f"Kıdem Tazminatı Tavanı ₺{fmt_tr(sev_cap)}! Hak Ettiğin Tutar Ne? #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/kidem-ve-ihbar-tazminati-hesaplama/",
            "hashtags": "#Shorts #KıdemTazminatı #İhbarTazminatı #Kariyer #FinValio",
            "scenes": [
                {
                    "chapter": "2026 Güncel Kıdem Tazminatı Tavanı",
                    "kicker": "GÜNÜN ARACI: KIDEM & İHBAR",
                    "headline": "İşten Ayrılırken Hak Ettiğin Tazminatı Eksik Alma!",
                    "stat_label": "2026 2. Yarı Tavanı",
                    "big_stat": f"₺{fmt_tr(sev_cap)}",
                    "sub_stat": "Her tam çalışma yılı için giydirilmiş brüt maaş esas alınır.",
                    "accent": "emerald",
                    "caption": f"2026 kıdem tavanı ₺{fmt_tr(sev_cap)}! Yol, yemek ve primler de hesaba girer.",
                    "narration": f"İş değişikliği veya emeklilik planlıyorsan tazminatını eksik hesaplama. 2026 ikinci yarı kıdem tazminatı tavanı {fmt_tr(sev_cap)} lira.",
                },
                {
                    "chapter": "Giydirilmiş Brüt & İhbar Süreleri",
                    "kicker": "YOL • YEMEK • PRİM DAHİL",
                    "headline": "Sadece Çıplak Maaş Değil, Yan Haklar da Dahil!",
                    "stat_label": "Damga Vergisi Kesintisi",
                    "big_stat": "%0,759",
                    "sub_stat": "Kıdem tazminatından gelir vergisi kesilmez, sadece binde 7,59 damga vergisi alınır.",
                    "accent": "amber",
                    "bullets": [
                        "Düzenli yol, yemek ve ikramiye brüte eklenir",
                        "İhbar süresi: 2 haftadan 8 haftaya kadar",
                        "Net kıdem + ihbar toplamı anında hesaplanır",
                    ],
                    "caption": "Yol, yemek ve ikramiye dahil net kıdem & ihbar hesabını hemen yap!",
                    "narration": "Hesaplamada sadece çıplak maaş değil; düzenli yemek, yol ve ikramiyeler de giydirilmiş brüte eklenir ve kıdemden gelir vergisi kesilmez.",
                },
                {
                    "chapter": "Tazminatını 5 Saniyede Hesapla",
                    "kicker": "ÜCRETSİZ TAZMİNAT ARACI",
                    "headline": "Giriş-Çıkış Tarihini Gir, Net Tutarını Gör",
                    "stat_label": "FinValio Kıdem Aracı",
                    "big_stat": "finvalio.com",
                    "sub_stat": "Kıdem ve ihbar tazminatını güncel 2026 tavanıyla ücretsiz hesapla.",
                    "accent": "sky",
                    "caption": "Kendi kıdem ve ihbar tazminatını hesapla: finvalio.com/tr",
                    "narration": "Giriş ve çıkış tarihini girerek net kıdem ve ihbar tazminatını 5 saniyede görmek için finvalio.com'u kullanabilirsin.",
                },
            ],
        }

    if day_idx == 7:
        # Personal Loan + 30% Tax Trap
        p0 = pers[0] if pers else {"bank": "Fenerpara", "monthlyRatePct": 2.49}
        eff = p0["monthlyRatePct"] * 1.30
        return {
            "title": f"İhtiyaç Kredisinde %30 Gizli Vergi! Gerçek Faiz %{fmt_tr(eff, 2)} #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/kredi-ve-konut-kredisi-hesaplama/",
            "hashtags": "#Shorts #İhtiyaçKredisi #KKDF #BSMV #FinValio",
            "scenes": [
                {
                    "chapter": "İhtiyaç Kredisinde %30 Vergi Farkı",
                    "kicker": "GÜNÜN ARACI: İHTİYAÇ KREDİSİ",
                    "headline": "Bankanın Yazdığı Faiz Gerçek Maliyetin Değil!",
                    "stat_label": "KKDF + BSMV Vergisi",
                    "big_stat": "+%30",
                    "sub_stat": "İhtiyaç kredisinde faizin üzerine %15 KKDF + %15 BSMV eklenir.",
                    "accent": "amber",
                    "caption": f"%{fmt_tr(p0['monthlyRatePct'], 2)} görünen ihtiyaç kredisi %30 vergiyle %{fmt_tr(eff, 2)} maliyetli olur!",
                    "narration": f"İhtiyaç kredisi çekerken bankanın reklamındaki faiz oranına aldanma. Faizin üzerine yüzde 15 KKDF ve yüzde 15 BSMV olmak üzere toplam yüzde 30 vergi eklenir.",
                },
                {
                    "chapter": "Efektif Aylık Maliyet Örneği",
                    "kicker": f"EN UYGUN: {p0['bank'].upper()}",
                    "headline": "Gerçek Aylık Maliyet Ne Kadar Oluyor?",
                    "stat_label": "Efektif Aylık Oran",
                    "big_stat": f"%{fmt_tr(eff, 2)}",
                    "sub_stat": f"Nominal %{fmt_tr(p0['monthlyRatePct'], 2)} → Vergiler dahil aylık %{fmt_tr(eff, 2)}.",
                    "accent": "emerald",
                    "bullets": [
                        f"En düşük nominal oran: {p0['bank']} %{fmt_tr(p0['monthlyRatePct'], 2)}",
                        f"KKDF + BSMV sonrası gerçek oran: %{fmt_tr(eff, 2)}",
                        "12, 24 ve 36 ay toplam geri ödeme tablosu",
                    ],
                    "caption": "Kredi çekmeden önce vergiler dahil gerçek toplam geri ödemeyi gör!",
                    "narration": f"Örneğin {p0['bank']} yüzde {fmt_tr(p0['monthlyRatePct'], 2)} oranı vergilerle birlikte aylık yüzde {fmt_tr(eff, 2)} efektif maliyete ulaşır.",
                },
                {
                    "chapter": "Gerçek Kredi Maliyetini Hesapla",
                    "kicker": "ÜCRETSİZ KREDİ KARŞILAŞTIRMA",
                    "headline": "Banka Banka Gerçek Taksitini Gör",
                    "stat_label": "FinValio Kredi Aracı",
                    "big_stat": "finvalio.com",
                    "sub_stat": "KKDF ve BSMV dahil tam ödeme planını 5 saniyede çıkar.",
                    "accent": "sky",
                    "caption": "Vergiler dahil gerçek ihtiyaç kredisi hesabı: finvalio.com/tr",
                    "narration": "Kredi çekmeden önce tüm bankaların vergi dahil gerçek taksit ve toplam geri ödemesini finvalio.com'da ücretsiz karşılaştırabilirsin.",
                },
            ],
        }

    if day_idx == 8:
        # Early Loan Payoff
        return {
            "title": "Krediyi Erken Kapatırsan Ne Kadar Faiz İndirimi Alırsın? #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/kredi-karti-ve-borc-kapatma-hesaplama/",
            "hashtags": "#Shorts #ErkenKapama #KrediTasarrufu #Finans #FinValio",
            "scenes": [
                {
                    "chapter": "Erken Ödeme Faiz Tasarrufu",
                    "kicker": "GÜNÜN ARACI: KREDİ ERKEN KAPAMA",
                    "headline": "Krediyi Erken Kapatmak mı Mevduata Yatırmak mı?",
                    "stat_label": "Faiz İndirimi Hakkı",
                    "big_stat": "%100 Yasal",
                    "sub_stat": "Kalan anapara üzerinden işlememiş tüm faizler silinir.",
                    "accent": "emerald",
                    "caption": "Kredini erken kapattığında ne kadar faiz tasarrufu edeceğini hemen hesapla!",
                    "narration": "Elinde toplu para varsa mevcut kredini erken kapatmak mı yoksa mevduatta değerlendirmek mi daha kârlı? Erken kapamada kalan vadedeki işlememiş tüm faizler silinir.",
                },
                {
                    "chapter": "Erken Kapama Cezası & Kıyaslama",
                    "kicker": "KONUT %1-%2 • İHTİYAÇ %0",
                    "headline": "Ceza Tutarı ve Net Kazancını Önceden Gör",
                    "stat_label": "İhtiyaç Kredisi Cezası",
                    "big_stat": "%0",
                    "sub_stat": "İhtiyaç kredisinde erken kapama cezası yoktur; konutta en fazla %1–%2 alınır.",
                    "accent": "amber",
                    "bullets": [
                        "İhtiyaç kredisinde erken kapama cezası %0",
                        "Konut kredisinde 36 ay altı %1, üstü %2",
                        "Kısmi ara ödeme ile vade kısaltma simülasyonu",
                    ],
                    "caption": "İhtiyaç kredisinde ceza %0! Kısmi ödeme ve erken kapama farkını gör.",
                    "narration": "İhtiyaç kredisinde erken kapama cezası sıfırdır. Konut kredisinde ise kalan vadeye göre en fazla yüzde 1 veya 2 ceza alınır, buna rağmen büyük faiz tasarrufu sağlanabilir.",
                },
                {
                    "chapter": "Net Tasarrufunu Şimdi Hesapla",
                    "kicker": "ÜCRETSİZ ERKEN KAPAMA ARACI",
                    "headline": "Kalan Taksitini Gir, Net Kârını Gör",
                    "stat_label": "FinValio Erken Kapama",
                    "big_stat": "finvalio.com",
                    "sub_stat": "Kredi erken kapama ve kısmi ödeme tasarrufunu anında hesapla.",
                    "accent": "sky",
                    "caption": "Kredi erken kapama tasarrufunu hemen gör: finvalio.com/tr",
                    "narration": "Kalan anapara ve taksit bilgini girerek kredini erken kapatmanın sana net kaç lira kazandıracağını finvalio.com'da hemen görebilirsin.",
                },
            ],
        }

    if day_idx == 9:
        # Title Deed Fee (Tapu Harci)
        return {
            "title": "Ev Alırken Tapu Harcı & Döner Sermaye Ne Kadar Tutuyor? #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/tapu-harci-ve-mtv-hesaplama/",
            "hashtags": "#Shorts #TapuHarcı #EvAlmak #Emlak #FinValio",
            "scenes": [
                {
                    "chapter": "Tapu Harcı Oranı %4!",
                    "kicker": "GÜNÜN ARACI: TAPU HARCI",
                    "headline": "Ev Alırken Sadece Evin Fiyatını Hesaplama!",
                    "stat_label": "Toplam Tapu Harcı",
                    "big_stat": "%4",
                    "sub_stat": "Yasal olarak %2 alıcı, %2 satıcı tarafından ödenir.",
                    "accent": "sky",
                    "caption": "5.000.000 TL'lik evde toplam tapu harcı 200.000 TL! Alıcı-satıcı payını gör.",
                    "narration": "Ev veya arsa alırken bütçeni sadece satış fiyatına göre yapma. Tapuda satış bedelinin toplam yüzde 4'ü kadar tapu harcı ödenir.",
                },
                {
                    "chapter": "5 Milyon TL Evde Gerçek Masraf",
                    "kicker": "ALICI %2 + SATICI %2 + DÖNER SERMAYE",
                    "headline": "Tapuda Cebinden Çıkacak Toplam Tutar",
                    "stat_label": "5.000.000 TL Satış",
                    "big_stat": "₺200.000",
                    "sub_stat": "Alıcı payı 100.000 TL + Satıcı payı 100.000 TL + döner sermaye bedeli.",
                    "accent": "amber",
                    "bullets": [
                        "Alıcı tapu harcı (%2): ₺100.000",
                        "Satıcı tapu harcı (%2): ₺100.000",
                        "Emlak komisyonu (%2 + KDV) ayrıca eklenir",
                    ],
                    "caption": "Tapu harcı, döner sermaye ve emlak komisyonunu tek ekranda hesapla!",
                    "narration": "5 milyon liralık bir konutta alıcı ve satıcı yüz biner lira harç öder. Buna döner sermaye ve emlakçı komisyonu eklendiğinde ciddi bir ek bütçe gerekir.",
                },
                {
                    "chapter": "Kendi Ev Alım Maliyetini Hesapla",
                    "kicker": "ÜCRETSİZ TAPU HARCI ARACI",
                    "headline": "Satış Bedelini Gir, Tüm Masrafları Gör",
                    "stat_label": "FinValio Tapu Aracı",
                    "big_stat": "finvalio.com",
                    "sub_stat": "Tapu harcı, döner sermaye ve komisyon toplamını saniyede çıkar.",
                    "accent": "emerald",
                    "caption": "Tapu masraflarını önceden hesapla: finvalio.com/tr",
                    "narration": "Tapu günü sürpriz yaşamamak için satış bedelini girip tüm tapu ve alım masraflarını finvalio.com'da ücretsiz hesaplayabilirsin.",
                },
            ],
        }

    if day_idx == 10:
        # 2026-2027 Official Debt Restructuring (BDDK 48-mo @ 2.94% & GİB 18% / 72-mo)
        return {
            "title": "100.000 TL Kart Borcu 48 Ay Ayda Kaç TL? (BDDK & Vergi) #Shorts",
            "link": "https://finvalio.com/tr/hesaplayicilar/borc-yapilandirma-hesaplama/",
            "hashtags": "#Shorts #BorçYapılandırma #KrediKartı #BDDK #FinValio",
            "commentQuestion": "Sen kart yapılandırmasına mı vergiye mi başvuracaksın? Yorumlara yaz",
            "scenes": [
                {
                    "chapter": "BDDK 48 Ay & GİB 72 Ay Yapılandırma",
                    "kicker": "RESMÎ ARALIK 2026 YAPILANDIRMA",
                    "headline": "100.000 TL Kart Borcu 48 Ayda Kaç TL?",
                    "stat_label": "AYLIK EŞİT TAKSİT (KKDF+BSMV DAHİL)",
                    "big_stat": "₺4.579",
                    "sub_stat": "TCMB %2,94 faiz tavanı • Son başvuru 17 Mart 2027 (bankadan talep şart).",
                    "accent": "crimson",
                    "caption": "100.000 TL kredi kartı borcu 48 ay yapılandırmada aylık ₺4.579! %50 ödenmeden limit artmıyor.",
                    "narration": "100 bin lira kredi kartı borcunu 48 ay yapılandırırsan ayda kaç lira ödersin? Yüzde 2,94 faiz tavanı ve vergilerle aylık taksit 4 bin 579 lira oluyor.",
                },
                {
                    "chapter": "GİB %18 Faizli Vergi & MTV Taksidi",
                    "kicker": "SERİ: B SIRA NO: 21 • SON 5 ŞUBAT 2027",
                    "headline": "Vergi Borcunda Yıllık %18 Tecil Faizi",
                    "stat_label": "500.000 TL • 48 AY",
                    "big_stat": "₺14.245/AY",
                    "sub_stat": "KDV'de 36 ay, diğer vergilerde 72 aya kadar taksit; 10 milyon TL altı teminatsız!",
                    "accent": "amber",
                    "bullets": [
                        "BDDK Kart/Kredi: 48 ay • Son başvuru 17 Mart 2027",
                        "GİB Vergi/MTV: %18 yıllık faiz • Son 5 Şubat 2027",
                        "10 milyon TL'ye kadar teminat aranmıyor",
                    ],
                    "caption": "Vergi ve MTV borçlarında %18 yıllık tecil faiziyle 72 aya kadar taksit, 10M TL altı teminatsız!",
                    "narration": "Vergi ve MTV borçlarında ise yıllık yüzde 18 faizle 72 aya kadar taksit var. 500 bin lira borç 48 ayda aylık 14 bin 245 lira, 10 milyon liraya kadar teminat yok.",
                },
                {
                    "chapter": "Kendi Borcunu 5 Saniyede Hesapla",
                    "kicker": "BORÇ YAPILANDIRMA ARACI",
                    "headline": "Kendi Taksidini Ücretsiz Hesapla",
                    "stat_label": "BDDK & GİB Tek Ekranda",
                    "big_stat": "finvalio.com",
                    "sub_stat": "Taksit tablosu ve %50 kart limit açılış ayını hemen gör.",
                    "accent": "emerald",
                    "caption": "Kendi borcunu hesapla: finvalio.com/tr/hesaplayicilar/borc-yapilandirma-hesaplama",
                    "narration": "Kendi kredi kartı veya vergi borcunun taksidini finvalio.com'dan ücretsiz hesaplayabilirsin.",
                },
            ],
        }

    # day_idx == 11: 1.000.000 TL Monthly Net Deposit Income (proven high-CTR topic)
    d0 = deps[0] if len(deps) > 0 else {"bank": "Ziraat Dinamik", "ratePct": 45.0}
    d1 = deps[1] if len(deps) > 1 else {"bank": "Hadi Bank", "ratePct": 44.0}
    d2 = deps[2] if len(deps) > 2 else {"bank": "Anadolubank", "ratePct": 43.0}
    m0 = round(1000000 * (d0["ratePct"] / 100) * (32 / 365) * (1 - stopaj / 100))
    m1 = round(1000000 * (d1["ratePct"] / 100) * (32 / 365) * (1 - stopaj / 100))
    m2 = round(1000000 * (d2["ratePct"] / 100) * (32 / 365) * (1 - stopaj / 100))
    return {
        "title": f"1 Milyon TL Mevduat 32 Günde Net Kaç TL Getirir? (%{fmt_tr(d0['ratePct'], 1)}) #Shorts",
        "link": "https://finvalio.com/tr/banka-faiz-oranlari/",
        "hashtags": "#Shorts #MevduatFaizi #1MilyonTL #BankaFaizleri #FinValio",
        "commentQuestion": "1 milyon TL olsa mevduata mı, altına mı yatırırsın? Yorumlara yaz",
        "scenes": [
            {
                "chapter": "1 Milyon TL 32 Günlük Net Getiri",
                "kicker": "CANLI BANKA MEVDUAT YARIŞI",
                "headline": "1 Milyon TL 32 Günde Stopaj Sonrası Ne Getirir?",
                "stat_label": f"En Yüksek: {d0['bank']}",
                "big_stat": f"₺{fmt_tr(m0)}",
                "sub_stat": f"%{fmt_tr(d0['ratePct'], 2)} brüt faiz • %{fmt_tr(stopaj, 1)} stopaj düşülmüş net kazanç!",
                "accent": "crimson",
                "caption": f"1.000.000 TL bugün en yüksek bankada 32 günde net {fmt_tr(m0)} TL getiriyor!",
                "narration": f"1 milyon liranın 32 günlük net mevduat getirisi ne kadar? Bugün en yüksek oran olan yüzde {fmt_tr(d0['ratePct'], 1)} ile stopaj sonrası net {fmt_tr(m0)} lira.",
            },
            {
                "chapter": "İlk 3 Banka Karşılaştırması",
                "kicker": "15+ BANKA CANLI KIYAS",
                "headline": "En Çok Kazandıran İlk 3 Banka",
                "stat_label": "Stopaj Sonrası Net",
                "big_stat": f"%{fmt_tr(d0['ratePct'], 1)}",
                "sub_stat": "Bankalar arası fark 1 milyon TL'de binlerce lirayı buluyor.",
                "accent": "amber",
                "bullets": [
                    f"1. {d0['bank']} (%{fmt_tr(d0['ratePct'], 2)}): ₺{fmt_tr(m0)} net",
                    f"2. {d1['bank']} (%{fmt_tr(d1['ratePct'], 2)}): ₺{fmt_tr(m1)} net",
                    f"3. {d2['bank']} (%{fmt_tr(d2['ratePct'], 2)}): ₺{fmt_tr(m2)} net",
                ],
                "caption": f"Lider {d0['bank']}: {fmt_tr(m0)} TL, {d1['bank']}: {fmt_tr(m1)} TL, {d2['bank']}: {fmt_tr(m2)} TL!",
                "narration": f"İlk sırada {d0['bank']} {fmt_tr(m0)} lira, ikinci {d1['bank']} {fmt_tr(m1)} lira, üçüncü {d2['bank']} ise {fmt_tr(m2)} lira net ödüyor.",
            },
            {
                "chapter": "Kendi Tutarını Canlı Hesapla",
                "kicker": "HER SABAH 08:00 GÜNCEL",
                "headline": "Tüm Bankaları Tek Ekranda Karşılaştır",
                "stat_label": "Canlı Mevduat Tablosu",
                "big_stat": "finvalio.com",
                "sub_stat": "Kendi tutarını gir, stopaj sonrası net getirini anında gör.",
                "accent": "emerald",
                "caption": "15+ bankanın canlı mevduat tablosu: finvalio.com/tr",
                "narration": "Kendi tutarınla canlı karşılaştırma için finvalio.com'a bak.",
            },
        ],
    }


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
    last_err = None
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text=text, voice=VOICE, rate=VOICE_RATE).save(str(out_mp3))
            if out_mp3.exists() and out_mp3.stat().st_size > 1000:
                return
        except Exception as e:
            last_err = e
        await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"TTS failed: {last_err}")


def audio_dur(p: Path) -> float:
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(p)],
        text=True,
    ).strip())


def update_yt_rss(date_str: str, mp4_name: str, mp4_bytes: int, title: str, desc: str, link: str):
    state = []
    if STATE_FILE.exists():
        try:
            state = json.loads(STATE_FILE.read_text(encoding="utf-8"))
        except Exception:
            state = []
    guid = f"finvalio-yt-shorts-{date_str}"
    item = {
        "guid": guid,
        "title": title,
        "link": link,
        "description": desc,
        "videoUrl": f"{PUBLIC_MEDIA_BASE}/{mp4_name}",
        "videoBytes": mp4_bytes,
        "pubDate": datetime.datetime.now(datetime.timezone.utc).strftime("%a, %d %b %Y %H:%M:%S GMT"),
    }
    state = [item] + [x for x in state if x.get("guid") != guid]
    state = state[:10]
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")

    items_xml = "\n".join(
        f"""    <item>
      <title>{xml_esc(x['title'])}</title>
      <link>{xml_esc(x['link'])}</link>
      <guid isPermaLink="false">{xml_esc(x['guid'])}</guid>
      <pubDate>{xml_esc(x['pubDate'])}</pubDate>
      <description>{xml_esc(x['description'])}</description>
      <enclosure url="{xml_esc(x['videoUrl'])}" length="{x['videoBytes']}" type="video/mp4" />
      <media:content url="{xml_esc(x['videoUrl'])}" medium="video" type="video/mp4" />
    </item>"""
        for x in state
    )
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>FinValio Günlük YouTube Shorts Akışı</title>
    <link>https://finvalio.com/tr/</link>
    <description>FinValio günlük 9:16 Türkçe finans YouTube Shorts videoları</description>
    <language>tr</language>
    <lastBuildDate>{item['pubDate']}</lastBuildDate>
{items_xml}
  </channel>
</rss>
"""
    (MEDIA_DIR / "rss-yt-shorts.xml").write_text(xml, encoding="utf-8")

    # Prune old yt-shorts-*.mp4 keeping latest 3
    old_files = sorted(MEDIA_DIR.glob("yt-shorts-*.mp4"))
    for f in old_files[:-3]:
        f.unlink(missing_ok=True)


def update_ig_reels_rss(date_str: str, mp4_name: str, mp4_bytes: int, title: str, desc: str, link: str):
    """Also publish the daily voiced 9:16 tool-spotlight video into rss-ig-weekly.xml for Instagram Reels."""
    ig_state_file = MEDIA_DIR / "ig-reels-voiced-state.json"
    state = []
    if ig_state_file.exists():
        try:
            state = json.loads(ig_state_file.read_text(encoding="utf-8"))
        except Exception:
            state = []
    guid = f"finvalio-ig-reel-voiced-{date_str}"
    ig_desc = (
        f"🎙️ {title.replace(' #Shorts', '')}\n\n"
        f"{desc.replace('#Shorts', '#Reels #FinValio')}\n\n"
        f"🌐 Ücretsiz 19 finans hesaplayıcısı profil biyografimizde! 👆\n"
        f"Kaydetmeyi ve arkadaşlarına göndermeyi unutma 💾"
    )
    item = {
        "guid": guid,
        "title": title.replace(" #Shorts", ""),
        "link": link,
        "description": ig_desc,
        "videoUrl": f"{PUBLIC_MEDIA_BASE}/{mp4_name}",
        "videoBytes": mp4_bytes,
        "pubDate": datetime.datetime.now(datetime.timezone.utc).strftime("%a, %d %b %Y %H:%M:%S GMT"),
    }
    state = [item] + [x for x in state if x.get("guid") != guid]
    state = state[:10]
    ig_state_file.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")

    items_xml = "\n".join(
        f"""    <item>
      <title>{xml_esc(x['title'])}</title>
      <link>{xml_esc(x['link'])}</link>
      <guid isPermaLink="false">{xml_esc(x['guid'])}</guid>
      <pubDate>{xml_esc(x['pubDate'])}</pubDate>
      <description>{xml_esc(x['description'])}</description>
      <enclosure url="{xml_esc(x['videoUrl'])}" length="{x['videoBytes']}" type="video/mp4" />
      <media:content url="{xml_esc(x['videoUrl'])}" medium="video" type="video/mp4" />
    </item>"""
        for x in state
    )
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>FinValio Günlük Sesli Reels Akışı</title>
    <link>https://finvalio.com/tr/</link>
    <description>FinValio günlük sesli 9:16 finans aracı tanıtım Reels videoları</description>
    <language>tr</language>
    <lastBuildDate>{item['pubDate']}</lastBuildDate>
{items_xml}
  </channel>
</rss>
"""
    (MEDIA_DIR / "rss-ig-weekly.xml").write_text(xml, encoding="utf-8")


async def main():
    ist_dt = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3)
    date_str = ist_dt.strftime("%Y-%m-%d")
    date_label = f"{ist_dt.day} {TR_MONTHS[ist_dt.month - 1]} {ist_dt.year}"

    rates = fetch_json(f"{API_BASE}/v1/rates").get("rates", {})
    bank = fetch_json(f"{API_BASE}/v1/bank-rates").get("bankRates", {})
    spec = build_daily_spec(rates, bank, ist_dt)

    mp4_name = f"yt-shorts-{date_str}.mp4"
    final_mp4 = MEDIA_DIR / mp4_name
    scenes = spec["scenes"]
    chapters = []
    elapsed = 0.0

    comment_q = spec.get("commentQuestion") or pick_comment_question(spec["title"])
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        segs = []
        for idx, sc in enumerate(scenes):
            png = tmp / f"s{idx}.png"
            mp3 = tmp / f"s{idx}.mp3"
            seg = tmp / f"s{idx}.mp4"
            render_card(sc, date_label, idx, len(scenes), png, comment_question=comment_q)
            narration = sc["narration"].strip()
            if idx == len(scenes) - 1 and not re.search(r"abone|takip", narration, re.I):
                narration = f"{narration} {comment_q} — {next_milestone_cta(ist_dt)}"
            await synth_tts(narration, mp3)
            dur = audio_dur(mp3) + 0.35
            m, s = int(elapsed // 60), int(elapsed % 60)
            chapters.append(f"{m:02d}:{s:02d} {sc['chapter']}")
            elapsed += dur
            fx = "highpass=f=75,equalizer=f=160:t=q:w=1.2:g=2.5,equalizer=f=3200:t=q:w=1.5:g=-1.5,acompressor=threshold=-18dB:ratio=2.8:attack=15:release=140,loudnorm=I=-14:TP=-1.5:LRA=8"
            vf_motion = "scale=1080:1920,format=yuv420p,fade=t=in:st=0:d=0.14"
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error",
                "-loop", "1", "-i", str(png), "-i", str(mp3),
                "-t", f"{dur:.3f}",
                "-vf", vf_motion,
                "-af", fx,
                "-c:v", "libx264", "-preset", "ultrafast", "-crf", "22", "-r", "24",
                "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2",
                "-shortest", str(seg),
            ], check=True)
            segs.append(seg)

        clist = tmp / "concat.txt"
        clist.write_text("\n".join(f"file '{x.as_posix()}'" for x in segs), encoding="utf-8")
        raw_mp4 = tmp / "raw.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(clist), "-c", "copy", str(raw_mp4)], check=True)

        # Mix creative studio royalty-free music bed if available on Oracle VM
        bg_tracks = sorted(AUDIO_DIR.glob("*.m4a"))
        if bg_tracks:
            bg = bg_tracks[ist_dt.timetuple().tm_yday % len(bg_tracks)]
            fade_st = max(0.0, elapsed - 1.2)
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(raw_mp4), "-stream_loop", "-1", "-i", str(bg),
                "-t", f"{elapsed:.3f}",
                "-filter_complex",
                f"[1:a]volume=0.14,afade=t=in:st=0:d=0.6,afade=t=out:st={fade_st:.2f}:d=1.1[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[aout]",
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "44100",
                "-movflags", "+faststart", str(final_mp4),
            ], check=True)
        else:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw_mp4), "-c", "copy", "-movflags", "+faststart", str(final_mp4)], check=True)

    desc = (
        f"{spec['title']}\n\n"
        f"💬 {comment_q} 👇\n"
        f"🔔 Son dakika faiz, enflasyon ve maaş verileri için abone olun ve bildirimleri açın!\n"
        f"📊 Ücretsiz hesaplayıcı: {spec['link']}\n\n"
        f"⏱️ Bölümler:\n" + "\n".join(chapters) + "\n\n"
        f"Bilgilendirme amaçlıdır, yatırım tavsiyesi değildir (YTD).\n{spec['hashtags']}"
    )
    yt_video_id = None
    if "--preview" not in os.sys.argv:
        update_yt_rss(date_str, mp4_name, final_mp4.stat().st_size, spec["title"], desc, spec["link"])
        if "--also-ig-reels" in os.sys.argv:
            update_ig_reels_rss(date_str, mp4_name, final_mp4.stat().st_size, spec["title"], desc, spec["link"])
        try:
            import yt_upload as _yt_upload
            yt_video_id = _yt_upload.upload_short_direct(
                video_path=final_mp4,
                title=spec["title"],
                description=desc,
                guid=f"finvalio-yt-shorts-{date_str}",
                hashtags=spec.get("hashtags", ""),
                link=spec["link"],
                comment_question=comment_q,
            )
        except Exception as _yt_err:
            print(f"[yt-daily-shorts] direct YouTube upload warning: {_yt_err}", file=os.sys.stderr)
    print(json.dumps({"ok": True, "file": str(final_mp4), "durationSec": round(elapsed, 2), "sizeBytes": final_mp4.stat().st_size, "title": spec["title"], "youtubeVideoId": yt_video_id, "igReels": "--also-ig-reels" in os.sys.argv and "--preview" not in os.sys.argv}, ensure_ascii=False))


if __name__ == "__main__":
    asyncio.run(main())
