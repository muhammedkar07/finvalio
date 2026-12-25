"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n";

const TELEMETRY_URL = "https://api.finvalio.com/v1/telemetry/event";

function extractCalcId(pathname: string): string | undefined {
  const clean = pathname.replace(/\/+$/, "");
  const calcMatch = clean.match(/\/(?:hesaplayicilar|calculators)\/([a-z0-9-]+)$/i);
  if (calcMatch?.[1]) return calcMatch[1].slice(0, 40);
  if (clean.endsWith("/banka-faiz-oranlari") || clean.endsWith("/bank-rates")) {
    return "bank-rates";
  }
  if (/\/(?:maas|salary)\/[^/]+$/i.test(clean)) return "salary-preset";
  if (/\/mevduat\/[^/]+$/i.test(clean)) return "deposit-preset";
  return undefined;
}

function detectSource(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = (params.get("utm_source") || "").trim().toLowerCase();
    if (utm) return utm.replace(/[^a-z0-9_-]/g, "").slice(0, 24) || "direct";

    const ref = (document.referrer || "").toLowerCase();
    if (!ref) return "direct";
    if (ref.includes("t.co") || ref.includes("x.com") || ref.includes("twitter.com")) return "x";
    if (ref.includes("instagram.com") || ref.includes("l.instagram.com")) return "instagram";
    if (ref.includes("google.")) return "google";
    if (ref.includes("bing.com")) return "bing";
    if (ref.includes("yandex.")) return "yandex";
    if (ref.includes("finvalio.com")) return "internal";
    return "referral";
  } catch {
    return "direct";
  }
}

export function TelemetryTracker({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const lastSentRef = useRef<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (localStorage.getItem("finvalio_consent") === "essential") return;
    } catch {
      // Ignore storage access errors
    }
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return;
    if (!pathname || lastSentRef.current === pathname) return;
    lastSentRef.current = pathname;

    const calcId = extractCalcId(pathname);
    const payload = JSON.stringify({
      event: calcId ? "calculator_open" : "page_view",
      calcId,
      platform: "web",
      locale,
      source: detectSource(),
    });

    try {
      fetch(TELEMETRY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Non-blocking privacy-first analytics; ignore network issues silently
    }
  }, [pathname, locale]);

  return null;
}
