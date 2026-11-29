import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4000);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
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
        id: "ydo-2027",
        badge: "RESMÎ GAZETE",
        title: "2027 Yeniden Değerleme Oranı %27,83 Kesinleşti",
        body: "2027 MTV, Pasaport (17.142 TL), Ehliyet ve IMEI (69.358 TL) yeni tutarlarını anında hesaplayın.",
        targetCalc: "raises-2027",
        updatedAt: "2026-11-29",
      },
      {
        id: "memur-ocak-2027",
        badge: "OCAK 2027",
        title: "4 Aylık Kesinleşen Memur Zammı %6,27 Oldu",
        body: "3 Aralık TÜİK Kasım enflasyonu öncesi memur, emekli ve asgari ücret zam senaryolarını test edin.",
        targetCalc: "raises-2027",
        updatedAt: "2026-11-29",
      },
    ],
    en: [
      {
        id: "us-2027-irs-cola",
        badge: "2027 OFFICIAL",
        title: "US 2027 IRS Tax Brackets & +3.6% SSA COLA Live",
        body: "Compare your 2026 vs. 2027 take-home pay ($16,600 Single std. deduction) and all 50 US states.",
        targetCalc: "raises-2027",
        updatedAt: "2026-11-29",
      },
      {
        id: "us-50-states",
        badge: "NEW",
        title: "All 50 US States Paycheck Tax Engine Updated",
        body: "Compare zero-tax states (TX, FL, WA, NV) against California, New York & Illinois instantly.",
        targetCalc: "salary",
        updatedAt: "2026-11-29",
      },
    ],
  },
};

// Load cached rates from disk on boot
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
} catch (err) {
  console.error("Failed loading rates cache:", err.message);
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
  const tmp = `${DEVICES_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify([...devicesMap.values()], null, 2), "utf8");
  fs.renameSync(tmp, DEVICES_FILE);
}

async function syncRatesFromGitHub() {
  try {
    const res = await fetch(RATES_GITHUB_URL, {
      headers: { "User-Agent": "FinValio-API/1.0" },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = await res.json();
    if (parsed?.tr && parsed?.us) {
      state.rates = parsed;
      state.ratesSyncedAt = new Date().toISOString();
      fs.writeFileSync(
        RATES_CACHE_FILE,
        JSON.stringify({ rates: state.rates, ratesSyncedAt: state.ratesSyncedAt }, null, 2),
        "utf8"
      );
      console.log(`[rates] Synced from GitHub (lastUpdated=${parsed.lastUpdated})`);
    }
  } catch (err) {
    console.warn(`[rates] GitHub sync failed (keeping cached): ${err.message}`);
  }
}

async function syncBankRatesFromGitHub() {
  try {
    const res = await fetch(BANK_RATES_GITHUB_URL, {
      headers: { "User-Agent": "FinValio-API/1.0" },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = await res.json();
    if (parsed?.tr?.deposits32Day) {
      state.bankRates = parsed;
      state.bankRatesSyncedAt = new Date().toISOString();
      fs.writeFileSync(
        BANK_RATES_CACHE_FILE,
        JSON.stringify({ bankRates: state.bankRates, bankRatesSyncedAt: state.bankRatesSyncedAt }, null, 2),
        "utf8"
      );
      console.log(`[bank-rates] Synced from GitHub (lastUpdated=${parsed.lastUpdated})`);
    }
  } catch (err) {
    console.warn(`[bank-rates] GitHub sync failed (keeping cached): ${err.message}`);
  }
}

function extractTcmbRate(xml, code) {
  const blockMatch = xml.match(new RegExp(`<Currency[^>]*CurrencyCode="${code}"[^>]*>([\\s\\S]*?)<\\/Currency>`));
  if (!blockMatch) return null;
  const selling = blockMatch[1].match(/<ForexSelling>([0-9.]+)<\/ForexSelling>/);
  const buying = blockMatch[1].match(/<ForexBuying>([0-9.]+)<\/ForexBuying>/);
  const val = Number(selling?.[1] || buying?.[1]);
  return Number.isFinite(val) && val > 0 ? val : null;
}

async function syncLiveFx() {
  try {
    const res = await fetch("https://www.tcmb.gov.tr/kurlar/today.xml", {
      headers: { "User-Agent": "FinValio-API/1.0" },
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
      console.log(`[fx] TCMB synced: USD=${usdTry} EUR=${eurTry} GBP=${gbpTry}`);
      return;
    }
  } catch (err) {
    console.warn(`[fx] TCMB fetch failed, trying fallback: ${err.message}`);
  }

  // Fallback open FX API (updates daily, zero API key)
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
      console.log(`[fx] Fallback synced: USD=${state.fx.usdTry} EUR=${state.fx.eurTry}`);
    }
  } catch (err) {
    console.warn(`[fx] Fallback FX fetch failed: ${err.message}`);
  }
}

function sendJson(res, status, data, cacheSeconds = 0) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Cache-Control": cacheSeconds > 0 ? `public, max-age=${cacheSeconds}` : "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 65536) {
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
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (token.length !== ADMIN_TOKEN.length) return false;
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(ADMIN_TOKEN));
}

async function sendExpoPush({ title, body, locale, data }) {
  const targets = [...devicesMap.values()]
    .filter((d) => (!locale || d.locale === locale) && typeof d.token === "string" && d.token.startsWith("ExponentPushToken["))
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
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname.replace(/\/+$/, "") || "/";

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    });
    return res.end();
  }

  if (req.method === "GET" && (pathname === "/" || pathname === "/health")) {
    return sendJson(res, 200, {
      service: "FinValio Mobile & Live Rates API",
      status: "ok",
      uptimeSec: Math.round(process.uptime()),
      ratesLastUpdated: state.rates.lastUpdated,
      ratesSyncedAt: state.ratesSyncedAt,
      fxUpdatedAt: state.fx.updatedAt,
      registeredDevices: devicesMap.size,
    });
  }

  if (req.method === "GET" && pathname === "/v1/rates") {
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

  if (req.method === "GET" && pathname === "/v1/bank-rates") {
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

  if (req.method === "POST" && pathname === "/v1/devices/register") {
    try {
      const body = await readJsonBody(req);
      const token = String(body.token || "").trim();
      if (!token || token.length < 16 || token.length > 200) {
        return sendJson(res, 400, { error: "Invalid push token" });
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

  if (req.method === "POST" && pathname === "/v1/admin/sync-rates") {
    if (!isAuthorized(req)) return sendJson(res, 401, { error: "Unauthorized" });
    await Promise.all([syncRatesFromGitHub(), syncBankRatesFromGitHub(), syncLiveFx()]);
    return sendJson(res, 200, {
      ok: true,
      ratesLastUpdated: state.rates.lastUpdated,
      bankRatesUpdated: state.bankRates?.lastUpdated || null,
      fx: state.fx,
    });
  }

  if (req.method === "POST" && pathname === "/v1/admin/push") {
    if (!isAuthorized(req)) return sendJson(res, 401, { error: "Unauthorized" });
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

  return sendJson(res, 404, { error: "Not Found" });
});

// Initial sync + periodic background refresh
syncRatesFromGitHub();
syncBankRatesFromGitHub();
syncLiveFx();
setInterval(syncLiveFx, 15 * 60 * 1000); // Every 15 minutes
setInterval(() => {
  syncRatesFromGitHub();
  syncBankRatesFromGitHub();
}, 6 * 60 * 60 * 1000); // Every 6 hours

server.listen(PORT, "127.0.0.1", () => {
  console.log(`FinValio API listening on http://127.0.0.1:${PORT}`);
});
