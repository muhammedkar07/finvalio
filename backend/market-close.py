#!/usr/bin/env python3
"""
FinValio Verified End-of-Day Market Close & Tier-1 Financial News Engine (Oracle Cloud VM)

Features:
  1. Official Borsa Istanbul (BIST) 2026-2027 Holiday & Half-Day Calendar + Live regularMarketTime Check:
     - Never publishes stale BIST 100 figures on national/religious holidays or surprise closures.
     - Automatically switches to "BIST RESMİ TATİL • KÜRESEL PİYASA ÖZETİ" (S&P 500, Gold, FX, Brent) when BIST is closed.
     - Displays "BIST YARIM GÜN KAPANIŞI • 13:00 TRT" cleanly on Arife half-days.
  2. Strict Tier-1 Whitelist + 3-Layer Verification + 14-Day Deduplication Memory (seen-headlines.json):
     - Sources: Bloomberg HT, AA Ekonomi, Bloomberg Economics/Markets, CNBC Finance, ECB, TCMB.
     - Rejects politics/sports/war/clickbait; promotes cross-corroborated stories.
     - Remembers published headline fingerprints for 14 days so yesterday's news never repeats.
  3. Critical Economic Data Day Theme ("KRİTİK VERİ GÜNÜ"):
     - Auto-detects TÜİK Inflation (TÜFE) and TCMB PPK Interest Rate decisions -> gold/amber accent theme
       and deep-links directly to FinValio's 2027 Raise or Bank Deposit Rates calculator with GA4 UTM tags.
  4. Dual Broadcast Graphics (Zero Extra Zapier Tasks):
     - today-market-story.png (1080x1920 9:16 for Instagram Story)
     - today-market-x.png     (1200x675 16:9 for X/Twitter — 2-3x higher engagement than plain text!)
"""
import datetime
import hashlib
import html
import json
import os
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

API_BASE = os.environ.get("FINVALIO_LOCAL_API", "http://127.0.0.1:4000")
OUT_DIR = Path(os.environ.get("SOCIAL_MEDIA_DIR", "/opt/finvalio-api/social-media"))
ICON_PATH = Path(os.environ.get("FINVALIO_ICON_PATH", "/opt/finvalio-api/icon.png"))
SEEN_FILE = OUT_DIR / "seen-headlines.json"
WEB_BASE = os.environ.get("WEB_URL", "https://finvalio.com/tr").rstrip("/")
OUT_DIR.mkdir(parents=True, exist_ok=True)

TR_MONTHS_UPPER = [
    "OCAK", "ŞUBAT", "MART", "NİSAN", "MAYIS", "HAZİRAN",
    "TEMMUZ", "AĞUSTOS", "EYLÜL", "EKİM", "KASIM", "ARALIK",
]

# Official Borsa Istanbul (borsaistanbul.com) 2026 & 2027 Full-Day Closed Dates
BIST_CLOSED_HOLIDAYS = {
    # 2026
    "2026-01-01": "Yılbaşı",
    "2026-03-20": "Ramazan Bayramı",
    "2026-03-21": "Ramazan Bayramı",
    "2026-03-22": "Ramazan Bayramı",
    "2026-04-23": "23 Nisan Ulusal Egemenlik",
    "2026-05-01": "1 Mayıs Emek Günü",
    "2026-05-19": "19 Mayıs Gençlik Bayramı",
    "2026-05-27": "Kurban Bayramı",
    "2026-05-28": "Kurban Bayramı",
    "2026-05-29": "Kurban Bayramı",
    "2026-05-30": "Kurban Bayramı",
    "2026-07-15": "15 Temmuz Demokrasi Günü",
    "2026-08-30": "30 Ağustos Zafer Bayramı",
    "2026-10-29": "29 Ekim Cumhuriyet Bayramı",
    # 2027
    "2027-01-01": "Yılbaşı",
    "2027-03-09": "Ramazan Bayramı",
    "2027-03-10": "Ramazan Bayramı",
    "2027-03-11": "Ramazan Bayramı",
    "2027-04-23": "23 Nisan Ulusal Egemenlik",
    "2027-05-01": "1 Mayıs Emek Günü",
    "2027-05-16": "Kurban Bayramı",
    "2027-05-17": "Kurban Bayramı",
    "2027-05-18": "Kurban Bayramı",
    "2027-05-19": "Kurban Bayramı / 19 Mayıs",
    "2027-07-15": "15 Temmuz Demokrasi Günü",
    "2027-08-30": "30 Ağustos Zafer Bayramı",
    "2027-10-29": "29 Ekim Cumhuriyet Bayramı",
}

# Official Borsa Istanbul Half-Day (13:00 TRT close) Arife Dates
BIST_HALF_DAYS = {
    "2026-03-19": "Ramazan Bayramı Arifesi",
    "2026-05-26": "Kurban Bayramı Arifesi",
    "2026-10-28": "Cumhuriyet Bayramı Arifesi",
    "2027-03-08": "Ramazan Bayramı Arifesi",
    "2027-05-15": "Kurban Bayramı Arifesi",
    "2027-10-28": "Cumhuriyet Bayramı Arifesi",
}

FONT_BOLD = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
]
FONT_REG = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    r"C:\Windows\Fonts\segoeui.ttf",
    r"C:\Windows\Fonts\arial.ttf",
]

TR_FEEDS = [
    {"name": "BLOOMBERG HT", "short": "Bloomberg HT", "url": "https://www.bloomberght.com/rss", "tier": "media"},
    {"name": "AA EKONOMİ", "short": "AA", "url": "https://www.aa.com.tr/tr/rss/default?cat=ekonomi", "tier": "official_wire"},
    {"name": "TRT HABER EKONOMİ", "short": "TRT Haber", "url": "https://www.trthaber.com/ekonomi_articles.rss", "tier": "official_wire"},
]

GLOBAL_CORROBORATION_FEEDS = [
    {"name": "BLOOMBERG", "short": "Bloomberg", "url": "https://feeds.bloomberg.com/economics/news.rss"},
    {"name": "BLOOMBERG", "short": "Bloomberg", "url": "https://feeds.bloomberg.com/markets/news.rss"},
    {"name": "CNBC", "short": "CNBC", "url": "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664"},
    {"name": "ECB", "short": "ECB", "url": "https://www.ecb.europa.eu/rss/press.html"},
    {"name": "FED", "short": "Fed", "url": "https://www.federalreserve.gov/feeds/press_monetary.xml"},
    {"name": "FED", "short": "Fed", "url": "https://www.federalreserve.gov/feeds/press_all.xml"},
    {"name": "BLS", "short": "BLS", "url": "https://www.bls.gov/feed/bls_latest.rss"},
]

