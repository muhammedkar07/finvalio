import Link from "next/link";
import { ArrowRight, Calculator, ChevronRight } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { HomeToolsGrid } from "@/components/home/HomeToolsGrid";
import { SITE_CONFIG } from "@/config/site";
import {
  CALCULATORS,
  CATEGORY_LABELS,
  getCalculatorUrl,
  type CalculatorCategory,
} from "@/lib/calculators/registry";
import { STATIC_ROUTES, formatNumber, type Locale } from "@/lib/i18n";
import {
  TR_DEPOSIT_AMOUNTS,
  TR_SALARY_AMOUNTS,
  US_SALARY_AMOUNTS,
  getTrDepositSlug,
  getTrSalarySlug,
  getUsSalarySlug,
} from "@/lib/scenarios";
import { US_STATES } from "@/lib/us-states";

export function CalculatorsHubView({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const categories: CalculatorCategory[] = ["income", "credit", "investing", "housing", "business"];

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: isTr
      ? "FinValio 2026–2027 Finans Hesaplayıcıları"
      : "FinValio 2026–2027 Financial Calculators",
    numberOfItems: CALCULATORS.length + 1,
    itemListElement: [
      ...CALCULATORS.map((calc, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: calc[locale].name,
        url: `${SITE_CONFIG.url}${getCalculatorUrl(calc, locale)}/`,
      })),
      {
        "@type": "ListItem",
        position: CALCULATORS.length + 1,
        name: isTr
          ? "Bankaların Güncel Mevduat & Kredi Faiz Oranları"
          : "Live Bank Deposit, HYSA & Loan Rates",
        url: `${SITE_CONFIG.url}${STATIC_ROUTES.bankRates[locale]}/`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
        <Link href={STATIC_ROUTES.home[locale]} className="hover:text-emerald-600">
          {isTr ? "Ana Sayfa" : "Home"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {isTr ? "Tüm Hesaplayıcılar" : "All Calculators"}
        </span>
      </nav>

      <header className="mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
          <Calculator className="h-3.5 w-3.5" />
          {CALCULATORS.length + 1} {isTr ? "Ücretsiz İnteraktif Araç" : "Free Interactive Tools"}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-950 sm:text-4xl dark:text-white">
          {isTr
            ? "2026–2027 Finans, Maaş, Vergi ve Kredi Hesaplayıcıları"
            : "2026–2027 Salary, Tax, Loan & Investment Calculators"}
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {isTr
            ? "Resmî 2026–2027 GİB vergi dilimleri, TÜİK enflasyon verileri, %27,83 YDO harçları ve bankacılık formülleriyle çalışan tüm ücretsiz finans araçlarımız tek merkezde."
            : "Explore all free, privacy-first calculators verified against 2026–2027 US IRS brackets, SSA COLA, Turkey GİB payroll rules, and standard banking formulas."}
        </p>
      </header>

      <AdSlot placement="top" locale={locale} />

      <HomeToolsGrid locale={locale} />

      <AdSlot placement="inContent" locale={locale} />

      {/* Category Directory */}
      <section className="mt-12 space-y-6">
        <h2 className="text-xl font-extrabold text-slate-950 dark:text-white">
          {isTr ? "Kategorilere Göre Hesaplayıcı Dizini" : "Browse Calculators by Category"}
        </h2>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const list = CALCULATORS.filter((c) => c.category === cat);
            return (
              <div
                key={cat}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="text-sm font-extrabold text-emerald-700 uppercase dark:text-emerald-400">
                  {CATEGORY_LABELS[cat][locale]}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {list.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={getCalculatorUrl(c, locale)}
                        className="group flex items-center justify-between gap-2 text-sm font-semibold text-slate-800 hover:text-emerald-700 dark:text-slate-200 dark:hover:text-emerald-400"
                      >
                        <span>{c[locale].shortName}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                      </Link>
                    </li>
                  ))}
                  {cat === "investing" ? (
                    <li>
                      <Link
                        href={STATIC_ROUTES.bankRates[locale]}
                        className="group flex items-center justify-between gap-2 text-sm font-semibold text-slate-800 hover:text-emerald-700 dark:text-slate-200 dark:hover:text-emerald-400"
                      >
                        <span>{isTr ? "Banka Mevduat Oranları" : "Bank Deposit Rates"}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                      </Link>
                    </li>
                  ) : null}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Scenario Tables Quick Index */}
      <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
          {isTr
            ? "Hazır 2026 Maaş ve Mevduat Karşılaştırma Tabloları"
            : "Pre-Calculated 2026 US After-Tax Salary Tables"}
        </h2>
        {isTr ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {TR_SALARY_AMOUNTS.map((amt) => (
              <Link
                key={`s-${amt}`}
                href={`/tr/maas/${getTrSalarySlug(amt)}`}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-200"
              >
                {formatNumber(amt, "tr", 0)} TL Brüt → Net
              </Link>
            ))}
            {TR_DEPOSIT_AMOUNTS.map((amt) => (
              <Link
                key={`d-${amt}`}
                href={`/tr/mevduat/${getTrDepositSlug(amt)}`}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-200"
              >
                {formatNumber(amt, "tr", 0)} TL Mevduat
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-4 space-y-6">
            <div className="flex flex-wrap gap-2">
              {US_SALARY_AMOUNTS.map((amt) => (
                <Link
                  key={amt}
                  href={`/en/salary/${getUsSalarySlug(amt)}`}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-200"
                >
                  ${formatNumber(amt, "en", 0)} After Tax (2026)
                </Link>
              ))}
            </div>
            <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                2026 US Paycheck Calculators by State (All 50 States &amp; DC)
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {US_STATES.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/en/salary/state/${s.slug}`}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    {s.name} {s.taxType === "none" ? "(0%)" : ""}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <AdSlot placement="bottom" locale={locale} />
    </div>
  );
}
