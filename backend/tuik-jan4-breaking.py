#!/usr/bin/env python3
"""
FinValio 4 Ocak 2027 10:00 TRT — TÜİK Aralık 2026 Enflasyonu & Kesin 2027 Zam
"Son Dakika" 4-Kanallı Otonom Yayın Motoru (Oracle Cloud VM).

Cron (UTC): 59 6 4 1 *  (= 4 Ocak 2027 09:59 TRT)
- 10:00:10 TRT'den itibaren her 20 saniyede bir TÜİK resmi bültenini ve
  Anadolu Ajansı / TRT Haber / BloombergHT ekonomi RSS akışlarını tarar.
- Aralık 2026 TÜFE açıklandığı an (genellikle 10:00:30–10:01:30 TRT):
  * Kesin 6 aylık TÜFE (SSK & Bağ-Kur zammı),
  * Kesin Memur & Memur Emeklisi zammı (%7 eşik enflasyon farkı + %5 toplu sözleşme),
  * Yeni 2027 Kıdem Tazminatı Tavanı ve Ocak 2027 Yasal Kira Artış Tavanını hesaplar.
- 2–3 dakika içinde publish-macro-alert.py'yi tetikleyerek Gemini Charon sesiyle:
  1) Doğrudan YouTube @finvalio Shorts (Data API v3 + ilk yorumda finvalio.com linki)
  2) X (Twitter) 16:9 grafik kartı + son dakika tweeti (rss-x.xml -> Zapier/Buffer)
  3) Instagram Reels (rss-ig-weekly.xml -> Zapier/Buffer)
  4) Instagram Hikaye (rss-ig-story.xml -> Zapier/Buffer)
  yayınlarını otomatik tamamlar.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

BASE_DIR = Path("/opt/finvalio-api") if Path("/opt/finvalio-api").exists() else Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
STATE_FILE = DATA_DIR / "tuik-jan4-published.json"
PUBLISH_SCRIPT = BASE_DIR / "publish-macro-alert.py"
PYTHON_BIN = str(BASE_DIR / "venv" / "bin" / "python3") if (BASE_DIR / "venv" / "bin" / "python3").exists() else sys.executable

IST = dt.timezone(dt.timedelta(hours=3))

# Verified 2026 H2 baseline from FinValio rates.json & raises-2027.ts
# 5-month (Jul-Nov 2026) memur inflation diff was 2.33% over 7% H2 2026 collective threshold:
# 1 + cpi_5m = 1.07 * 1.0233 = 1.094931 -> 9.4931%
FIVE_MONTH_CPI_FACTOR = 1.094931
PREV_COLLECTIVE_THRESHOLD = 0.07
JAN2027_MEMUR_COLLECTIVE = 0.05
SEVERANCE_CAP_2026_H2 = 73729.87

RSS_SOURCES = [
    ("TUIK", "https://data.tuik.gov.tr/Bulten/Index?p=Tuketici-Fiyat-Endeksi-Aralik-2026"),
    ("AA_EKONOMI", "https://www.aa.com.tr/tr/rss/default?cat=ekonomi"),
    ("TRT_EKONOMI", "https://www.trthaber.com/ekonomi_articles.rss"),
    ("BLOOMBERGHT", "https://www.bloomberght.com/rss"),
    ("NTV_EKONOMI", "https://www.ntv.com.tr/ekonomi.rss"),
]


def load_gemini_key() -> str:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if key:
        return key
    for p in (BASE_DIR / "gemini.env", Path("/opt/finvalio-api/gemini.env"), Path("D:/youtube/.env")):
        if p.exists():
            for line in p.read_text(encoding="utf-8").splitlines():
                if line.strip().startswith("GEMINI_API_KEY="):
                    val = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if val:
                        return val
    raise RuntimeError("GEMINI_API_KEY not found")


def fetch_url(url: str, timeout: int = 12) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 FinValioMacroBot/1.0",
            "Accept": "text/html,application/xml,application/xhtml+xml,*/*",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def collect_breaking_snippets() -> str:
    hits = []
    keywords = ("aralık", "tüfe", "enflasyon", "tüik", "memur", "emekli", "kira")
    for name, url in RSS_SOURCES:
        try:
            body = fetch_url(url, timeout=12)
            low = body.lower()
            if "aralık" not in low and "aralik" not in low:
                continue
            if name == "TUIK":
                # Strip tags and keep first 4000 chars if it contains 2026 Aralık TÜFE
                clean = re.sub(r"<[^>]+>", " ", body)
                clean = re.sub(r"\s+", " ", clean)
                if "aralık 2026" in clean.lower() and ("tüketici fiyat endeksi" in clean.lower() or "tüfe" in clean.lower()):
                    hits.append(f"[{name}] {clean[:3500]}")
            else:
                # Extract matching RSS <item> blocks
                items = re.findall(r"<item>(.*?)</item>", body, flags=re.S | re.I)
                for it in items[:25]:
                    it_low = it.lower()
                    score = sum(1 for k in keywords if k in it_low)
                    if score >= 2 and ("aralık" in it_low or "enflasyon" in it_low or "tüik" in it_low):
                        clean = re.sub(r"<[^>]+>", " ", it)
                        clean = re.sub(r"\s+", " ", clean).strip()
                        hits.append(f"[{name}] {clean[:600]}")
                        if len(hits) >= 12:
                            break
        except Exception as e:
            print(f"[tuik-jan4] source {name} err: {e}", file=sys.stderr)
    return "\n".join(hits)


def extract_official_numbers_with_gemini(api_key: str, snippets: str) -> dict | None:
    if not snippets.strip():
        return None
    prompt = f"""Aşağıdaki canlı haber/TÜİK metinlerinde **TÜİK Aralık 2026 Tüketici Fiyat Endeksi (TÜFE)** resmen AÇIKLANDI MI kontrol et.
