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
import datetime
import json
import os
import subprocess
import tempfile
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import edge_tts

API_BASE = os.environ.get("FINVALIO_LOCAL_API", "http://127.0.0.1:4000")
MEDIA_DIR = Path(os.environ.get("SOCIAL_MEDIA_DIR", "/opt/finvalio-api/social-media"))
AUDIO_DIR = Path(os.environ.get("FINVALIO_AUDIO_DIR", "/opt/finvalio-api/audio"))
ICON_PATH = Path(os.environ.get("FINVALIO_ICON_PATH", "/opt/finvalio-api/icon.png"))
CAL_PATH = Path(os.environ.get("FINVALIO_CALENDAR_PATH", "/opt/finvalio-api/data/economic-calendar.json"))
PUBLIC_MEDIA_BASE = os.environ.get("PUBLIC_MEDIA_BASE", "https://api.finvalio.com/social")
STATE_FILE = MEDIA_DIR / "yt-shorts-feed-state.json"
VOICE = "en-AU-WilliamMultilingualNeural"
VOICE_RATE = "+4%"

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
    "amber": ((245, 158, 11), (253, 224, 71), (82, 48, 8)),
    "emerald": ((16, 185, 129), (110, 231, 183), (6, 78, 59)),
    "sky": ((56, 189, 248), (186, 230, 253), (12, 74, 110)),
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


def render_card(scene: dict, date_label: str, idx: int, total: int, out_png: Path):
    W, H = 1080, 1920
    accent, accent_light, pill_fill = ACCENTS.get(scene.get("accent", "emerald"), ACCENTS["emerald"])
    img = Image.new("RGB", (W, H), (3, 9, 20))
    draw = ImageDraw.Draw(img)
    for y in range(H):
        ratio = y / (H - 1)
        r = int(3 + 8 * (1 - abs(ratio - 0.28)))
        g = int(10 + 22 * (1 - abs(ratio - 0.25)))
        b = int(22 + 36 * (1 - abs(ratio - 0.30)))
        draw.line([(0, y), (W, y)], fill=(r, g, b))
    for x in range(0, W, 64):
        draw.line([(x, 0), (x, H)], fill=(12, 34, 54), width=1)
    for y in range(0, H, 64):
        draw.line([(0, y), (W, y)], fill=(12, 34, 54), width=1)
    draw.rectangle([(0, 0), (W, 12)], fill=accent)

    bar_w = int((W - 128) * ((idx + 1) / max(1, total)))
    draw.rounded_rectangle([(64, 48), (W - 64, 60)], radius=6, fill=(20, 46, 76))
    draw.rounded_rectangle([(64, 48), (64 + bar_w, 60)], radius=6, fill=accent)

    if ICON_PATH.exists():
        ic = Image.open(ICON_PATH).convert("RGBA").resize((76, 76), Image.LANCZOS)
        m = Image.new("L", (76, 76), 0)
        ImageDraw.Draw(m).rounded_rectangle([(0, 0), (76, 76)], radius=18, fill=255)
        img.paste(ic, (64, 118), m)
    draw.text((160, 118), "FinValio", font=load_font(44, True), fill=(255, 255, 255))
    draw.text((162, 168), "Dijital Finans & Hesaplama", font=load_font(22, False), fill=(148, 163, 184))

    f_d = load_font(22, True)
    dw = draw.textlength(date_label, font=f_d)
    draw.rounded_rectangle([(W - 64 - dw - 40, 130), (W - 64, 180)], radius=24, fill=(15, 38, 66), outline=accent, width=2)
    draw.text((W - 64 - dw - 20, 142), date_label, font=f_d, fill=accent_light)

    kicker = scene["kicker"]
    f_p = load_font(22, True)
    pw = draw.textlength(kicker, font=f_p)
    draw.rounded_rectangle([(64, 248), (min(W - 64, 64 + pw + 44), 302)], radius=26, fill=pill_fill, outline=accent, width=2)
    draw.text((86, 262), kicker, font=f_p, fill=accent_light)

    f_h = load_font(54, True)
    yc = 340
    for ln in wrap_text(draw, scene["headline"], f_h, W - 128)[:3]:
        draw.text((64, yc), ln, font=f_h, fill=(255, 255, 255))
        yc += 68

    y_card = max(yc + 28, 535)
    card_h = 300
    draw.rounded_rectangle([(64, y_card), (W - 64, y_card + card_h)], radius=30, fill=(10, 28, 52), outline=accent, width=3)
    draw.text((100, y_card + 32), scene["stat_label"].upper(), font=load_font(23, True), fill=accent_light)
    bs = scene["big_stat"]
    draw.text((100, y_card + 82), bs, font=load_font(104 if len(bs) <= 8 else 78, True), fill=(255, 255, 255))
    sy = y_card + 218
    for sl in wrap_text(draw, scene["sub_stat"], load_font(25, False), W - 200)[:2]:
        draw.text((100, sy), sl, font=load_font(25, False), fill=(203, 213, 225))
        sy += 34
    yc = y_card + card_h + 34

    bullets = scene.get("bullets") or []
    if bullets:
        bh = 52 + len(bullets) * 82
        draw.rounded_rectangle([(64, yc), (W - 64, yc + bh)], radius=26, fill=(10, 28, 52), outline=(36, 72, 110), width=2)
        by = yc + 30
        fb = load_font(29, True)
        for b in bullets[:3]:
            draw.ellipse([(96, by + 11), (112, by + 27)], fill=accent)
            draw.text((132, by), b, font=fb, fill=(241, 245, 249))
            by += 80

    cap = scene["caption"]
    fc = load_font(32, True)
    clines = wrap_text(draw, cap, fc, W - 180)[:4]
    cy0 = 1365
    ch = 44 + len(clines) * 44
    draw.rounded_rectangle([(64, cy0), (W - 64, cy0 + ch)], radius=24, fill=(7, 20, 38), outline=(51, 90, 128), width=2)
    cy = cy0 + 22
    for cl in clines:
        draw.text(((W - draw.textlength(cl, font=fc)) / 2, cy), cl, font=fc, fill=(255, 255, 255))
        cy += 44

    foot = "finvalio.com/tr  •  Ücretsiz Hesaplayıcılar  •  YTD"
    ff = load_font(22, True)
    draw.text(((W - draw.textlength(foot, font=ff)) / 2, 1650), foot, font=ff, fill=accent_light)
    img.save(out_png, "PNG")


