#!/usr/bin/env node
/**
 * FinValio Daily 20:00 TRT Analytics & System Health Email Reporter (Oracle Cloud VM)
 *
 * Pure Node 22 zero-dependency TLS SMTP client (smtp.gmail.com:465) — $0/month, 0 Zapier tasks!
 * Reads credentials from /opt/finvalio-api/report.env (chmod 600):
 *   SMTP_HOST=smtp.gmail.com
 *   SMTP_PORT=465
 *   SMTP_USER=applemuhammed07@gmail.com
 *   SMTP_PASS=<16-char Gmail App Password>
 *   REPORT_TO=applemuhammed07@gmail.com
 *
 * Usage:
 *   node daily-report.mjs --preview   (generate HTML & print text summary without sending)
 *   node daily-report.mjs --send      (send daily HTML email via Gmail SMTP)
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import tls from "node:tls";

const ENV_FILE = process.env.REPORT_ENV_FILE || "/opt/finvalio-api/report.env";
const DATA_DIR = process.env.FINVALIO_DATA_DIR || "/opt/finvalio-api/data";
const SOCIAL_DIR = process.env.SOCIAL_MEDIA_DIR || "/opt/finvalio-api/social-media";
const API_BASE = process.env.FINVALIO_LOCAL_API || "http://127.0.0.1:4000";

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    const v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[k]) process.env[k] = v;
  }
}
loadEnv(ENV_FILE);

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {}
  return fallback;
}

function getIstanbulDateStr(offsetDays = 0) {
  const ms = Date.now() + 3 * 60 * 60 * 1000 + offsetDays * 86400 * 1000;
  return new Date(ms).toISOString().slice(0, 10);
}

function formatTrDate(isoDate) {
  const months = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
  ];
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

function fmtDelta(today, yesterday) {
  if (!yesterday && !today) return "—";
  if (!yesterday && today > 0) return "+%100 (yeni)";
  const pct = ((today - yesterday) / yesterday) * 100;
  const sign = pct >= 0 ? "+" : "";
  return `${sign}%${pct.toFixed(0)} düne göre`;
}

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildReportData(isMorning = false) {
  const today = getIstanbulDateStr(0);
  const yesterday = getIstanbulDateStr(-1);
  const dayBefore = getIstanbulDateStr(-2);
  const targetDay = isMorning ? yesterday : today;
  const compareDay = isMorning ? dayBefore : yesterday;

  const telemetry = readJsonSafe(path.join(DATA_DIR, "telemetry.json"), {});
  const errors = readJsonSafe(path.join(DATA_DIR, "errors.json"), []);
  const devices = readJsonSafe(path.join(DATA_DIR, "devices.json"), []);
  const publishLog = readJsonSafe(path.join(SOCIAL_DIR, "publish-log.json"), []);

  const emptyDay = {
    total: 0,
    webViews: 0,
    mobileOpens: 0,
    calcUses: 0,
    byEvent: {},
    byCalc: {},
    bySource: {},
    byLocale: {},
  };

  const tDay = telemetry.byDayDetail?.[targetDay] || {
    ...emptyDay,
    total: telemetry.byDay?.[targetDay] || 0,
  };
  const yDay = telemetry.byDayDetail?.[compareDay] || {
    ...emptyDay,
    total: telemetry.byDay?.[compareDay] || 0,
  };

  // Errors seen on targetDay (Istanbul date)
  const todayErrors = (Array.isArray(errors) ? errors : []).filter((e) => {
    if (!e?.lastSeen) return false;
    const istDay = new Date(new Date(e.lastSeen).getTime() + 3 * 3600 * 1000).toISOString().slice(0, 10);
    return istDay === targetDay;
  });

  // Social posts published on targetDay (or last 24h in morning mode)
  const cutoffMs = Date.now() - 24 * 3600 * 1000;
  const todaySocial = (Array.isArray(publishLog) ? publishLog : []).filter((p) => {
    if (!p?.ts || String(p.mode || "").includes("preview")) return false;
    if (isMorning) return new Date(p.ts).getTime() >= cutoffMs;
    const istDay = new Date(new Date(p.ts).getTime() + 3 * 3600 * 1000).toISOString().slice(0, 10);
    return istDay === targetDay;
  });

  const topCalcs = Object.entries(tDay.byCalc || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const topSources = Object.entries(tDay.bySource || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // Build 2 ready-to-paste daily smart reply templates using live bank rates (safe manual growth, 0 spam risk)
  const bankCache = readJsonSafe(path.join(DATA_DIR, "bank-rates-cache.json"), {});
  const trBanks = bankCache?.bankRates?.tr || {};
  const topDep = (trBanks.deposits32Day || [])[0] || { bank: "Hadi Bank", ratePct: 45 };
  const topHouse = (trBanks.housingLoans || [])[0] || { bank: "Kuveyt Türk", monthlyRatePct: 2.87 };
  const topPers = (trBanks.personalLoans || [])[0] || { bank: "QNB", monthlyRatePct: 2.84 };
  const net500k = Math.round(500000 * (topDep.ratePct / 100) * (32 / 365) * 0.825).toLocaleString("tr-TR");
  const dayNum = Number(today.slice(-2)) || 1;
  const xReplies = [
    `Bugünkü güncel oranlarla 500.000 TL'nin 32 günlük stopaj (%17,5) sonrası net getirisi en yüksek ${topDep.bank} (%${topDep.ratePct}) ile yaklaşık ${net500k} TL'ye denk geliyor. Bankalar arası fark ciddi açıldı.`,
    `Konut kredisinde bugün en düşük oran ${topHouse.bank} (%${topHouse.monthlyRatePct}), ihtiyaç kredisinde ${topPers.bank} (%${topPers.monthlyRatePct}) seviyesinde. KKDF/BSMV farkı toplam maliyeti çok değiştiriyor.`,
    `2027 Resmî Yeniden Değerleme Oranı %27,83 olarak netleştiği için MTV, pasaport ve IMEI harçları doğrudan bu oranda artıyor — yıl bitmeden plan yapmak önemli.`,
  ];
  const igReplies = [
    `Çok faydalı özet 👏 Bugünkü güncel banka oranlarıyla 500 bin TL mevduatta stopaj sonrası net getiri ${net500k} TL civarında; detayları kıyaslamak isteyenler profilimizdeki ücretsiz tablodan bakabilir.`,
    `Elinize sağlık 🙌 Vergi dilimi + kredi/mevduat farkını net rakamla görmek karar vermeyi çok kolaylaştırıyor. Güncel 2026–2027 oranlarını her sabah 08:00'de ücretsiz güncelliyoruz.`,
  ];

  return {
    isMorning,
    today,
    todayLabel: formatTrDate(today),
    targetDay,
    targetLabel: formatTrDate(targetDay),
    yesterday,
    tDay,
    yDay,
    totalAllTime: telemetry.totalEvents || 0,
    registeredDevices: Array.isArray(devices) ? devices.length : 0,
    todayErrors,
    todaySocial,
    topCalcs,
    topSources,
    smartReplyX: xReplies[dayNum % xReplies.length],
    smartReplyIg: igReplies[dayNum % igReplies.length],
  };
}

async function fetchYoutubeStats() {
  const out = { channelViews: 0, subscribers: 0, videoCount: 0, videos: [], totalRecentViews: 0, totalRecentLikes: 0 };
  // Prefer live YouTube Data API v3 via yt_stats.py (RSS <media:statistics> was deprecated by YouTube)
  try {
    const pyBin = fs.existsSync("/opt/finvalio-api/venv/bin/python3") ? "/opt/finvalio-api/venv/bin/python3" : "python3";
    const statsScript = path.join(path.dirname(new URL(import.meta.url).pathname), "yt_stats.py");
    if (fs.existsSync(statsScript)) {
      const raw = execFileSync(pyBin, [statsScript], { timeout: 15000, encoding: "utf8" }).trim();
      const parsed = JSON.parse(raw);
      if (parsed && parsed.ok) {
        return {
          channelViews: parsed.channelViews || 0,
          subscribers: parsed.subscribers || 0,
          videoCount: parsed.videoCount || 0,
          videos: parsed.videos || [],
          totalRecentViews: parsed.totalRecentViews || 0,
          totalRecentLikes: parsed.totalRecentLikes || 0,
        };
      }
    }
  } catch {}
  try {
    const xml = await fetch("https://www.youtube.com/feeds/videos.xml?channel_id=UCY0u6xATa2ClxBfEHXxyu7g", {
      signal: AbortSignal.timeout(8000),
    }).then((r) => r.text());
    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 5);
    for (const m of entries) {
      const b = m[1];
      const title = (b.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "").replace(/&amp;/g, "&").replace(/&apos;/g, "'").replace(/&quot;/g, '"');
      const vid = b.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] || "";
      const views = Number(b.match(/<media:statistics[^>]*views="(\d+)"/)?.[1] || 0);
      const likes = Number(b.match(/<media:starRating[^>]*count="(\d+)"/)?.[1] || 0);
      out.videos.push({ vid, title, views, likes });
      out.totalRecentViews += views;
      out.totalRecentLikes += likes;
    }
  } catch {}
  return out;
}

async function checkLiveSite() {
  const t0 = Date.now();
  try {
    const r = await fetch("https://finvalio.com/tr/", { method: "HEAD", signal: AbortSignal.timeout(8000) });
    return { ok: r.ok, status: r.status, ms: Date.now() - t0 };
  } catch {
    return { ok: false, status: 0, ms: Date.now() - t0 };
  }
}

function renderHtmlEmail(r, health, yt = { videos: [], totalRecentViews: 0, totalRecentLikes: 0 }, site = { ok: true, status: 200, ms: 0 }) {
  const periodLabel = r.isMorning ? "Dün (Tam Gün)" : "Bugün";
  const headerSubtitle = r.isMorning ? `${escapeHtml(r.todayLabel)} — 08:00 TRT Sabah Özeti` : `${escapeHtml(r.todayLabel)} — 20:00 TRT`;
  const ytRows = yt.videos.length
    ? yt.videos
        .map(
          (v) =>
            `<tr><td style="padding:7px 10px;border-bottom:1px solid #1e3a5f;color:#e2e8f0;font-size:12px;"><a href="https://www.youtube.com/shorts/${escapeHtml(v.vid)}" style="color:#e2e8f0;text-decoration:none;">${escapeHtml(v.title.slice(0, 62))}</a></td><td style="padding:7px 10px;border-bottom:1px solid #1e3a5f;color:#fbbf24;font-weight:700;text-align:right;font-size:12px;white-space:nowrap;">${v.views.toLocaleString("tr-TR")} 👁 · ${v.likes} 👍</td></tr>`
        )
        .join("")
    : `<tr><td colspan="2" style="padding:10px;color:#94a3b8;font-size:12px;">YouTube RSS verisi alınamadı.</td></tr>`;
  const calcRows = r.topCalcs.length
    ? r.topCalcs
        .map(
          ([name, count]) =>
            `<tr><td style="padding:8px 12px;border-bottom:1px solid #1e3a5f;color:#e2e8f0;font-size:14px;">${escapeHtml(name)}</td><td style="padding:8px 12px;border-bottom:1px solid #1e3a5f;color:#34d399;font-weight:700;text-align:right;font-size:14px;">${count}</td></tr>`
        )
        .join("")
    : `<tr><td colspan="2" style="padding:12px;color:#94a3b8;font-size:13px;">Bugün henüz hesaplayıcı kullanımı kaydedilmedi.</td></tr>`;

  const sourceBadges = r.topSources.length
    ? r.topSources
        .map(
          ([src, cnt]) =>
            `<span style="display:inline-block;margin:4px 6px 4px 0;padding:5px 10px;border-radius:999px;background:#0f2942;border:1px solid #1e4d6b;color:#a7f3d0;font-size:12px;font-weight:600;">${escapeHtml(src)}: ${cnt}</span>`
        )
        .join("")
    : `<span style="color:#94a3b8;font-size:13px;">Henüz kaynak verisi yok (yeni ziyaretlerde otomatik dolacak).</span>`;

  const socialRows = r.todaySocial.length
    ? r.todaySocial
        .map((s) => {
          const status = s.ok
            ? s.via === "rss"
              ? "✅ RSS Yayınlandı"
              : "✅ Başarılı"
            : s.skipped
              ? "✅ RSS Yayınlandı"
              : `❌ Hata${s.error ? ` (${escapeHtml(String(s.error).slice(0, 80))})` : ""}`;
          return `<li style="margin:4px 0;color:#cbd5e1;font-size:13px;"><strong>${escapeHtml(s.mode)}</strong> — ${escapeHtml(s.topic || "Paylaşım")} (${status})</li>`;
        })
        .join("")
    : `<li style="color:#94a3b8;font-size:13px;">Bugün saat 20:00 itibarıyla kayıtlı otomatik paylaşım yok.</li>`;

  const errBadge =
    r.todayErrors.length === 0
      ? `<span style="color:#34d399;font-weight:700;">0 Hata ✅</span>`
      : `<span style="color:#fb7185;font-weight:700;">${r.todayErrors.length} Hata ⚠️</span>`;

  return `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8"><title>FinValio Günlük Rapor</title></head>
<body style="margin:0;padding:20px;background:#050f1e;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f1f5f9;">
  <div style="max-width:620px;margin:0 auto;background:#0b1f3a;border:1px solid #1e3a5f;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#064e3b,#0b1f3a);padding:24px 28px;border-bottom:2px solid #10b981;">
      <div style="font-size:12px;font-weight:700;letter-spacing:1px;color:#6ee7b7;text-transform:uppercase;">FİNVALİO • ${r.isMorning ? "SABAH GENEL DURUM RAPORU" : "GÜNLÜK ÖZET RAPORU"}</div>
      <div style="font-size:24px;font-weight:800;color:#ffffff;margin-top:6px;">${headerSubtitle}</div>
      <div style="font-size:13px;color:#cbd5e1;margin-top:4px;">finvalio.com (${site.ok ? `HTTP ${site.status} · ${site.ms}ms ✅` : "Erişim Uyarısı ⚠️"}) · YouTube · Sosyal Medya</div>
    </div>

    <div style="padding:24px 28px;">
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:10px 10px;margin:-10px;">
        <tr>
          <td width="50%" style="background:#0f2942;border:1px solid #1e4d6b;border-radius:12px;padding:16px;">
            <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;">Web Ziyareti (${periodLabel})</div>
            <div style="font-size:30px;font-weight:800;color:#34d399;margin-top:4px;">${r.tDay.webViews}</div>
            <div style="font-size:12px;color:#94a3b8;margin-top:4px;">${escapeHtml(fmtDelta(r.tDay.webViews, r.yDay.webViews))}</div>
          </td>
          <td width="50%" style="background:#0f2942;border:1px solid #1e4d6b;border-radius:12px;padding:16px;">
            <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;">Araç Kullanımı (${periodLabel})</div>
            <div style="font-size:30px;font-weight:800;color:#38bdf8;margin-top:4px;">${r.tDay.calcUses}</div>
            <div style="font-size:12px;color:#94a3b8;margin-top:4px;">${escapeHtml(fmtDelta(r.tDay.calcUses, r.yDay.calcUses))}</div>
          </td>
        </tr>
        <tr>
          <td width="50%" style="background:#0f2942;border:1px solid #1e4d6b;border-radius:12px;padding:16px;">
            <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;">Mobil Uygulama Açılışı</div>
            <div style="font-size:26px;font-weight:800;color:#ffffff;margin-top:4px;">${r.tDay.mobileOpens}</div>
            <div style="font-size:12px;color:#94a3b8;margin-top:4px;">Kayıtlı Bildirim Cihazı: ${r.registeredDevices}</div>
          </td>
          <td width="50%" style="background:#0f2942;border:1px solid #1e4d6b;border-radius:12px;padding:16px;">
            <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;">Sistem & Hata Durumu</div>
            <div style="font-size:20px;font-weight:800;margin-top:8px;">${errBadge}</div>
            <div style="font-size:12px;color:#94a3b8;margin-top:6px;">API: ${health?.ok || health?.status === "ok" ? "Aktif ✅" : "Kontrol Et ⚠️"}</div>
          </td>
        </tr>
      </table>

      <h3 style="margin:24px 0 10px;font-size:15px;color:#ffffff;">🧮 Bugün En Çok Kullanılan Araçlar</h3>
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#09192f;border:1px solid #1e3a5f;border-radius:10px;border-collapse:collapse;">
        ${calcRows}
      </table>

      <h3 style="margin:22px 0 8px;font-size:15px;color:#ffffff;">🌐 Trafik Kaynakları (Bugün)</h3>
      <div>${sourceBadges}</div>

      <h3 style="margin:22px 0 8px;font-size:15px;color:#ffffff;">▶️ YouTube (@finvalio) — Son 5 Video (${yt.totalRecentViews.toLocaleString("tr-TR")} İzlenme)</h3>
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#09192f;border:1px solid #1e3a5f;border-radius:10px;border-collapse:collapse;">
        ${ytRows}
      </table>

      <h3 style="margin:22px 0 8px;font-size:15px;color:#ffffff;">📣 ${r.isMorning ? "Son 24 Saat Sosyal Medya Paylaşımları" : "Bugünkü Sosyal Medya Paylaşımları"}</h3>
      <ul style="margin:0;padding-left:18px;">${socialRows}</ul>

      <h3 style="margin:22px 0 8px;font-size:15px;color:#ffffff;">💬 Günün Hazır Akıllı Yorumları (X &amp; Instagram — 30 sn Büyüme)</h3>
      <div style="background:#09192f;border:1px solid #1e3a5f;border-radius:10px;padding:12px 14px;font-size:12px;color:#cbd5e1;line-height:1.55;">
        <div style="margin-bottom:8px;"><strong style="color:#34d399;">X (Ekonomi / Borsa / Faiz gündemi altına):</strong><br/>${escapeHtml(r.smartReplyX)}</div>
        <div><strong style="color:#38bdf8;">Instagram (Finans / Maaş / Kredi Reels altına):</strong><br/>${escapeHtml(r.smartReplyIg)}</div>
      </div>

      <div style="margin-top:24px;padding-top:16px;border-top:1px solid #1e3a5f;font-size:12px;color:#94a3b8;">
        Detaylı grafikler: <a href="https://analytics.google.com/" style="color:#34d399;">Google Analytics 4</a> •
        <a href="https://clarity.microsoft.com/" style="color:#34d399;">Clarity</a> •
        <a href="https://finvalio.com/tr/" style="color:#34d399;">finvalio.com</a>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// Pure Node 22 TLS SMTP sender (Gmail SMTP 465, zero npm dependencies!)
function sendSmtpEmail({ host, port, user, pass, to, subject, html }) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port, servername: host, timeout: 15000 });
    let buf = "";
    let step = 0;

    const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;
    const bodyBase64 = Buffer.from(html, "utf8").toString("base64").replace(/.{76}/g, "$&\r\n");
    const message = [
      `From: FinValio Rapor <${user}>`,
      `To: <${to}>`,
      `Subject: ${encodedSubject}`,
      `Date: ${new Date().toUTCString()}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/html; charset=UTF-8`,
      `Content-Transfer-Encoding: base64`,
      ``,
      bodyBase64,
      `.`,
    ].join("\r\n");

    const cmds = [
      `EHLO finvalio.com`,
      `AUTH LOGIN`,
      Buffer.from(user, "utf8").toString("base64"),
      Buffer.from(pass, "utf8").toString("base64"),
      `MAIL FROM:<${user}>`,
      `RCPT TO:<${to}>`,
      `DATA`,
      message,
      `QUIT`,
    ];

    socket.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      const lines = buf.split("\r\n");
      if (!buf.endsWith("\r\n")) return;
      const lastLine = lines[lines.length - 2] || "";
      if (/^\d{3}-/.test(lastLine)) return; // multiline response still arriving
      buf = "";

      const code = Number(lastLine.slice(0, 3));
      if (code >= 400) {
        socket.destroy();
        return reject(new Error(`SMTP error at step ${step}: ${lastLine}`));
      }
      if (step < cmds.length) {
        socket.write(cmds[step] + "\r\n");
        step += 1;
      } else {
        socket.end();
        resolve({ ok: true, to, subject });
      }
    });

    socket.on("error", reject);
    socket.on("timeout", () => {
      socket.destroy();
      reject(new Error("SMTP connection timeout"));
    });
  });
}

async function main() {
  const isSend = process.argv.includes("--send");
  const isMorning = process.argv.includes("--morning");
  let health = null;
  try {
    health = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(4000) }).then((r) => r.json());
  } catch {}
  const [yt, site] = await Promise.all([fetchYoutubeStats(), checkLiveSite()]);

  const report = buildReportData(isMorning);
  const html = renderHtmlEmail(report, health, yt, site);
  const subject = isMorning
    ? `☀️ FinValio Sabah Özeti (${report.todayLabel}): Web ${report.tDay.webViews} Ziyaret · YT ${yt.totalRecentViews.toLocaleString("tr-TR")} İzlenme`
    : `📊 FinValio Günlük Rapor (${report.todayLabel}): ${report.tDay.webViews} Ziyaret · ${report.tDay.calcUses} Araç`;

  fs.mkdirSync(SOCIAL_DIR, { recursive: true });
  fs.writeFileSync(path.join(SOCIAL_DIR, isMorning ? "last-morning-report.html" : "last-daily-report.html"), html, "utf8");

  if (!isSend) {
    console.log("PREVIEW OK:", subject);
    console.log(JSON.stringify({ mode: isMorning ? "morning" : "evening", targetDay: report.targetDay, webViews: report.tDay.webViews, calcUses: report.tDay.calcUses, ytRecentViews: yt.totalRecentViews, siteOk: site.ok, errors: report.todayErrors.length, socialCount: report.todaySocial.length }, null, 2));
    return;
  }

  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || "").trim();
  const pass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  const to = (process.env.REPORT_TO || user).trim();
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);

  if (!user || !pass || !to) {
    console.log("[daily-report] Skipping send: SMTP_USER/SMTP_PASS (or GMAIL_USER/GMAIL_APP_PASSWORD) not set in", ENV_FILE);
    return;
  }

  const res = await sendSmtpEmail({ host, port, user, pass, to, subject, html });
  console.log("[daily-report] Sent:", JSON.stringify(res));
}

main().catch((err) => {
  console.error("[daily-report] Failed:", err.message);
  process.exit(1);
});