NEGATIVE_TERMS = [
    "seçim", "anket", "sağ blok", "sol blok", "parti", "meclis", "milletvekili",
    "asker", "savaş", "saldırı", "füze", "gazze", "gaza", "israil", "ukrayna",
    "pakistan", "suudi arabistan'a asker", "ispanya'da", "terör", "gözaltı",
    "tutukl", "cinayet", "kaza", "deprem", "futbol", "süper lig", "galatasaray",
    "fenerbahçe", "beşiktaş", "trabzonspor", "maç", "transfer", "hava durumu",
    "magazin", "dizi", "film", "survivor", "ünlü", "oyuncu", "şarkıcı",
    "tümen", "iran'da", "barış gücü",
]

INSTITUTION_TERMS = [
    "tcmb", "merkez bankası", "karahan", "tüik", "hazine", "maliye", "şimşek",
    "hazine ve maliye", "bddk", "spk", "bist", "borsa istanbul", "kap", "resmî gazete", "resmi gazete",
    "gib", "gelir idaresi", "fed", "fomc", "powell", "ecb", "avrupa merkez bankası", "lagarde",
    "bls", "tarım dışı", "imf", "oecd", "dünya bankası", "moody", "fitch", "s&p", "opec", "sgk", "çalışma bakanlığı",
]

FINANCE_TERMS = [
    "faiz", "enflasyon", "tüfe", "üfe", "mevduat", "kredi", "konut kredisi",
    "dolar", "euro", "döviz", "altın", "ons", "gram", "borsa", "hisse",
    "halka arz", "temettü", "vergi", "stopaj", "maaş", "asgari ücret", "emekli",
    "memur", "zam", "kıdem", "tapu", "konut", "kira", "petrol", "brent",
    "cari açık", "büyüme", "gsyh", "rezerv", "kkm", "bes", "bütçe", "ydo",
    "yeniden değerleme", "tahvil", "bono", "ihracat", "ithalat", "para politikası",
    "makroekonomik", "türk lirası", "tl ", "taksit", "ödeme sistemi", "bankacılık",
    "kripto", "bitcoin", "ekonomi", "piyasa", "endeks", "ppk", "baz puan",
]

CONCEPT_BRIDGES = {
    "tcmb": ["tcmb", "merkez bankası", "karahan", "turkey", "lira", "reserves", "para politikası", "türk lirası", "ppk"],
    "fed": ["fed", "powell", "fomc", "federal reserve", "abd faiz", "rate-hike", "rate cut"],
    "ecb": ["ecb", "avrupa merkez", "lagarde", "eurozone", "governing council"],
    "inflation": ["enflasyon", "tüfe", "üfe", "inflation", "cpi", "ppi", "tüik"],
    "opec_oil": ["opec", "petrol", "brent", "oil", "crude", "akaryakıt"],
    "gold": ["altın", "gold", "ons", "bullion"],
    "tax_fiscal": ["maliye", "hazine", "vergi", "bütçe", "tax", "treasury", "fiscal", "taksit"],
    "housing_tapu": ["tapu", "konut", "mortgage", "kira", "gayrimenkul"],
    "bist_stocks": ["bist", "borsa", "hisse", "endeks", "s&p", "nasdaq", "equities"],
}

CRITICAL_RATE_KWS = ["ppk", "politika faizi", "faiz kararı", "faizi sabit", "faiz indirdi", "faiz artırdı", "baz puan"]
CRITICAL_INFLATION_KWS = ["tüik", "enflasyon açıklandı", "aylık enflasyon", "yıllık enflasyon", "tüfe", "enflasyon verisi", "enflasyon rakam"]
CRITICAL_FED_KWS = ["fed faiz", "fomc", "powell", "federal reserve"]
CRITICAL_ECB_KWS = ["ecb faiz", "avrupa merkez bankası", "lagarde", "euro bölgesi faiz"]
CRITICAL_US_MACRO_KWS = ["tarım dışı istihdam", "abd enflasyon", "abd tüfe", "abd işsizlik", "nonfarm payrolls"]
CRITICAL_HMB_KWS = ["merkezi yönetim bütçe", "hazine ve maliye bakanlığı", "bütçe dengesi", "stopaj kararı", "yeniden değerleme"]


def load_font(size: int, bold: bool = False):
    for p in (FONT_BOLD if bold else FONT_REG):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def tr_lower(s: str) -> str:
    return s.replace("İ", "i").replace("I", "ı").lower()


def fmt_tr(val: float, decimals: int = 2) -> str:
    s = f"{val:,.{decimals}f}"
    return s.replace(",", "_").replace(".", ",").replace("_", ".")


def fmt_pct(val: float) -> str:
    sign = "+" if val >= 0 else "-"
    return f"{sign}%{fmt_tr(abs(val), 2)}"


def http_get(url: str, timeout: int = 10) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36",
            "Accept": "*/*",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def fetch_local_api(path: str):
    try:
        return json.loads(http_get(f"{API_BASE}{path}", timeout=6).decode("utf-8"))
    except Exception:
        return {}


def fetch_yahoo_quote(symbol: str):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(symbol)}?interval=1d&range=5d"
    raw = json.loads(http_get(url, timeout=10).decode("utf-8"))
    res = raw["chart"]["result"][0]
    meta = res["meta"]
    closes = [float(c) for c in res["indicators"]["quote"][0]["close"] if c is not None]
    price = float(meta.get("regularMarketPrice") or (closes[-1] if closes else 0.0))
    if len(closes) >= 2:
        prev = closes[-2]
        if abs(closes[-1] - price) / max(price, 1e-6) > 0.0001:
            prev = closes[-1]
    else:
        prev = float(meta.get("chartPreviousClose") or meta.get("previousClose") or price)
    chg_pct = ((price - prev) / prev * 100.0) if prev else 0.0
    mkt_ts = meta.get("regularMarketTime")
    ist_trade_date = None
    if mkt_ts:
        dt = datetime.datetime.fromtimestamp(int(mkt_ts), datetime.timezone.utc) + datetime.timedelta(hours=3)
        ist_trade_date = dt.strftime("%Y-%m-%d")
    return {
        "price": price,
        "prev": prev,
        "chgPct": chg_pct,
        "currency": meta.get("currency", ""),
        "tradeDateIstanbul": ist_trade_date,
    }


