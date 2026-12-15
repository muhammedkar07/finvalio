#!/usr/bin/env python3
"""
FinValio Autonomous Server-Side BLS Macro Publisher (US CPI & PPI)
Runs on Oracle Cloud VM via Linux crontab at 1 minute past official 08:30 ET release.
Polls official BLS Public Data API v2 until the target month appears, then generates
a tight high-CTR SON DAKİKA spec and invokes publish-macro-alert.py automatically
(X + IG Story + IG Reels + YouTube Shorts).

Usage:
  python3 /opt/finvalio-api/auto-bls-macro.py --type ppi --year 2026 --month 11
  python3 /opt/finvalio-api/auto-bls-macro.py --type cpi --year 2026 --month 12
"""
import argparse
import datetime
import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

BLS_API = "https://api.bls.gov/publicAPI/v2/timeseries/data/"
EVENTS_DIR = Path("/opt/finvalio-api/events")
VENV_PY = "/opt/finvalio-api/venv/bin/python3"
PUBLISHER = "/opt/finvalio-api/publish-macro-alert.py"

TR_MONTHS = {
    1: ("Ocak", "ocak"), 2: ("Şubat", "subat"), 3: ("Mart", "mart"),
    4: ("Nisan", "nisan"), 5: ("Mayıs", "mayis"), 6: ("Haziran", "haziran"),
    7: ("Temmuz", "temmuz"), 8: ("Ağustos", "agustos"), 9: ("Eylül", "eylul"),
    10: ("Ekim", "ekim"), 11: ("Kasım", "kasim"), 12: ("Aralık", "aralik"),
}
TR_MONTHS_UP = {
    1: "OCAK", 2: "ŞUBAT", 3: "MART", 4: "NİSAN", 5: "MAYIS", 6: "HAZİRAN",
    7: "TEMMUZ", 8: "AĞUSTOS", 9: "EYLÜL", 10: "EKİM", 11: "KASIM", 12: "ARALIK",
}

SERIES = {
    "ppi": ("WPSFD4", "WPUFD4", "WPSFD49104", "WPUFD49104"),
    "cpi": ("CUSR0000SA0", "CUUR0000SA0", "CUSR0000SA0L1E", "CUUR0000SA0L1E"),
}


def fmt_pct(val: float, signed: bool = False) -> str:
    s = f"{val:+.1f}" if signed else f"{val:.1f}"
    return s.replace(".", ",")


