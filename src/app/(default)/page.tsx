import type { Metadata } from "next";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";
import { CALCULATORS, getCalculatorUrl } from "@/lib/calculators/registry";

export const metadata: Metadata = {
  title: "FinValio — 2026–2027 Financial Calculators (EN & TR)",
  description:
    "Free bilingual (English & Turkish) 2026–2027 financial calculators for salary, taxes, mortgages, compound interest, deposits, severance, and retirement.",
  alternates: {
    canonical: `${SITE_CONFIG.url}/en/`,
    languages: {
      en: `${SITE_CONFIG.url}/en/`,
      tr: `${SITE_CONFIG.url}/tr/`,
      "x-default": `${SITE_CONFIG.url}/en/`,
    },
  },
  openGraph: {
    title: "FinValio — 2026–2027 Financial Calculators",
    description: "Free bilingual salary, tax, loan, compound interest & retirement calculators.",
    url: `${SITE_CONFIG.url}/en/`,
    siteName: SITE_CONFIG.name,
    images: [{ url: `${SITE_CONFIG.url}/og/finvalio-og.png`, width: 1200, height: 630 }],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootIndexPage() {
  const trHref = `${SITE_CONFIG.basePath}/tr/`;
  const enHref = `${SITE_CONFIG.basePath}/en/`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
      <script
        dangerouslySetInnerHTML={{
          __html: `
            try {
              var ua = (navigator.userAgent || '');
              if (!/bot|crawl|spider|mediapartners|adsbot|lighthouse|slurp/i.test(ua)) {
                var lang = (navigator.language || '').toLowerCase();
                var target = lang.startsWith('tr') ? '${trHref}' : '${enHref}';
                window.location.replace(target);
              }
            } catch (e) {}
          `,
        }}
      />
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B1F3A] text-xl font-extrabold text-white shadow-md">
        F<span className="text-emerald-400">V</span>
      </span>
      <h1 className="mt-5 text-3xl font-extrabold text-slate-950 dark:text-white">
        {SITE_CONFIG.name} — 2026–2027 Financial Calculator Hub
      </h1>
      <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Free, privacy-first salary, tax, mortgage, deposit, severance, and retirement calculators
        built with official 2026–2027 US IRS and Turkey GİB/TÜİK data.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/tr/"
          className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
        >
          Türkçe Devam Et (TR)
        </Link>
        <Link
          href="/en/"
          className="rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
        >
          Continue in English (EN)
        </Link>
      </div>

      {/* Crawl-friendly directory links for search and ad review crawlers */}
      <div className="mt-12 grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-3">
        {CALCULATORS.slice(0, 6).map((calc) => (
          <Link
            key={calc.id}
            href={getCalculatorUrl(calc, "en")}
            className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-sm font-bold text-slate-900 dark:text-white">{calc.en.shortName}</p>
            <p className="mt-1 text-xs text-slate-500">{calc.tr.shortName}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