SADECE resmi olarak açıklanmışsa (beklenti/anket/tahmin DEĞİLSE) sayıları çıkar.

METİNLER:
{snippets[:12000]}

Sadece şu JSON formatını döndür:
{{
  "isOfficialReleased": true veya false,
  "decMonthlyPct": sayı veya null (Aralık 2026 aylık TÜFE %, örn 1.25),
  "annualPct": sayı veya null (Aralık 2026 yıllık TÜFE %, örn 30.89),
  "rentCapPct": sayı veya null (12 aylık ortalamalara göre TÜFE / Ocak 2027 kira artış tavanı %, örn 30.12),
  "sixMonthPct": sayı veya null (metinde açıkça geçiyorsa 6 aylık Temmuz-Aralık TÜFE / SSK-Bağ-Kur zammı %),
  "memurTotalPct": sayı veya null (metinde açıkça geçiyorsa kesin Ocak 2027 memur zammı %),
  "source": "TUIK / AA / TRT / BloombergHT"
}}"""

    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.0, "responseMimeType": "application/json"},
    }).encode("utf-8")

    for model in ("gemini-3-flash-preview", "gemini-flash-lite-latest", "gemini-3.8-flash"):
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
            req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            txt = data["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(txt)
            if parsed.get("isOfficialReleased") and parsed.get("decMonthlyPct") is not None:
                return parsed
            return None
        except Exception as e:
            print(f"[tuik-jan4] gemini parse err ({model}): {e}", file=sys.stderr)
    return None


def compute_final_raises(raw: dict) -> dict:
    dec_m = float(raw["decMonthlyPct"])
    annual = float(raw["annualPct"]) if raw.get("annualPct") is not None else None
    rent_cap = float(raw["rentCapPct"]) if raw.get("rentCapPct") is not None else None

    calc_6m = (FIVE_MONTH_CPI_FACTOR * (1.0 + dec_m / 100.0) - 1.0) * 100.0
    # Prefer explicitly reported 6-month official figure if within 1.5pp of formula, else formula
    if raw.get("sixMonthPct") is not None and abs(float(raw["sixMonthPct"]) - calc_6m) <= 1.5:
        six_m = float(raw["sixMonthPct"])
    else:
        six_m = round(calc_6m, 2)

    inf_diff_ratio = max(0.0, (1.0 + six_m / 100.0) / (1.0 + PREV_COLLECTIVE_THRESHOLD) - 1.0)
    calc_memur = ((1.0 + inf_diff_ratio) * (1.0 + JAN2027_MEMUR_COLLECTIVE) - 1.0) * 100.0
    if raw.get("memurTotalPct") is not None and abs(float(raw["memurTotalPct"]) - calc_memur) <= 1.5:
        memur_pct = float(raw["memurTotalPct"])
    else:
        memur_pct = round(calc_memur, 2)

    new_sev_cap = round(SEVERANCE_CAP_2026_H2 * (1.0 + memur_pct / 100.0), 2)

    return {
        "decMonthlyPct": round(dec_m, 2),
        "annualPct": round(annual, 2) if annual is not None else None,
        "rentCapPct": round(rent_cap, 2) if rent_cap is not None else None,
        "sixMonthPct": round(six_m, 2),
        "memurTotalPct": round(memur_pct, 2),
        "newSeveranceCap": new_sev_cap,
        "source": raw.get("source", "TÜİK"),
    }


def tr_num(val: float, dec: int = 2) -> str:
    s = f"{val:,.{dec}f}"
    return s.replace(",", "_").replace(".", ",").replace("_", ".")


def build_breaking_event(m: dict) -> dict:
    dec_s = tr_num(m["decMonthlyPct"])
    ssk_s = tr_num(m["sixMonthPct"])
    memur_s = tr_num(m["memurTotalPct"])
    sev_s = tr_num(m["newSeveranceCap"], 0)
    rent_part = f" • Ocak Kira Tavanı: %{tr_num(m['rentCapPct'])}" if m.get("rentCapPct") is not None else ""
    ann_part = f" (Yıllık %{tr_num(m['annualPct'])})" if m.get("annualPct") is not None else ""

    calc_url = "https://finvalio.com/tr/hesaplayicilar/2027-zam-asgari-ucret-ydo-hesaplama"
    yt_title = f"SON DAKİKA: 2027 Memur %{memur_s} Emekli %{ssk_s}! #Shorts"
    if len(yt_title) > 58:
        yt_title = f"2027 Memur %{memur_s} Emekli %{ssk_s} Kesinleşti! #Shorts"

    return {
        "slug": "2027-ocak-kesin-memur-emekli-zammi-tuik",
        "topic": "2027-kesin-memur-emekli-zammi",
        "accent": "crimson",
        "dateLabel": "4 OCAK 2027 • SON DAKİKA",
        "link": calc_url,
        "ytTitle": yt_title,
        "xTitle": f"SON DAKİKA: 2027 Kesin Memur (%{memur_s}) ve Emekli (%{ssk_s}) Zammı Açıklandı",
        "xBadge": "SON DAKİKA • TÜİK ARALIK ENFLASYONU",
        "xHeadline": f"Memur %{memur_s} • Emekli %{ssk_s} Zam!",
        "xSubline": f"Aralık TÜFE %{dec_s}{ann_part}{rent_part} • Kıdem Tavanı ~₺{sev_s}",
        "xStat": f"%{ssk_s}",
        "xStatLabel": "KESİN SSK & BAĞ-KUR ZAMMI",
        "xTweet": (
            f"🚨 SON DAKİKA | TÜİK Aralık Enflasyonu %{dec_s} geldi, 2027 zamları kesinleşti!\n"
            f"• SSK & Bağ-Kur Emeklisi: %{ssk_s}\n"
            f"• Memur & Memur Emeklisi: %{memur_s}\n"
            f"• Yeni Kıdem Tavanı: ~₺{sev_s}{rent_part}\n\n"
            f"🧮 Yeni maaşını 10 sn'de hesapla:\n{calc_url}\n#Enflasyon #MemurZammı #EmekliZammı"
        ),
        "igCaption": (
            f"🚨 SON DAKİKA: 2027 KESİN MEMUR VE EMEKLİ ZAMMI BELLİ OLDU!\n\n"
            f"TÜİK Aralık 2026 enflasyonu %{dec_s}{ann_part} olarak açıklandı:\n"
            f"✅ SSK ve Bağ-Kur Emeklisi Zammı: %{ssk_s}\n"
            f"✅ Memur ve Memur Emeklisi Zammı: %{memur_s}\n"
            f"✅ Yeni Kıdem Tazminatı Tavanı: ~₺{sev_s}\n"
            + (f"✅ Ocak 2027 Yasal Kira Artış Tavanı: %{tr_num(m['rentCapPct'])}\n" if m.get("rentCapPct") is not None else "")
            + f"\n🧮 Kendi yeni 2027 maaşını ücretsiz hesaplamak için biodaki linke tıkla:\n{calc_url}\n\n"
            f"#Enflasyon #TÜİK #MemurZammı #EmekliZammı #2027Zam #FinValio"
        ),
        "hashtags": "#Enflasyon #MemurZammı #EmekliZammı #TÜİK #2027 #Shorts",
        "commentQuestion": f"Memura %{memur_s}, emekliye %{ssk_s} zam beklentini karşıladı mı, yoksa refah payı şart mı? Yorumda yaz!",
        "scenes": [
            {
                "chapter": "TÜİK Aralık Enflasyonu Açıklandı",
                "kicker": "SON DAKİKA • 4 OCAK 2027 TÜİK",
                "headline": "2027 Kesin Zamlar Belli Oldu!",
                "stat_label": "SSK & BAĞ-KUR EMEKLİ ZAMMI",
                "big_stat": f"%{ssk_s}",
                "sub_stat": f"Aralık enflasyonu %{dec_s} geldi; 6 aylık TÜFE kesinleşti.",
                "accent": "crimson",
                "caption": f"Son dakika! Aralık enflasyonu %{dec_s} açıklandı, SSK ve Bağ-Kur emekli zammı %{ssk_s} oldu.",
                "narration": f"Son dakika! Türkiye İstatistik Kurumu Aralık enflasyonunu yüzde {dec_s} açıkladı. SSK ve Bağ-Kur emeklilerinin kesin 2027 Ocak zammı yüzde {ssk_s} oldu.",
            },
            {
                "chapter": "Memur Zammı ve Kıdem Tavanı",
                "kicker": "MEMUR, KIDEM & KİRA ETKİSİ",
                "headline": f"Memur %{memur_s} • Kıdem ₺{sev_s}",
                "stat_label": "KESİN MEMUR ZAMMI",
                "big_stat": f"%{memur_s}",
                "sub_stat": f"Yeni kıdem tazminatı tavanı ~₺{sev_s}{rent_part}.",
                "accent": "emerald",
                "caption": f"Memur ve memur emeklisi zammı %{memur_s}, yeni kıdem tazminatı tavanı yaklaşık {sev_s} TL!",
                "narration": f"Memur ve memur emeklilerinin kesin zammı yüzde {memur_s} oldu. Yeni kıdem tazminatı tavanı ise yaklaşık {sev_s} liraya yükseldi."
                + (f" Ocak ayı yasal kira artış tavanı da yüzde {tr_num(m['rentCapPct'])} olarak kesinleşti." if m.get("rentCapPct") is not None else ""),
            },
            {
                "chapter": "Yeni Maaşını Hesapla",
                "kicker": "FİNVALİO ÜCRETSİZ ZAM ARACI",
                "headline": "Yeni Maaşını 10 Saniyede Gör!",
                "stat_label": "finvalio.com/tr",
                "big_stat": "HESAPLA",
                "sub_stat": "İlk yorumdaki linkten kendi zamlı maaşını hemen hesapla.",
                "accent": "amber",
                "caption": "Kendi yeni maaşını ilk yorumdaki finvalio.com linkinden 10 saniyede hesapla!",
                "narration": f"Kendi yeni maaşını ilk yorumdaki finvalio.com linkinden 10 saniyede ücretsiz hesapla. Sence bu zam yeterli mi yoksa refah payı şart mı, yorumda yaz. 21 Ocak Merkez Bankası faiz kararı için kanala abone ol!",
            },
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="Test RSS & Gemini pipeline without publishing")
    parser.add_argument("--max-wait-min", type=int, default=40, help="Max minutes to poll on Jan 4")
    parser.add_argument("--poll-sec", type=int, default=20, help="Seconds between polls")
    args = parser.parse_args()

    if STATE_FILE.exists() and not args.dry_run:
        print(f"[tuik-jan4] Already published ({STATE_FILE}); exiting.")
        return 0

    api_key = load_gemini_key()

    if args.dry_run:
        snips = collect_breaking_snippets()
        print(f"[tuik-jan4] DRY-RUN collected {len(snips)} chars from RSS/TUIK.")
        sample = compute_final_raises({"decMonthlyPct": 1.45, "annualPct": 30.9, "rentCapPct": 30.2, "source": "DRY-RUN"})
        ev = build_breaking_event(sample)
        print(json.dumps({"dryRunOk": True, "sampleComputed": sample, "ytTitle": ev["ytTitle"]}, ensure_ascii=False))
        return 0

    # Wait until 10:00:10 TRT if started at 09:59 TRT
    now_ist = dt.datetime.now(IST)
    target = now_ist.replace(hour=10, minute=0, second=10, microsecond=0)
    if now_ist < target and (target - now_ist).total_seconds() < 600:
        wait_s = (target - now_ist).total_seconds()
        print(f"[tuik-jan4] Waiting {wait_s:.1f}s until 10:00:10 TRT...", flush=True)
        time.sleep(wait_s)

    deadline = time.time() + args.max_wait_min * 60
    attempt = 0
    while time.time() < deadline:
        attempt += 1
        print(f"[tuik-jan4] Poll #{attempt} at {dt.datetime.now(IST).strftime('%H:%M:%S TRT')}...", flush=True)
        snips = collect_breaking_snippets()
        raw = extract_official_numbers_with_gemini(api_key, snips)
        if raw:
            metrics = compute_final_raises(raw)
            print(f"[tuik-jan4] OFFICIAL TUIK DATA CONFIRMED: {json.dumps(metrics, ensure_ascii=False)}", flush=True)

            event = build_breaking_event(metrics)
            ev_path = BASE_DIR / "2027-01-04-kesin-memur-emekli-zammi-breaking-event.json"
            ev_path.write_text(json.dumps(event, ensure_ascii=False, indent=2), encoding="utf-8")

            # Immediately publish across all 4 channels (YouTube Data API v3 + X + IG Reels + IG Story)
            subprocess.run([PYTHON_BIN, str(PUBLISH_SCRIPT), str(ev_path)], check=True)

            DATA_DIR.mkdir(parents=True, exist_ok=True)
            STATE_FILE.write_text(
                json.dumps({**metrics, "publishedAt": dt.datetime.now(IST).isoformat(), "eventFile": str(ev_path)}, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
            print("[tuik-jan4] BREAKING 4-CHANNEL PUBLISH COMPLETE!", flush=True)
            return 0

        time.sleep(args.poll_sec)

    print("[tuik-jan4] Timed out waiting for official TÜİK December 2026 CPI.", file=sys.stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
