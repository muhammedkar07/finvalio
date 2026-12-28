import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4000);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const SOCIAL_MEDIA_DIR = process.env.SOCIAL_MEDIA_DIR || path.join(__dirname, "social-media");
const ADMIN_TOKEN = process.env.FINVALIO_ADMIN_TOKEN || "";
const RATES_GITHUB_URL =
  process.env.RATES_GITHUB_URL ||
  "https://raw.githubusercontent.com/muhammedkar07/finvalio/main/src/data/rates.json";
const BANK_RATES_GITHUB_URL =
  process.env.BANK_RATES_GITHUB_URL ||
  "https://raw.githubusercontent.com/muhammedkar07/finvalio/main/src/data/bank-rates.json";

fs.mkdirSync(DATA_DIR, { recursive: true });
const DEVICES_FILE = path.join(DATA_DIR, "devices.json");
const RATES_CACHE_FILE = path.join(DATA_DIR, "rates-cache.json");
const BANK_RATES_CACHE_FILE = path.join(DATA_DIR, "bank-rates-cache.json");
const FX_CACHE_FILE = path.join(DATA_DIR, "fx-cache.json");
const TELEMETRY_FILE = path.join(DATA_DIR, "telemetry.json");
const ERRORS_FILE = path.join(DATA_DIR, "errors.json");

const MAX_DEVICES = 100000;
const MAX_ERROR_ENTRIES = 200;

// Simple sliding-window per-IP rate limiter
const rateBuckets = new Map();
function isRateLimited(ip, bucketKey, maxReqs, windowMs) {
  const now = Date.now();
  const key = `${bucketKey}:${ip}`;
  let entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    rateBuckets.set(key, entry);
  }
  entry.count += 1;
  return entry.count > maxReqs;
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateBuckets.entries()) {
    if (now > entry.resetAt) rateBuckets.delete(key);
  }
}, 5 * 60 * 1000);

function getClientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return xff.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function atomicWriteJson(filePath, obj) {
  const tmp = `${filePath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), "utf8");
  fs.renameSync(tmp, filePath);
}

// Fallback default rates bundled in case of offline boot
const FALLBACK_RATES = {
  lastUpdated: "2026-11-29",
  tr: {
    currentYear: 2026,
    minWage2026Gross: 33030,
    minWage2026Net: 28075.5,
    severanceCap2026H1: 64948.77,
    severanceCap2026H2: 73729.87,
    ydo2027OfficialPct: 27.83,
    legalRentIncreaseCapPct: 31.23,
    legalRentIncreaseMonth: "Kasım 2026",
    jan2027Memur4MonthConfirmedTotalPct: 6.27,
    jan2027MemurProjectedTotalPct: 7.8,
    jan2027SskBagkurProjectedTotalPct: 13.5,
  },
  us: {
    cola2027OfficialPct: 3.6,
    cola2027AvgRetiredBenefitMonthly: 2170,
  },
};

let state = {
  rates: FALLBACK_RATES,
  ratesSyncedAt: null,
  bankRates: null,
  bankRatesSyncedAt: null,
  fx: {
    base: "TRY",
    usdTry: null,
    eurTry: null,
    gbpTry: null,
    source: "TCMB",
    updatedAt: null,
  },
  announcements: {
    tr: [
      {
        id: "asgari-ucret-2027",
        badge: "RESMÎ • 2027",
        title: "2027 Net Asgari Ücret 36.521 TL (+%30,08) Oldu",
        body: "1 Ocak 2027 itibarıyla net 36.521 TL, işveren desteği 2.270 TL. 2027 zam, kıdem ve %27,83 YDO hesabını görün.",
        targetCalc: "raises-2027",
        updatedAt: "2026-12-22",
      },
      {
        id: "borc-yapilandirma-2026",
        badge: "BDDK & GİB",
        title: "48 Ay Kredi Kartı (%2,94) & 72 Ay Vergi (%18) Yapılandırması",
        body: "BDDK 48 ay kart/kredi ve GİB Seri: B Sıra No: 21 %18 tecil faizli taksit planınızı anında hesaplayın.",
        targetCalc: "debt-restructuring",
        updatedAt: "2026-12-22",
      },
      {
        id: "ydo-2027",
        badge: "RESMÎ GAZETE",
        title: "2027 YDO %27,83 & 5 Aylık Kesinleşen Memur Zammı %7,45",
        body: "2027 MTV, Pasaport (17.142 TL), IMEI (69.358 TL) ve 4 Ocak'ta kesinleşecek memur/emekli zamlarını hesaplayın.",
        targetCalc: "raises-2027",
        updatedAt: "2026-12-25",
      },
    ],
    en: [
      {
        id: "us-2027-irs-cola",
        badge: "2027 OFFICIAL",
        title: "US 2027 IRS Tax Brackets & +3.6% SSA COLA Live",
        body: "Compare your 2026 vs. 2027 take-home pay ($16,600 Single std. deduction) and all 50 US states.",
        targetCalc: "raises-2027",
        updatedAt: "2026-12-22",
      },
      {
        id: "tr-2027-debt-minwage",
        badge: "NEW",
        title: "Turkey 2027 Min Wage (36,521 TRY) & Debt Restructuring Tool",
        body: "Simulate BDDK 48-month credit card/loan restructuring (2.94% cap) and GİB 18% tax deferral up to 72 months.",
        targetCalc: "debt-restructuring",
        updatedAt: "2026-12-22",
      },
    ],
  },
};

// Strictly anonymous aggregate telemetry counters (ZERO PII)
let telemetry = {
  totalEvents: 0,
  byEvent: {},
  byCalc: {},
  byPlatform: {},
  byLocale: {},
  byDay: {},
  updatedAt: null,
};
let telemetryDirty = false;

// Deduplicated anonymous crash/error log (capped at MAX_ERROR_ENTRIES)
let errorLog = [];
let errorDirty = false;

// Load persisted caches from disk on boot
try {
  if (fs.existsSync(RATES_CACHE_FILE)) {
    const cached = JSON.parse(fs.readFileSync(RATES_CACHE_FILE, "utf8"));
    if (cached?.rates) {
      state.rates = cached.rates;
      state.ratesSyncedAt = cached.ratesSyncedAt || null;
    }
  }
  if (fs.existsSync(BANK_RATES_CACHE_FILE)) {
    const cached = JSON.parse(fs.readFileSync(BANK_RATES_CACHE_FILE, "utf8"));
    if (cached?.bankRates) {
      state.bankRates = cached.bankRates;
      state.bankRatesSyncedAt = cached.bankRatesSyncedAt || null;
    }
  }
  if (fs.existsSync(FX_CACHE_FILE)) {
    const cached = JSON.parse(fs.readFileSync(FX_CACHE_FILE, "utf8"));
    if (cached?.usdTry && cached?.eurTry) {
      state.fx = cached;
    }
  }
  if (fs.existsSync(TELEMETRY_FILE)) {
    const loaded = JSON.parse(fs.readFileSync(TELEMETRY_FILE, "utf8"));
    if (loaded && typeof loaded.totalEvents === "number") telemetry = loaded;
  }
  if (fs.existsSync(ERRORS_FILE)) {
    const loaded = JSON.parse(fs.readFileSync(ERRORS_FILE, "utf8"));
    if (Array.isArray(loaded)) errorLog = loaded.slice(0, MAX_ERROR_ENTRIES);
  }
} catch (err) {
  console.error("Failed loading disk caches:", err.message);
}

// Persistent device store for Expo Push Notifications
let devicesMap = new Map();
try {
  if (fs.existsSync(DEVICES_FILE)) {
    const arr = JSON.parse(fs.readFileSync(DEVICES_FILE, "utf8"));
    for (const d of arr) {
      if (d?.token) devicesMap.set(d.token, d);
    }
  }
} catch (err) {
  console.error("Failed loading devices:", err.message);
}

function saveDevices() {
  atomicWriteJson(DEVICES_FILE, [...devicesMap.values()]);
}

function flushTelemetry() {
  try {
    if (telemetryDirty) {
      atomicWriteJson(TELEMETRY_FILE, telemetry);
      telemetryDirty = false;
    }
    if (errorDirty) {
      atomicWriteJson(ERRORS_FILE, errorLog);
      errorDirty = false;
    }
  } catch (err) {
    console.warn("[telemetry] Flush failed:", err.message);
  }
}
setInterval(flushTelemetry, 30 * 1000);

function recordTelemetryEvent({ event, calcId, platform, locale, source, medium, campaign }) {
  const day = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 10);
  telemetry.totalEvents += 1;
  telemetry.byEvent[event] = (telemetry.byEvent[event] || 0) + 1;
  if (calcId) telemetry.byCalc[calcId] = (telemetry.byCalc[calcId] || 0) + 1;
  telemetry.byPlatform[platform] = (telemetry.byPlatform[platform] || 0) + 1;
  telemetry.byLocale[locale] = (telemetry.byLocale[locale] || 0) + 1;
  telemetry.byDay[day] = (telemetry.byDay[day] || 0) + 1;

  if (!telemetry.byDayDetail || typeof telemetry.byDayDetail !== "object") {
    telemetry.byDayDetail = {};
  }
  if (!telemetry.byDayDetail[day]) {
    telemetry.byDayDetail[day] = {
      total: 0,
      webViews: 0,
      mobileOpens: 0,
      calcUses: 0,
      byEvent: {},
      byCalc: {},
      bySource: {},
      byMedium: {},
      byCampaign: {},
      byLocale: {},
    };
  }
  const d = telemetry.byDayDetail[day];
  d.total += 1;
  if (platform === "web") d.webViews += 1;
  if (platform !== "web" && event === "app_open") d.mobileOpens += 1;
  if (calcId || event === "calculator_open") d.calcUses += 1;
  d.byEvent[event] = (d.byEvent[event] || 0) + 1;
  if (calcId) d.byCalc[calcId] = (d.byCalc[calcId] || 0) + 1;
  if (source) d.bySource[source] = (d.bySource[source] || 0) + 1;
  if (medium) {
    if (!d.byMedium) d.byMedium = {};
    d.byMedium[medium] = (d.byMedium[medium] || 0) + 1;
  }
  if (campaign) {
    if (!d.byCampaign) d.byCampaign = {};
    d.byCampaign[campaign] = (d.byCampaign[campaign] || 0) + 1;
  }
  d.byLocale[locale] = (d.byLocale[locale] || 0) + 1;

  // Prune day counters older than 90 days (60 days for detail buckets)
  const days = Object.keys(telemetry.byDay).sort();
  if (days.length > 90) {
    for (const old of days.slice(0, days.length - 90)) delete telemetry.byDay[old];
  }
  const detailDays = Object.keys(telemetry.byDayDetail).sort();
  if (detailDays.length > 60) {
    for (const old of detailDays.slice(0, detailDays.length - 60)) delete telemetry.byDayDetail[old];
  }
  telemetry.updatedAt = new Date().toISOString();
  telemetryDirty = true;
}

function recordErrorEvent({ platform, version, path: errPath, message, stack }) {
  const now = new Date().toISOString();
  const key = `${platform}|${errPath}|${message}`;
  const existing = errorLog.find((e) => e.key === key);
  if (existing) {
    existing.count += 1;
    existing.lastSeen = now;
    if (version) existing.version = version;
  } else {
    errorLog.unshift({
      key,
      platform,
      version: version || "unknown",
      path: errPath,
      message,
      stack: stack || "",
      count: 1,
      firstSeen: now,
      lastSeen: now,
    });
    if (errorLog.length > MAX_ERROR_ENTRIES) {
      errorLog.length = MAX_ERROR_ENTRIES;
    }
  }
  errorDirty = true;
}

async function syncRatesFromGitHub() {
  try {
    const res = await fetch(RATES_GITHUB_URL, {
      headers: { "User-Agent": "FinValio-API/1.1" },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = await res.json();
    if (parsed?.tr && parsed?.us) {
      state.rates = parsed;
      state.ratesSyncedAt = new Date().toISOString();
      atomicWriteJson(RATES_CACHE_FILE, {
        rates: state.rates,
        ratesSyncedAt: state.ratesSyncedAt,
      });
      console.log(`[rates] Synced from GitHub (lastUpdated=${parsed.lastUpdated})`);
    }
  } catch (err) {
    console.warn(`[rates] GitHub sync failed (keeping cached): ${err.message}`);
  }
}

let bankRatesFileMtime = 0;

function maybeReloadBankRatesFromDisk() {
  try {
    if (!fs.existsSync(BANK_RATES_CACHE_FILE)) return;
    const mtime = fs.statSync(BANK_RATES_CACHE_FILE).mtimeMs;
    if (mtime > bankRatesFileMtime) {
      const cached = JSON.parse(fs.readFileSync(BANK_RATES_CACHE_FILE, "utf8"));
      if (cached?.bankRates?.tr?.deposits32Day) {
        state.bankRates = cached.bankRates;
        state.bankRatesSyncedAt = cached.bankRatesSyncedAt || new Date(mtime).toISOString();
        bankRatesFileMtime = mtime;
      }
    }
  } catch {}
}

async function syncBankRatesFromGitHub() {
  try {
    maybeReloadBankRatesFromDisk();
    const res = await fetch(BANK_RATES_GITHUB_URL, {
      headers: { "User-Agent": "FinValio-API/1.1" },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = await res.json();
    if (parsed?.tr?.deposits32Day) {
      const currentDate = String(state.bankRates?.lastUpdated || "");
      const incomingDate = String(parsed.lastUpdated || "");
      if (currentDate && incomingDate && currentDate > incomingDate) {
        console.log(`[bank-rates] Keeping fresher local auto-updated rates (${currentDate} > GitHub ${incomingDate})`);
        return;
      }
      state.bankRates = parsed;
      state.bankRatesSyncedAt = new Date().toISOString();
      atomicWriteJson(BANK_RATES_CACHE_FILE, {
        bankRates: state.bankRates,
        bankRatesSyncedAt: state.bankRatesSyncedAt,
      });
      bankRatesFileMtime = fs.existsSync(BANK_RATES_CACHE_FILE)
        ? fs.statSync(BANK_RATES_CACHE_FILE).mtimeMs
        : Date.now();
      console.log(`[bank-rates] Synced from GitHub (lastUpdated=${parsed.lastUpdated})`);
    }
  } catch (err) {
    console.warn(`[bank-rates] GitHub sync failed (keeping cached): ${err.message}`);
  }
}

function extractTcmbRate(xml, code) {
  const blockMatch = xml.match(
    new RegExp(`<Currency[^>]*CurrencyCode="${code}"[^>]*>([\\s\\S]*?)<\\/Currency>`)
  );
  if (!blockMatch) return null;
  const selling = blockMatch[1].match(/<ForexSelling>([0-9.]+)<\/ForexSelling>/);
  const buying = blockMatch[1].match(/<ForexBuying>([0-9.]+)<\/ForexBuying>/);
  const val = Number(selling?.[1] || buying?.[1]);
  return Number.isFinite(val) && val > 0 ? val : null;
}

async function syncLiveFx() {
  try {
    const res = await fetch("https://www.tcmb.gov.tr/kurlar/today.xml", {
      headers: { "User-Agent": "FinValio-API/1.1" },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`TCMB HTTP ${res.status}`);
    const xml = await res.text();
    const usdTry = extractTcmbRate(xml, "USD");
    const eurTry = extractTcmbRate(xml, "EUR");
    const gbpTry = extractTcmbRate(xml, "GBP");
    if (usdTry && eurTry) {
      state.fx = {
        base: "TRY",
        usdTry,
        eurTry,
        gbpTry,
        source: "TCMB (Resmî Kur)",
        updatedAt: new Date().toISOString(),
      };
      try {
        atomicWriteJson(FX_CACHE_FILE, state.fx);
      } catch {}
      console.log(`[fx] TCMB synced: USD=${usdTry} EUR=${eurTry} GBP=${gbpTry}`);
      return;
    }
  } catch (err) {
    console.warn(`[fx] TCMB fetch failed, trying fallback: ${err.message}`);
  }

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`ER-API HTTP ${res.status}`);
    const data = await res.json();
    const tryRate = Number(data?.rates?.TRY);
    const eurPerUsd = Number(data?.rates?.EUR);
    const gbpPerUsd = Number(data?.rates?.GBP);
    if (tryRate > 0 && eurPerUsd > 0) {
      state.fx = {
        base: "TRY",
        usdTry: Number(tryRate.toFixed(4)),
        eurTry: Number((tryRate / eurPerUsd).toFixed(4)),
        gbpTry: gbpPerUsd > 0 ? Number((tryRate / gbpPerUsd).toFixed(4)) : null,
        source: "ExchangeRate-API",
        updatedAt: new Date().toISOString(),
      };
      try {
        atomicWriteJson(FX_CACHE_FILE, state.fx);
      } catch {}
      console.log(`[fx] Fallback synced: USD=${state.fx.usdTry} EUR=${state.fx.eurTry}`);
      return;
    }
  } catch (err) {
    console.warn(`[fx] Fallback FX fetch failed: ${err.message}`);
  }

  // If FX is still empty on cold boot, retry quickly instead of waiting 15 minutes
  if (!state.fx.usdTry) {
    setTimeout(syncLiveFx, 15 * 1000);
  }
}

function sendJson(res, status, data, cacheSeconds = 0, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Cache-Control": cacheSeconds > 0 ? `public, max-age=${cacheSeconds}` : "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 32768) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function isAuthorized(req) {
  if (!ADMIN_TOKEN) return false;
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    const tokenBuf = Buffer.from(token, "utf8");
    const adminBuf = Buffer.from(ADMIN_TOKEN, "utf8");
    if (tokenBuf.length !== adminBuf.length) return false;
    return crypto.timingSafeEqual(tokenBuf, adminBuf);
  } catch {
    return false;
  }
}

async function sendExpoPush({ title, body, locale, data }) {
  const targets = [...devicesMap.values()]
    .filter(
      (d) =>
        (!locale || d.locale === locale) &&
        typeof d.token === "string" &&
        d.token.startsWith("ExponentPushToken[")
    )
    .map((d) => ({
      to: d.token,
      sound: "default",
      title,
      body,
      data: data || {},
    }));

  if (targets.length === 0) return { sent: 0, tickets: [] };

  const tickets = [];
  for (let i = 0; i < targets.length; i += 100) {
    const chunk = targets.slice(i, i + 100);
    const res = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(chunk),
    });
    const json = await res.json();
    tickets.push(json);
  }
  return { sent: targets.length, tickets };
}

const server = http.createServer(async (req, res) => {
  try {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  const clientIp = getClientIp(req);

  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (req.method === "GET" && pathname === "/robots.txt") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" });
    return res.end("User-agent: *\nDisallow: /\n");
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    return res.end();
  }

  const isRead = req.method === "GET" || req.method === "HEAD";
  if (isRead && (pathname === "/" || pathname === "/health")) {
    return sendJson(res, 200, {
      service: "FinValio Mobile & Live Rates API",
      status: "ok",
      uptimeSec: Math.round(process.uptime()),
      ratesLastUpdated: state.rates.lastUpdated,
      bankRatesLastUpdated: state.bankRates?.lastUpdated || null,
      ratesSyncedAt: state.ratesSyncedAt,
      fxUpdatedAt: state.fx.updatedAt,
      registeredDevices: devicesMap.size,
      trackedEvents: telemetry.totalEvents,
      trackedErrors: errorLog.length,
    });
  }

  if (isRead && pathname === "/v1/rates") {
    return sendJson(
      res,
      200,
      {
        rates: state.rates,
        fx: state.fx,
        syncedAt: state.ratesSyncedAt,
      },
      300
    );
  }

  if (isRead && pathname === "/v1/bank-rates") {
    maybeReloadBankRatesFromDisk();
    return sendJson(
      res,
      200,
      {
        bankRates: state.bankRates,
        syncedAt: state.bankRatesSyncedAt,
      },
      300
    );
  }

  if (req.method === "GET" && pathname === "/v1/announcements") {
    const locale = url.searchParams.get("locale") === "en" ? "en" : "tr";
    return sendJson(res, 200, { locale, items: state.announcements[locale] }, 300);
  }

  // Public HTTPS social media assets & RSS feeds generated daily by social-bot (fetched by Zapier / Buffer / Instagram)
  if ((req.method === "GET" || req.method === "HEAD") && pathname.startsWith("/social/")) {
    const allowed = {
      "/social/today-story.png": { file: "today-story.png", mime: "image/png" },
      "/social/today-story.mp4": { file: "today-story.mp4", mime: "video/mp4" },
      "/social/today-reel.mp4": { file: "today-reel.mp4", mime: "video/mp4" },
      "/social/today-x-card.png": { file: "today-x-card.png", mime: "image/png" },
      "/social/today-market-story.png": { file: "today-market-story.png", mime: "image/png" },
      "/social/today-market-story.mp4": { file: "today-market-story.mp4", mime: "video/mp4" },
      "/social/today-market-x.png": { file: "today-market-x.png", mime: "image/png" },
      "/social/weekly-post.png": { file: "weekly-post.png", mime: "image/png" },
      "/social/today-copy.json": { file: "today-copy.json", mime: "application/json; charset=utf-8" },
      "/social/today-market-close.json": { file: "today-market-close.json", mime: "application/json; charset=utf-8" },
      "/social/rss-x.xml": { file: "rss-x.xml", mime: "application/rss+xml; charset=utf-8" },
      "/social/rss-ig-story.xml": { file: "rss-ig-story.xml", mime: "application/rss+xml; charset=utf-8" },
      "/social/rss-ig-weekly.xml": { file: "rss-ig-weekly.xml", mime: "application/rss+xml; charset=utf-8" },
      "/social/rss-yt-shorts.xml": { file: "rss-yt-shorts.xml", mime: "application/rss+xml; charset=utf-8" },
      "/social/promo-reels-9x16.mp4": { file: "promo-reels-9x16.mp4", mime: "video/mp4" },
      "/social/promo-x-16x9.mp4": { file: "promo-x-16x9.mp4", mime: "video/mp4" },
    };
    let match = allowed[pathname];
    if (!match && /^\/social\/((?:story|story-close|reel|x-daily|x-close|weekly|yt-shorts)-\d{4}-\d{2}-\d{2}|macro-[a-z0-9-]+)\.(png|mp4)$/.test(pathname)) {
      const ext = pathname.endsWith(".mp4") ? "video/mp4" : "image/png";
      match = { file: path.basename(pathname), mime: ext };
    }
    if (match) {
      const fullPath = path.join(SOCIAL_MEDIA_DIR, match.file);
      if (fs.existsSync(fullPath)) {
        const stat = fs.statSync(fullPath);
        res.writeHead(200, {
          "Content-Type": match.mime,
          "Content-Length": stat.size,
          "Accept-Ranges": "bytes",
          "Cache-Control": "no-cache",
          "Access-Control-Allow-Origin": "*",
        });
        if (req.method === "HEAD") return res.end();
        return fs.createReadStream(fullPath).pipe(res);
      }
    }
    return sendJson(res, 404, { error: "Social asset not generated yet" });
  }

  if (req.method === "POST" && pathname === "/v1/devices/register") {
    if (isRateLimited(clientIp, "register", 15, 10 * 60 * 1000)) {
      return sendJson(res, 429, { error: "Too many requests" }, 0, { "Retry-After": "600" });
    }
    try {
      const body = await readJsonBody(req);
      const token = String(body.token || "").trim();
      if (!token || token.length < 16 || token.length > 200 || !token.startsWith("ExponentPushToken[")) {
        return sendJson(res, 400, { error: "Invalid Expo push token" });
      }
      if (!devicesMap.has(token) && devicesMap.size >= MAX_DEVICES) {
        return sendJson(res, 503, { error: "Device registry capacity reached" });
      }
      const locale = body.locale === "en" ? "en" : "tr";
      const platform = body.platform === "ios" ? "ios" : "android";
      const topics = Array.isArray(body.topics)
        ? body.topics.filter((t) => typeof t === "string").slice(0, 10)
        : ["raises_2027", "rates"];

      devicesMap.set(token, {
        token,
        locale,
        platform,
        topics,
        updatedAt: new Date().toISOString(),
      });
      saveDevices();
      return sendJson(res, 200, { ok: true, registered: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && pathname === "/v1/telemetry/event") {
    if (isRateLimited(clientIp, "telemetry", 60, 60 * 1000)) {
      return sendJson(res, 429, { error: "Too many requests" }, 0, { "Retry-After": "60" });
    }
    try {
      const body = await readJsonBody(req, 4096);
      const event = String(body.event || "").replace(/[^a-z0-9_-]/gi, "").slice(0, 48);
      if (!event) return sendJson(res, 400, { error: "Invalid event" });
      const calcId = body.calcId
        ? String(body.calcId).replace(/[^a-z0-9_-]/gi, "").slice(0, 40)
        : undefined;
      const platform = ["android", "ios", "web"].includes(body.platform) ? body.platform : "unknown";
      const locale = body.locale === "en" ? "en" : "tr";
      const source = body.source
        ? String(body.source).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24)
        : undefined;
      const medium = body.medium
        ? String(body.medium).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24)
        : undefined;
      const campaign = body.campaign
        ? String(body.campaign).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40)
        : undefined;
      recordTelemetryEvent({ event, calcId, platform, locale, source, medium, campaign });
      return sendJson(res, 202, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && pathname === "/v1/telemetry/error") {
    if (isRateLimited(clientIp, "errors", 20, 60 * 1000)) {
      return sendJson(res, 429, { error: "Too many requests" }, 0, { "Retry-After": "60" });
    }
    try {
      const body = await readJsonBody(req, 8192);
      const message = String(body.message || "").trim().slice(0, 300);
      if (!message) return sendJson(res, 400, { error: "message required" });
      const platform = ["android", "ios", "web"].includes(body.platform) ? body.platform : "unknown";
      const errPath = String(body.path || "/").slice(0, 120);
      const version = String(body.version || "").slice(0, 32);
      const stack = String(body.stack || "").slice(0, 600);
      recordErrorEvent({ platform, version, path: errPath, message, stack });
      return sendJson(res, 202, { ok: true });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname.startsWith("/v1/admin/")) {
    if (isRateLimited(clientIp, "admin", 20, 60 * 1000)) {
      return sendJson(res, 429, { error: "Too many admin requests" }, 0, { "Retry-After": "60" });
    }
    if (!isAuthorized(req)) return sendJson(res, 401, { error: "Unauthorized" });

    if (req.method === "GET" && pathname === "/v1/admin/stats") {
      flushTelemetry();
      return sendJson(res, 200, {
        ok: true,
        uptimeSec: Math.round(process.uptime()),
        registeredDevices: devicesMap.size,
        telemetry,
        recentErrors: errorLog.slice(0, 30),
      });
    }

    if (req.method === "POST" && pathname === "/v1/admin/sync-rates") {
      await Promise.all([syncRatesFromGitHub(), syncBankRatesFromGitHub(), syncLiveFx()]);
      return sendJson(res, 200, {
        ok: true,
        ratesLastUpdated: state.rates.lastUpdated,
        bankRatesUpdated: state.bankRates?.lastUpdated || null,
        fx: state.fx,
      });
    }

    if (req.method === "POST" && pathname === "/v1/admin/push") {
      try {
        const body = await readJsonBody(req);
        if (!body.title || !body.body) {
          return sendJson(res, 400, { error: "title and body are required" });
        }
        const result = await sendExpoPush({
          title: String(body.title),
          body: String(body.body),
          locale: body.locale === "en" || body.locale === "tr" ? body.locale : undefined,
          data: body.data || {},
        });
        return sendJson(res, 200, { ok: true, ...result });
      } catch (err) {
        return sendJson(res, 500, { error: err.message });
      }
    }
  }

  return sendJson(res, 404, { error: "Not Found" });
  } catch (err) {
    console.error("[http] Unhandled error:", err);
    if (!res.headersSent) {
      return sendJson(res, 500, { error: "Internal Server Error" });
    }
  }
});

// Initial sync + periodic background refresh
syncRatesFromGitHub();
syncBankRatesFromGitHub();
syncLiveFx();
setInterval(syncLiveFx, 15 * 60 * 1000);
setInterval(() => {
  syncRatesFromGitHub();
  syncBankRatesFromGitHub();
}, 6 * 60 * 60 * 1000);

process.on("SIGTERM", () => {
  flushTelemetry();
  process.exit(0);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`FinValio API listening on http://127.0.0.1:${PORT}`);
});