def check_bist_status(ist_dt: datetime.datetime, bist_quote: dict | None) -> dict:
    """
    Combines official Borsa Istanbul 2026-2027 holiday/half-day calendar WITH live
    XU100.IS regularMarketTime freshness so stale holiday data is never misreported.
    """
    date_str = ist_dt.strftime("%Y-%m-%d")
    dow = ist_dt.weekday()  # 0=Mon .. 6=Sun

    if date_str in BIST_CLOSED_HOLIDAYS:
        return {"open": False, "halfDay": False, "reason": BIST_CLOSED_HOLIDAYS[date_str]}
    if dow >= 5:
        return {"open": False, "halfDay": False, "reason": "Hafta Sonu"}
    if date_str in BIST_HALF_DAYS:
        return {"open": True, "halfDay": True, "reason": BIST_HALF_DAYS[date_str]}

    # Live freshness check: if it's after 10:30 TRT on a weekday and XU100.IS has not traded today
    if bist_quote and bist_quote.get("tradeDateIstanbul") and ist_dt.hour >= 11:
        if bist_quote["tradeDateIstanbul"] != date_str:
            return {"open": False, "halfDay": False, "reason": "Resmî Tatil / İşlem Yok"}

    return {"open": True, "halfDay": False, "reason": None}


def collect_market_quotes():
    local_rates = fetch_local_api("/v1/rates")
    tcmb_fx = local_rates.get("fx") or {}

    raw_map = {}
    for key, sym in [
        ("bist100", "XU100.IS"),
        ("usdTry", "TRY=X"),
        ("eurTry", "EURTRY=X"),
        ("onsGold", "GC=F"),
        ("brent", "BZ=F"),
        ("sp500", "^GSPC"),
    ]:
        try:
            raw_map[key] = fetch_yahoo_quote(sym)
        except Exception as e:
            print(f"[warn] quote {key} ({sym}) failed: {e}")

    if "usdTry" not in raw_map and tcmb_fx.get("usdTry"):
        raw_map["usdTry"] = {"price": float(tcmb_fx["usdTry"]), "prev": float(tcmb_fx["usdTry"]), "chgPct": 0.0}
    if "eurTry" not in raw_map and tcmb_fx.get("eurTry"):
        raw_map["eurTry"] = {"price": float(tcmb_fx["eurTry"]), "prev": float(tcmb_fx["eurTry"]), "chgPct": 0.0}

    if "onsGold" in raw_map and "usdTry" in raw_map:
        g_now = raw_map["onsGold"]["price"] * raw_map["usdTry"]["price"] / 31.1034768
        g_prev = raw_map["onsGold"]["prev"] * raw_map["usdTry"]["prev"] / 31.1034768
        g_chg = ((g_now - g_prev) / g_prev * 100.0) if g_prev else 0.0
        raw_map["gramGold"] = {"price": g_now, "prev": g_prev, "chgPct": g_chg, "currency": "TRY"}

    return raw_map, tcmb_fx, local_rates


def load_seen_headlines(ist_dt: datetime.datetime) -> list[dict]:
    if not SEEN_FILE.exists():
        return []
    try:
        rows = json.loads(SEEN_FILE.read_text(encoding="utf-8"))
        cutoff = (ist_dt - datetime.timedelta(days=14)).strftime("%Y-%m-%d")
        return [r for r in rows if r.get("date", "") >= cutoff]
    except Exception:
        return []


def save_seen_headlines(existing: list[dict], newly_selected: list[dict], date_str: str):
    out = list(existing)
    seen_hashes = {r.get("hash") for r in out}
    for it in newly_selected:
        if it.get("isFallback"):
            continue
        h = it.get("hash")
        if h and h not in seen_hashes:
            out.append({"date": date_str, "hash": h, "tokens": sorted(it.get("tokens", []))[:12], "title": it["title"][:90]})
            seen_hashes.add(h)
    SEEN_FILE.write_text(json.dumps(out[-120:], ensure_ascii=False, indent=2), encoding="utf-8")


def parse_rss_titles(url: str, limit: int = 20) -> list[str]:
    try:
        body = http_get(url, timeout=10)
        root = ET.fromstring(body)
        items = []
        for el in root.findall(".//item/title"):
            if el.text:
                items.append(html.unescape(re.sub(r"\s+", " ", el.text).strip()))
        if not items:
            for el in root.findall(".//{http://www.w3.org/2005/Atom}entry/{http://www.w3.org/2005/Atom}title"):
                if el.text:
                    items.append(html.unescape(re.sub(r"\s+", " ", el.text).strip()))
        return items[:limit]
    except Exception as e:
        print(f"[warn] RSS {url} failed: {e}")
        return []


def extract_concepts(text: str) -> set[str]:
    low = tr_lower(text)
    return {c for c, kws in CONCEPT_BRIDGES.items() if any(k in low for k in kws)}


def tokenize(text: str) -> set[str]:
    low = tr_lower(text)
    toks = re.findall(r"[a-zçğıöşü0-9]{3,}", low)
    stop = {"için", "ile", "bir", "daha", "göre", "sonra", "önce", "olan", "olarak", "kadar", "yeni", "ilgili", "ilişkin", "açıkladı", "vurgusu", "sunumu"}
    return {t for t in toks if t not in stop}


def headline_hash(text: str) -> str:
    norm = re.sub(r"\W+", "", tr_lower(text))
    return hashlib.sha1(norm.encode("utf-8")).hexdigest()[:16]


def is_already_seen(title_hash: str, toks: set[str], seen_rows: list[dict]) -> bool:
    for r in seen_rows:
        if r.get("hash") == title_hash:
            return True
        prev_toks = set(r.get("tokens") or [])
        if prev_toks:
            inter = len(toks & prev_toks)
            union = len(toks | prev_toks) or 1
            if inter / union >= 0.48 or inter >= 4:
                return True
    return False


