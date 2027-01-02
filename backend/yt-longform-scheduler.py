#!/usr/bin/env python3
"""
FinValio 7/24 Oracle VM Autonomous Long-Form (16:9) + Teaser Short (9:16) Publisher.
Runs on Oracle Cloud VM every Tuesday & Friday at 13:30 TRT (10:30 UTC).

- Picks the next unpublished high-intent FinValio calculator topic (never duplicates).
- Pulls live bank rates & official TR macro data from Oracle VM caches.
- Generates a 5-6 min 16:9 long-form script + 30-38s 9:16 teaser Short script via Gemini API.
- Renders both videos with Gemini Native TTS (Charon) via render_youtube.py.
- Uploads both directly to YouTube @finvalio via yt_upload.py with chapters,
  UTM-tagged FinValio calculator links, and automatic first owner comments.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

BASE_DIR = Path("/opt/finvalio-api") if Path("/opt/finvalio-api").exists() else Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
OUTPUT_DIR = BASE_DIR / "social-media" / "longform"
SCRIPTS_DIR = BASE_DIR / "social-media" / "longform" / "scripts"
STATE_FILE = DATA_DIR / "longform-published.json"
PENDING_TEASER_FILE = DATA_DIR / "pending-teaser.json"
BANK_CACHE_FILE = DATA_DIR / "bank-rates-cache.json"
TUIK_JAN4_FILE = DATA_DIR / "tuik-jan4-published.json"
RENDER_SCRIPT = BASE_DIR / "render_youtube.py"
PYTHON_BIN = str(BASE_DIR / "venv" / "bin" / "python3") if (BASE_DIR / "venv" / "bin" / "python3").exists() else sys.executable

IST = dt.timezone(dt.timedelta(hours=3))
GEMINI_TEXT_MODELS = ["gemini-3-flash-preview", "gemini-flash-lite-latest", "gemini-3.8-flash"]

# Priority queue of high-converting FinValio calculator topics
TOPIC_QUEUE = [
    {
        "slug": "borc-yapilandirma-48-ay-kart-72-ay-vergi",
        "calc_path": "/tr/hesaplayicilar/borc-yapilandirma-hesaplama",
        "title_hint": "48 Ay Kredi Kartı & 72 Ay Vergi Borcu Yapılandırma — Taksit ve Faiz Hesabı",
        "short_title_hint": "100 Bin TL Kart Borcu 48 Ayda Ne Olur? #Shorts",
        "thumb_text": "48 AY KART / 72 AY VERGİ",
        "accent": "crimson",
        "facts": (
            "BDDK bireysel kredi kartı & ihtiyaç kredisi borç yapılandırması: 48 aya kadar vade, "
            "aylık %2,94 referans faiz + %15 KKDF + %15 BSMV ile efektif aylık %3,822 maliyet. "
            "Örnek: 100.000 TL kart borcu 48 ayda aylık ~4.577 TL, toplam ~219.680 TL. "
            "GİB Seri: B Sıra No: 21 vergi/SGK borcu tecil/yapılandırma: yıllık %18 (aylık %1,5) tecil faizi, "
            "36 aya (istisnai 72 aya) kadar taksit. Ayrıca BDDK 11628 sayılı kararla toplam 400.000 TL altı "
            "kredi kartı limitleri korunuyor, kullanılmayan limit indirimi kaldırıldı."
        ),
        "comment_q": "Kart borcunu 48 ay yapılandırmak mı, yoksa ihtiyaç kredisiyle tek seferde kapatmak mı daha mantıklı? Yorumda yaz!",
    },
    {
        "slug": "2027-gelir-vergisi-dilimleri-brut-net-maas",
        "calc_path": "/tr/hesaplayicilar/brutten-nete-maas-hesaplama",
        "title_hint": "2027 Brüt-Net Maaş ve Vergi Dilimleri: Maaşın Hangi Ayda Düşecek?",
        "short_title_hint": "2027'de Maaşın Hangi Ayda Düşecek? #Shorts",
        "thumb_text": "2027 VERGİ DİLİMİ",
        "accent": "amber",
        "facts": (
            "2027 Asgari Ücret Resmî Gazete (Sayı 33471) ile kesinleşti: Net 36.521,10 TL, Brüt 42.966 TL "
            "(+%30,08 artış, aylık 2.270 TL işveren desteği). Asgari ücret tutarı kadar gelir ve damga vergisi "
            "tüm çalışanlar için istisna. SGK tavanı 2027'de aylık 322.245 TL (7,5 kat). "
            "2027 Gelir Vergisi dilimleri %15, %20, %27, %35, %40 kademeleriyle yıl ortasında yüksek maaşlarda "
            "net maaş düşüşüne yol açıyor; Ocak-Aralık 12 aylık tablo FinValio Brüt-Net Maaş hesaplayıcısında."
        ),
        "comment_q": "Sence maaşından vergi dilimi kesintisi en çok hangi ayda hissediliyor — Nisan mı, Temmuz mu? Yorumda yaz!",
    },
    {
        "slug": "2027-kesin-memur-emekli-zammi-tam-hesap",
        "min_date": "2027-01-04",
        "calc_path": "/tr/hesaplayicilar/2027-zam-asgari-ucret-ydo-hesaplama",
        "title_hint": "Kesin 2027 Memur ve Emekli Zammı Belli Oldu — Yeni Maaş Tablosu",
        "short_title_hint": "Kesin 2027 Memur ve Emekli Zammı! #Shorts",
        "thumb_text": "KESİN 2027 ZAMMI",
        "accent": "emerald",
        "facts": (
            "4 Ocak 2027 TÜİK Aralık 2026 enflasyonu ile 6 aylık enflasyon farkı kesinleşti. "
            "SSK ve Bağ-Kur emeklileri 6 aylık TÜFE kadar zam alıyor; memur ve memur emeklileri ise "
            "2026 2. yarı %7 toplu sözleşme eşiğini aşan enflasyon farkı + 2027 1. yarı %5 toplu sözleşme "
            "zammı alıyor. Aynı katsayı 2027 kıdem tazminatı tavanını da yukarı çekiyor. "
            "Kendi maaşınızı ve yeni kıdem tavanını FinValio 2027 Zam Hesaplayıcısında 10 saniyede görebilirsiniz."
        ),
        "comment_q": "Açıklanan kesin 2027 zammı sence alım gücünü koruyor mu, yoksa ek refah payı şart mı? Yorumda yaz!",
    },
    {
        "slug": "2027-kidem-tazminati-tavani-ve-hesaplama",
        "calc_path": "/tr/hesaplayicilar/kidem-ve-ihbar-tazminati-hesaplama",
        "title_hint": "2027 Kıdem Tazminatı Tavanı ve İhbar Tazminatı — 5 ve 10 Yıl Hesabı",
        "short_title_hint": "10 Yıllık Kıdem Tazminatı 2027'de Kaç TL? #Shorts",
        "thumb_text": "2027 KIDEM TAVANI",
        "accent": "sky",
        "facts": (
            "2026 2. yarı kıdem tazminatı tavanı 73.729,87 TL idi; Ocak 2027 memur katsayı artışıyla "
            "tavan yaklaşık 79.000-80.000 TL bandına yükseldi. Kıdem tazminatından yalnızca %0,759 damga vergisi "
            "kesilir, gelir vergisi kesilmez. İhbar tazminatı 2-8 hafta arası brüt ücret üzerinden gelir+damga "
            "vergisi kesilerek hesaplanır. İstifa vs işveren feshi, 15 yıl 3600 gün ve evlilik/askerlik istisnaları."
        ),
        "comment_q": "Tazminatını alırken kıdem tavanına takılıyor musun, yoksa brüt maaşın tavanın altında mı? Yorumda yaz!",
    },
    {
        "slug": "2027-banka-mevduat-faiz-oranlari-stopaj",
        "calc_path": "/tr/hesaplayicilar/mevduat-faizi-ve-stopaj-hesaplama",
        "title_hint": "2027 Banka Mevduat Faizleri: 500 Bin TL ve 1 Milyon TL Net Aylık Getiri",
        "short_title_hint": "500 Bin TL Mevduat 32 Günde Ne Getirir? #Shorts",
        "thumb_text": "2027 MEVDUAT FAİZİ",
        "accent": "emerald",
        "facts": (
            "Güncel banka mevduat faiz oranları (32 gün, 92 gün, 181 gün) ve TL mevduat stopaj kesintileri: "
            "6 aya kadar vadede %17,5 stopaj, 1 yıla kadar %15, 1 yıl üzeri %10 stopaj. "
            "Brüt faiz ile stopaj sonrası ele geçen NET getiri arasındaki farkı 250.000 TL, 500.000 TL "
            "ve 1.000.000 TL senaryolarıyla karşılaştır; canlı banka oranları FinValio'da her sabah güncelleniyor."
        ),
        "comment_q": "Paranı 32 günlük vadeli mevduatta mı tutarsın, yoksa altın/fon tarafında mı değerlendirirsin? Yorumda yaz!",
    },
    {
        "slug": "2027-kira-artis-orani-ve-ev-alma-hesabi",
        "calc_path": "/tr/hesaplayicilar/kira-artis-orani-ve-ev-alma-hesaplama",
        "title_hint": "2027 Yasal Kira Artış Tavanı ve Kirada Kalmak mı Ev Almak mı?",
        "short_title_hint": "2027'de Ev Almak mı Kirada Kalmak mı? #Shorts",
        "thumb_text": "KİRA MI EV Mİ 2027?",
        "accent": "amber",
        "facts": (
            "Konut ve işyerlerinde yasal kira artış tavanı 12 aylık TÜFE ortalamasıyla belirleniyor "
            "(Aralık 2026: %31,13; Ocak 2027 verisiyle güncellendi). 25.000 TL ve 35.000 TL kira örnekleri, "
            "peşinat + konut kredisi taksiti ile aynı paranın mevduat/yatırım getirisi karşılaştırması. "
            "Başabaş yılı (kaç yılda ev kendini amorti eder) hesabı FinValio Kira vs Ev Alma aracında."
        ),
        "comment_q": "Bugünkü faizlerle kredi çekip ev almak mı, yoksa kirada kalıp peşinatı değerlendirmek mi? Yorumda yaz!",
    },
    {
        "slug": "2027-issizlik-maasi-ve-sgk-borclanma-tutarlari",
        "calc_path": "/tr/hesaplayicilar/issizlik-maasi-ve-sgk-borclanma-hesaplama",
        "title_hint": "2027 Yeni İşsizlik Maaşı, GSS Primi ve Askerlik/Doğum Borçlanması",
        "short_title_hint": "2027 İşsizlik Maaşı Ne Kadar Oldu? #Shorts",
        "thumb_text": "2027 İŞSİZLİK & SGK",
        "accent": "sky",
        "facts": (
            "2027 Brüt Asgari Ücret (42.966 TL) ile birlikte tüm SGK ve İŞKUR kalemleri yükseldi: "
            "En düşük net işsizlik maaşı 17.055,96 TL, en yüksek net işsizlik maaşı 34.111,91 TL. "
            "Aylık GSS primi 2.577,96 TL (gelir testi sınırı 14.322 TL). "
            "Doğum borçlanması günlük en az 458,30 TL, askerlik borçlanması günlük en az 644,49 TL."
        ),
        "comment_q": "Askerlik veya doğum borçlanmasını 2027'de yapmayı düşünüyor musun? Yorumda yaz!",
    },
    {
        "slug": "2027-bes-devlet-katkisi-ve-emeklilik-hesabi",
        "calc_path": "/tr/hesaplayicilar/bes-devlet-katkisi-ve-emeklilik-hesaplama",
        "title_hint": "2027 BES %30 Devlet Katkısı Tavanı Rekor Kırdı: 154.677 TL Bedava Destek!",
        "short_title_hint": "2027 BES Devlet Katkısı 154 Bin TL! #Shorts",
        "thumb_text": "154.677 TL BES DESTEĞİ",
        "accent": "emerald",
        "facts": (
            "2027 Brüt Asgari Ücret 42.966 TL olunca yıllık brüt asgari ücret 515.592 TL'ye çıktı. "
            "Bireysel Emeklilik Sistemi (BES) %30 devlet katkısı yıllık tavanı da 154.677,60 TL'ye yükseldi! "
            "Hak ediş süreleri: 3 yılda %15, 6 yılda %35, 10 yılda %60, 10 yıl + 56 yaş emeklilikte %100. "
            "Aylık 5.000 TL ve 10.000 TL düzenli BES katkısının 10 yılda bileşik getirisi FinValio BES aracında."
        ),
        "comment_q": "BES'te %30 devlet katkısı için düzenli ödeme yapıyor musun, yoksa kendi portföyünü mü kuruyorsun? Yorumda yaz!",
    },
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


def load_state() -> dict:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if STATE_FILE.exists():
        try:
            return json.loads(STATE_FILE.read_text(encoding="utf-8"))
        except Exception:
            pass
    default = {
        "published": [
            {
                "slug": "1-ocak-2027-degisecek-5-dev-rakam",
                "date": "2026-12-27",
                "longVideoId": "lUS2baSglz0",
                "shortVideoId": "nUXS9Y7tq90",
            }
        ]
    }
    STATE_FILE.write_text(json.dumps(default, ensure_ascii=False, indent=2), encoding="utf-8")
    return default


def save_state(state: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def next_milestone_cta(now_ist: dt.datetime) -> str:
    d = now_ist.date()
    if d < dt.date(2027, 1, 4):
        return "4 Ocak'ta kesin memur ve emekli zammı açıklandığı an canlı hesap için kanala abone ol ve bildirimi aç."
    if d < dt.date(2027, 1, 21):
        return "21 Ocak Merkez Bankası faiz kararı açıklandığı an cebine etkisini kaçırmamak için kanala abone ol."
    if d < dt.date(2027, 2, 3):
        return "3 Şubat yeni kira artış tavanı ve enflasyon hesabı için kanala abone ol."
    return "Her Salı ve Cuma yeni finans rehberleri ve anlık resmî hesaplamalar için kanala abone ol."


def live_context_snippet() -> str:
    parts = []
    if BANK_CACHE_FILE.exists():
        try:
            b = json.loads(BANK_CACHE_FILE.read_text(encoding="utf-8"))
            tr = b.get("tr", {})
            if tr.get("tcmbPolicyRatePct"):
                parts.append(f"Güncel TCMB politika faizi: %{tr['tcmbPolicyRatePct']}")
            deps = tr.get("deposits", [])[:3]
            if deps:
                top_str = ", ".join(f"{x.get('bank')} %{x.get('ratePct')}" for x in deps)
                parts.append(f"En yüksek güncel mevduat oranları: {top_str}")
        except Exception:
            pass
    if TUIK_JAN4_FILE.exists():
        try:
            t = json.loads(TUIK_JAN4_FILE.read_text(encoding="utf-8"))
            parts.append(
                f"4 Ocak 2027 Kesin TÜİK Verileri: Aralık aylık TÜFE %{t.get('decMonthlyPct')}, "
                f"6 aylık TÜFE (SSK/Bağ-Kur zammı) %{t.get('sixMonthPct')}, "
                f"Memur zammı %{t.get('memurTotalPct')}, "
                f"Ocak 2027 kira artış tavanı %{t.get('rentCapPct')}."
            )
        except Exception:
            pass
    return "\n".join(parts)


def pick_next_topic(state: dict, forced_slug: str | None, today_iso: str) -> dict | None:
    done_slugs = {item.get("slug") for item in state.get("published", [])}
    if forced_slug:
        for t in TOPIC_QUEUE:
            if t["slug"] == forced_slug:
                return t
        raise RuntimeError(f"Unknown topic slug: {forced_slug}")
    for t in TOPIC_QUEUE:
        if t["slug"] in done_slugs:
            continue
        min_date = t.get("min_date")
        if min_date and today_iso < min_date:
            continue
        return t
    return None


def call_gemini_json(api_key: str, prompt: str) -> dict:
    sys.path.insert(0, str(BASE_DIR))
    from gemini_helper import call_gemini_json as _call  # type: ignore
    return _call(api_key, prompt, temperature=0.45, timeout=120)


def generate_scripts(api_key: str, topic: dict, now_ist: dt.datetime) -> dict:
    calc_url_long = f"https://finvalio.com{topic['calc_path']}?utm_source=youtube&utm_medium=video&utm_campaign=longform_{topic['slug'][:24]}"
    calc_url_short = f"https://finvalio.com{topic['calc_path']}?utm_source=youtube&utm_medium=shorts&utm_campaign=teaser_{topic['slug'][:24]}"
    milestone_cta = next_milestone_cta(now_ist)
    live_ctx = live_context_snippet()

    prompt = f"""Sen Türkiye'nin en net, güvenilir ve akıcı kişisel finans YouTube kanalı FinValio'nun baş senaristisin.
