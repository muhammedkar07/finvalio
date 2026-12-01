#!/usr/bin/env python3
"""
FinValio Daily 08:00 TRT Turkish Bank Rates Auto-Updater (Oracle Cloud VM)

Fetches live public Turkish deposit (32-day), housing loan (120m), and personal loan (12m)
benchmark rates from Hesapkurdu comparison pages, validates sanity bounds, preserves
canonical bank metadata/colors/official URLs, and atomically updates
/opt/finvalio-api/data/bank-rates-cache.json so Web (finvalio.com), Mobile App,
and Social Media Bot all stay fresh every morning at 08:00 TRT ($0/month).

Usage:
  python3 update-bank-rates.py
  python3 update-bank-rates.py --dry-run
"""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import sys
import urllib.request

DATA_DIR = os.environ.get("FINVALIO_DATA_DIR", "/opt/finvalio-api/data")
CACHE_FILE = os.path.join(DATA_DIR, "bank-rates-cache.json")
API_BASE = os.environ.get("FINVALIO_LOCAL_API", "http://127.0.0.1:4000")

URLS = {
    "deposits": "https://www.hesapkurdu.com/mevduat-karsilastirma/32-gun-100000-tl",
    "housing": "https://www.hesapkurdu.com/konut-kredisi/120-ay-1000000-tl",
    "personal": "https://www.hesapkurdu.com/ihtiyac-kredisi/12-ay-100000-tl",
}

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "tr-TR,tr;q=0.9,en-US;q=0.8",
}

# Canonical bank metadata (normalized lowercase key -> display name, slug, color, official URL, is_participation)
BANK_META = {
    "hadi bank": ("Hadi Bank", "hadi", "#059669", "https://www.tombank.com.tr", True),
    "ziraat dinamik": ("Ziraat Dinamik", "ziraat-dinamik", "#B91C1C", "https://www.ziraatdinamik.com.tr", False),
    "anadolubank": ("Anadolubank", "anadolubank", "#0284C7", "https://www.anadolubank.com.tr", False),
    "fibabanka": ("Fibabanka", "fibabanka", "#2563EB", "https://www.fibabanka.com.tr", False),
    "türkiye finans katılım bankası": ("Türkiye Finans", "turkiyefinans", "#0D9488", "https://www.turkiyefinans.com.tr", True),
    "türkiye finans": ("Türkiye Finans", "turkiyefinans", "#0D9488", "https://www.turkiyefinans.com.tr", True),
    "ing": ("ING", "ing", "#EA580C", "https://www.ing.com.tr", False),
    "alternatif bank": ("Alternatif Bank", "alternatif", "#7C3AED", "https://www.alternatifbank.com.tr", False),
    "odeabank": ("Odeabank", "odea", "#0EA5E9", "https://www.odeabank.com.tr", False),
    "qnb": ("QNB", "qnb", "#4F46E5", "https://www.qnb.com.tr", False),
    "denizbank": ("DenizBank", "denizbank", "#1D4ED8", "https://www.denizbank.com", False),
    "garanti bbva": ("Garanti BBVA", "garanti", "#15803D", "https://www.garantibbva.com.tr", False),
    "akbank": ("Akbank", "akbank", "#DC2626", "https://www.akbank.com", False),
    "yapı kredi": ("Yapı Kredi", "yapikredi", "#1E40AF", "https://www.yapikredi.com.tr", False),
    "iş bankası": ("İş Bankası", "isbank", "#1E3A8A", "https://www.isbank.com.tr", False),
    "on dijital": ("ON Dijital", "on", "#059669", "https://www.on.com.tr", False),
    "cepteteb": ("CEPTETEB", "cepteteb", "#16A34A", "https://www.cepteteb.com.tr", False),
    "teb": ("TEB", "teb", "#16A34A", "https://www.teb.com.tr", False),
    "ziraat bankası": ("Ziraat Bankası", "ziraat", "#B91C1C", "https://www.ziraatbank.com.tr", False),
    "ziraat katılım": ("Ziraat Katılım", "ziraatkatilim", "#991B1B", "https://www.ziraatkatilim.com.tr", True),
    "halkbank": ("Halkbank", "halkbank", "#0369A1", "https://www.halkbank.com.tr", False),
    "vakıfbank": ("VakıfBank", "vakifbank", "#CA8A04", "https://www.vakifbank.com.tr", False),
    "vakıf katılım": ("Vakıf Katılım", "vakifkatilim", "#0284C7", "https://www.vakifkatilim.com.tr", True),
    "kuveyt türk": ("Kuveyt Türk", "kuveytturk", "#059669", "https://www.kuveytturk.com.tr", True),
    "albaraka türk": ("Albaraka Türk", "albaraka", "#EA580C", "https://www.albaraka.com.tr", True),
    "emlak katılım": ("Emlak Katılım", "emlakkatilim", "#0F766E", "https://www.emlakkatilim.com.tr", True),
    "dünya katılım": ("Dünya Katılım", "dunyakatilim", "#0D9488", "https://www.dunyakatilim.com.tr", True),
    "getirfinans": ("GetirFinans", "getirfinans", "#7C3AED", "https://www.getirfinans.com", False),
    "enpara": ("Enpara", "enpara", "#9333EA", "https://www.enpara.com", False),
    "şekerbank": ("Şekerbank", "sekerbank", "#15803D", "https://www.sekerbank.com.tr", False),
    "hsbc": ("HSBC", "hsbc", "#DC2626", "https://www.hsbc.com.tr", False),
    "icbc turkey": ("ICBC Turkey", "icbc", "#B91C1C", "https://www.icbc.com.tr", False),
    "hayat finans": ("Hayat Finans", "hayatfinans", "#0891B2", "https://www.hayatfinans.com.tr", True),
    "aktif bank": ("Aktif Bank", "aktifbank", "#2563EB", "https://www.aktifbank.com.tr", False),
    "gspara": ("GSPara", "gspara", "#B91C1C", "https://www.gspara.com.tr", False),
    "fenerpara": ("Fenerpara", "fenerpara", "#1D4ED8", "https://www.fenerpara.com.tr", False),
}