def build_daily_spec(rates: dict, bank: dict, ist_dt: datetime.datetime) -> dict:
    day_idx = ist_dt.timetuple().tm_yday % 5
    tr = rates.get("tr", {})
    deps = sorted(bank.get("tr", {}).get("deposits32Day", []), key=lambda x: -x["ratePct"])
    houses = sorted(bank.get("tr", {}).get("housingLoans", []), key=lambda x: x["monthlyRatePct"])
    pers = sorted(bank.get("tr", {}).get("personalLoans", []), key=lambda x: x["monthlyRatePct"])
    stopaj = float(bank.get("tr", {}).get("defaultDepositStopajPct", 17.5))

    if day_idx == 0 and len(deps) >= 3:
        p = [500000, 1000000, 250000][ist_dt.isocalendar().week % 3]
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

    # day_idx == 4: Housing & Personal Loans
    h0 = houses[0] if houses else {"bank": "Akbank", "monthlyRatePct": 2.85}
    p0 = pers[0] if pers else {"bank": "QNB", "monthlyRatePct": 3.49}
    rm = h0["monthlyRatePct"] / 100.0
    amt = 2000000
    m_pay = amt * (rm * ((1 + rm) ** 120)) / (((1 + rm) ** 120) - 1)
    return {
        "title": f"2 Milyon TL Konut Kredisi Aylık Taksiti Ne? (%{fmt_tr(h0['monthlyRatePct'], 2)}) #Shorts",
        "link": "https://finvalio.com/tr/banka-faiz-oranlari/",
        "hashtags": "#Shorts #KonutKredisi #KrediFaizi #Emlak #FinValio",
        "scenes": [
            {
                "chapter": "En Uygun Konut Kredisi Oranı",
                "kicker": "GÜNCEL KONUT & İHTİYAÇ KREDİLERİ",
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
                "kicker": "ÜCRETSİZ KREDİ HESAPLAYICI",
                "headline": "20 Banka Kredisini Tek Ekranda Kıyasla",
                "stat_label": "Erken Ödeme Tasarrufu",
                "big_stat": "finvalio.com",
                "sub_stat": "Kendi kredi tutarını ve vadenizi girip anında ödeme planı çıkarın.",
                "accent": "emerald",
                "caption": "20 bankanın güncel kredi oranları ve ödeme planı: finvalio.com/tr",
                "narration": "Kendi kredi tutarınızla tüm bankaları ve erken ödeme tasarrufunu görmek için finvalio.com adresini ücretsiz kullanabilirsiniz.",
            },
        ],
    }