Bugünün tarihi: {now_ist.strftime('%d.%m.%Y')}
Hedef Hesaplayıcı: https://finvalio.com{topic['calc_path']}

RESMÎ VE DOĞRULANMIŞ VERİLER (SADECE BUNLARI KULLAN, ASLA UYDURMA):
{topic['facts']}
{live_ctx}

ÜRETECEĞİN İKİ VİDEO (TEK JSON OBJESİ OLARAK DÖNDÜR):
1. "long_scenes": 8 sahneli, toplam 5-6 dakikalık (her sahne ~75-100 kelime, doğal akıcı Türkçe konuşma dili) 16:9 YouTube uzun video senaryosu:
   - Sahne 1: Güçlü kayıptan kaçınma (loss-aversion) veya somut TL kancası.
   - Sahne 2-6: 3 farklı gerçek hayat TL senaryosu (küçük/orta/yüksek tutar), gizli vergi/kesinti tuzakları ve net karşılaştırma.
   - Sahne 7: İzleyiciyi doğrudan finvalio.com'daki ücretsiz hesaplayıcıya yönlendir ("Açıklamadaki ve ilk yorumdaki finvalio.com linkinden kendi rakamını 10 saniyede ücretsiz hesaplayabilirsin").
   - Sahne 8: Özet + şu yorum sorusunu sor: "{topic['comment_q']}" + şu abone çağrısıyla bitir: "{milestone_cta}"

