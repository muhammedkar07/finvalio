#!/usr/bin/env python3
"""
Generates fresh daily 1080x1920 Instagram Story & 1080x1080 Weekly Feed Post PNGs
using live TCMB FX, bank deposit/loan rates, and 2026-2027 official data from FinValio API.
Runs cleanly on Oracle Cloud Always Free VM (low RAM, pure Pillow + DejaVu fonts).
"""
import datetime
import json
import os
import sys
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

API_BASE = os.environ.get("FINVALIO_LOCAL_API", "http://127.0.0.1:4000")
OUT_DIR = Path(os.environ.get("SOCIAL_MEDIA_DIR", "/opt/finvalio-api/social-media"))
ICON_PATH = Path(os.environ.get("FINVALIO_ICON_PATH", "/opt/finvalio-api/icon.png"))
OUT_DIR.mkdir(parents=True, exist_ok=True)

TR_MONTHS = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
]
TR_DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]

FONT_CANDIDATES_BOLD = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
]
FONT_CANDIDATES_REG = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    r"C:\Windows\Fonts\segoeui.ttf",
    r"C:\Windows\Fonts\arial.ttf",
]


def load_font(size: int, bold: bool = False):
    cands = FONT_CANDIDATES_BOLD if bold else FONT_CANDIDATES_REG
    for p in cands:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def fetch_json(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "FinValio-SocialBot/1.0"})
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.loads(r.read().decode("utf-8"))


def fmt_tr(val: float, decimals: int = 0) -> str:
    s = f"{val:,.{decimals}f}"
    return s.replace(",", "_").replace(".", ",").replace("_", ".")


def draw_gradient_bg(w: int, h: int) -> Image.Image:
    img = Image.new("RGB", (w, h), (5, 16, 32))
    draw = ImageDraw.Draw(img)
    for y in range(h):
        ratio = y / max(1, h - 1)
        r = int(6 + (12 - 6) * (1 - abs(ratio - 0.35)))
        g = int(18 + (42 - 18) * (1 - abs(ratio - 0.3)))
        b = int(34 + (68 - 34) * (1 - abs(ratio - 0.35)))
        draw.line([(0, y), (w, y)], fill=(r, g, b))

    # Subtle architectural grid
    grid_color = (14, 44, 62)
    step = 64
    for x in range(0, w, step):
        draw.line([(x, 0), (x, h)], fill=grid_color, width=1)
    for y in range(0, h, step):
        draw.line([(0, y), (w, y)], fill=grid_color, width=1)

    # Top emerald accent bar
    draw.rectangle([(0, 0), (w, 10)], fill=(16, 185, 129))
    return img


