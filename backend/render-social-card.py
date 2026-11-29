#!/usr/bin/env python3
"""
Generates fresh daily 1080x1920 Instagram Story, 1200x675 (16:9) X Landscape Card,
and 1080x1080 Weekly Feed Post PNGs using live TCMB FX, bank deposit/loan rates,
day-of-year rotation (all 7 topics covered evenly!), and dynamic weekly scenarios.
Runs cleanly on Oracle Cloud Always Free VM (low RAM, pure Pillow + DejaVu fonts).
"""
import datetime
import json
import os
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
    req = urllib.request.Request(url, headers={"User-Agent": "FinValio-SocialBot/1.2"})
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

    grid_color = (14, 44, 62)
    step = 64
    for x in range(0, w, step):
        draw.line([(x, 0), (x, h)], fill=grid_color, width=1)
    for y in range(0, h, step):
        draw.line([(0, y), (w, y)], fill=grid_color, width=1)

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


def get_rotating_principal(week_num: int) -> int:
    return [500_000, 1_000_000, 250_000, 750_000][week_num % 4]


def get_day_spotlight(topic_idx: int, week_num: int, rates: dict, bank_rates: dict):
    top_dep = sorted(bank_rates["tr"]["deposits32Day"], key=lambda x: x["ratePct"], reverse=True)[0]
    top_house = sorted(bank_rates["tr"]["housingLoans"], key=lambda x: x["monthlyRatePct"])[0]
    ydo = rates["tr"]["ydo2027OfficialPct"]
    cap = rates["tr"]["severanceCap2026H2"]
    stopaj = bank_rates["tr"].get("defaultDepositStopajPct", 17.5)

    dep_principal = get_rotating_principal(week_num)
    dep_net = dep_principal * (top_dep["ratePct"] / 100.0) * (32 / 365.0) * (1 - stopaj / 100.0)
    gross_scenario = [65_000, 90_000, 120_000, 50_000][week_num % 4]
    house_loan_amt = [2_000_000, 1_500_000, 3_000_000, 1_000_000][week_num % 4]
    r_m = top_house["monthlyRatePct"] / 100.0
    n_m = 120
    monthly_installment = house_loan_amt * (r_m * (1 + r_m) ** n_m) / ((1 + r_m) ** n_m - 1) if r_m > 0 else 0

    # Index 0..6 synced identically with social-bot.mjs dayOfYear % 7!
    topics = [
        {
            "tag": "FİNANSAL ÖZGÜRLÜK (FIRE)",
            "title": "%4 Kuralı & 2026 Tapu / MTV",
            "stat": "25× Gider",
            "sub": "Emeklilik Hedefi • %4 Tapu Harcı • BES %30 Devlet Katkısı",
            "tip": "Enflasyondan arındırılmış reel getiri hesabı olmadan uzun vadeli plan yapma.",
        },
        {
            "tag": "GÜNÜN MEVDUAT ÖZETİ",
            "title": f"{fmt_tr(dep_principal)} TL'nin 32 Günlük Net Getirisi",
            "stat": f"+₺{fmt_tr(dep_net, 0)}",
            "sub": f"{top_dep['bank']} (%{fmt_tr(top_dep['ratePct'], 2)}) • Stopaj (%17,5) sonrası 13 banka",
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
            "title": f"{fmt_tr(gross_scenario)} TL Brüt → 12 Aylık Vergi Dilimi",
            "stat": "%15 → %40",
            "sub": "2026 Asgari Ücret İstisnası & Kümülatif GİB Dilimleri",
            "tip": "Sabit brüt maaşta yıl içi vergi dilimi geçişini ay ay önceden gör, sürpriz yaşama.",
        },
        {
            "tag": "KONUT & İHTİYAÇ KREDİSİ",
            "title": f"{fmt_tr(house_loan_amt)} TL Konut Kredisi (120 Ay)",
            "stat": f"₺{fmt_tr(monthly_installment, 0)}/ay",
            "sub": f"{top_house['bank']} (%{fmt_tr(top_house['monthlyRatePct'], 2)}) • 20 Banka Tek Ekranda",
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
    ]
    return topics[topic_idx % 7], dep_principal


def build_story(now: datetime.datetime, rates: dict, fx: dict, bank_rates: dict):
    w, h = 1080, 1920
    img = draw_gradient_bg(w, h)
    draw = ImageDraw.Draw(img)

    f_brand = load_font(38, bold=True)
    f_date = load_font(26, bold=True)
    f_tag = load_font(24, bold=True)
    f_h1 = load_font(52, bold=True)
    f_stat = load_font(76, bold=True)
    f_sub = load_font(27, bold=False)
    f_sec = load_font(27, bold=True)
    f_bank = load_font(30, bold=True)
    f_rate = load_font(34, bold=True)
    f_small = load_font(23, bold=False)
    f_cta = load_font(38, bold=True)

    paste_logo(img, 64, 128, 76)
    draw.text((158, 134), "FinValio", font=f_brand, fill=(255, 255, 255))
    date_str = f"{now.day} {TR_MONTHS[now.month - 1]} {now.year} • {TR_DAYS[now.weekday()]}"
    draw.text((158, 180), date_str, font=f_date, fill=(110, 231, 183))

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

    day_of_year = now.timetuple().tm_yday
    week_num = now.isocalendar().week
    spot, principal = get_day_spotlight(day_of_year % 7, week_num, rates, bank_rates)

    draw_rounded_card(draw, [(64, 428), (1016, 905)], radius=32, fill=(7, 46, 54), outline=(16, 185, 129), width=3)
    tag_w = int(draw.textlength(spot["tag"], font=f_tag))
    draw.rounded_rectangle([(96, 462), (96 + tag_w + 48, 512)], radius=24, fill=(16, 185, 129))
    draw.text((120, 474), spot["tag"], font=f_tag, fill=(3, 21, 15))

    y = 536
    for line in wrap_text(draw, spot["title"], f_h1, 880)[:2]:
        draw.text((96, y), line, font=f_h1, fill=(255, 255, 255))
        y += 62

    draw.text((96, y + 12), spot["stat"], font=f_stat, fill=(52, 211, 153))
    y += 104
    for line in wrap_text(draw, spot["sub"], f_sub, 880)[:2]:
        draw.text((96, y), line, font=f_sub, fill=(203, 213, 225))
        y += 38

    draw_rounded_card(draw, [(64, 938), (1016, 1410)], radius=32, fill=(11, 31, 58), outline=(38, 72, 112), width=2)
    draw.text((96, 970), f"EN YÜKSEK 32 GÜNLÜK MEVDUAT ({fmt_tr(principal)} TL)", font=f_sec, fill=(110, 231, 183))
    stopaj = bank_rates["tr"].get("defaultDepositStopajPct", 17.5)
    top3 = sorted(bank_rates["tr"]["deposits32Day"], key=lambda x: x["ratePct"], reverse=True)[:3]
    for idx, b in enumerate(top3):
        ry = 1030 + idx * 116
        fill = (8, 58, 58) if idx == 0 else (15, 40, 74)
        out = (52, 211, 153) if idx == 0 else (40, 70, 108)
        draw_rounded_card(draw, [(94, ry), (986, ry + 98)], radius=20, fill=fill, outline=out, width=2)
        net = principal * (b["ratePct"] / 100.0) * (32 / 365.0) * (1 - stopaj / 100.0)
        draw.text((124, ry + 16), f"#{idx + 1}  {b['bank']}", font=f_bank, fill=(255, 255, 255))
        draw.text((124, ry + 56), b["product"], font=f_small, fill=(148, 163, 184))
        rate_txt = f"%{fmt_tr(b['ratePct'], 2)}"
        net_txt = f"+₺{fmt_tr(net, 0)} net"
        rw = draw.textlength(rate_txt, font=f_rate)
        nw = draw.textlength(net_txt, font=f_small)
        draw.text((956 - rw, ry + 14), rate_txt, font=f_rate, fill=(52, 211, 153))
        draw.text((956 - nw, ry + 58), net_txt, font=f_small, fill=(226, 232, 240))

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


def build_x_landscape_card(now: datetime.datetime, rates: dict, fx: dict, bank_rates: dict):
    """
    1200x675 (16:9) morning FinValio spotlight + live bank deposit leaderboard card for X.
    """
    W, H = 1200, 675
    img = draw_gradient_bg(W, H)
    draw = ImageDraw.Draw(img)

    day_of_year = now.timetuple().tm_yday
    week_num = now.isocalendar().week
    spot, principal = get_day_spotlight(day_of_year % 7, week_num, rates, bank_rates)

    # Top Header
    paste_logo(img, 40, 32, 54)
    draw.text((108, 32), "FinValio", font=load_font(31, True), fill=(255, 255, 255))
    draw.text((109, 68), "2026–2027 Türkiye Finans & Banka Rehberi", font=load_font(16, False), fill=(148, 163, 184))

    f_date = load_font(17, True)
    date_txt = f"{now.day} {TR_MONTHS[now.month - 1]} {now.year} • {TR_DAYS[now.weekday()]}"
    dw = draw.textlength(date_txt, font=f_date)
    draw.rounded_rectangle([(W - 40 - dw - 34, 40), (W - 40, 80)], radius=20, fill=(13, 39, 68), outline=(52, 211, 153), width=2)
    draw.text((W - 40 - dw - 17, 49), date_txt, font=f_date, fill=(110, 231, 183))

    # Left Spotlight Hero Card (x=40..640)
    lx0, lx1 = 40, 640
    draw_rounded_card(draw, [(lx0, 112), (lx1, 560)], radius=26, fill=(7, 46, 54), outline=(16, 185, 129), width=3)

    f_tag = load_font(17, True)
    tw = int(draw.textlength(spot["tag"], font=f_tag))
    draw.rounded_rectangle([(lx0 + 28, 138), (lx0 + 28 + tw + 34, 174)], radius=18, fill=(16, 185, 129))
    draw.text((lx0 + 45, 146), spot["tag"], font=f_tag, fill=(3, 21, 15))

    f_h = load_font(36, True)
    y = 196
    for ln in wrap_text(draw, spot["title"], f_h, (lx1 - lx0) - 56)[:2]:
        draw.text((lx0 + 28, y), ln, font=f_h, fill=(255, 255, 255))
        y += 44

    draw.text((lx0 + 28, y + 12), spot["stat"], font=load_font(60, True), fill=(52, 211, 153))
    y += 92
    f_sub = load_font(19, False)
    for ln in wrap_text(draw, spot["sub"], f_sub, (lx1 - lx0) - 56)[:2]:
        draw.text((lx0 + 28, y), ln, font=f_sub, fill=(203, 213, 225))
        y += 27

    draw.line([(lx0 + 28, 462), (lx1 - 28, 462)], fill=(20, 82, 92), width=2)
    f_tip = load_font(17, False)
    ty = 476
    for ln in wrap_text(draw, spot["tip"], f_tip, (lx1 - lx0) - 56)[:2]:
        draw.text((lx0 + 28, ty), ln, font=f_tip, fill=(167, 243, 208))
        ty += 26

    # Right Column (x=664..1160): Top 3 Live Deposit Rates + FX Strip
    rx0, rx1 = 664, 1160
    draw_rounded_card(draw, [(rx0, 112), (rx1, 456)], radius=24, fill=(11, 31, 58), outline=(38, 72, 112), width=2)
    draw.text((rx0 + 22, 132), f"32 GÜN MEVDUAT ({fmt_tr(principal)} TL)", font=load_font(18, True), fill=(110, 231, 183))

    stopaj = bank_rates["tr"].get("defaultDepositStopajPct", 17.5)
    top3 = sorted(bank_rates["tr"]["deposits32Day"], key=lambda x: x["ratePct"], reverse=True)[:3]
    f_bk, f_pr, f_rt, f_nt = load_font(20, True), load_font(15, False), load_font(24, True), load_font(16, False)
    for idx, b in enumerate(top3):
        ry = 172 + idx * 88
        fill = (8, 58, 58) if idx == 0 else (15, 40, 74)
        out = (52, 211, 153) if idx == 0 else (40, 70, 108)
        draw_rounded_card(draw, [(rx0 + 20, ry), (rx1 - 20, ry + 76)], radius=16, fill=fill, outline=out, width=2)
        net = principal * (b["ratePct"] / 100.0) * (32 / 365.0) * (1 - stopaj / 100.0)
        draw.text((rx0 + 36, ry + 12), f"#{idx + 1}  {b['bank']}", font=f_bk, fill=(255, 255, 255))
        draw.text((rx0 + 36, ry + 43), b["product"][:26], font=f_pr, fill=(148, 163, 184))
        rt = f"%{fmt_tr(b['ratePct'], 2)}"
        nt = f"+₺{fmt_tr(net, 0)} net"
        draw.text((rx1 - 36 - draw.textlength(rt, font=f_rt), ry + 11), rt, font=f_rt, fill=(52, 211, 153))
        draw.text((rx1 - 36 - draw.textlength(nt, font=f_nt), ry + 43), nt, font=f_nt, fill=(226, 232, 240))

    # Bottom-Right TCMB FX Mini Strip
    draw_rounded_card(draw, [(rx0, 474), (rx1, 560)], radius=20, fill=(10, 29, 54), outline=(30, 74, 108), width=2)
    usd_s = f"₺{fmt_tr(fx['usdTry'], 2)}" if fx.get("usdTry") else "—"
    eur_s = f"₺{fmt_tr(fx['eurTry'], 2)}" if fx.get("eurTry") else "—"
    ydo_s = f"%{fmt_tr(rates['tr']['ydo2027OfficialPct'], 2)}"
    for i, (lbl, val) in enumerate([("USD/TRY", usd_s), ("EUR/TRY", eur_s), ("2027 YDO", ydo_s)]):
        cx = rx0 + 26 + i * 160
        draw.text((cx, 488), lbl, font=load_font(14, True), fill=(148, 163, 184))
        draw.text((cx, 512), val, font=load_font(25, True), fill=(52, 211, 153) if i == 2 else (255, 255, 255))

    # Bottom Full-Width Emerald CTA Strip
    draw.rounded_rectangle([(40, 582), (W - 40, 648)], radius=22, fill=(16, 185, 129))
    cta = "finvalio.com/tr   •   15 Ücretsiz Finans Aracı   •   Üyelik Yok • Android App"
    f_cta = load_font(24, True)
    draw.text(((W - draw.textlength(cta, font=f_cta)) / 2, 601), cta, font=f_cta, fill=(3, 21, 15))

    out_path = OUT_DIR / "today-x-card.png"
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

    week_num = now.isocalendar().week
    spot, _ = get_day_spotlight(week_num % 7, week_num, rates, bank_rates)

    f_h = load_font(52, bold=True)
    y = 165
    for line in wrap_text(draw, spot["title"], f_h, 960)[:2]:
        draw.text((60, y), line, font=f_h, fill=(255, 255, 255))
        y += 62

    draw_rounded_card(draw, [(60, y + 18), (1020, y + 230)], radius=28, fill=(7, 52, 58), outline=(16, 185, 129), width=3)
    draw.text((92, y + 40), spot["tag"], font=load_font(22, bold=True), fill=(110, 231, 183))
    draw.text((92, y + 74), spot["stat"], font=load_font(70, bold=True), fill=(52, 211, 153))
    draw.text((92, y + 168), spot["sub"], font=load_font(24, bold=False), fill=(226, 232, 240))

    by = y + 256
    draw_rounded_card(draw, [(60, by), (1020, by + 186)], radius=24, fill=(11, 31, 58), outline=(42, 74, 114), width=2)
    draw.text((92, by + 22), "ÖNEMLİ NOT", font=load_font(20, bold=True), fill=(252, 211, 77))
    ty = by + 56
    for line in wrap_text(draw, spot["tip"], load_font(27, bold=True), 896)[:3]:
        draw.text((92, ty), line, font=load_font(27, bold=True), fill=(255, 255, 255))
        ty += 38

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

    now = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3)
    story_path = build_story(now, rates, fx, bank_rates)
    x_card_path = build_x_landscape_card(now, rates, fx, bank_rates)
    post_path = build_weekly_post(now, rates, fx, bank_rates)
    print(f"OK: story={story_path} x_card={x_card_path} post={post_path}")


if __name__ == "__main__":
    main()