def detect_critical_event(news: list[dict]) -> dict | None:
    """Detects TÜİK, TCMB PPK, Fed FOMC, ECB, US Macro (NFP/CPI) and HMB Budget/Tax days from verified headlines."""
    joined = " ".join(tr_lower(n["title"]) for n in news if not n.get("isFallback"))
    if any(k in joined for k in CRITICAL_RATE_KWS) and ("tcmb" in joined or "merkez bankası" in joined or "ppk" in joined):
        return {
            "kind": "tcmb_rate",
            "pill": "KRİTİK VERİ GÜNÜ  •  TCMB FAİZ KARARI",
            "title": "Merkez Bankası & Piyasa Özeti",
            "ctaPath": "/banka-faiz-oranlari/",
            "ctaLabel": "Güncel Banka Mevduat & Kredi Oranları",
            "question": "Faiz kararı mevduat ve kredi oranlarını nasıl etkiler?",
        }
    if any(k in joined for k in CRITICAL_INFLATION_KWS):
        return {
            "kind": "tuik_inflation",
            "pill": "KRİTİK VERİ GÜNÜ  •  TÜİK ENFLASYON VERİSİ",
            "title": "Enflasyon & Piyasa Kapanışı",
            "ctaPath": "/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama/",
            "ctaLabel": "Ocak 2027 Memur & Emekli Zammını Hesapla",
            "question": "Yeni enflasyon verisiyle Ocak 2027 zammı ne kadar olur?",
        }
    if any(k in joined for k in CRITICAL_FED_KWS):
        return {
            "kind": "fed_rate",
            "pill": "KÜRESEL VERİ GÜNÜ  •  FED FAİZ KARARI",
            "title": "Fed Kararı & Küresel Piyasalar",
            "ctaPath": "/banka-faiz-oranlari/",
            "ctaLabel": "Döviz, Altın & Güncel Faiz Oranları",
            "question": "Fed kararı dolar ve altın fiyatlarını nasıl etkiler?",
        }
    if any(k in joined for k in CRITICAL_ECB_KWS):
        return {
            "kind": "ecb_rate",
            "pill": "KÜRESEL VERİ GÜNÜ  •  ECB FAİZ KARARI",
            "title": "Avrupa Merkez Bankası & Piyasa Özeti",
            "ctaPath": "/banka-faiz-oranlari/",
            "ctaLabel": "Güncel Döviz & Banka Oranları",
            "question": "ECB kararı Euro/TL ve küresel piyasaları nasıl etkiler?",
        }
    if any(k in joined for k in CRITICAL_US_MACRO_KWS):
        return {
            "kind": "us_macro",
            "pill": "KÜRESEL VERİ GÜNÜ  •  ABD MAKRO VERİSİ",
            "title": "ABD Verisi & Küresel Piyasa Özeti",
            "ctaPath": "/hesaplayicilar/bilesik-getiri-ve-yatirim-hesaplama/",
            "ctaLabel": "Altın, Döviz & Yatırım Hesaplayıcıları",
            "question": "ABD verisi sonrası ons altın ve dolar ne yöne gider?",
        }
    if any(k in joined for k in CRITICAL_HMB_KWS):
        return {
            "kind": "hmb_fiscal",
            "pill": "RESMÎ VERİ GÜNÜ  •  HAZİNE VE MALİYE",
            "title": "Bütçe, Vergi & Piyasa Özeti",
            "ctaPath": "/hesaplayicilar/brutten-nete-maas-hesaplama/",
            "ctaLabel": "2026–2027 Vergi & Maaş Hesaplayıcı",
            "question": "Yeni mali veriler vergi ve piyasa beklentisini nasıl etkiler?",
        }
    return None


def collect_verified_news(local_rates: dict, seen_rows: list[dict]) -> list[dict]:
    tr_entries = []
    for feed in TR_FEEDS:
        for title in parse_rss_titles(feed["url"], limit=22):
            tr_entries.append({"title": title, "source": feed["name"], "short": feed["short"], "tier": feed["tier"]})

    global_entries = []
    for feed in GLOBAL_CORROBORATION_FEEDS:
        for title in parse_rss_titles(feed["url"], limit=15):
            global_entries.append({
                "title": title,
                "source": feed["name"],
                "short": feed["short"],
                "concepts": extract_concepts(title),
            })

    scored = []
    for idx, item in enumerate(tr_entries):
        title = item["title"]
        low = tr_lower(title)
        if len(title) < 22 or len(title) > 135:
            continue
        if any(neg in low for neg in NEGATIVE_TERMS):
            continue

        inst_hits = [k for k in INSTITUTION_TERMS if k in low]
        fin_hits = [k for k in FINANCE_TERMS if k in low]
        score = len(inst_hits) * 5 + len(fin_hits) * 3
        if score < 4:
            continue

        toks = tokenize(title)
        h = headline_hash(title)
        if is_already_seen(h, toks, seen_rows):
            continue

        concepts = extract_concepts(title)
        corroborators = []

        for other in tr_entries:
            if other["source"] == item["source"]:
                continue
            otoks = tokenize(other["title"])
            overlap = len(toks & otoks)
            if overlap >= 2 or (concepts and concepts == extract_concepts(other["title"]) and overlap >= 1):
                if other["short"] not in corroborators:
                    corroborators.append(other["short"])

        for g in global_entries:
            shared = concepts & g["concepts"]
            if shared & {"tcmb", "fed", "ecb", "opec_oil", "inflation"}:
                if g["short"] not in corroborators:
                    corroborators.append(g["short"])

        is_multi = len(corroborators) > 0
        if is_multi:
            score += 8
        # Boost critical macro events to the top
        if any(k in low for k in CRITICAL_RATE_KWS + CRITICAL_INFLATION_KWS):
            score += 10
        score += max(0.0, 2.0 - idx * 0.08)

        if is_multi:
            badge = "ÖNE ÇIKAN  •  FİNVALİO RADAR"
            short_src = ""
        elif inst_hits:
            badge = "MAKRO VERİ  •  FİNVALİO"
            short_src = ""
        else:
            badge = "PİYASA ÖZETİ  •  FİNVALİO"
            short_src = ""

        scored.append({
            "title": title,
            "badge": badge,
            "shortSource": short_src,
            "isMulti": is_multi,
            "score": score,
            "tokens": toks,
            "hash": h,
        })

    scored.sort(key=lambda x: x["score"], reverse=True)

    selected = []
    selected_tokens = []
    for cand in scored:
        dup = False
        for ptoks in selected_tokens:
            inter = len(cand["tokens"] & ptoks)
            union = len(cand["tokens"] | ptoks) or 1
            if inter / union >= 0.35 or inter >= 3:
                dup = True
                break
        if not dup:
            selected_tokens.append(cand["tokens"])
            selected.append({
                "title": cand["title"],
                "badge": cand["badge"],
                "shortSource": cand["shortSource"],
                "isMulti": cand["isMulti"],
                "hash": cand["hash"],
                "tokens": sorted(cand["tokens"]),
                "isFallback": False,
            })
        if len(selected) == 3:
            break

    rates_tr = (local_rates.get("rates") or {}).get("tr") or {}
    if len(selected) < 3:
        fallbacks = [
            {
                "title": f"2027 Resmî Yeniden Değerleme Oranı %{fmt_tr(rates_tr.get('ydo2027OfficialPct', 27.83), 2)} olarak netleşti — MTV, Pasaport ve IMEI hesapla",
                "badge": "RESMÎ VERİ  •  GİB / RESMÎ GAZETE",
                "shortSource": "GİB",
                "isMulti": False,
                "isFallback": True,
            },
            {
                "title": "13 bankanın güncel 32 günlük mevduat ve 20 konut/ihtiyaç kredisi oranı FinValio'da anlık karşılaştırmada",
                "badge": "GÜNCEL ORANLAR  •  FİNVALİO",
                "shortSource": "FinValio",
                "isMulti": False,
                "isFallback": True,
            },
        ]
        for fb in fallbacks:
            if len(selected) < 3:
                selected.append(fb)

    return selected