def draw_rounded_card(draw: ImageDraw.ImageDraw, box, radius=28, fill=(11, 31, 58), outline=(30, 64, 96), width=2):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def paste_logo(img: Image.Image, x: int, y: int, size: int):
    if ICON_PATH.exists():
        icon = Image.open(ICON_PATH).convert("RGBA").resize((size, size), Image.LANCZOS)
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).rounded_rectangle([(0, 0), (size, size)], radius=size // 4, fill=255)
        img.paste(icon, (x, y), mask)


def wrap_text(draw, text, font, max_w):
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


def get_day_spotlight(dow: int, rates: dict, bank_rates: dict):
    top_dep = bank_rates["tr"]["deposits32Day"][0]
    top_house = bank_rates["tr"]["housingLoans"][0]
    ydo = rates["tr"]["ydo2027OfficialPct"]
    cap = rates["tr"]["severanceCap2026H2"]
    min_net = rates["tr"]["minWage2026Net"]

    topics = [
        {
            "tag": "GÜNÜN MEVDUAT ÖZETİ",
            "title": "500.000 TL'nin 32 Günlük Net Getirisi",
            "stat": f"%{fmt_tr(top_dep['ratePct'], 2)}",
            "sub": f"{top_dep['bank']} • Stopaj (%17,5) sonrası 13 bankayı kıyasla",
            "tip": "Vade yenilemede faiz anaparaya eklenince efektif yıllık net getiri hızla yükselir.",
        },
        {
            "tag": "OCAK 2027 ZAM REHBERİ",
            "title": "2027 YDO, Memur & Emekli Zammı",
            "stat": f"%{fmt_tr(ydo, 2)}",
            "sub": "2027 MTV, Pasaport (17.142₺) & IMEI (69.358₺) kesinleşti",
            "tip": "Ocak 2027 maaş, emekli aylığı ve asgari ücret senaryolarını 5 saniyede simüle et.",
        },
        {
            "tag": "2026 MAAŞ BORDROSU",
            "title": "Brütten Nete 12 Aylık Vergi Dilimi",
            "stat": f"₺{fmt_tr(min_net, 0)}+",
            "sub": "2026 Net Asgari Ücret İstisnası & %15–%40 GİB Dilimleri",
            "tip": "Sabit brüt maaşta yıl içi vergi dilimi geçişini ay ay önceden gör, sürpriz yaşama.",
        },
        {
            "tag": "KONUT & İHTİYAÇ KREDİSİ",
            "title": "En Uygun Konut Kredisi Oranı",
            "stat": f"%{fmt_tr(top_house['monthlyRatePct'], 2)}",
            "sub": f"{top_house['bank']} • 10 Konut & 10 İhtiyaç Bankasını Karşılaştır",
            "tip": "Konut kredisinde KKDF/BSMV %0'dır; ihtiyaç kredisinde faize %30 vergi eklenir.",
        },
        {
            "tag": "2026 KIDEM & İHBAR",
            "title": "Güncel Kıdem Tazminatı Tavanı",
            "stat": f"₺{fmt_tr(cap, 2)}",
            "sub": "2026 2. Yarı Tavanı • Sadece %0,759 Damga Vergisi Kesilir",
            "tip": "Düzenli yol, yemek ve ikramiyelerinizi giydirilmiş brüt ücrete eklemeyi unutmayın.",
        },
        {
            "tag": "E-TİCARET KÂR ANALİZİ",
            "title": "Pazaryerinde Gerçek Net Kârını Bil",
            "stat": "ROAS & KDV",
            "sub": "Trendyol • Hepsiburada • Amazon FBA • Etsy Tek Ekranda",
            "tip": "Ciroya aldanma: komisyon, kargo, hizmet bedeli, KDV ve iade yükünü tek tıkla çıkar.",
        },
        {
            "tag": "FİNANSAL ÖZGÜRLÜK (FIRE)",
            "title": "%4 Kuralı & 2026 Tapu / MTV",
            "stat": "25× Gider",
            "sub": "Emeklilik Hedefi • %4 Tapu Harcı • BES %30 Devlet Katkısı",
            "tip": "Enflasyondan arındırılmış reel getiri hesabı olmadan uzun vadeli plan yapma.",
        },
    ]
    return topics[dow % 7]


def build_story(now: datetime.datetime, rates: dict, fx: dict, bank_rates: dict):
    w, h = 1080, 1920
    img = draw_gradient_bg(w, h)
    draw = ImageDraw.Draw(img)

    f_brand = load_font(38, bold=True)
    f_date = load_font(26, bold=True)
    f_tag = load_font(24, bold=True)
    f_h1 = load_font(56, bold=True)
    f_stat = load_font(78, bold=True)
    f_sub = load_font(28, bold=False)
    f_sec = load_font(28, bold=True)
    f_bank = load_font(30, bold=True)
    f_rate = load_font(34, bold=True)
    f_small = load_font(23, bold=False)
    f_cta = load_font(38, bold=True)

    # Safe top zone (start at y=130 for IG Story top bar clearance)
    paste_logo(img, 64, 128, 76)
    draw.text((158, 134), "FinValio", font=f_brand, fill=(255, 255, 255))
    date_str = f"{now.day} {TR_MONTHS[now.month - 1]} {now.year} • {TR_DAYS[now.weekday()]}"
    draw.text((158, 180), date_str, font=f_date, fill=(110, 231, 183))

    # Live FX Strip
    draw_rounded_card(draw, [(64, 244), (1016, 396)], radius=26, fill=(10, 29, 54), outline=(30, 74, 108), width=2)
    draw.text((94, 264), "CANLI PİYASA & RESMÎ ORANLAR", font=load_font(20, bold=True), fill=(148, 163, 184))
    usd_s = f"₺{fmt_tr(fx['usdTry'], 2)}" if fx.get("usdTry") else "—"
    eur_s = f"₺{fmt_tr(fx['eurTry'], 2)}" if fx.get("eurTry") else "—"
    ydo_s = f"%{fmt_tr(rates['tr']['ydo2027OfficialPct'], 2)}"

    cols = [("USD / TRY", usd_s), ("EUR / TRY", eur_s), ("2027 YDO", ydo_s)]
    for i, (lbl, val) in enumerate(cols):
        cx = 94 + i * 308
        draw.text((cx, 302), lbl, font=load_font(21, bold=True), fill=(148, 163, 184))
        draw.text((cx, 332), val, font=load_font(38, bold=True), fill=(52, 211, 153) if i == 2 else (255, 255, 255))

    # Daily Spotlight Card
    spot = get_day_spotlight(now.weekday(), rates, bank_rates)
    draw_rounded_card(draw, [(64, 428), (1016, 905)], radius=32, fill=(7, 46, 54), outline=(16, 185, 129), width=3)
    tag_w = int(draw.textlength(spot["tag"], font=f_tag))
    draw.rounded_rectangle([(96, 462), (96 + tag_w + 48, 512)], radius=24, fill=(16, 185, 129))
    draw.text((120, 474), spot["tag"], font=f_tag, fill=(3, 21, 15))

    y = 538
    for line in wrap_text(draw, spot["title"], f_h1, 880):
        draw.text((96, y), line, font=f_h1, fill=(255, 255, 255))
        y += 66

    draw.text((96, y + 12), spot["stat"], font=f_stat, fill=(52, 211, 153))
    y += 108
    for line in wrap_text(draw, spot["sub"], f_sub, 880):
        draw.text((96, y), line, font=f_sub, fill=(203, 213, 225))
        y += 38

    # Top 3 Live Bank Deposit Rates Box
    draw_rounded_card(draw, [(64, 938), (1016, 1410)], radius=32, fill=(11, 31, 58), outline=(38, 72, 112), width=2)
    draw.text((96, 970), "EN YÜKSEK 32 GÜNLÜK MEVDUAT (500.000 TL)", font=f_sec, fill=(110, 231, 183))
    stopaj = bank_rates["tr"].get("defaultDepositStopajPct", 17.5)
    top3 = sorted(bank_rates["tr"]["deposits32Day"], key=lambda x: x["ratePct"], reverse=True)[:3]
    for idx, b in enumerate(top3):
        ry = 1030 + idx * 116
        fill = (8, 58, 58) if idx == 0 else (15, 40, 74)
        out = (52, 211, 153) if idx == 0 else (40, 70, 108)
        draw_rounded_card(draw, [(94, ry), (986, ry + 98)], radius=20, fill=fill, outline=out, width=2)
        net = 500000 * (b["ratePct"] / 100.0) * (32 / 365.0) * (1 - stopaj / 100.0)
        draw.text((124, ry + 16), f"#{idx + 1}  {b['bank']}", font=f_bank, fill=(255, 255, 255))
        draw.text((124, ry + 56), b["product"], font=f_small, fill=(148, 163, 184))
        rate_txt = f"%{fmt_tr(b['ratePct'], 2)}"
        net_txt = f"+₺{fmt_tr(net, 0)} net"
        rw = draw.textlength(rate_txt, font=f_rate)
        nw = draw.textlength(net_txt, font=f_small)
        draw.text((956 - rw, ry + 14), rate_txt, font=f_rate, fill=(52, 211, 153))
        draw.text((956 - nw, ry + 58), net_txt, font=f_small, fill=(226, 232, 240))

    # CTA Pill (above IG Story bottom reply bar)
    draw.rounded_rectangle([(64, 1455), (1016, 1575)], radius=30, fill=(16, 185, 129))
    cta_txt = "finvalio.com  •  15 Ücretsiz Araç"
    cw = draw.textlength(cta_txt, font=f_cta)
    draw.text(((w - cw) / 2, 1492), cta_txt, font=f_cta, fill=(3, 21, 15))

    app_txt = "Web + Android Uygulama İndirme Linki Biyografide"
    aw = draw.textlength(app_txt, font=f_sub)
    draw.text(((w - aw) / 2, 1608), app_txt, font=f_sub, fill=(148, 163, 184))

    out_path = OUT_DIR / "today-story.png"
    img.save(out_path, "PNG", optimize=True)
    return out_path


def build_weekly_post(now: datetime.datetime, rates: dict, fx: dict, bank_rates: dict):
    w, h = 1080, 1080
    img = draw_gradient_bg(w, h)
    draw = ImageDraw.Draw(img)

    paste_logo(img, 60, 56, 68)
    draw.text((144, 62), "FinValio", font=load_font(34, bold=True), fill=(255, 255, 255))
    draw.text((144, 102), "2026–2027 Finans & Banka Rehberi", font=load_font(20, bold=False), fill=(110, 231, 183))

    date_pill = f"{now.day} {TR_MONTHS[now.month - 1]} {now.year}"
    dp_w = draw.textlength(date_pill, font=load_font(22, bold=True))
    draw.rounded_rectangle([(1020 - dp_w - 44, 66), (1020, 114)], radius=22, fill=(15, 42, 74), outline=(52, 211, 153), width=2)
    draw.text((1020 - dp_w - 22, 77), date_pill, font=load_font(22, bold=True), fill=(110, 231, 183))

    spot = get_day_spotlight(now.isocalendar().week % 7, rates, bank_rates)

    # Headline
    f_h = load_font(54, bold=True)
    y = 165
    for line in wrap_text(draw, spot["title"], f_h, 960):
        draw.text((60, y), line, font=f_h, fill=(255, 255, 255))
        y += 64

    # Highlight KPI Card
    draw_rounded_card(draw, [(60, y + 18), (1020, y + 230)], radius=28, fill=(7, 52, 58), outline=(16, 185, 129), width=3)
    draw.text((92, y + 40), spot["tag"], font=load_font(22, bold=True), fill=(110, 231, 183))
    draw.text((92, y + 74), spot["stat"], font=load_font(72, bold=True), fill=(52, 211, 153))
    draw.text((92, y + 168), spot["sub"], font=load_font(25, bold=False), fill=(226, 232, 240))

    # Tip & Live Benchmarks Row
    by = y + 256
    draw_rounded_card(draw, [(60, by), (1020, by + 186)], radius=24, fill=(11, 31, 58), outline=(42, 74, 114), width=2)
    draw.text((92, by + 22), "ÖNEMLİ NOT", font=load_font(20, bold=True), fill=(252, 211, 77))
    ty = by + 56
    for line in wrap_text(draw, spot["tip"], load_font(27, bold=True), 896):
        draw.text((92, ty), line, font=load_font(27, bold=True), fill=(255, 255, 255))
        ty += 38

    # Footer CTA
    draw.rounded_rectangle([(60, 910), (1020, 1015)], radius=26, fill=(16, 185, 129))
    cta = "finvalio.com  •  Web & Android Ücretsiz"
    cw = draw.textlength(cta, font=load_font(34, bold=True))
    draw.text(((w - cw) / 2, 942), cta, font=load_font(34, bold=True), fill=(3, 21, 15))

    out_path = OUT_DIR / "weekly-post.png"
    img.save(out_path, "PNG", optimize=True)
    return out_path


def main():
    rates_res = fetch_json(f"{API_BASE}/v1/rates")
    bank_res = fetch_json(f"{API_BASE}/v1/bank-rates")
    rates = rates_res["rates"]
    fx = rates_res.get("fx", {})
    bank_rates = bank_res["bankRates"]

    # Istanbul time (UTC+3)
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=3)))
    story_path = build_story(now, rates, fx, bank_rates)
    post_path = build_weekly_post(now, rates, fx, bank_rates)
    print(f"OK: story={story_path} post={post_path}")


if __name__ == "__main__":
    main()
