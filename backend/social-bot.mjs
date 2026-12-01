#!/usr/bin/env node
/**
 * FinValio Autonomous 24/7 Social Media Publisher (Oracle Cloud VM)
 *
 * Uses 100% OFFICIAL APIs (zero ban/shadowban risk):
 * - X (Twitter) Official API v2 (OAuth 1.0a User Context, Free Tier: 1,500 tweets/month)
 * - Instagram Official Graph API v21.0 (Stories + Weekly Feed Posts, $0/month)
 *
 * Usage:
 *   node social-bot.mjs --run preview    (refresh graphics & today-copy.json without posting)
 *   node social-bot.mjs --run x-daily    (publish daily curated Turkish tweet to X)
 *   node social-bot.mjs --run ig-story   (render live daily Story PNG & publish to Instagram)
 *   node social-bot.mjs --run ig-weekly  (render live weekly Feed PNG & publish to Instagram)
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ENV_FILE = process.env.SOCIAL_ENV_FILE || "/opt/finvalio-api/social.env";
const API_BASE = process.env.FINVALIO_LOCAL_API || "http://127.0.0.1:4000";
const MEDIA_DIR = process.env.SOCIAL_MEDIA_DIR || "/opt/finvalio-api/social-media";
const RENDER_SCRIPT = process.env.RENDER_SOCIAL_SCRIPT || "/opt/finvalio-api/render-social-card.py";
const MARKET_CLOSE_SCRIPT = process.env.MARKET_CLOSE_SCRIPT || "/opt/finvalio-api/market-close.py";
const STORY_VIDEO_SCRIPT = process.env.STORY_VIDEO_SCRIPT || "/opt/finvalio-api/story-video.py";
const LOG_FILE = path.join(MEDIA_DIR, "publish-log.json");
const FEEDS_STATE_FILE = path.join(MEDIA_DIR, "feeds-state.json");

fs.mkdirSync(MEDIA_DIR, { recursive: true });

function xmlEscape(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function loadFeedsState() {
  try {
    if (fs.existsSync(FEEDS_STATE_FILE)) {
      return JSON.parse(fs.readFileSync(FEEDS_STATE_FILE, "utf8"));
    }
  } catch {}
  return { x: [], igStory: [], igWeekly: [] };
}

function writeRssXml(fileName, { title, description, link, items }) {
  const itemsXml = items
    .map((it) => {
      const mediaUrl = it.videoUrl || it.imageUrl;
      const isVideo = Boolean(it.videoUrl) || String(mediaUrl || "").endsWith(".mp4");
      const mime = isVideo ? "video/mp4" : "image/png";
      const medium = isVideo ? "video" : "image";
      const bytes = isVideo ? (it.videoBytes || it.imageBytes || 0) : (it.imageBytes || 0);
      const enc = mediaUrl
        ? `\n      <enclosure url="${xmlEscape(mediaUrl)}" length="${bytes}" type="${mime}" />\n      <media:content url="${xmlEscape(mediaUrl)}" medium="${medium}" type="${mime}" />`
        : "";
      return `    <item>
      <title>${xmlEscape(it.title)}</title>
      <link>${xmlEscape(it.link)}</link>
      <guid isPermaLink="false">${xmlEscape(it.guid)}</guid>
      <pubDate>${new Date(it.pubDate).toUTCString()}</pubDate>
      <description>${xmlEscape(it.description)}</description>${enc}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${xmlEscape(title)}</title>
    <link>${xmlEscape(link)}</link>
    <description>${xmlEscape(description)}</description>
    <language>tr</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${itemsXml}
  </channel>
</rss>
`;
  fs.writeFileSync(path.join(MEDIA_DIR, fileName), xml, "utf8");
}

function pruneOldDatedImages(prefix, ext = ".png", keep = 14) {
  try {
    const files = fs
      .readdirSync(MEDIA_DIR)
      .filter((f) => f.startsWith(`${prefix}-`) && f.endsWith(ext))
      .sort();
    for (const old of files.slice(0, Math.max(0, files.length - keep))) {
      fs.unlinkSync(path.join(MEDIA_DIR, old));
    }
  } catch {}
}

function buildStoryVideoSafe(inputPng, outputMp4, latestAliasMp4, mood = "morning") {
  try {
    if (!fs.existsSync(STORY_VIDEO_SCRIPT) || !fs.existsSync(inputPng)) return 0;
    execFileSync("python3", [STORY_VIDEO_SCRIPT, inputPng, outputMp4, "--mood", mood], {
      stdio: "inherit",
    });
    if (fs.existsSync(outputMp4)) {
      if (latestAliasMp4) fs.copyFileSync(outputMp4, latestAliasMp4);
      return fs.statSync(outputMp4).size;
    }
  } catch (err) {
    console.warn(`[social-bot] Video story fallback to PNG (${err.message})`);
  }
  return 0;
}

function updateRssFeeds(mode, content) {
  const state = loadFeedsState();
  const dateStr = content.istanbulDate;
  const nowIso = new Date().toISOString();

  const upsert = (list, item) => {
    const filtered = list.filter((x) => x.guid !== item.guid);
    return [item, ...filtered].slice(0, 12);
  };

  if (mode === "x-daily" || (mode === "preview" && state.x.length === 0)) {
    const datedFile = `x-daily-${dateStr}.png`;
    const src = path.join(MEDIA_DIR, "today-x-card.png");
    const dst = path.join(MEDIA_DIR, datedFile);
    let imageBytes = 0;
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dst);
      imageBytes = fs.statSync(dst).size;
      pruneOldDatedImages("x-daily");
    }
    state.x = upsert(state.x, {
      guid: `finvalio-x-${dateStr}`,
      title: `FinValio Günlük: ${content.topic} (${dateStr})`,
      link: content.webUrl,
      description: content.xTweet,
      imageUrl: imageBytes ? `${PUBLIC_MEDIA_BASE}/${datedFile}` : undefined,
      imageBytes,
      pubDate: nowIso,
    });
  }

  if (mode === "ig-story" || (mode === "preview" && state.igStory.length === 0)) {
    const datedFile = `story-${dateStr}.png`;
    const datedVideoFile = `story-${dateStr}.mp4`;
    const src = path.join(MEDIA_DIR, "today-story.png");
    const dst = path.join(MEDIA_DIR, datedFile);
    const dstVideo = path.join(MEDIA_DIR, datedVideoFile);
    let imageBytes = 0;
    let videoBytes = 0;
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dst);
      imageBytes = fs.statSync(dst).size;
      pruneOldDatedImages("story", ".png", 7);
      videoBytes = buildStoryVideoSafe(
        src,
        dstVideo,
        path.join(MEDIA_DIR, "today-story.mp4"),
        "morning"
      );
      pruneOldDatedImages("story", ".mp4", 3);
    }
    state.igStory = upsert(state.igStory, {
      guid: `finvalio-ig-story-${dateStr}`,
      title: `FinValio Günlük Hikâye (${dateStr})`,
      link: content.webUrl,
      description: `📊 Günlük FinValio Finans Özeti (${dateStr})\n🌐 ${content.webUrl}\n📱 Android: ${content.appDownloadUrl}`,
      imageUrl: `${PUBLIC_MEDIA_BASE}/${datedFile}`,
      imageBytes,
      videoUrl: videoBytes ? `${PUBLIC_MEDIA_BASE}/${datedVideoFile}` : undefined,
      videoBytes,
      pubDate: nowIso,
    });
  }

  if (mode === "ig-weekly" || (mode === "preview" && state.igWeekly.length === 0)) {
    const datedFile = `weekly-${dateStr}.png`;
    const src = path.join(MEDIA_DIR, "weekly-post.png");
    const dst = path.join(MEDIA_DIR, datedFile);
    let imageBytes = 0;
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dst);
      imageBytes = fs.statSync(dst).size;
      pruneOldDatedImages("weekly");
    }
    state.igWeekly = upsert(state.igWeekly, {
      guid: `finvalio-ig-weekly-${dateStr}`,
      title: `FinValio Haftalık Finans Özeti (${dateStr})`,
      link: content.webUrl,
      description: content.igWeeklyCaption,
      imageUrl: `${PUBLIC_MEDIA_BASE}/${datedFile}`,
      imageBytes,
      pubDate: nowIso,
    });
  }

  fs.writeFileSync(FEEDS_STATE_FILE, JSON.stringify(state, null, 2), "utf8");

  writeRssXml("rss-x.xml", {
    title: "FinValio Günlük X Akışı",
    description: "FinValio günlük 2026-2027 maaş, vergi ve banka faizi X gönderileri",
    link: `${WEB_BASE}/`,
    items: state.x,
  });
  writeRssXml("rss-ig-story.xml", {
    title: "FinValio Günlük Instagram Hikâye Akışı",
    description: "FinValio günlük 9:16 finans özeti hikâye görselleri",
    link: `${WEB_BASE}/`,
    items: state.igStory,
  });
  writeRssXml("rss-ig-weekly.xml", {
    title: "FinValio Haftalık Instagram Gönderi Akışı",
    description: "FinValio haftalık 1:1 finans özeti gönderileri",
    link: `${WEB_BASE}/`,
    items: state.igWeekly,
  });
}

// Load key=value env file if present
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}
loadEnvFile(ENV_FILE);

const WEB_BASE = process.env.WEB_URL || "https://finvalio.com/tr";
const APP_URL =
  process.env.APP_DOWNLOAD_URL || "https://github.com/muhammedkar07/finvalio/releases/latest";
const PUBLIC_MEDIA_BASE = process.env.PUBLIC_MEDIA_BASE || "https://api.finvalio.com/social";

function fmtTr(n, dec = 0) {
  return Number(n)
    .toLocaleString("tr-TR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

function getIstanbulDate() {
  const now = new Date();
  return new Date(now.getTime() + 3 * 60 * 60 * 1000);
}

function getIstanbulDayOfYear(istDate) {
  const start = Date.UTC(istDate.getUTCFullYear(), 0, 0);
  const current = Date.UTC(istDate.getUTCFullYear(), istDate.getUTCMonth(), istDate.getUTCDate());
  return Math.floor((current - start) / 86400000);
}

function getIsoWeek(istDate) {
  const d = new Date(Date.UTC(istDate.getUTCFullYear(), istDate.getUTCMonth(), istDate.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

function buildDailyContent(rates, fx, bankRates) {
  const ist = getIstanbulDate();
  const dayOfYear = getIstanbulDayOfYear(ist);
  const weekNum = getIsoWeek(ist);
  const topicIdx = dayOfYear % 7; // Rotates ALL 7 topics evenly across 5 morning cron days (fixes Tue/Thu skip!)
  const v = weekNum % 3;

  const topDep = [...bankRates.tr.deposits32Day].sort((a, b) => b.ratePct - a.ratePct)[0];
  const topDep2 = [...bankRates.tr.deposits32Day].sort((a, b) => b.ratePct - a.ratePct)[1];
  const topHouse = [...bankRates.tr.housingLoans].sort((a, b) => a.monthlyRatePct - b.monthlyRatePct)[0];
  const topPers = [...bankRates.tr.personalLoans].sort((a, b) => a.monthlyRatePct - b.monthlyRatePct)[0];
  const stopaj = bankRates.tr.defaultDepositStopajPct || 17.5;
  const principal = [500000, 1000000, 250000, 750000][weekNum % 4];
  const netDep = principal * (topDep.ratePct / 100) * (32 / 365) * (1 - stopaj / 100);
  const grossScenario = [65000, 90000, 120000, 50000][weekNum % 4];
  const houseAmt = [2000000, 1500000, 3000000, 1000000][weekNum % 4];
  const rm = topHouse.monthlyRatePct / 100;
  const houseMonthly = rm > 0 ? (houseAmt * (rm * Math.pow(1 + rm, 120))) / (Math.pow(1 + rm, 120) - 1) : 0;
  const ydo = rates.tr.ydo2027OfficialPct;
  const cap = rates.tr.severanceCap2026H2;
  const utm = (slug) => `?utm_source=x&utm_medium=social&utm_campaign=daily_${slug}`;

  const xTemplates = [
    // 0: FIRE & Tapu/MTV
    {
      topic: "FIRE & Tapu/MTV",
      tweet: [
        `🔥 Erken emeklilik (FIRE) için kaç TL portföy gerekir?\n• %4 kuralı + BES %30 devlet katkısı\n• 2027 Resmî YDO: %${fmtTr(ydo, 2)}\nSence hedef kaç yaş?\n🌐 ${WEB_BASE}/${utm("fire")}\n📱 ${APP_URL}\n#FinansalÖzgürlük #Yatırım`,
        `📊 2026–2027 finans planını şansa bırakma!\n• 2027 Resmî YDO: %${fmtTr(ydo, 2)}\n• En yüksek mevduat: ${topDep.bank} %${fmtTr(topDep.ratePct, 2)}\n• Tapu harcı & FIRE tek ekranda!\n🌐 ${WEB_BASE}/${utm("fire")}\n📱 ${APP_URL}\n#Finans #Yatırım`,
        `🏡 Ev alırken tapu harcı + dosya masrafını hesaba kattın mı?\n%4 tapu harcı, BES %30 ve FIRE planı ücretsiz:\n🌐 ${WEB_BASE}/hesaplayicilar/tapu-harci-ve-konut-alimi-maliyeti/${utm("tapu")}\n📱 ${APP_URL}\n#TapuHarcı #Emlak #Finans`,
      ][v],
    },
    // 1: Bank Deposit Rates (dynamic principal!)
    {
      topic: "Banka Mevduat Oranları",
      tweet: [
        `🏦 ${fmtTr(principal)} TL 32 günde net ne kazandırır?\n1️⃣ ${topDep.bank}: %${fmtTr(topDep.ratePct, 2)} → +₺${fmtTr(netDep)} net\n2️⃣ ${topDep2.bank}: %${fmtTr(topDep2.ratePct, 2)}\nSen hangi bankadasın?\n🌐 ${WEB_BASE}/banka-faiz-oranlari/${utm("mevduat")}\n📱 ${APP_URL}\n#MevduatFaizi #Ekonomi`,
        `💰 13 bankanın güncel 32 günlük mevduat yarışı:\nLider ${topDep.bank} %${fmtTr(topDep.ratePct, 2)} ile ${fmtTr(principal)} TL'ye stopaj sonrası +₺${fmtTr(netDep)} net veriyor!\n🌐 ${WEB_BASE}/banka-faiz-oranlari/${utm("mevduat")}\n📱 ${APP_URL}\n#MevduatFaizi #BankaFaizleri`,
        `📌 Stopaj (%17,5) sonrası gerçek mevduat getirini biliyor musun?\n${topDep.bank} %${fmtTr(topDep.ratePct, 2)} | ${topDep2.bank} %${fmtTr(topDep2.ratePct, 2)}\n13 bankayı kıyasla:\n🌐 ${WEB_BASE}/banka-faiz-oranlari/${utm("mevduat")}\n📱 ${APP_URL}\n#Mevduat #KişiselFinans`,
      ][v],
    },
    // 2: Jan 2027 Raises & YDO
    {
      topic: "Ocak 2027 Zam & YDO",
      tweet: [
        `📈 Ocak 2027 yaklaşıyor!\n• Resmî YDO: %${fmtTr(ydo, 2)} (MTV, Pasaport, IMEI)\n• 4 aylık kesinleşen memur zammı: %${fmtTr(rates.tr.jan2027Memur4MonthConfirmedTotalPct, 2)}\nBeklentin ne?\n🌐 ${WEB_BASE}/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama/${utm("zam2027")}\n📱 ${APP_URL}\n#2027Zam #AsgariÜcret`,
        `🗓️ 2027'de harçlar %${fmtTr(ydo, 2)} artıyor!\nYeni MTV, Pasaport, IMEI ve Ocak 2027 memur/emekli/asgari ücret zam simülasyonu:\n🌐 ${WEB_BASE}/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama/${utm("zam2027")}\n📱 ${APP_URL}\n#2027Zam #MemurZammı #Emekli`,
        `⚡ Ocak 2027'de maaşın ne kadar artacak?\nMemur, SSK/Bağ-Kur emekli ve asgari ücret senaryolarını 5 saniyede hesapla:\n🌐 ${WEB_BASE}/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama/${utm("zam2027")}\n📱 ${APP_URL}\n#AsgariÜcret #MemurZammı #YDO`,
      ][v],
    },
    // 3: 2026 Gross-to-Net Salary (dynamic gross!)
    {
      topic: "2026 Brüt-Net Maaş",
      tweet: [
        `💼 ${fmtTr(grossScenario)} TL brüt maaş yıl sonuna doğru kaç TL net düşer?\nAsgari ücret istisnası + %15–%40 GİB dilimleriyle 12 aylık bordronu gör!\n🌐 ${WEB_BASE}/hesaplayicilar/brutten-nete-maas-hesaplama/${utm("maas")}\n📱 ${APP_URL}\n#MaaşHesaplama #Bordro`,
        `🧾 Bu ay vergi dilimi maaşını ne kadar etkiledi?\n12 aylık kümülatif gelir vergisi + SGK tablosunu üyelik açmadan hesapla:\n🌐 ${WEB_BASE}/hesaplayicilar/brutten-nete-maas-hesaplama/${utm("maas")}\n📱 ${APP_URL}\n#GelirVergisi #MaaşHesaplama`,
        `📊 İş teklifi brüt mü? Sürpriz yaşama!\n${fmtTr(grossScenario)} TL brütte Ocak–Aralık net maaş değişimini 5 saniyede simüle et:\n🌐 ${WEB_BASE}/hesaplayicilar/brutten-nete-maas-hesaplama/${utm("maas")}\n📱 ${APP_URL}\n#Bordro #Kariyer #Finans`,
      ][v],
    },
    // 4: Housing & Personal Loans (dynamic loan amount!)
    {
      topic: "Konut & İhtiyaç Kredisi",
      tweet: [
        `🏠 ${fmtTr(houseAmt)} TL konut kredisi (120 ay) aylık taksiti ne?\n• En uygun: ${topHouse.bank} %${fmtTr(topHouse.monthlyRatePct, 2)} → ₺${fmtTr(houseMonthly)}/ay\n• İhtiyaç: ${topPers.bank} %${fmtTr(topPers.monthlyRatePct, 2)}\n🌐 ${WEB_BASE}/banka-faiz-oranlari/${utm("kredi")}\n📱 ${APP_URL}\n#KonutKredisi #KrediFaizi`,
        `🏦 20 bankanın güncel konut & ihtiyaç kredisi oranları!\nKonutta KKDF/BSMV %0, ihtiyaçta %30 vergi farkını net gör:\n🌐 ${WEB_BASE}/banka-faiz-oranlari/${utm("kredi")}\n📱 ${APP_URL}\n#İhtiyaçKredisi #KonutKredisi`,
        `📉 Kredi çekmeden önce toplam geri ödemeyi gördün mü?\n${topHouse.bank} %${fmtTr(topHouse.monthlyRatePct, 2)} konut | ${topPers.bank} %${fmtTr(topPers.monthlyRatePct, 2)} ihtiyaç — 20 bankayı kıyasla:\n🌐 ${WEB_BASE}/banka-faiz-oranlari/${utm("kredi")}\n📱 ${APP_URL}\n#KrediHesaplama #Banka`,
      ][v],
    },
    // 5: 2026 Severance & Notice Pay
    {
      topic: "Kıdem & İhbar Tazminatı",
      tweet: [
        `⚖️ 2026 2. Yarı Kıdem Tazminatı Tavanı: ₺${fmtTr(cap, 2)}\nYol, yemek ve ikramiyeyi ekleyip net kıdem + ihbar tazminatını hesapla!\n🌐 ${WEB_BASE}/hesaplayicilar/kidem-ve-ihbar-tazminati-hesaplama/${utm("kidem")}\n📱 ${APP_URL}\n#KıdemTazminatı #ÇalışmaHayatı`,
        `📋 Kıdem tazminatından gelir vergisi değil sadece %0,759 damga vergisi kesilir!\n2026 tavanıyla (₺${fmtTr(cap, 2)}) net alacağını hesapla:\n🌐 ${WEB_BASE}/hesaplayicilar/kidem-ve-ihbar-tazminati-hesaplama/${utm("kidem")}\n📱 ${APP_URL}\n#KıdemTazminatı #İhbar`,
        `💼 İş değişikliği planlıyorsan giydirilmiş brütü unutma!\nYol + yemek + prim dahil kıdem & ihbar hesabını 5 saniyede yap:\n🌐 ${WEB_BASE}/hesaplayicilar/kidem-ve-ihbar-tazminati-hesaplama/${utm("kidem")}\n📱 ${APP_URL}\n#KıdemTazminatı #Kariyer`,
      ][v],
    },
    // 6: E-Commerce Net Profit
    {
      topic: "E-Ticaret Kâr & ROAS",
      tweet: [
        `🛒 Trendyol, Hepsiburada veya Amazon'da ciroya aldanma!\nKomisyon, kargo, KDV, reklam ve iade yükünü düşüp gerçek kârını gör.\n🌐 ${WEB_BASE}/hesaplayicilar/e-ticaret-kar-komisyon-hesaplama/${utm("eticaret")}\n📱 ${APP_URL}\n#ETicaret #TrendyolSatıcı`,
        `📦 Pazaryerinde başabaş ROAS'ını biliyor musun?\nKargo + komisyon + hizmet bedeli + %6 iade etkisiyle net sipariş kârını hesapla:\n🌐 ${WEB_BASE}/hesaplayicilar/e-ticaret-kar-komisyon-hesaplama/${utm("eticaret")}\n📱 ${APP_URL}\n#ETicaret #KârHesaplama`,
        `💡 Kâr ettiğini sanıp zarar eden satıcılardan olma!\nTrendyol, Hepsiburada, Amazon FBA & Etsy net kâr aracı ücretsiz:\n🌐 ${WEB_BASE}/hesaplayicilar/e-ticaret-kar-komisyon-hesaplama/${utm("eticaret")}\n📱 ${APP_URL}\n#ETicaret #Girişimcilik`,
      ][v],
    },
  ];

  const todayX = xTemplates[topicIdx];

  const igWeeklyCaption = [
    `📊 FinValio Haftalık Finans Özeti (${ist.toISOString().slice(0, 10)})`,
    ``,
    `• En yüksek 32 gün mevduat: ${topDep.bank} %${fmtTr(topDep.ratePct, 2)} (${fmtTr(principal)} TL → +₺${fmtTr(netDep)} net)`,
    `• En uygun konut kredisi: ${topHouse.bank} aylık %${fmtTr(topHouse.monthlyRatePct, 2)}`,
    `• 2027 Resmî YDO: %${fmtTr(ydo, 2)} | 2026 Kıdem Tavanı: ₺${fmtTr(cap, 2)}`,
    fx?.usdTry ? `• Canlı TCMB: USD ₺${fmtTr(fx.usdTry, 2)} | EUR ₺${fmtTr(fx.eurTry || 0, 2)}` : "",
    ``,
    `15 ücretsiz finans hesaplayıcısı — üyelik yok, veri toplama yok! 🔒`,
    `🌐 Web: ${WEB_BASE}/`,
    `📱 Android Uygulama İndir: ${APP_URL}`,
    `(Tıklanabilir bağlantılar profil biyografimizde 👆)`,
    ``,
    `Kaydetmeyi ve arkadaşlarına göndermeyi unutma 💾`,
    `#finvalio #finans #mevduatfaizi #bankafaizleri #maaşhesaplama #2027zam #asgariücret #konutkredisi #kıdemtazminatı #kişiselfinans #yatırım #ekonomi`,
  ]
    .filter((l) => l !== "")
    .join("\n");

  return {
    generatedAt: new Date().toISOString(),
    istanbulDate: ist.toISOString().slice(0, 10),
    topic: todayX.topic,
    xTweet: todayX.tweet,
    igStoryImageUrl: `${PUBLIC_MEDIA_BASE}/today-story.png?v=${Date.now()}`,
    igWeeklyImageUrl: `${PUBLIC_MEDIA_BASE}/weekly-post.png?v=${Date.now()}`,
    igWeeklyCaption,
    webUrl: `${WEB_BASE}/`,
    appDownloadUrl: APP_URL,
  };
}

// RFC 5849 OAuth 1.0a signature for Official X API v2 (zero external packages)
function buildOAuth1Header(method, url, { apiKey, apiSecret, accessToken, accessSecret }) {
  const oauthParams = {
    oauth_consumer_key: apiKey,
    oauth_nonce: crypto.randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_token: accessToken,
    oauth_version: "1.0",
  };
  const enc = (s) =>
    encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

  const paramString = Object.keys(oauthParams)
    .sort()
    .map((k) => `${enc(k)}=${enc(oauthParams[k])}`)
    .join("&");

  const baseString = `${method.toUpperCase()}&${enc(url)}&${enc(paramString)}`;
  const signingKey = `${enc(apiSecret)}&${enc(accessSecret)}`;
  oauthParams.oauth_signature = crypto
    .createHmac("sha1", signingKey)
    .update(baseString)
    .digest("base64");

  const headerVal = Object.keys(oauthParams)
    .sort()
    .map((k) => `${enc(k)}="${enc(oauthParams[k])}"`)
    .join(", ");
  return `OAuth ${headerVal}`;
}

async function postToX(text) {
  const creds = {
    apiKey: process.env.X_API_KEY || "",
    apiSecret: process.env.X_API_SECRET || "",
    accessToken: process.env.X_ACCESS_TOKEN || "",
    accessSecret: process.env.X_ACCESS_SECRET || "",
  };
  if (!creds.apiKey || !creds.apiSecret || !creds.accessToken || !creds.accessSecret) {
    console.log("[X] Skipping live post: X_API_KEY/SECRET/ACCESS_TOKEN/SECRET not set in social.env");
    return { skipped: true, reason: "missing_x_credentials" };
  }

  const endpoint = "https://api.x.com/2/tweets";
  const authHeader = buildOAuth1Header("POST", endpoint, creds);
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`X API HTTP ${res.status}: ${JSON.stringify(data)}`);
  console.log("[X] Published tweet ID:", data?.data?.id);
  return { ok: true, tweetId: data?.data?.id };
}

async function postToInstagram({ imageUrl, caption, isStory }) {
  const igUserId = process.env.IG_USER_ID || "";
  const igToken = process.env.IG_ACCESS_TOKEN || "";
  if (!igUserId || !igToken) {
    console.log("[IG] Skipping live post: IG_USER_ID/IG_ACCESS_TOKEN not set in social.env");
    return { skipped: true, reason: "missing_ig_credentials" };
  }

  const createParams = new URLSearchParams({
    image_url: imageUrl,
    access_token: igToken,
  });
  if (isStory) {
    createParams.set("media_type", "STORIES");
  } else if (caption) {
    createParams.set("caption", caption);
  }

  const createRes = await fetch(`https://graph.facebook.com/v21.0/${igUserId}/media`, {
    method: "POST",
    body: createParams,
  });
  const createJson = await createRes.json();
  if (!createRes.ok || !createJson.id) {
    throw new Error(`IG create failed: ${JSON.stringify(createJson)}`);
  }

  // Wait briefly for Meta to fetch the image from api.finvalio.com/social/
  await new Promise((r) => setTimeout(r, 5000));

  const pubParams = new URLSearchParams({
    creation_id: createJson.id,
    access_token: igToken,
  });
  const pubRes = await fetch(`https://graph.facebook.com/v21.0/${igUserId}/media_publish`, {
    method: "POST",
    body: pubParams,
  });
  const pubJson = await pubRes.json();
  if (!pubRes.ok || !pubJson.id) {
    throw new Error(`IG publish failed: ${JSON.stringify(pubJson)}`);
  }
  console.log(`[IG] Published ${isStory ? "Story" : "Feed Post"} ID:`, pubJson.id);
  return { ok: true, mediaId: pubJson.id };
}

function appendLog(entry) {
  let logs = [];
  try {
    if (fs.existsSync(LOG_FILE)) logs = JSON.parse(fs.readFileSync(LOG_FILE, "utf8"));
  } catch {}
  logs.unshift({ ts: new Date().toISOString(), ...entry });
  fs.writeFileSync(LOG_FILE, JSON.stringify(logs.slice(0, 60), null, 2), "utf8");
}

function publishMarketCloseToRss(marketData) {
  const state = loadFeedsState();
  const dateStr = marketData.istanbulDate;
  const nowIso = new Date().toISOString();

  const upsert = (list, item) => {
    const filtered = list.filter((x) => x.guid !== item.guid);
    return [item, ...filtered].slice(0, 12);
  };

  // Copy today-market-story.png (9:16 IG) & build 8s music MP4 Video Story + copy today-market-x.png (16:9 X)
  const datedFile = `story-close-${dateStr}.png`;
  const datedVideoFile = `story-close-${dateStr}.mp4`;
  const src = path.join(MEDIA_DIR, "today-market-story.png");
  const dst = path.join(MEDIA_DIR, datedFile);
  const dstVideo = path.join(MEDIA_DIR, datedVideoFile);
  let imageBytes = 0;
  let videoBytes = 0;
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dst);
    imageBytes = fs.statSync(dst).size;
    pruneOldDatedImages("story-close", ".png", 7);
    videoBytes = buildStoryVideoSafe(
      src,
      dstVideo,
      path.join(MEDIA_DIR, "today-market-story.mp4"),
      "market"
    );
    pruneOldDatedImages("story-close", ".mp4", 3);
  }

  const datedXFile = `x-close-${dateStr}.png`;
  const srcX = path.join(MEDIA_DIR, "today-market-x.png");
  const dstX = path.join(MEDIA_DIR, datedXFile);
  let xImageBytes = 0;
  if (fs.existsSync(srcX)) {
    fs.copyFileSync(srcX, dstX);
    xImageBytes = fs.statSync(dstX).size;
    pruneOldDatedImages("x-close", ".png", 7);
  }

  state.x = upsert(state.x, {
    guid: `finvalio-x-close-${dateStr}`,
    title: `FinValio Piyasa Kapanışı & Doğrulanmış Finans (${dateStr})`,
    link: `${WEB_BASE}/`,
    description: marketData.xTweet,
    imageUrl: xImageBytes ? `${PUBLIC_MEDIA_BASE}/${datedXFile}` : undefined,
    imageBytes: xImageBytes,
    pubDate: nowIso,
  });

  state.igStory = upsert(state.igStory, {
    guid: `finvalio-ig-story-close-${dateStr}`,
    title: `FinValio Gün Sonu Piyasa Hikâyesi (${dateStr})`,
    link: `${WEB_BASE}/`,
    description: `📊 Gün Sonu Piyasa Kapanışı & Doğrulanmış Finans (${dateStr})\n🌐 ${WEB_BASE}/\n📱 Android: ${APP_URL}`,
    imageUrl: `${PUBLIC_MEDIA_BASE}/${datedFile}`,
    imageBytes,
    videoUrl: videoBytes ? `${PUBLIC_MEDIA_BASE}/${datedVideoFile}` : undefined,
    videoBytes,
    pubDate: nowIso,
  });

  fs.writeFileSync(FEEDS_STATE_FILE, JSON.stringify(state, null, 2), "utf8");

  writeRssXml("rss-x.xml", {
    title: "FinValio Günlük X Akışı",
    description: "FinValio günlük 2026-2027 maaş, vergi, banka faizi ve gün sonu piyasa X gönderileri",
    link: `${WEB_BASE}/`,
    items: state.x,
  });
  writeRssXml("rss-ig-story.xml", {
    title: "FinValio Günlük Instagram Hikâye Akışı",
    description: "FinValio günlük 9:16 finans özeti ve gün sonu borsa hikâye görselleri",
    link: `${WEB_BASE}/`,
    items: state.igStory,
  });

  return { datedImageUrl: `${PUBLIC_MEDIA_BASE}/${datedFile}`, xWeightedLength: marketData.xWeightedLength };
}

async function main() {
  const modeIdx = process.argv.indexOf("--run");
  const mode = modeIdx !== -1 ? process.argv[modeIdx + 1] : "preview";

  // Dedicated Mode: Verified End-of-Day Market Close & Tier-1 Financial News (Mon-Fri 18:30 TRT)
  if (mode === "market-close" || mode === "market-close-preview") {
    if (!fs.existsSync(MARKET_CLOSE_SCRIPT)) {
      throw new Error(`Missing ${MARKET_CLOSE_SCRIPT}`);
    }
    const pyArgs = mode === "market-close-preview" ? [MARKET_CLOSE_SCRIPT, "--preview"] : [MARKET_CLOSE_SCRIPT];
    execFileSync("python3", pyArgs, { stdio: "inherit" });
    const marketData = JSON.parse(fs.readFileSync(path.join(MEDIA_DIR, "today-market-close.json"), "utf8"));
    let result = {
      mode,
      ok: true,
      bistOpen: marketData.bistStatus?.open,
      critical: marketData.criticalEvent?.kind || null,
      headlines: marketData.news?.length || 0,
      xWeightedLength: marketData.xWeightedLength,
    };
    if (mode === "market-close") {
      const rssRes = publishMarketCloseToRss(marketData);
      result = { ...result, ...rssRes };
    } else {
      console.log("[market-close-preview] Generated live market story + 16:9 X card & JSON (RSS & seen-headlines untouched)");
    }
    appendLog({ ...result, topic: "Gün Sonu Piyasa & Doğrulanmış Finans" });
    console.log("Result:", JSON.stringify(result));
    return;
  }

  // 1. Render fresh live PNG graphics via Python/Pillow
  if (fs.existsSync(RENDER_SCRIPT)) {
    execFileSync("python3", [RENDER_SCRIPT], { stdio: "inherit" });
  }

  // 2. Fetch live rates & bank rates from local FinValio API
  const [ratesRes, bankRes] = await Promise.all([
    fetch(`${API_BASE}/v1/rates`).then((r) => r.json()),
    fetch(`${API_BASE}/v1/bank-rates`).then((r) => r.json()),
  ]);

  const content = buildDailyContent(ratesRes.rates, ratesRes.fx, bankRes.bankRates);
  fs.writeFileSync(path.join(MEDIA_DIR, "today-copy.json"), JSON.stringify(content, null, 2), "utf8");

  // 3. Publish fresh RSS 2.0 XML feeds for $0/month Zapier -> Buffer / Instagram automation
  updateRssFeeds(mode, content);

  let result = { mode, ok: true };
  if (mode === "x-daily") {
    result = { mode, ...(await postToX(content.xTweet)) };
  } else if (mode === "ig-story") {
    result = { mode, ...(await postToInstagram({ imageUrl: content.igStoryImageUrl, isStory: true })) };
  } else if (mode === "ig-weekly") {
    result = {
      mode,
      ...(await postToInstagram({
        imageUrl: content.igWeeklyImageUrl,
        caption: content.igWeeklyCaption,
        isStory: false,
      })),
    };
  } else {
    console.log("[preview] Generated fresh graphics + today-copy.json");
  }

  appendLog({ ...result, topic: content.topic });
  console.log("Result:", JSON.stringify(result));
}

main().catch(async (err) => {
  console.error("Social bot error:", err);
  appendLog({ ok: false, error: err.message });
  // Report cron errors to local FinValio API telemetry so failures never go silent (/v1/admin/stats)
  try {
    const modeIdx = process.argv.indexOf("--run");
    const mode = modeIdx !== -1 ? process.argv[modeIdx + 1] : "unknown";
    await fetch(`${API_BASE}/v1/telemetry/error`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform: "web",
        version: "social-bot-v2",
        path: `/social-bot/${mode}`,
        message: String(err.message || err).slice(0, 280),
        stack: String(err.stack || "").slice(0, 550),
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {}
  process.exit(1);
});