def istanbul_today() -> str:
    return (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=3)).strftime("%Y-%m-%d")


def normalize_bank(raw_name: str):
    key = raw_name.strip().lower()
    if key in BANK_META:
        return BANK_META[key]
    slug = re.sub(r"[^a-z0-9]+", "", key) or "bank"
    is_part = "katılım" in key or "finans" in key
    return (raw_name.strip(), slug, "#334155", "https://www.hesapkurdu.com", is_part)


def fetch_html(url: str) -> str:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read().decode("utf-8", "ignore")


def extract_cards(html: str, card_prefix: str, min_rate: float, max_rate: float) -> list[dict]:
    dom = re.sub(r"<script[\s\S]*?</script>", "", html)
    cards = re.split(r"OfferCard_root__[A-Za-z0-9_-]+", dom)[1:]
    items = []
    for c in cards:
        head = c[:240]
        if card_prefix and card_prefix not in head:
            continue
        if "DOB-product-card-" in head:
            continue
        alt_m = re.search(r'alt="([^"]+)"', c[:2000])
        if not alt_m:
            continue
        txt = re.sub(r"<[^>]+>", " ", c[:5000])
        txt = re.sub(r"\s+", " ", txt).strip()
        rate_m = re.search(
            r"(?:Faiz Oranı|Kâr Payı(?: Oranı)?)\s*%\s*([0-9]+(?:[,.][0-9]+)?)",
            txt,
        )
        if not rate_m:
            continue
        rate = float(rate_m.group(1).replace(",", "."))
        if not (min_rate <= rate <= max_rate):
            continue

        # Clean product title from card text
        prod = ""
        title_m = re.search(
            r'>\s*(?:Sponsor Banka\s+)?(?:Yeni Müşterilere Özel\s+)?([^<]{3,60}?)<',
            c[:2400],
        )
        # Prefer structured text before "Faiz Oranı" / "Kâr Payı" / "Mevduat"
        before_rate = txt.split("Faiz Oranı")[0].split("Kâr Payı")[0]
        before_rate = re.sub(r'^"[^>]*>\s*', "", before_rate)
        before_rate = re.sub(r"\b(Sponsor Banka|Yeni Müşterilere Özel|Kâr payı düştü|Faiz oranı düştü)\b", "", before_rate).strip()
        if "Mevduat" in before_rate:
            prod = before_rate.split("Mevduat")[0].strip()
        else:
            # Hesapkurdu often duplicates title twice ("Konut Kredisi Konut Kredisi")
            words = before_rate.split()
            half = len(words) // 2
            if half > 0 and words[:half] == words[half : 2 * half]:
                prod = " ".join(words[:half])
            else:
                prod = before_rate[:48].strip()
        if not prod or len(prod) < 3:
            prod = title_m.group(1).strip() if title_m else "Standart Ürün"

        is_welcome = "Yeni Müşterilere Özel" in txt or "Hoş Geldin" in txt
        items.append(
            {
                "rawBank": alt_m.group(1).strip(),
                "product": prod[:48],
                "rate": round(rate, 2),
                "isWelcome": is_welcome,
            }
        )
    return items


def build_deposits(raw_items: list[dict], today: str) -> list[dict]:
    best_by_bank = {}
    for item in raw_items:
        bank_name, slug, color, url, is_part = normalize_bank(item["rawBank"])
        prev = best_by_bank.get(slug)
        if prev is None or item["rate"] > prev["ratePct"]:
            dep_type = "participation" if is_part else ("welcome" if item["isWelcome"] else "standard")
            best_by_bank[slug] = {
                "id": slug,
                "bank": bank_name,
                "product": item["product"] or "Vadeli Mevduat",
                "ratePct": item["rate"],
                "type": dep_type,
                "color": color,
                "checkedAt": today,
                "sourceUrl": url,
            }
    return sorted(best_by_bank.values(), key=lambda x: (-x["ratePct"], x["bank"]))[:15]