def fetch_bls(series_ids: list[str], start_year: int, end_year: int) -> dict:
    payload = json.dumps({
        "seriesid": series_ids,
        "startyear": str(start_year),
        "endyear": str(end_year),
    }).encode("utf-8")
    req = urllib.request.Request(
        BLS_API,
        data=payload,
        headers={"Content-Type": "application/json", "User-Agent": "FinValio-MacroBot/1.0"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode("utf-8"))


def lookup_val(series_data: list[dict], year: int, month: int) -> float | None:
    p = f"M{month:02d}"
    for row in series_data:
        if str(row.get("year")) == str(year) and row.get("period") == p:
            v = str(row.get("value", "")).strip()
            if v and v != "-":
                return float(v)
    return None


def compute_metrics(res: dict, kind: str, year: int, month: int) -> dict | None:
    sa_id, nsa_id, csa_id, cnsa_id = SERIES[kind]
    by_id = {s["seriesID"]: s.get("data", []) for s in res.get("Results", {}).get("series", [])}
    prev_y, prev_m = (year - 1, 12) if month == 1 else (year, month - 1)

    sa_cur = lookup_val(by_id.get(sa_id, []), year, month)
    sa_prev = lookup_val(by_id.get(sa_id, []), prev_y, prev_m)
    nsa_cur = lookup_val(by_id.get(nsa_id, []), year, month)
    nsa_yoy = lookup_val(by_id.get(nsa_id, []), year - 1, month)
    csa_cur = lookup_val(by_id.get(csa_id, []), year, month)
    csa_prev = lookup_val(by_id.get(csa_id, []), prev_y, prev_m)
    cnsa_cur = lookup_val(by_id.get(cnsa_id, []), year, month)
    cnsa_yoy = lookup_val(by_id.get(cnsa_id, []), year - 1, month)

    if None in (sa_cur, sa_prev, nsa_cur, nsa_yoy, csa_cur, csa_prev, cnsa_cur, cnsa_yoy):
        return None

    return {
        "mom": round(((sa_cur - sa_prev) / sa_prev) * 100.0, 1),
        "yoy": round(((nsa_cur - nsa_yoy) / nsa_yoy) * 100.0, 1),
        "core_mom": round(((csa_cur - csa_prev) / csa_prev) * 100.0, 1),
        "core_yoy": round(((cnsa_cur - cnsa_yoy) / cnsa_yoy) * 100.0, 1),
    }


def build_spec(kind: str, year: int, month: int, m: dict) -> dict:
    mo_tr, mo_slug = TR_MONTHS[month]
    ist_now = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=3)
    date_label = f"{ist_now.day} {TR_MONTHS_UP[ist_now.month]} {ist_now.year}"
    yoy_s = fmt_pct(m["yoy"])
    mom_s = fmt_pct(m["mom"], signed=True)
    cyoy_s = fmt_pct(m["core_yoy"])
    cmom_s = fmt_pct(m["core_mom"], signed=True)

    is_ppi = kind == "ppi"
    short_code = "ÜFE (PPI)" if is_ppi else "TÜFE (CPI)"
    badge = "SON DAKİKA • ABD ÜFE (PPI)" if is_ppi else "SON DAKİKA • ABD CPI"
    slug = f"abd-{kind}-{mo_slug}-{year}-sonuc"
    tag = "#ABDÜFE #PPI" if is_ppi else "#ABDCPI #Enflasyon"

    return {
        "slug": slug,
        "topic": f"SON DAKİKA: ABD {mo_tr} {year} {short_code} Yıllık %{yoy_s} Geldi (Aylık %{mom_s})",
        "dateLabel": date_label,
        "accent": "crimson",
        "link": "https://finvalio.com/tr/banka-faiz-oranlari/",
        "commentQuestion": "Bu ABD verisi sonrası altın ve dolar ne yöne gider? Yorumlara yaz",
        "ytTitle": f"SON DAKİKA: ABD {mo_tr.upper()} {short_code} %{yoy_s}! Aylık %{mom_s}, Çekirdek %{cyoy_s} #Shorts",
        "xTitle": f"SON DAKİKA: ABD {mo_tr} {year} {short_code} Yıllık %{yoy_s} Açıklandı",
        "xBadge": badge,
        "xHeadline": f"ABD {short_code} %{yoy_s} Geldi!",
        "xSubline": f"Aylık %{mom_s} • Çekirdek yıllık %{cyoy_s} (aylık %{cmom_s}) • Resmî BLS",
        "xStat": f"%{yoy_s}",
        "xStatLabel": f"YILLIK ABD {'PPI' if is_ppi else 'CPI'}",
        "xTweet": (
            f"🚨 SON DAKİKA | ABD {mo_tr} {year} {short_code} Açıklandı!\n"
            f"• Yıllık Manşet: %{yoy_s}\n"
            f"• Aylık Manşet: %{mom_s}\n"
            f"• Çekirdek Yıllık: %{cyoy_s} (Aylık %{cmom_s})\n\n"
            f"📊 finvalio.com/tr/banka-faiz-oranlari/\n"
            f"YTD {tag} #Fed #Altın #Dolar"
        ),
        "igCaption": (
            f"🚨 SON DAKİKA | ABD {mo_tr.upper()} {year} {short_code} AÇIKLANDI!\n\n"
            f"📌 Resmî BLS Verileri ({date_label} • 16:30 TRT):\n"
            f"• Yıllık Manşet {short_code}: %{yoy_s}\n"
            f"• Aylık Manşet: %{mom_s}\n"
            f"• Yıllık Çekirdek: %{cyoy_s} (Aylık %{cmom_s})\n"
            f"• Fed politika faizi %4,00–%4,25 bandında; bu veri altın, dolar ve tahvil faizleri için kritik!\n\n"
            f"💬 Bu ABD verisi sonrası altın ve dolar ne yöne gider? Yorumlara yaz 👇\n"
            f"📊 Canlı TR & ABD faiz tablosu: finvalio.com/tr (profil linkinde)\n\n"
            f"Bilgilendirme amaçlıdır, yatırım tavsiyesi değildir (YTD).\n"
            f"{tag} #SonDakika #Fed #Altın #Dolar #Borsa #Ekonomi #FinValio"
        ),
        "hashtags": f"#Shorts {tag} #SonDakika #Fed #Altın #Dolar #FinValio",
        "scenes": [
            {
                "chapter": f"ABD {short_code} Yıllık %{yoy_s} Geldi",
                "kicker": "SON DAKİKA • RESMÎ BLS VERİSİ",
                "headline": f"ABD {mo_tr} {short_code} %{yoy_s} Açıklandı!",
                "stat_label": f"YILLIK MANŞET ({mo_tr.upper()} {year})",
                "big_stat": f"%{yoy_s}",
                "sub_stat": f"Aylık değişim %{mom_s} — resmî BLS verisi az önce geldi.",
                "accent": "crimson",
                "caption": f"SON DAKİKA: ABD {mo_tr} {short_code} yıllık %{yoy_s}, aylık %{mom_s} açıklandı!",
                "narration": f"Son dakika! ABD {mo_tr} ayı {'üretici' if is_ppi else 'tüketici'} enflasyonu yıllık yüzde {yoy_s}, aylık ise yüzde {mom_s} açıklandı.",
            },
            {
                "chapter": f"Çekirdek %{cyoy_s} & Piyasaya Etkisi",
                "kicker": "ÇEKİRDEK VERİ & FED ETKİSİ",
                "headline": f"Çekirdek {'ÜFE' if is_ppi else 'TÜFE'} Yıllık %{cyoy_s}!",
                "stat_label": "YILLIK ÇEKİRDEK",
                "big_stat": f"%{cyoy_s}",
                "sub_stat": f"Aylık çekirdek %{cmom_s} • Fed faizi %4,00–%4,25 bandında.",
                "accent": "amber",
                "bullets": [
                    f"Yıllık çekirdek: %{cyoy_s} (aylık %{cmom_s})",
                    "Fed faizi %4,00–%4,25 • TCMB %36 sabit",
                    "Altın, dolar ve borsada anlık fiyatlama",
                ],
                "caption": f"Çekirdek yıllık %{cyoy_s}, aylık %{cmom_s}! Altın ve dolar anlık tepki veriyor.",
                "narration": f"Çekirdek veri aylık yüzde {cmom_s} ile yıllık yüzde {cyoy_s} oldu. Altın ve dolar piyasası anlık fiyatlanıyor.",
            },
            {
                "chapter": "Canlı TR & ABD Faizleri FinValio'da",
                "kicker": "ANLIK MAKRO & FAİZ TABLOSU",
                "headline": "Canlı Oranları Hemen Karşılaştır!",
                "stat_label": "ÜCRETSİZ HESAPLAYICILAR",
                "big_stat": "finvalio.com",
                "sub_stat": "TR mevduat, kredi ve ABD oranları her gün canlı güncelleniyor.",
                "accent": "emerald",
                "caption": "Canlı banka faizleri ve tüm hesaplayıcılar: finvalio.com/tr",
                "narration": "Canlı TR ve ABD faiz oranları için finvalio.com'a bakabilirsin.",
            },
        ],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--type", choices=["ppi", "cpi"], required=True)
    ap.add_argument("--year", type=int, required=True)
    ap.add_argument("--month", type=int, required=True)
    ap.add_argument("--max-wait-sec", type=int, default=600)
    args = ap.parse_args()

    EVENTS_DIR.mkdir(parents=True, exist_ok=True)
    _, mo_slug = TR_MONTHS[args.month]
    slug = f"abd-{args.type}-{mo_slug}-{args.year}-sonuc"
    event_file = EVENTS_DIR / f"{slug}.json"
    done_flag = EVENTS_DIR / f".{slug}.published"
    if done_flag.exists():
        print(f"[auto-bls-macro] Already published: {slug}")
        return

    deadline = time.time() + args.max_wait_sec
    metrics = None
    attempt = 0
    while time.time() < deadline:
        attempt += 1
        try:
            res = fetch_bls(list(SERIES[args.type]), args.year - 1, args.year)
            metrics = compute_metrics(res, args.type, args.year, args.month)
            if metrics:
                print(f"[auto-bls-macro] Official {args.type.upper()} {args.year}-{args.month:02d} found on attempt {attempt}: {metrics}")
                break
        except Exception as e:
            print(f"[auto-bls-macro] Attempt {attempt} error: {e}", file=sys.stderr)
        time.sleep(15)

    if not metrics:
        print(f"[auto-bls-macro] Timed out waiting for {args.type.upper()} {args.year}-{args.month:02d}", file=sys.stderr)
        sys.exit(1)

    spec = build_spec(args.type, args.year, args.month, metrics)
    event_file.write_text(json.dumps(spec, ensure_ascii=False, indent=2), encoding="utf-8")
    subprocess.run([VENV_PY, PUBLISHER, str(event_file)], check=True)
    done_flag.write_text(datetime.datetime.now(datetime.timezone.utc).isoformat(), encoding="utf-8")
    print(f"[auto-bls-macro] Published {slug} to all 4 channels!")


if __name__ == "__main__":
    main()