2. "short_scenes": 3 sahneli, toplam 30-36 saniyelik (her sahne ~22-30 kelime, hızlı vurucu tempo) 9:16 Teaser Short senaryosu:
   - Sahne 1: İlk 2 saniyede somut büyük TL rakamlı şok/kanca.
   - Sahne 2: En kritik hesap sonucu (net rakam).
   - Sahne 3: "Tüm detaylar ve 3 farklı senaryo kanalımızdaki uzun videoda, kendi hesabın ilk yorumdaki finvalio.com linkinde. {milestone_cta}"

Her sahne objesi tam olarak şu alanları içermeli:
- "chapter": Kısa bölüm adı (2-5 kelime)
- "kicker": Üst etiket (BÜYÜK HARF, 2-4 kelime)
- "headline": Kart başlığı (max 42 karakter)
- "stat_label": Rakam etiketi (2-4 kelime)
- "big_stat": Ana büyük rakam (ör. "36.521 TL", "%3,82", "154.677 TL" — max 16 karakter)
- "sub_stat": 1 kısa destekleyici cümle (max 85 karakter)
- "accent": "{topic['accent']}" | "crimson" | "amber" | "emerald" | "sky"
- "narration": Seslendirilecek tam Türkçe metin (parantez, emoji, markdown OLMASIN; sayılar akıcı okunsun).