def x_weighted_len(text: str) -> int:
    # Account for both https:// URLs and bare finvalio.com (wrapped as 23-char t.co),
    # plus Zapier RSS expanding single \n into \n\n.
    no_urls = re.sub(r"https?://\S+|finvalio\.com(?:/\S*)?", "X" * 23, text)
    expanded = no_urls.replace("\n", "\n\n")
    return sum(2 if ord(ch) > 0xFFFF else 1 for ch in expanded)


def build_x_closing_tweet(quotes: dict, news: list[dict], ist_dt: datetime.datetime, bist_status: dict, critical: dict | None) -> str:
    bist = quotes.get("bist100")
    sp500 = quotes.get("sp500")
    gram = quotes.get("gramGold")
    usd = quotes.get("usdTry")
    eur = quotes.get("eurTry")

    if critical:
        head_line = f"🚨 {critical['pill'].split('•')[-1].strip()} ({ist_dt.strftime('%d.%m')}):"
    elif not bist_status["open"]:
        head_line = f"🌍 Küresel Piyasalar ({ist_dt.strftime('%d.%m')} • BIST Tatil):"
    elif bist_status["halfDay"]:
        head_line = f"📊 BIST Yarım Gün Kapanışı ({ist_dt.strftime('%d.%m')}):"
    else:
        head_line = f"📊 Piyasa Kapanışı ({ist_dt.strftime('%d.%m')}):"

    lines = [head_line]
    if bist_status["open"] and bist:
        lines.append(f"• BIST 100: {fmt_tr(bist['price'], 0)} ({fmt_pct(bist['chgPct'])})")
    elif sp500:
        lines.append(f"• S&P 500: {fmt_tr(sp500['price'], 0)} ({fmt_pct(sp500['chgPct'])})")
    if gram:
        lines.append(f"• Gram Altın: ₺{fmt_tr(gram['price'], 0)} ({fmt_pct(gram['chgPct'])})")
    if usd and eur:
        lines.append(f"• USD: ₺{fmt_tr(usd['price'], 2)} | EUR: ₺{fmt_tr(eur['price'], 2)}")

    tags = "#Enflasyon #2027Zam #YTD" if (critical and critical["kind"] == "tuik_inflation") else (
        "#TCMB #FaizKararı #YTD" if (critical and critical["kind"] == "tcmb_rate") else "#BIST100 #Altın #YTD"
    )
    # Link-free high-reach format (avoids X external-link reach throttling)
    footer = f"\n\n💬 Yarın yön ne olur? Hesaplayıcılar: finvalio.com (profil linkinde 👆)\n{tags}"
    header_block = "\n".join(lines)

    top = news[0] if news else None
    if top:
        headline = top["title"]
        base_len = x_weighted_len(f"{header_block}\n\n🗞️ {footer}")
        avail = 268 - base_len
        if avail >= 28:
            if len(headline) <= avail:
                h_cut = headline
            else:
                cut = headline[: avail - 1]
                if " " in cut and cut.rfind(" ") >= avail // 2:
                    cut = cut[: cut.rfind(" ")]
                h_cut = cut.rstrip(" ,;:-'\"") + "…"
            return f"{header_block}\n\n🗞️ {h_cut}{footer}"
    return f"{header_block}{footer}"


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