def build_loans(raw_items: list[dict], suffix: str, default_prod: str, today: str, limit: int = 12) -> list[dict]:
    best_by_bank = {}
    for item in raw_items:
        bank_name, slug, color, url, _ = normalize_bank(item["rawBank"])
        prev = best_by_bank.get(slug)
        if prev is None or item["rate"] < prev["monthlyRatePct"]:
            best_by_bank[slug] = {
                "id": f"{slug}-{suffix}",
                "bank": bank_name,
                "product": item["product"] or default_prod,
                "monthlyRatePct": item["rate"],
                "color": color,
                "checkedAt": today,
                "sourceUrl": url,
            }
    return sorted(best_by_bank.values(), key=lambda x: (x["monthlyRatePct"], x["bank"]))[:limit]


def report_error(message: str):
    try:
        payload = json.dumps(
            {"source": "update-bank-rates", "message": message[:240], "severity": "warn"}
        ).encode("utf-8")
        req = urllib.request.Request(
            f"{API_BASE}/v1/telemetry/error",
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        urllib.request.urlopen(req, timeout=5).read()
    except Exception:
        pass


def main():
    dry_run = "--dry-run" in sys.argv
    today = istanbul_today()

    # Load existing cache to preserve US rates, TCMB policy rate, disclaimers, etc.
    existing_wrapper = {}
    if os.path.exists(CACHE_FILE):
        with open(CACHE_FILE, "r", encoding="utf-8") as f:
            existing_wrapper = json.load(f)
    base = existing_wrapper.get("bankRates") or {}

    try:
        dep_html = fetch_html(URLS["deposits"])
        hou_html = fetch_html(URLS["housing"])
        per_html = fetch_html(URLS["personal"])
    except Exception as exc:
        msg = f"Hesapkurdu fetch failed: {exc}"
        print("[update-bank-rates] ERROR:", msg, file=sys.stderr)
        report_error(msg)
        sys.exit(1)

    deposits = build_deposits(extract_cards(dep_html, "Deposit-product-card-", 10.0, 80.0), today)
    housing = build_loans(extract_cards(hou_html, "MortgageLoan-product-card-", 0.5, 10.0), "konut", "Konut Kredisi", today, 12)
    personal = build_loans(extract_cards(per_html, "PersonalLoan-product-card-", 0.5, 12.0), "ihtiyac", "İhtiyaç Kredisi", today, 12)

    if len(deposits) < 6 or len(housing) < 6 or len(personal) < 6:
        msg = f"Insufficient parsed rates: dep={len(deposits)}, housing={len(housing)}, personal={len(personal)}"
        print("[update-bank-rates] ABORT:", msg, file=sys.stderr)
        report_error(msg)
        sys.exit(1)

    updated = {
        "lastUpdated": today,
        "autoUpdatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "source": "Hesapkurdu / Banka Resmi Ekranları (Otomatik 08:00 TRT)",
        "disclaimerTr": base.get(
            "disclaimerTr",
            "Gösterge niteliğinde bilgilendirme oranlarıdır. Kesin faiz/kâr payı oranları müşteri profili, tutar, vade ve Findeks kredi notuna göre ilgili bankanın resmi ekranında belirlenir.",
        ),
        "disclaimerEn": base.get(
            "disclaimerEn",
            "Indicative benchmark rates for informational comparison only. Final APY or APR depends on credit profile, amount, term, and official lender terms.",
        ),
        "tr": {
            "tcmbPolicyRatePct": base.get("tr", {}).get("tcmbPolicyRatePct", 36.0),
            "nextPpkDate": base.get("tr", {}).get("nextPpkDate", "2026-12-10"),
            "defaultDepositStopajPct": base.get("tr", {}).get("defaultDepositStopajPct", 17.5),
            "deposits32Day": deposits,
            "housingLoans": housing,
            "personalLoans": personal,
        },
        "us": base.get("us", {}),
    }

    print(
        f"[update-bank-rates] Parsed OK ({today}): "
        f"deposits={len(deposits)} (top: {deposits[0]['bank']} %{deposits[0]['ratePct']}), "
        f"housing={len(housing)} (low: {housing[0]['bank']} %{housing[0]['monthlyRatePct']}), "
        f"personal={len(personal)} (low: {personal[0]['bank']} %{personal[0]['monthlyRatePct']})"
    )

    if dry_run:
        print(json.dumps(updated["tr"], ensure_ascii=False, indent=2)[:1600])
        return

    os.makedirs(DATA_DIR, exist_ok=True)
    tmp_file = f"{CACHE_FILE}.tmp.{os.getpid()}"
    wrapper = {
        "bankRates": updated,
        "bankRatesSyncedAt": updated["autoUpdatedAt"],
    }
    with open(tmp_file, "w", encoding="utf-8") as f:
        json.dump(wrapper, f, ensure_ascii=False, indent=2)
    os.replace(tmp_file, CACHE_FILE)
    print(f"[update-bank-rates] Atomically updated {CACHE_FILE}")


if __name__ == "__main__":
    main()