Ayrıca üst seviyede şunları döndür:
- "long_title": 55-72 karakter arası, tıklanma oranı yüksek Türkçe YouTube başlığı (ipucu: {topic['title_hint']})
- "short_title": 52 karakterden KISA, #Shorts ile biten somut TL rakamlı mobil uyumlu başlık (ipucu: {topic['short_title_hint']})
- "long_summary": 2 cümlelik video açıklaması özeti.

Sadece geçerli JSON döndür."""

    res = call_gemini_json(api_key, prompt)
    if not res.get("long_scenes") or not res.get("short_scenes"):
        raise RuntimeError("Gemini response missing long_scenes or short_scenes")
    res["calc_url_long"] = calc_url_long
    res["calc_url_short"] = calc_url_short
    return res


def run_render(spec_path: Path) -> dict:
    proc = subprocess.run(
        [PYTHON_BIN, str(RENDER_SCRIPT), str(spec_path)],
        capture_output=True,
        text=True,
        check=True,
    )
    # render_youtube.py prints a multi-line JSON object at the end of stdout
    stdout = proc.stdout.strip()
    decoder = json.JSONDecoder()
    for idx in range(len(stdout) - 1, -1, -1):
        if stdout[idx] == "{" and (idx == 0 or stdout[idx - 1] == "\n"):
            try:
                obj, _ = decoder.raw_decode(stdout, idx)
                if isinstance(obj, dict) and obj.get("ok"):
                    return obj
            except Exception:
                continue
    raise RuntimeError(f"render_youtube.py returned no valid JSON: {stdout[-400:]}")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--topic", default=None)
    parser.add_argument("--publish-teaser", action="store_true", help="Publish queued teaser Short 24h after long-form")
    args = parser.parse_args()

    now_ist = dt.datetime.now(IST)
    today_iso = now_ist.strftime("%Y-%m-%d")
    state = load_state()

    if args.publish_teaser:
        if not PENDING_TEASER_FILE.exists():
            print("[yt-longform] No pending teaser Short queued; nothing to do.")
            return 0
        pending = json.loads(PENDING_TEASER_FILE.read_text(encoding="utf-8"))
        if not Path(pending["videoPath"]).exists():
            print(f"[yt-longform] Pending teaser file missing: {pending['videoPath']}")
            PENDING_TEASER_FILE.unlink(missing_ok=True)
            return 0
        sys.path.insert(0, str(BASE_DIR))
        import yt_upload  # type: ignore
        short_id = yt_upload.upload_short_direct(
            video_path=pending["videoPath"],
            title=pending["title"],
            description=pending["description"],
            guid=pending["guid"],
            hashtags="#Shorts #finvalio #ekonomi #2027 #finans",
            link=pending["calcUrl"],
            comment_question=pending.get("commentQ", ""),
            post_comment=False,
        )
        if short_id:
            print(f"[yt-longform] Queued teaser Short uploaded 24h later -> https://youtube.com/shorts/{short_id}")
            for item in state.get("published", []):
                if item.get("slug") == pending.get("slug"):
                    item["shortVideoId"] = short_id
            save_state(state)
            PENDING_TEASER_FILE.unlink(missing_ok=True)
        return 0
    topic = pick_next_topic(state, args.topic, today_iso)
    if not topic:
        print(f"[yt-longform] All {len(TOPIC_QUEUE)} topics already published; nothing to do.")
        return 0

    print(f"[yt-longform] {now_ist.isoformat()} | Selected topic: {topic['slug']} -> {topic['calc_path']}")
    if args.dry_run:
        print("[yt-longform] DRY-RUN OK (render & upload skipped).")
        return 0

    api_key = load_gemini_key()
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    SCRIPTS_DIR.mkdir(parents=True, exist_ok=True)

    gen = generate_scripts(api_key, topic, now_ist)

    long_slug = f"{today_iso}-{topic['slug']}-long"
    short_slug = f"{today_iso}-{topic['slug']}-teaser"

    long_spec = {
        "slug": long_slug,
        "mode": "long",
        "voice": "Charon",
        "ttsProvider": "gemini",
        "voiceStyle": "[warm, clear, authoritative Turkish personal-finance educator tone, natural conversational pacing]",
        "outputDir": str(OUTPUT_DIR),
        "ytTitle": gen["long_title"],
        "title": gen["long_title"],
        "thumbText": topic["thumb_text"],
        "brand": "FinValio.com",
        "scenes": gen["long_scenes"],
    }
    short_spec = {
        "slug": short_slug,
        "mode": "shorts",
        "voice": "Charon",
        "ttsProvider": "gemini",
        "voiceStyle": "[energetic, crisp, natural Turkish finance host tone, brisk Shorts pacing]",
        "outputDir": str(OUTPUT_DIR),
        "ytTitle": gen["short_title"],
        "title": gen["short_title"],
        "thumbText": topic["thumb_text"],
        "brand": "FinValio.com",
        "scenes": gen["short_scenes"],
    }

    long_spec_path = SCRIPTS_DIR / f"{long_slug}.json"
    short_spec_path = SCRIPTS_DIR / f"{short_slug}.json"
    long_spec_path.write_text(json.dumps(long_spec, ensure_ascii=False, indent=2), encoding="utf-8")
    short_spec_path.write_text(json.dumps(short_spec, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"[yt-longform] Rendering 16:9 long-form video ({len(gen['long_scenes'])} scenes)...")
    long_render = run_render(long_spec_path)
    print(f"[yt-longform] Long-form rendered: {long_render['durationSec']}s -> {long_render['videoPath']}")

    print(f"[yt-longform] Rendering 9:16 teaser Short ({len(gen['short_scenes'])} scenes)...")
    short_render = run_render(short_spec_path)
    print(f"[yt-longform] Teaser Short rendered: {short_render['durationSec']}s -> {short_render['videoPath']}")

    sys.path.insert(0, str(BASE_DIR))
    import yt_upload  # type: ignore

    chapters_txt = "\n".join(long_render.get("chapters", []))
    long_desc = (
        f"{gen.get('long_summary', '')}\n\n"
        f"Ücretsiz Hesaplayıcı (Kendi Rakamını 10 Saniyede Hesapla):\n"
        f"{gen['calc_url_long']}\n\n"
        f"Bölümler:\n{chapters_txt}\n\n"
        f"FinValio — Türkiye ve ABD için ücretsiz, reklamsız, resmî kaynaklı finans hesaplayıcıları.\n"
        f"https://finvalio.com/tr\n\n"
        f"#finvalio #ekonomi #2027 #finans #hesaplama"
    )
    long_comment = (
        f"Kendi rakamını 10 saniyede ücretsiz hesapla: {gen['calc_url_long']}\n\n"
        f"{topic['comment_q']}"
    )

    long_id = yt_upload.upload_short_direct(
        video_path=long_render["videoPath"],
        title=gen["long_title"],
        description=long_desc,
        guid=long_slug,
        hashtags="#finvalio #ekonomi #2027 #finans #hesaplama",
        link=gen["calc_url_long"],
        comment_question=topic["comment_q"],
        thumbnail_path=long_render.get("thumbnailPath"),
        custom_comment=long_comment,
    )
    long_url = f"https://www.youtube.com/watch?v={long_id}" if long_id else "https://www.youtube.com/@finvalio"
    print(f"[yt-longform] Long-form uploaded: {long_url}")

    short_desc = (
        f"Tüm 3 senaryo ve detaylı hesaplama kanalımızdaki uzun videoda:\n{long_url}\n\n"
        f"Kendi rakamını 10 saniyede ücretsiz hesapla:\n{gen['calc_url_short']}\n\n"
        f"#Shorts #finvalio #ekonomi #2027"
    )
    # Queue teaser Short for +24h (Wed/Sat 13:30 TRT) so we NEVER double-upload in the same minute/day
    PENDING_TEASER_FILE.write_text(
        json.dumps(
            {
                "slug": topic["slug"],
                "guid": short_slug,
                "videoPath": short_render["videoPath"],
                "title": gen["short_title"],
                "description": short_desc,
                "calcUrl": gen["calc_url_short"],
                "commentQ": topic["comment_q"],
                "longUrl": long_url,
                "queuedAt": now_ist.isoformat(),
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    short_id = None
    short_url = "(queued for +24h)"
    print(f"[yt-longform] Teaser Short queued for +24h -> {PENDING_TEASER_FILE}")

    state.setdefault("published", []).append({
        "slug": topic["slug"],
        "date": today_iso,
        "longVideoId": long_id,
        "shortVideoId": short_id,
        "calcPath": topic["calc_path"],
        "longDurationSec": long_render.get("durationSec"),
        "shortDurationSec": short_render.get("durationSec"),
    })
    save_state(state)

    print(json.dumps({
        "ok": True,
        "topic": topic["slug"],
        "longUrl": long_url,
        "shortUrl": short_url,
        "calcUrl": gen["calc_url_long"],
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
