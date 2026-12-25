"use client";

import type { Locale } from "@/lib/i18n";

export function CookieSettingsButton({ locale }: { locale: Locale }) {
  const handleOpen = () => {
    try {
      const w = window as unknown as {
        googlefc?: { showRevocationMessage?: () => void };
      };
      if (typeof w.googlefc?.showRevocationMessage === "function") {
        w.googlefc.showRevocationMessage();
        return;
      }
      window.dispatchEvent(new CustomEvent("finvalio:open-cookie-settings"));
    } catch {
      // Ignore
    }
  };

  return (
    <button
      type="button"
      onClick={handleOpen}
      className="cursor-pointer underline decoration-slate-400/60 underline-offset-2 transition hover:text-emerald-600 dark:hover:text-emerald-400"
    >
      {locale === "tr" ? "Çerez Ayarları" : "Cookie Settings"}
    </button>
  );
}
