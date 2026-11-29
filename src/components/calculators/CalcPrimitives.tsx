"use client";

import { useEffect, useState } from "react";
import { Check, Download, HelpCircle, Link2, Printer, RotateCcw, Share2 } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { getFieldHelp } from "@/lib/field-help";
import { CURRENCY_META, UI_TEXT, type CurrencyCode, type Locale } from "@/lib/i18n";

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  slider?: boolean;
  hint?: string;
  helpText?: string;
}

function detectLabelLocale(label: string): Locale {
  if (/[ğüşöçıİĞÜŞÖÇ]/.test(label) || /\b(aylık|yıllık|tutar|oran|vade|maaş|faiz|kredi|vergi|kira|brüt|net|yaş|gün|saat)\b/i.test(label)) {
    return "tr";
  }
  return "en";
}

export function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  prefix,
  suffix,
  slider = false,
  hint,
  helpText,
}: NumberFieldProps) {
  const safeVal = Number.isFinite(value) ? value : 0;
  const [focused, setFocused] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [draft, setDraft] = useState(String(safeVal));
  const resolvedHelp = getFieldHelp(label, detectLabelLocale(label), helpText);

  useEffect(() => {
    if (!focused) {
      setDraft(String(safeVal));
    }
  }, [safeVal, focused]);

  const handleTextChange = (raw: string) => {
    // Allow Turkish comma or dot decimal, digits only
    let cleaned = raw.replace(",", ".").replace(/[^0-9.]/g, "");
    // Keep only first decimal point
    const firstDot = cleaned.indexOf(".");
    if (firstDot !== -1) {
      cleaned =
        cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, "");
    }
    // Strip leading zeros before another digit (e.g. "05" -> "5", keep "0" and "0.5")
    cleaned = cleaned.replace(/^0+(?=\d)/, "");

    setDraft(cleaned);

    if (cleaned === "" || cleaned === ".") {
      onChange(0);
      return;
    }
    const parsed = parseFloat(cleaned);
    if (Number.isFinite(parsed)) {
      onChange(parsed);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">{label}</label>
          <button
            type="button"
            onClick={() => setShowHelp((v) => !v)}
            aria-label={label}
            aria-expanded={showHelp}
            title={resolvedHelp}
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950 dark:hover:text-emerald-400"
          >
            <HelpCircle className="h-3.5 w-3.5" />
          </button>
        </div>
        {hint ? <span className="text-[11px] text-slate-400">{hint}</span> : null}
      </div>
      {showHelp ? (
        <p className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-[11px] leading-relaxed text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          {resolvedHelp}
        </p>
      ) : null}
      <div className="relative flex items-center">
        {prefix ? (
          <span className="pointer-events-none absolute left-3 text-sm font-semibold text-slate-400">
            {prefix}
          </span>
        ) : null}
        <input
          type="text"
          inputMode="decimal"
          placeholder="0"
          value={draft}
          onFocus={(e) => {
            setFocused(true);
            if (draft === "0") setDraft("");
            else e.currentTarget.select();
          }}
          onBlur={() => {
            setFocused(false);
            setDraft(String(safeVal));
          }}
          onChange={(e) => handleTextChange(e.target.value)}
          className={`tabular-nums w-full rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-900 shadow-xs transition outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white ${
            prefix ? "pl-8" : "pl-3.5"
          } ${suffix ? "pr-12" : "pr-3.5"}`}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3 text-xs font-semibold text-slate-400">
            {suffix}
          </span>
        ) : null}
      </div>
      {slider && max !== undefined ? (
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={Math.min(max, Math.max(min, safeVal))}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            onChange(v);
            setDraft(String(v));
          }}
          className="w-full"
        />
      ) : null}
    </div>
  );
}

export function CurrencySelector({
  value,
  onChange,
  locale,
}: {
  value: CurrencyCode;
  onChange: (c: CurrencyCode) => void;
  locale: Locale;
}) {
  const codes: CurrencyCode[] = ["TRY", "USD", "EUR", "GBP"];
  return (
    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700 dark:bg-slate-800/80">
      {codes.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => onChange(code)}
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
            value === code
              ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white"
              : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          {locale === "tr" ? CURRENCY_META[code].labelTr : CURRENCY_META[code].labelEn}
        </button>
      ))}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sublabel,
  highlight = false,
}: {
  label: string;
  value: string;
  sublabel?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        highlight
          ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/70 dark:bg-emerald-950/40"
          : "border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/60"
      }`}
    >
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p
        className={`tabular-nums mt-1 text-xl font-extrabold tracking-tight sm:text-2xl ${
          highlight ? "text-emerald-700 dark:text-emerald-300" : "text-slate-900 dark:text-white"
        }`}
      >
        {value}
      </p>
      {sublabel ? (
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{sublabel}</p>
      ) : null}
    </div>
  );
}

export function CalcActionBar({
  locale,
  onReset,
  onExportCsv,
}: {
  locale: Locale;
  onReset: () => void;
  onExportCsv?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const t = UI_TEXT[locale];
  const isTr = locale === "tr";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      trackEvent("copy_share_link", { path: window.location.pathname });
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  const handleWhatsAppShare = () => {
    const url = window.location.href;
    const text = `${document.title} — ${url}`;
    trackEvent("share_whatsapp", { path: window.location.pathname });
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const handleXShare = () => {
    const url = window.location.href;
    const text = document.title;
    trackEvent("share_x", { path: window.location.pathname });
    window.open(
      `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      {onExportCsv ? (
        <button
          type="button"
          onClick={() => {
            trackEvent("result_export_csv", { path: window.location.pathname });
            onExportCsv();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
        >
          <Download className="h-3.5 w-3.5" />
          {t.exportCsv}
        </button>
      ) : null}
      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Link2 className="h-3.5 w-3.5" />}
        {copied ? t.copied : t.copyLink}
      </button>
      <button
        type="button"
        onClick={handleWhatsAppShare}
        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 dark:border-emerald-900 dark:bg-slate-900 dark:text-emerald-400"
        title={isTr ? "WhatsApp'ta Paylaş" : "Share on WhatsApp"}
      >
        <Share2 className="h-3.5 w-3.5" />
        WhatsApp
      </button>
      <button
        type="button"
        onClick={handleXShare}
        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        title={isTr ? "X'te Paylaş" : "Share on X"}
      >
        X
      </button>
      <button
        type="button"
        onClick={() => {
          trackEvent("print_report", { path: window.location.pathname });
          window.print();
        }}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Printer className="h-3.5 w-3.5" />
        {t.printReport}
      </button>
      <button
        type="button"
        onClick={() => {
          trackEvent("calculator_reset", { path: window.location.pathname });
          onReset();
        }}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        {t.reset}
      </button>
    </div>
  );
}