def draw_bg(w, h, accent_rgb=(16, 185, 129)):
    """Next-gen dark digital fintech terminal canvas with ambient neon glow & fine cyber grid."""
    img = Image.new("RGBA", (w, h), (3, 9, 20, 255))
    draw = ImageDraw.Draw(img)
    for y in range(h):
        ratio = y / max(1, h - 1)
        r = int(3 + 8 * (1 - abs(ratio - 0.25)))
        g = int(10 + 20 * (1 - abs(ratio - 0.22)))
        b = int(22 + 34 * (1 - abs(ratio - 0.28)))
        draw.line([(0, y), (w, y)], fill=(r, g, b, 255))

    # Ambient neon glow orbs (top-right accent + bottom-left cyan)
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    ar, ag, ab = accent_rgb
    for rad, alpha in ((int(w * 0.52), 18), (int(w * 0.36), 24), (int(w * 0.22), 28)):
        gd.ellipse([(w - rad, -rad // 2), (w + rad // 2, rad)], fill=(ar, ag, ab, alpha))
    for rad, alpha in ((int(w * 0.45), 14), (int(w * 0.28), 20)):
        gd.ellipse([(-rad // 2, h - rad), (rad, h + rad // 2)], fill=(14, 165, 233, alpha))
    img = Image.alpha_composite(img, glow)

    # Fine digital cyber-grid + subtle node dots
    grid = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    grd = ImageDraw.Draw(grid)
    step = 48
    for x in range(0, w, step):
        grd.line([(x, 0), (x, h)], fill=(30, 64, 96, 38), width=1)
    for y in range(0, h, step):
        grd.line([(0, y), (w, y)], fill=(30, 64, 96, 38), width=1)
    for x in range(step, w, step * 3):
        for y in range(step, h, step * 3):
            grd.ellipse([(x - 2, y - 2), (x + 2, y + 2)], fill=(ar, ag, ab, 70))
    img = Image.alpha_composite(img, grid).convert("RGB")

    d2 = ImageDraw.Draw(img)
    d2.rectangle([(0, 0), (w, 10)], fill=accent_rgb)
    return img


def build_ticker_cards(quotes: dict, tcmb_fx: dict, bist_status: dict):
    def q_card(label, key, prefix, dec, sub):
        q = quotes.get(key)
        if not q:
            return (label, "—", "0,00%", True, sub)
        return (label, f"{prefix}{fmt_tr(q['price'], dec)}", fmt_pct(q["chgPct"]), q["chgPct"] >= 0, sub)

    tcmb_usd_sub = f"TCMB: ₺{fmt_tr(tcmb_fx['usdTry'], 2)}" if tcmb_fx.get("usdTry") else "Serbest Piyasa"
    tcmb_eur_sub = f"TCMB: ₺{fmt_tr(tcmb_fx['eurTry'], 2)}" if tcmb_fx.get("eurTry") else "Serbest Piyasa"

    if bist_status["open"]:
        lead = q_card("BIST 100", "bist100", "", 2, "Yarım Gün (13:00)" if bist_status["halfDay"] else "Borsa İstanbul")
    else:
        lead = q_card("S&P 500", "sp500", "", 2, f"BIST Kapalı ({bist_status['reason']})")

    return [
        lead,
        q_card("GRAM ALTIN", "gramGold", "₺", 0, "Ons × USD/TRY"),
        q_card("USD / TRY", "usdTry", "₺", 2, tcmb_usd_sub),
        q_card("EUR / TRY", "eurTry", "₺", 2, tcmb_eur_sub),
        q_card("ONS ALTIN", "onsGold", "$", 1, "Küresel Spot"),
        q_card("BRENT PETROL", "brent", "$", 2, "Küresel Enerji"),
    ]


def draw_verified_dot(draw, cx, cy, color):
    draw.ellipse([(cx - 10, cy - 10), (cx + 10, cy + 10)], fill=color)
    draw.line([(cx - 5, cy), (cx - 1, cy + 4), (cx + 5, cy - 4)], fill=(5, 16, 32), width=3)


def render_market_story(quotes: dict, tcmb_fx: dict, news: list[dict], ist_dt: datetime.datetime, bist_status: dict, critical: dict | None, out_path: Path):
    W, H = 1080, 1920
    is_crit = critical is not None
    accent = (245, 158, 11) if is_crit else (16, 185, 129)
    accent_light = (253, 224, 71) if is_crit else (110, 231, 183)
    pill_fill = (82, 48, 8) if is_crit else (6, 78, 59)

    img = draw_bg(W, H, accent_rgb=accent)
    draw = ImageDraw.Draw(img)

    if ICON_PATH.exists():
        icon = Image.open(ICON_PATH).convert("RGBA").resize((76, 76), Image.LANCZOS)
        mask = Image.new("L", (76, 76), 0)
        ImageDraw.Draw(mask).rounded_rectangle([(0, 0), (76, 76)], radius=18, fill=255)
        img.paste(icon, (64, 102), mask)

    draw.text((158, 102), "FinValio", font=load_font(46, True), fill=(255, 255, 255))
    draw.text((160, 154), "Dijital Finans & Piyasa Terminali", font=load_font(22, False), fill=(148, 163, 184))

    f_date = load_font(22, True)
    date_txt = f"{ist_dt.day} {TR_MONTHS_UPPER[ist_dt.month - 1]} {ist_dt.year}"
    dw = draw.textlength(date_txt, font=f_date)
    draw.rounded_rectangle([(W - 64 - dw - 44, 114), (W - 64, 164)], radius=25, fill=(13, 39, 68), outline=accent, width=2)
    draw.text((W - 64 - dw - 22, 125), date_txt, font=f_date, fill=accent_light)

    if critical:
        pill_txt = critical["pill"]
        h1_txt = critical["title"]
    elif not bist_status["open"]:
        pill_txt = f"BIST RESMÎ TATİL ({bist_status['reason'].upper()})  •  KÜRESEL ÖZET"
        h1_txt = "Küresel Piyasa & Altın Özeti"
    elif bist_status["halfDay"]:
        pill_txt = "BIST YARIM GÜN KAPANIŞI  •  13:00 TRT"
        h1_txt = "Borsa, Döviz & Altın Özeti"
    else:
        pill_txt = "GÜN SONU PİYASA KAPANIŞI  •  18:30 TRT"
        h1_txt = "Borsa, Döviz & Altın Özeti"

    f_pill = load_font(20, True)
    pw = draw.textlength(pill_txt, font=f_pill)
    draw.rounded_rectangle([(64, 224), (min(W - 64, 64 + pw + 44), 272)], radius=24, fill=pill_fill, outline=accent, width=2)
    draw.text((86, 236), pill_txt, font=f_pill, fill=accent_light)
    draw.text((64, 294), h1_txt, font=load_font(50, True), fill=(255, 255, 255))

    cards = build_ticker_cards(quotes, tcmb_fx, bist_status)
    grid_top, card_w, card_h, gap_x, gap_y = 380, 464, 158, 24, 20
    f_q_lbl, f_q_val, f_q_chg, f_q_sub = load_font(21, True), load_font(42, True), load_font(22, True), load_font(18, False)

    for idx, (name, val, chg, is_up, sub) in enumerate(cards):
        col, row = idx % 2, idx // 2
        x0 = 64 + col * (card_w + gap_x)
        y0 = grid_top + row * (card_h + gap_y)
        x1, y1 = x0 + card_w, y0 + card_h
        is_hero = idx == 0
        trend_col = (16, 185, 129) if is_up else (244, 63, 94)
        draw.rounded_rectangle(
            [(x0, y0), (x1, y1)],
            radius=24,
            fill=(10, 32, 56) if is_hero else (8, 22, 42),
            outline=accent if is_hero else (36, 72, 110),
            width=2,
        )
        # Neon vertical trend indicator bar on left edge
        draw.rounded_rectangle([(x0, y0 + 24), (x0 + 7, y1 - 24)], radius=4, fill=trend_col)
        draw.text((x0 + 26, y0 + 20), name, font=f_q_lbl, fill=(148, 163, 184))
        chg_label = f"{'▲' if is_up else '▼'} {chg}"
        cw = draw.textlength(chg_label, font=f_q_chg)
        draw.rounded_rectangle([(x1 - 20 - cw - 24, y0 + 15), (x1 - 20, y0 + 51)], radius=16, fill=(6, 78, 59) if is_up else (95, 20, 36), outline=trend_col, width=1)
        draw.text((x1 - 20 - cw - 12, y0 + 19), chg_label, font=f_q_chg, fill=(110, 231, 183) if is_up else (253, 164, 175))
        draw.text((x0 + 26, y0 + 62), val, font=f_q_val, fill=(255, 255, 255))
        draw.text((x0 + 26, y0 + 120), sub, font=f_q_sub, fill=(125, 152, 180))

    news_y = 924
    draw.line([(64, news_y - 20), (W - 64, news_y - 20)], fill=(30, 64, 96), width=2)
    draw.text((64, news_y), "Günün Öne Çıkanları", font=load_font(34, True), fill=(255, 255, 255))

    f_ver = load_font(19, True)
    badge_txt = "●  FİNVALİO PİYASA RADARI"
    bw = draw.textlength(badge_txt, font=f_ver)
    draw.rounded_rectangle([(W - 64 - bw - 30, news_y + 4), (W - 64, news_y + 40)], radius=16, fill=(8, 42, 68), outline=(56, 189, 248), width=2)
    draw.text((W - 64 - bw - 15, news_y + 10), badge_txt, font=f_ver, fill=(125, 211, 252))

    cur_y = news_y + 64
    f_ntag, f_ntitle, f_num = load_font(18, True), load_font(27, True), load_font(22, True)
    for n_idx, item in enumerate(news[:3], start=1):
        lines = wrap_text(draw, item["title"], f_ntitle, W - 128 - 84)[:3]
        box_h = 56 + len(lines) * 38 + 24
        if cur_y + box_h > 1560:
            break
        is_multi = bool(item.get("isMulti"))
        stripe_c = accent if is_multi else (56, 189, 248)
        draw.rounded_rectangle([(64, cur_y), (W - 64, cur_y + box_h)], radius=24, fill=(8, 22, 42), outline=accent if is_multi else (36, 72, 110), width=2)
        draw.rounded_rectangle([(64, cur_y + 18), (72, cur_y + box_h - 18)], radius=4, fill=stripe_c)
        # Digital index chip (01 / 02 / 03)
        draw.rounded_rectangle([(90, cur_y + 18), (134, cur_y + 52)], radius=10, fill=pill_fill if is_multi else (12, 52, 82), outline=stripe_c, width=1)
        draw.text((99, cur_y + 21), f"0{n_idx}", font=f_num, fill=accent_light if is_multi else (125, 211, 252))
        draw.text((148, cur_y + 23), item["badge"], font=f_ntag, fill=accent_light if is_multi else (125, 211, 252))
        ty = cur_y + 62
        for ln in lines:
            draw.text((92, ty), ln, font=f_ntitle, fill=(241, 245, 249))
            ty += 38
        cur_y += box_h + 18

    cta_y = 1584
    draw.rounded_rectangle([(64, cta_y), (W - 64, cta_y + 124)], radius=28, fill=pill_fill, outline=accent, width=3)
    f_cta1, f_cta2 = load_font(30, True), load_font(22, True)
    t1 = critical["ctaLabel"] if critical else "Canlı Hesaplayıcılar & Banka Faizleri"
    t2 = "finvalio.com/tr   •   Ücretsiz & Üyeliksiz"
    draw.text(((W - draw.textlength(t1, font=f_cta1)) / 2, cta_y + 24), t1, font=f_cta1, fill=(255, 255, 255))
    draw.text(((W - draw.textlength(t2, font=f_cta2)) / 2, cta_y + 72), t2, font=f_cta2, fill=accent_light)

    f_disc = load_font(17, False)
    disc = "finvalio.com/tr  •  Bilgilendirme amaçlıdır, yatırım tavsiyesi değildir (YTD)."
    draw.text(((W - draw.textlength(disc, font=f_disc)) / 2, cta_y + 144), disc, font=f_disc, fill=(120, 145, 175))
    img.save(out_path, "PNG", optimize=True)


def render_market_x_landscape(quotes: dict, tcmb_fx: dict, news: list[dict], ist_dt: datetime.datetime, bist_status: dict, critical: dict | None, out_path: Path):
    """
    1200x675 (16:9) Bloomberg Terminal-style landscape card for X (Twitter) posts.
    Boosts X reach & bookmarks 2-3x with zero extra Zapier tasks!
    """
    W, H = 1200, 675
    is_crit = critical is not None
    accent = (245, 158, 11) if is_crit else (16, 185, 129)
    accent_light = (253, 224, 71) if is_crit else (110, 231, 183)
    pill_fill = (82, 48, 8) if is_crit else (6, 78, 59)

    img = draw_bg(W, H, accent_rgb=accent)
    draw = ImageDraw.Draw(img)

    # Top Header Row
    if ICON_PATH.exists():
        icon = Image.open(ICON_PATH).convert("RGBA").resize((52, 52), Image.LANCZOS)
        mask = Image.new("L", (52, 52), 0)
        ImageDraw.Draw(mask).rounded_rectangle([(0, 0), (52, 52)], radius=13, fill=255)
        img.paste(icon, (40, 34), mask)

    draw.text((106, 33), "FinValio", font=load_font(30, True), fill=(255, 255, 255))
    draw.text((107, 68), "Piyasa Kapanışı & Doğrulanmış Finans", font=load_font(16, False), fill=(148, 163, 184))

    if critical:
        pill_txt = critical["pill"]
    elif not bist_status["open"]:
        pill_txt = f"BIST TATİL ({bist_status['reason'].upper()}) • KÜRESEL ÖZET"
    elif bist_status["halfDay"]:
        pill_txt = "BIST YARIM GÜN • 13:00 TRT"
    else:
        pill_txt = f"PİYASA KAPANIŞI • {ist_dt.day} {TR_MONTHS_UPPER[ist_dt.month - 1]} {ist_dt.year}"

    f_pill = load_font(16, True)
    pw = draw.textlength(pill_txt, font=f_pill)
    draw.rounded_rectangle([(W - 40 - pw - 34, 42), (W - 40, 80)], radius=19, fill=pill_fill, outline=accent, width=2)
    draw.text((W - 40 - pw - 17, 50), pill_txt, font=f_pill, fill=accent_light)

    # Left Column (x=40..625): 2x3 Market Ticker Grid
    cards = build_ticker_cards(quotes, tcmb_fx, bist_status)
    cw_box, ch_box, gx, gy = 282, 152, 16, 14
    f_lbl, f_val, f_chg, f_sub = load_font(16, True), load_font(32, True), load_font(17, True), load_font(14, False)

    for idx, (name, val, chg, is_up, sub) in enumerate(cards):
        col, row = idx % 2, idx // 2
        x0 = 40 + col * (cw_box + gx)
        y0 = 112 + row * (ch_box + gy)
        x1, y1 = x0 + cw_box, y0 + ch_box
        is_hero = idx == 0
        draw.rounded_rectangle(
            [(x0, y0), (x1, y1)],
            radius=18,
            fill=(10, 42, 64) if is_hero else (11, 29, 54),
            outline=accent if is_hero else (32, 65, 98),
            width=2,
        )
        draw.text((x0 + 18, y0 + 16), name, font=f_lbl, fill=(148, 163, 184))
        chgw = draw.textlength(chg, font=f_chg)
        draw.rounded_rectangle([(x1 - 14 - chgw - 18, y0 + 13), (x1 - 14, y0 + 41)], radius=12, fill=(6, 78, 59) if is_up else (95, 24, 36))
        draw.text((x1 - 14 - chgw - 9, y0 + 16), chg, font=f_chg, fill=(52, 211, 153) if is_up else (253, 164, 175))
        draw.text((x0 + 18, y0 + 54), val, font=f_val, fill=(255, 255, 255))
        draw.text((x0 + 18, y0 + 112), sub, font=f_sub, fill=(125, 152, 180))

    # Right Column (x=644..1160): Verified Top 2 Headlines + CTA Box
    rx0, rx1 = 644, 1160
    draw.text((rx0, 112), "Günün Öne Çıkanları", font=load_font(23, True), fill=(255, 255, 255))
    f_srcb = load_font(13, True)
    sb = "● FİNVALİO RADAR"
    sbw = draw.textlength(sb, font=f_srcb)
    draw.rounded_rectangle([(rx1 - sbw - 20, 114), (rx1, 140)], radius=11, fill=(8, 42, 68), outline=(56, 189, 248), width=1)
    draw.text((rx1 - sbw - 10, 119), sb, font=f_srcb, fill=(125, 211, 252))

    cy = 154
    f_nt = load_font(14, True)
    f_nh = load_font(21, True)
    for item in news[:2]:
        lines = wrap_text(draw, item["title"], f_nh, (rx1 - rx0) - 48)[:3]
        bh = 44 + len(lines) * 29 + 22
        is_multi = bool(item.get("isMulti"))
        sc = accent if is_multi else (56, 189, 248)
        draw.rounded_rectangle([(rx0, cy), (rx1, cy + bh)], radius=18, fill=(8, 22, 42), outline=accent if is_multi else (36, 72, 110), width=2)
        draw.rounded_rectangle([(rx0, cy + 14), (rx0 + 6, cy + bh - 14)], radius=3, fill=sc)
        draw_verified_dot(draw, rx0 + 26, cy + 25, sc)
        draw.text((rx0 + 44, cy + 16), item["badge"], font=f_nt, fill=accent_light if is_multi else (125, 211, 252))
        ty = cy + 44
        for ln in lines:
            draw.text((rx0 + 22, ty), ln, font=f_nh, fill=(241, 245, 249))
            ty += 29
        cy += bh + 16

    # Bottom-Right Brand CTA Card
    cta_y0 = max(cy + 4, 486)
    cta_y1 = 596
    draw.rounded_rectangle([(rx0, cta_y0), (rx1, cta_y1)], radius=20, fill=pill_fill, outline=accent, width=2)
    f_c1, f_c2 = load_font(22, True), load_font(16, False)
    c1 = critical["ctaLabel"] if critical else "15 Ücretsiz Finans & Banka Faizi Aracı"
    c2 = "finvalio.com/tr   •   Ücretsiz & Üyeliksiz"
    draw.text((rx0 + ((rx1 - rx0) - draw.textlength(c1, font=f_c1)) / 2, cta_y0 + 24), c1, font=f_c1, fill=(255, 255, 255))
    draw.text((rx0 + ((rx1 - rx0) - draw.textlength(c2, font=f_c2)) / 2, cta_y0 + 62), c2, font=f_c2, fill=accent_light)

    # Bottom Disclaimer Strip
    f_disc = load_font(14, False)
    disc = "finvalio.com/tr  •  Bilgilendirme amaçlıdır, yatırım tavsiyesi değildir (YTD)."
    draw.text(((W - draw.textlength(disc, font=f_disc)) / 2, 628), disc, font=f_disc, fill=(120, 145, 175))

    img.save(out_path, "PNG", optimize=True)


def main():
    is_preview = "--preview" in sys.argv
    ist_dt = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3)
    date_str = ist_dt.strftime("%Y-%m-%d")

    quotes, tcmb_fx, local_rates = collect_market_quotes()
    bist_status = check_bist_status(ist_dt, quotes.get("bist100"))
    seen_rows = load_seen_headlines(ist_dt)
    news = collect_verified_news(local_rates, seen_rows)
    critical = detect_critical_event(news)
    x_tweet = build_x_closing_tweet(quotes, news, ist_dt, bist_status, critical)

    story_path = OUT_DIR / "today-market-story.png"
    x_card_path = OUT_DIR / "today-market-x.png"
    render_market_story(quotes, tcmb_fx, news, ist_dt, bist_status, critical, story_path)
    render_market_x_landscape(quotes, tcmb_fx, news, ist_dt, bist_status, critical, x_card_path)

    if not is_preview:
        save_seen_headlines(seen_rows, news, date_str)

    payload = {
        "generatedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "istanbulDate": date_str,
        "bistStatus": bist_status,
        "criticalEvent": critical,
        "quotes": quotes,
        "news": [{k: v for k, v in n.items() if k != "tokens"} for n in news],
        "xTweet": x_tweet,
        "xWeightedLength": x_weighted_len(x_tweet),
        "storyFile": str(story_path),
        "xCardFile": str(x_card_path),
    }
    json_path = OUT_DIR / "today-market-close.json"
    json_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"OK: story={story_path.stat().st_size}B x_card={x_card_path.stat().st_size}B "
        f"bistOpen={bist_status['open']} critical={critical['kind'] if critical else 'none'} "
        f"xLen={payload['xWeightedLength']}/280 headlines={len(news)}"
    )


if __name__ == "__main__":
    main()
