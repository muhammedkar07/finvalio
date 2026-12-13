import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, FileSpreadsheet, Lock, Smartphone, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { AdSlot } from "@/components/ads/AdSlot";
import { HomeToolsGrid } from "@/components/home/HomeToolsGrid";
import { CALCULATORS, getCalculatorUrl } from "@/lib/calculators/registry";
import { GUIDES, getGuideUrl } from "@/lib/guides";
import { STATIC_ROUTES, UI_TEXT, formatNumber, type Locale } from "@/lib/i18n";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/jsonld";
import {
  TR_DEPOSIT_AMOUNTS,
  TR_SALARY_AMOUNTS,
  US_SALARY_AMOUNTS,
  getTrDepositSlug,
  getTrSalarySlug,
  getUsSalarySlug,
} from "@/lib/scenarios";

export function HomePageView({ locale }: { locale: Locale }) {
  const t = UI_TEXT[locale];
  const isTr = locale === "tr";

  const quickLinks = [
    CALCULATORS[0], // Salary
    CALCULATORS[1], // Loan
    CALCULATORS[4], // Severance
    CALCULATORS[2], // Compound
  ];

  return (
    <div className="overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildOrganizationJsonLd()) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebSiteJsonLd(locale)) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-[#0B1F3A] via-[#0F294D] to-[#0B1F3A] text-white dark:border-slate-800">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgba(16,185,129,0.20),transparent_48%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-semibold text-emerald-300 sm:gap-2 sm:px-3.5 sm:py-1 sm:text-xs">
              <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:mt-5 sm:text-5xl">
              {t.hero.title}{" "}
              <span className="text-emerald-400">{t.hero.highlight}</span>
            </h1>

            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-300 sm:mt-4 sm:text-lg">
              {t.hero.subtitle}
            </p>

            {/* Mobile compact 1-line trust strip */}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-emerald-300/95 sm:hidden">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                {isTr ? "2026–2027 Resmî" : "2026–2027 Official"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3" />
                {isTr ? "Üyelik Yok" : "No Sign-Up"}
              </span>
              <span className="inline-flex items-center gap-1">
                <FileSpreadsheet className="h-3 w-3" />
                {isTr ? "15 Ücretsiz Araç" : "15 Free Tools"}
              </span>
            </div>

            <div className="mt-7 hidden flex-wrap items-center gap-3 sm:flex">
              <Link
                href={STATIC_ROUTES.calculators[locale]}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-900/30 transition hover:bg-emerald-400"
              >
                {t.hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={STATIC_ROUTES.guides[locale]}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <BookOpen className="h-4 w-4" />
                {t.hero.ctaSecondary}
              </Link>
              <a
                href={SITE_CONFIG.apps.amazonAppstore}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 text-sm font-semibold text-amber-200 transition hover:border-amber-400/80 hover:bg-amber-500/25"
              >
                <Smartphone className="h-4 w-4" />
                {isTr ? "Amazon Appstore (Android)" : "Get on Amazon Appstore"}
              </a>
            </div>

            {/* Popular shortcuts (desktop/tablet; mobile already shows all 15 cards immediately below) */}
            <div className="mt-8 hidden flex-wrap items-center gap-2 text-xs sm:flex">
              <span className="font-semibold text-slate-400">
                {isTr ? "Popüler:" : "Popular:"}
              </span>
              {quickLinks.map((calc) => (
                <Link
                  key={calc.id}
                  href={getCalculatorUrl(calc, locale)}
                  className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-medium text-slate-200 transition hover:border-emerald-400/50 hover:text-emerald-300"
                >
                  {calc[locale].shortName}
                </Link>
              ))}
              <Link
                href={STATIC_ROUTES.bankRates[locale]}
                className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-medium text-slate-200 transition hover:border-emerald-400/50 hover:text-emerald-300"
              >
                {isTr ? "Banka Mevduat Oranları" : "Bank Deposit Rates"}
              </Link>
            </div>
          </div>

          {/* Trust Pillars (desktop/tablet) */}
          <div className="mt-12 hidden gap-4 border-t border-white/10 pt-8 sm:grid sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-bold text-white">{t.trust.item1Title}</p>
                <p className="mt-0.5 text-xs text-slate-300">{t.trust.item1Desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-bold text-white">{t.trust.item2Title}</p>
                <p className="mt-0.5 text-xs text-slate-300">{t.trust.item2Desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-bold text-white">{t.trust.item3Title}</p>
                <p className="mt-0.5 text-xs text-slate-300">{t.trust.item3Desc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-3.5 py-4 sm:px-6 sm:py-10">
        {/* High-CTR Seasonal 2027 Traffic Banner */}
        <Link
          href={
            isTr
              ? "/tr/hesaplayicilar/2027-memur-emekli-asgari-ucret-zam-hesaplama"
              : "/en/calculators/2027-pay-raise-cola-calculator"
          }
          className="group mb-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-300/80 bg-gradient-to-r from-emerald-50 via-white to-sky-50 px-3.5 py-2.5 shadow-xs transition hover:border-emerald-500 sm:mb-6 sm:px-6 sm:py-4 dark:border-emerald-800/70 dark:from-emerald-950/50 dark:via-slate-900 dark:to-slate-900"
        >
          <div className="min-w-0 space-y-0.5 sm:space-y-1">
            <span className="inline-block rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] font-extrabold tracking-wide text-white uppercase sm:px-2.5 sm:text-[10px]">
              {isTr ? "YENİ • OCAK 2027 ÖZEL" : "NEW • 2027 OFFICIAL RATES"}
            </span>
            <p className="truncate text-xs font-extrabold text-slate-950 sm:whitespace-normal sm:text-base dark:text-white">
              {isTr
                ? "2027 Asgari Ücret, Memur/Emekli Zammı & %27,83 YDO Hesapla"
                : "2027 Official IRS Brackets, +3.6% COLA & Turkey 2027 Hub"}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#0B1F3A] px-3 py-1.5 text-[11px] font-bold text-white transition group-hover:bg-emerald-600 sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs">
            {isTr ? "Hesapla" : "Open"}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <AdSlot placement="top" locale={locale} className="!mt-0" />

        {/* Calculators Directory */}
        <section id="calculators" className="scroll-mt-20">
          <div className="mb-3 flex flex-col justify-between gap-1 sm:mb-6 sm:flex-row sm:items-end sm:gap-2">
            <div>
              <span className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase sm:text-xs dark:text-emerald-400">
                {isTr ? "FinValio Araç Seti" : "FinValio Calculator Suite"}
              </span>
              <h2 className="mt-0.5 text-lg font-extrabold text-slate-950 sm:mt-1 sm:text-3xl dark:text-white">
                {isTr
                  ? "Hesaplama Araçları"
                  : "Financial Calculators"}
              </h2>
            </div>
          </div>
          <HomeToolsGrid locale={locale} />
        </section>

        <AdSlot placement="inContent" locale={locale} />

        {/* Popular 2026 Quick Reference Tables (High-Intent SEO Internal Links) */}
        <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-xs font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
            {isTr ? "En Çok Aranan 2026 Hazır Tablolar" : "Popular 2026 After-Tax Salary Tables"}
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-slate-950 dark:text-white">
            {isTr
              ? "2026 Brüt-Net Maaş & 32 Günlük Mevduat Hızlı Bakış"
              : "2026 US Salary After-Tax Quick Breakdowns"}
          </h2>

          {isTr ? (
            <div className="mt-4 space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-500">2026 Brüt Maaş → 12 Aylık Net Tablolar</p>
                <div className="flex flex-wrap gap-2">
                  {TR_SALARY_AMOUNTS.map((amt) => (
                    <Link
                      key={amt}
                      href={`/tr/maas/${getTrSalarySlug(amt)}`}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50/50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {formatNumber(amt, "tr", 0)} TL Brüt → Net
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-slate-500">2026 32 Günlük Mevduat Faizi Tabloları</p>
                <div className="flex flex-wrap gap-2">
                  {TR_DEPOSIT_AMOUNTS.map((amt) => (
                    <Link
                      key={amt}
                      href={`/tr/mevduat/${getTrDepositSlug(amt)}`}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50/50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {formatNumber(amt, "tr", 0)} TL Mevduat
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {US_SALARY_AMOUNTS.map((amt) => (
                <Link
                  key={amt}
                  href={`/en/salary/${getUsSalarySlug(amt)}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50/50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  ${formatNumber(amt, "en", 0)} After Tax (2026)
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Featured Guides */}
        <section className="mt-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                {isTr ? "Özgün Finans Rehberleri" : "Original Financial Guides"}
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-950 dark:text-white">
                {isTr ? "Rakamların Arkasındaki Matematiği Öğrenin" : "Master the Math Behind Your Money"}
              </h2>
            </div>
            <Link
              href={STATIC_ROUTES.guides[locale]}
              className="hidden items-center gap-1 text-sm font-bold text-emerald-700 hover:underline sm:inline-flex dark:text-emerald-400"
            >
              {isTr ? "Tüm Rehberler" : "View All Guides"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {GUIDES.slice(0, 6).map((guide) => {
              const g = guide[locale];
              return (
                <Link
                  key={guide.id}
                  href={getGuideUrl(guide, locale)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        {g.categoryLabel}
                      </span>
                      <span className="text-slate-400">
                        {g.readTimeMin} {isTr ? "dk okuma" : "min read"}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold leading-snug text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                      {g.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {g.excerpt}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {isTr ? "Rehberi Oku" : "Read Guide"}
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Homepage Quick FAQ + FAQPage JSON-LD (People Also Ask & Featured Snippets) */}
        <section className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: (isTr
                  ? [
                      {
                        q: "2026 yılı brüt ve net asgari ücret ne kadardır?",
                        a: "2026 yılında aylık brüt asgari ücret 33.030 TL, net asgari ücret 28.075,50 TL'dir. Tüm çalışanların maaşında bu tutara denk gelen gelir ve damga vergisi istisnası uygulanır.",
                      },
                      {
                        q: "2027 Yeniden Değerleme Oranı (YDO) yüzde kaç olarak kesinleşti?",
                        a: "Resmî Gazete'de yayımlanan tebliğe göre 2027 yılı Yeniden Değerleme Oranı %27,83 olarak kesinleşmiştir.",
                      },
                      {
                        q: "FinValio hesaplayıcıları ücretsiz mi ve verilerim kaydediliyor mu?",
                        a: "FinValio üzerindeki tüm 15 finans hesaplayıcısı %100 ücretsizdir ve tamamen kendi tarayıcınızda çalışır; maaş veya kredi rakamlarınız hiçbir sunucuya gönderilmez.",
                      },
                    ]
                  : [
                      {
                        q: "What are the 2026 and 2027 US IRS standard deductions?",
                        a: "For 2026, the IRS standard deduction is $16,100 (Single), $32,200 (Married Filing Jointly), and $24,150 (Head of Household). For 2027, it increases to $16,600, $33,200, and $24,925.",
                      },
                      {
                        q: "What is the official 2027 Social Security COLA?",
                        a: "The Social Security Administration announced a +3.6% COLA effective January 2027, along with a $192,300 Social Security taxable wage base.",
                      },
                      {
                        q: "Are FinValio calculators free and private?",
                        a: "Yes. Every calculator on FinValio is 100% free with no login required, and all numbers stay locally in your browser.",
                      },
                    ]
                ).map((item) => ({
                  "@type": "Question",
                  name: item.q,
                  acceptedAnswer: { "@type": "Answer", text: item.a },
                })),
              }),
            }}
          />
          <h2 className="text-xl font-extrabold text-slate-950 dark:text-white">
            {isTr ? "Sıkça Sorulan Sorular (2026–2027)" : "Frequently Asked Questions (2026–2027)"}
          </h2>
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {(isTr
              ? [
                  {
                    q: "2026 yılı brüt ve net asgari ücret ne kadardır?",
                    a: "2026 yılında aylık brüt asgari ücret 33.030 TL, net asgari ücret 28.075,50 TL'dir. Tüm çalışanların maaşında bu tutara denk gelen gelir ve damga vergisi istisnası uygulanır.",
                  },
                  {
                    q: "2027 Yeniden Değerleme Oranı (YDO) yüzde kaç olarak kesinleşti?",
                    a: "Resmî Gazete'de yayımlanan tebliğe göre 2027 yılı Yeniden Değerleme Oranı %27,83 olarak kesinleşmiştir.",
                  },
                  {
                    q: "FinValio hesaplayıcıları ücretsiz mi ve verilerim kaydediliyor mu?",
                    a: "FinValio üzerindeki tüm 15 finans hesaplayıcısı %100 ücretsizdir ve tamamen kendi tarayıcınızda çalışır; maaş veya kredi rakamlarınız hiçbir sunucuya gönderilmez.",
                  },
                ]
              : [
                  {
                    q: "What are the 2026 and 2027 US IRS standard deductions?",
                    a: "For 2026, the IRS standard deduction is $16,100 (Single), $32,200 (Married Filing Jointly), and $24,150 (Head of Household). For 2027, it increases to $16,600, $33,200, and $24,925.",
                  },
                  {
                    q: "What is the official 2027 Social Security COLA?",
                    a: "The Social Security Administration announced a +3.6% COLA effective January 2027, along with a $192,300 Social Security taxable wage base.",
                  },
                  {
                    q: "Are FinValio calculators free and private?",
                    a: "Yes. Every calculator on FinValio is 100% free with no login required, and all numbers stay locally in your browser.",
                  },
                ]
            ).map((item, idx) => (
              <details key={idx} className="group py-3.5 first:pt-1 last:pb-1" open={idx === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900 dark:text-white">
                  <span>{item.q}</span>
                  <span className="text-lg font-light text-slate-400 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* E-E-A-T Methodology Strip */}
        <section className="mt-14 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-6 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8">
              <h2 className="text-xl font-extrabold text-slate-950 dark:text-white">
                {isTr
                  ? "Şeffaf Formüller, Resmi 2026 Verileri, Sıfır Veri Toplama"
                  : "Transparent Formulas, Official 2026 Tax Data, Zero Data Harvesting"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {isTr
                  ? "FinValio'daki her hesaplayıcı; Gelir İdaresi Başkanlığı (GİB) 2026 ücret vergi dilimleri, 4857 Sayılı İş Kanunu kıdem/ihbar kuralları, IRS 2026 federal tarifeleri ve uluslararası bankacılık anüite formülleriyle doğrulanmıştır. Girdiğiniz tutarlar asla sunuculara gönderilmez."
                  : "Every FinValio calculator is verified against 2026 IRS federal brackets, official Social Security wage caps, Turkey GVK Article 103 tax tables, and standard banking amortization formulas. Your personal inputs stay 100% inside your browser."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:col-span-4 md:justify-end">
              <Link
                href={STATIC_ROUTES.about[locale]}
                className="rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {t.footer.about}
              </Link>
              <Link
                href={STATIC_ROUTES.disclaimer[locale]}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {t.footer.disclaimer}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
