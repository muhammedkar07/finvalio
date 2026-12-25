"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { STATIC_ROUTES, UI_TEXT, type Locale } from "@/lib/i18n";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    __tcfapi?: (...args: unknown[]) => void;
    googlefc?: {
      callbackQueue?: Array<() => void>;
      showRevocationMessage?: () => void;
      ccpa?: unknown;
    };
  }
}

export function CookieConsent({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Wait briefly so Google Certified CMP (AdSense Funding Choices) initializes first for EEA/UK/CH visitors.
    // If Google's official TCF CMP is active on the page, suppress the secondary banner to avoid double modals.
    const timer = window.setTimeout(() => {
      try {
        const hasGoogleCmp =
          typeof window.__tcfapi === "function" ||
          typeof window.googlefc?.showRevocationMessage === "function";
        if (hasGoogleCmp) return;

        const saved = localStorage.getItem("finvalio_consent");
        if (!saved) setVisible(true);
      } catch {
        // Ignore storage failures
      }
    }, 900);

    const onOpenSettings = () => setVisible(true);
    window.addEventListener("finvalio:open-cookie-settings", onOpenSettings);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("finvalio:open-cookie-settings", onOpenSettings);
    };
  }, []);

  const choose = (choice: "all" | "essential") => {
    try {
      localStorage.setItem("finvalio_consent", choice);
    } catch {
      // Ignore
    }
    const state = choice === "all" ? "granted" : "denied";
    if (typeof window !== "undefined") {
      if (typeof window.gtag === "function") {
        window.gtag("consent", "update", {
          ad_storage: state,
          ad_user_data: state,
          ad_personalization: state,
          analytics_storage: state,
        });
      }
      window.dispatchEvent(new CustomEvent("finvalio:consent-updated", { detail: choice }));
    }
    setVisible(false);
  };

  if (!visible) return null;

  const t = UI_TEXT[locale].cookie;

  return (
    <div className="no-print fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-md sm:p-5 dark:border-slate-700 dark:bg-slate-900/95">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {t.desc}{" "}
              <Link
                href={STATIC_ROUTES.privacy[locale]}
                className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800 dark:text-emerald-400"
              >
                {t.learnMore}
              </Link>
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => choose("essential")}
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {t.essentialOnly}
          </button>
          <button
            type="button"
            onClick={() => choose("all")}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            {t.acceptAll}
          </button>
        </div>
      </div>
    </div>
  );
}
