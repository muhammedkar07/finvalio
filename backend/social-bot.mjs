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
const LOG_FILE = path.join(MEDIA_DIR, "publish-log.json");

fs.mkdirSync(MEDIA_DIR, { recursive: true });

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

function buildDailyContent(rates, fx, bankRates) {
  const ist = getIstanbulDate();
  const dow = ist.getUTCDay(); // 0=Sun .. 6=Sat
  const topDep = [...bankRates.tr.deposits32Day].sort((a, b) => b.ratePct - a.ratePct)[0];
  const topDep2 = [...bankRates.tr.deposits32Day].sort((a, b) => b.ratePct - a.ratePct)[1];
  const topHouse = [...bankRates.tr.housingLoans].sort((a, b) => a.monthlyRatePct - b.monthlyRatePct)[0];
  const topPers = [...bankRates.tr.personalLoans].sort((a, b) => a.monthlyRatePct - b.monthlyRatePct)[0];
  const stopaj = bankRates.tr.defaultDepositStopajPct || 17.5;
  const net500k = 500000 * (topDep.ratePct / 100) * (32 / 365) * (1 - stopaj / 100);
  const ydo = rates.tr.ydo2027OfficialPct;
  const cap = rates.tr.severanceCap2026H2;
  const usdLine = fx?.usdTry ? `USD/TRY ₺${fmtTr(fx.usdTry, 2)} • ` : "";

  const xTemplates = [
    // Sunday (0): FIRE & Tapu/MTV
    {
      topic: "FIRE & Tapu/MTV",
      tweet: `2026–2027 finans planını şansa bırakma 📊\n\n• 2027 Resmî YDO: %${fmtTr(ydo, 2)}\n• En yüksek mevduat: ${topDep.bank} %${fmtTr(topDep.ratePct, 2)}\n• %4 kuralıyla FIRE emeklilik & tapu harcı tek ekranda!\n\n🌐 ${WEB_BASE}/\n📱 Android: ${APP_URL}\n\n#Finans #Yatırım #FinansalÖzgürlük`,
    },
    // Monday (1): Bank Deposit Rates
    {
      topic: "Banka Mevduat Oranları",
      tweet: `🏦 Güncel 32 Günlük Mevduat Liderleri:\n1️⃣ ${topDep.bank}: %${fmtTr(topDep.ratePct, 2)} (500K TL → +₺${fmtTr(net500k)} net)\n2️⃣ ${topDep2.bank}: %${fmtTr(topDep2.ratePct, 2)}\n\n13 bankayı stopaj dahil anlık kıyasla:\n🌐 ${WEB_BASE}/banka-faiz-oranlari/\n📱 App: ${APP_URL}\n\n#MevduatFaizi #Ekonomi #BankaFaizleri`,
    },
    // Tuesday (2): Jan 2027 Raises & YDO
    {
      topic: "Ocak 2027 Zam & YDO",
      tweet: `📈 Ocak 2027 yaklaşıyor!\n• Resmî YDO: %${fmtTr(ydo, 2)} (MTV, Pasaport, IMEI)\n• 4 aylık kesinleşen memur zammı: %${fmtTr(rates.tr.jan2027Memur4MonthConfirmedTotalPct, 2)}\n\nKendi maaş & emekli zammını hesapla:\n🌐 ${WEB_BASE}/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama/\n📱 App: ${APP_URL}\n\n#2027Zam #AsgariÜcret #MemurZammı`,
    },
    // Wednesday (3): 2026 Gross-to-Net Salary
    {
      topic: "2026 Brüt-Net Maaş",
      tweet: `💼 2026 brüt maaşından yıl sonuna kadar her ay kaç TL net kalır?\n\nAsgari ücret vergi istisnası + %15–%40 kümülatif GİB dilimleriyle 12 aylık bordronu 5 saniyede gör!\n\n🌐 ${WEB_BASE}/hesaplayicilar/brutten-nete-maas-hesaplama/\n📱 App: ${APP_URL}\n\n#MaaşHesaplama #GelirVergisi #Bordro`,
    },
    // Thursday (4): Housing & Personal Loans
    {
      topic: "Konut & İhtiyaç Kredisi",
      tweet: `🏠 Bankaların Güncel Kredi Oranları:\n• En uygun konut: ${topHouse.bank} %${fmtTr(topHouse.monthlyRatePct, 2)}\n• En uygun ihtiyaç: ${topPers.bank} %${fmtTr(topPers.monthlyRatePct, 2)}\n\nKKDF + BSMV dahil tüm taksitleri kıyasla:\n🌐 ${WEB_BASE}/banka-faiz-oranlari/\n📱 App: ${APP_URL}\n\n#KonutKredisi #İhtiyaçKredisi #KrediFaizi`,
    },
    // Friday (5): 2026 Severance & Notice Pay
    {
      topic: "Kıdem & İhbar Tazminatı",
      tweet: `⚖️ 2026 2. Yarı Kıdem Tazminatı Tavanı: ₺${fmtTr(cap, 2)}\n\nYol, yemek ve ikramiyelerini dahil edip giydirilmiş brüt üzerinden net kıdem + ihbar tazminatını hesapla:\n\n🌐 ${WEB_BASE}/hesaplayicilar/kidem-ve-ihbar-tazminati-hesaplama/\n📱 App: ${APP_URL}\n\n#KıdemTazminatı #İhbarTazminatı #ÇalışmaHayatı`,
    },
    // Saturday (6): E-Commerce Net Profit
    {
      topic: "E-Ticaret Kâr & ROAS",
      tweet: `🛒 Trendyol, Hepsiburada veya Amazon'da ciroya aldanma!\n\nKomisyon, kargo, hizmet bedeli, ödenecek KDV, reklam ve iade yükünü düşüp gerçek sipariş kârını gör.\n${usdLine}Ücretsiz:\n🌐 ${WEB_BASE}/hesaplayicilar/e-ticaret-kar-komisyon-hesaplama/\n📱 App: ${APP_URL}\n\n#ETicaret #TrendyolSatıcı #KârHesaplama`,
    },
  ];

  const todayX = xTemplates[dow];

  const igWeeklyCaption = [
    `📊 FinValio Haftalık Finans Özeti (${ist.toISOString().slice(0, 10)})`,
    ``,
    `• En yüksek 32 gün mevduat: ${topDep.bank} %${fmtTr(topDep.ratePct, 2)} (500.000 TL → +₺${fmtTr(net500k)} net)`,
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

async function main() {
  const modeIdx = process.argv.indexOf("--run");
  const mode = modeIdx !== -1 ? process.argv[modeIdx + 1] : "preview";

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

main().catch((err) => {
  console.error("Social bot error:", err);
  appendLog({ ok: false, error: err.message });
  process.exit(1);
});