async def synth_tts(text: str, out_mp3: Path):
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

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        segs = []
        for idx, sc in enumerate(scenes):
            png = tmp / f"s{idx}.png"
            mp3 = tmp / f"s{idx}.mp3"
            seg = tmp / f"s{idx}.mp4"
            render_card(sc, date_label, idx, len(scenes), png)
            await synth_tts(sc["narration"], mp3)
            dur = audio_dur(mp3) + 0.35
            m, s = int(elapsed // 60), int(elapsed % 60)
            chapters.append(f"{m:02d}:{s:02d} {sc['chapter']}")
            elapsed += dur
            fx = "highpass=f=75,equalizer=f=160:t=q:w=1.2:g=2.5,equalizer=f=3200:t=q:w=1.5:g=-1.5,acompressor=threshold=-18dB:ratio=2.8:attack=15:release=140,loudnorm=I=-14:TP=-1.5:LRA=8"
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error",
                "-loop", "1", "-i", str(png), "-i", str(mp3),
                "-t", f"{dur:.3f}",
                "-vf", "scale=1080:1920,format=yuv420p,fade=t=in:st=0:d=0.18",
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

        # Mix subtle royalty-free ambient track if available on Oracle VM
        bg_tracks = sorted(AUDIO_DIR.glob("*.m4a"))
        if bg_tracks:
            bg = bg_tracks[ist_dt.timetuple().tm_yday % len(bg_tracks)]
            fade_st = max(0.0, elapsed - 1.2)
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error",
                "-i", str(raw_mp4), "-stream_loop", "-1", "-i", str(bg),
                "-t", f"{elapsed:.3f}",
                "-filter_complex",
                f"[1:a]volume=0.08,afade=t=in:st=0:d=0.6,afade=t=out:st={fade_st:.2f}:d=1.1[bg];[0:a][bg]amix=inputs=2:duration=first:dropout_transition=2[aout]",
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "44100",
                "-movflags", "+faststart", str(final_mp4),
            ], check=True)
        else:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw_mp4), "-c", "copy", "-movflags", "+faststart", str(final_mp4)], check=True)

    desc = (
        f"{spec['title']}\n\n"
        f"📊 Ücretsiz hesaplayıcı: {spec['link']}\n\n"
        f"⏱️ Bölümler:\n" + "\n".join(chapters) + "\n\n"
        f"Bilgilendirme amaçlıdır, yatırım tavsiyesi değildir (YTD).\n{spec['hashtags']}"
    )
    if "--preview" not in os.sys.argv:
        update_yt_rss(date_str, mp4_name, final_mp4.stat().st_size, spec["title"], desc, spec["link"])
    print(json.dumps({"ok": True, "file": str(final_mp4), "durationSec": round(elapsed, 2), "sizeBytes": final_mp4.stat().st_size, "title": spec["title"]}, ensure_ascii=False))


if __name__ == "__main__":
    asyncio.run(main())
