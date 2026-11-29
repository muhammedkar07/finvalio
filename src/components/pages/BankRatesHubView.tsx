"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calculator,
  Calendar,
  ChevronRight,
  HelpCircle,
  Info,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { useLiveBankRates } from "@/components/calculators/BankComparisonTable";
import { NumberField } from "@/components/calculators/CalcPrimitives";
import { calculateDeposit, calculateLoan } from "@/lib/calculators";
import { SITE_CONFIG } from "@/config/site";
import { STATIC_ROUTES, formatCurrency, formatNumber, type Locale } from "@/lib/i18n";

const DEPOSIT_PRESETS = [100000, 250000, 500000, 1000000, 2500000] as const;
const LOAN_PRESETS = [100000, 250000, 500000, 1500000, 3000000] as const;

export function BankRatesHubView({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const bankRates = useLiveBankRates();

  const [tab, setTab] = useState<"deposit" | "housing" | "personal" | "us">(
    isTr ? "deposit" : "us"
  );

  // Deposit controls
  const [depPrincipal, setDepPrincipal] = useState(500000);
  const [depDays, setDepDays] = useState(32);
  const [depStopaj, setDepStopaj] = useState(bankRates.tr.defaultDepositStopajPct || 17.5);

  // Loan controls
  const [housingPrincipal, setHousingPrincipal] = useState(2000000);
  const [housingMonths, setHousingMonths] = useState(120);
  const [personalPrincipal, setPersonalPrincipal] = useState(250000);
  const [personalMonths, setPersonalMonths] = useState(24);

  // US controls
  const [usDeposit, setUsDeposit] = useState(50000);
  const [usMortgage, setUsMortgage] = useState(400000);

  const rankedDeposits = useMemo(() => {
    return bankRates.tr.deposits32Day
      .map((b) => {
        const res = calculateDeposit({
          principal: depPrincipal,
          annualRatePct: b.ratePct,
          termDays: depDays,
          withholdingTaxPct: depStopaj,
          renewalCycles: 1,
        });
        return {
          ...b,
          grossInterest: res.firstTermGrossInterest,
          taxPaid: res.firstTermTax,
          netInterest: res.totalNetInterest,
          finalBalance: res.finalBalance,
        };
      })
      .sort((a, b) => b.netInterest - a.netInterest);
  }, [bankRates, depPrincipal, depDays, depStopaj]);

  const rankedHousing = useMemo(() => {
    return bankRates.tr.housingLoans
      .map((b) => {
        const res = calculateLoan({
          principal: housingPrincipal,
          ratePct: b.monthlyRatePct,
          ratePeriod: "monthly",
          termMonths: housingMonths,
          kkdfPct: 0,
          bsmvPct: 0,
        });
        return { ...b, monthly: res.monthlyPrincipalInterest, total: res.totalPayment };
      })
      .sort((a, b) => a.monthly - b.monthly);
  }, [bankRates, housingPrincipal, housingMonths]);

  const rankedPersonal = useMemo(() => {
    return bankRates.tr.personalLoans
      .map((b) => {
        const res = calculateLoan({
          principal: personalPrincipal,
          ratePct: b.monthlyRatePct,
          ratePeriod: "monthly",
          termMonths: personalMonths,
          kkdfPct: 15,
          bsmvPct: 15,
        });
        return { ...b, monthly: res.monthlyPrincipalInterest, total: res.totalPayment };
      })
      .sort((a, b) => a.monthly - b.monthly);
  }, [bankRates, personalPrincipal, personalMonths]);

  const topDep = rankedDeposits[0];
  const topHousing = rankedHousing[0];
  const topPersonal = rankedPersonal[0];

  const faqs = isTr
    ? [
        {
          q: "Kasım 2026 itibarıyla en yüksek mevduat faizini hangi banka veriyor?",
          a: `Güncel gösterge verilerimize göre 32 günlük TL mevduat ve hoş geldin hesaplarında ${topDep.bank} (%${topDep.ratePct.toFixed(2).replace(".", ",")}) öne çıkmakta; Anadolubank (%44,00), Fibabanka (%43,00) ve ING (%42,00) üst sıralarda yer almaktadır.`,
        },
        {
          q: "2026 yılında 32 günlük TL mevduat stopaj oranı yüzde kaçtır?",
          a: "Kasım 2026 itibarıyla 6 aya kadar vadeli TL mevduatlarda güncel stopaj (gelir vergisi kesintisi) oranı %17,5 olarak uygulanmaktadır. Tablomuzda stopaj oranını dilediğiniz gibi değiştirerek net faiz kazancınızı görebilirsiniz.",
        },
        {
          q: "TCMB politika faizi yüzde kaç ve bir sonraki PPK toplantısı ne zaman?",
          a: `TCMB bir hafta vadeli repo ihale (politika) faizi %${bankRates.tr.tcmbPolicyRatePct.toFixed(0)} seviyesindedir. Bir sonraki Para Politikası Kurulu (PPK) karar tarihi ${bankRates.tr.nextPpkDate} olarak takvimde yer almaktadır.`,
        },
        {
          q: "Konut kredisi ile ihtiyaç kredisi arasında neden vergi farkı var?",
          a: "Bireysel konut kredileri KKDF (%0) ve BSMV (%0) vergilerinden muaftır. İhtiyaç ve taşıt kredilerinde ise her ay oluşan faiz tutarı üzerinden %15 KKDF ve %15 BSMV (toplam +%30 vergi yükü) tahsil edilir.",
        },
      ]
    : [
        {
          q: "Which banks offer the highest 32-day TRY deposit rates in late 2026?",
          a: `Based on our latest benchmark feed, ${topDep.bank} (${topDep.ratePct.toFixed(2)}% gross) leads welcome digital deposits, followed closely by Anadolubank (44.00%), Fibabanka (43.00%), and ING (42.00%).`,
        },
        {
          q: "How often are FinValio bank rates updated?",
          a: "FinValio's Oracle Cloud rate API (api.finvalio.com) automatically syncs updated benchmark rates and official central bank decisions directly to both web and mobile apps without requiring an app update.",
        },
        {
          q: "How does US High-Yield Savings (HYSA) compare to Turkey TL deposits?",
          a: "US online HYSAs currently average 3.85%–4.20% APY in USD with FDIC insurance, while Turkish TL term deposits yield 38%–45% nominal gross (before 17.5% withholding tax) reflecting higher domestic inflation and CBRT's 36% policy rate.",
        },
      ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: isTr ? "Ana Sayfa" : "Home", item: `${SITE_CONFIG.url}${STATIC_ROUTES.home[locale]}/` },
      { "@type": "ListItem", position: 2, name: isTr ? "Banka Faiz Oranları" : "Bank Rates", item: `${SITE_CONFIG.url}${STATIC_ROUTES.bankRates[locale]}/` },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
        <Link href={STATIC_ROUTES.home[locale]} className="hover:text-emerald-600">
          {isTr ? "Ana Sayfa" : "Home"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {isTr ? "Banka Mevduat & Kredi Faiz Oranları" : "Bank Deposit & Loan Rates"}
        </span>
      </nav>

      {/* Hero Header */}
      <header className="mb-7">
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
            <TrendingUp className="h-3.5 w-3.5" />
            {isTr ? `TCMB Politika Faizi: %${bankRates.tr.tcmbPolicyRatePct}` : `CBRT Policy: ${bankRates.tr.tcmbPolicyRatePct}% • Fed: ${bankRates.us.fedBenchmarkRange}`}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Calendar className="h-3.5 w-3.5" />
            {isTr ? `Güncelleme: ${bankRates.lastUpdated}` : `Updated: ${bankRates.lastUpdated}`}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            api.finvalio.com
          </span>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
          {isTr
            ? "Bankaların Güncel Mevduat, Konut & İhtiyaç Kredisi Faiz Oranları (2026)"
            : "2026 Bank Deposit, HYSA, Mortgage & Personal Loan Rates"}
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {isTr
            ? "Tutarınızı ve vadenizi seçin; Türkiye'deki 13 mevduat bankasının güncel stopaj sonrası net faiz kazancını ve konut/ihtiyaç kredisi aylık taksitlerini tek tabloda anında karşılaştırın."
            : "Compare live 2026 US High-Yield Savings (HYSA), national mortgage benchmarks, and Turkey's top 13 deposit banks & 10 housing/personal loan lenders in real time."}
        </p>
      </header>

      {/* Top KPI Summary Cards */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setTab("deposit")}
          className={`rounded-2xl border p-4 text-left transition ${
            tab === "deposit"
              ? "border-emerald-500 bg-emerald-50/70 dark:border-emerald-600 dark:bg-emerald-950/40"
              : "border-slate-200 bg-white hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
            {isTr ? "En Yüksek 32 Gün Mevduat" : "Top 32-Day TR Deposit"}
          </p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
            %{topDep.ratePct.toFixed(2).replace(".", ",")}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {topDep.bank} • {formatCurrency(depPrincipal, "TRY", 0)} → +{formatCurrency(topDep.netInterest, "TRY", 0)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setTab("housing")}
          className={`rounded-2xl border p-4 text-left transition ${
            tab === "housing"
              ? "border-emerald-500 bg-emerald-50/70 dark:border-emerald-600 dark:bg-emerald-950/40"
              : "border-slate-200 bg-white hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
            {isTr ? "En Uygun Konut Kredisi" : "Lowest TR Housing Loan"}
          </p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
            %{topHousing.monthlyRatePct.toFixed(2).replace(".", ",")}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {topHousing.bank} • {formatCurrency(topHousing.monthly, "TRY", 0)}/ay
          </p>
        </button>

        <button
          type="button"
          onClick={() => setTab("personal")}
          className={`rounded-2xl border p-4 text-left transition ${
            tab === "personal"
              ? "border-emerald-500 bg-emerald-50/70 dark:border-emerald-600 dark:bg-emerald-950/40"
              : "border-slate-200 bg-white hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900"
          }`}
        >
          <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
            {isTr ? "En Uygun İhtiyaç Kredisi" : "Lowest TR Personal Loan"}
          </p>
          <p className="tabular-nums mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
            %{topPersonal.monthlyRatePct.toFixed(2).replace(".", ",")}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {topPersonal.bank} • {formatCurrency(topPersonal.monthly, "TRY", 0)}/ay
          </p>
        </button>
      </div>

      <AdSlot placement="top" locale={locale} />

      {/* Main Interactive Comparison Section */}
      <section className="rounded-3xl border border-slate-200/90 bg-slate-50/70 p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900/40">
        {/* Tabs */}
        <div className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
          {[
            { id: "deposit" as const, label: isTr ? "Mevduat Faizleri (13 Banka)" : "TR Deposits (13 Banks)" },
            { id: "housing" as const, label: isTr ? "Konut Kredisi (10 Banka)" : "TR Mortgages (10 Banks)" },
            { id: "personal" as const, label: isTr ? "İhtiyaç Kredisi (10 Banka)" : "TR Personal Loans (10 Banks)" },
            { id: "us" as const, label: isTr ? "ABD HYSA & Mortgage" : "US HYSA & Mortgages" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                tab === item.id
                  ? "bg-[#0B1F3A] text-white shadow-xs dark:bg-emerald-600"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "deposit" ? (
          <div className="space-y-5">
            {/* Quick Amount Presets + Sliders */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500">
                  {isTr ? "Hızlı Tutar:" : "Quick Amount:"}
                </span>
                {DEPOSIT_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setDepPrincipal(amt)}
                    className={`rounded-xl border px-3 py-1 text-xs font-bold transition ${
                      depPrincipal === amt
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                        : "border-slate-200 text-slate-600 hover:border-emerald-400 dark:border-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {formatNumber(amt, "tr", 0)} TL
                  </button>
                ))}
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <NumberField
                  label={isTr ? "Mevduat Anaparası (TL)" : "Deposit Principal (TRY)"}
                  value={depPrincipal}
                  onChange={setDepPrincipal}
                  min={10000}
                  max={25000000}
                  step={25000}
                  prefix="₺"
                  slider
                />
                <NumberField
                  label={isTr ? "Vade Süresi (Gün)" : "Term Duration (Days)"}
                  value={depDays}
                  onChange={setDepDays}
                  min={1}
                  max={366}
                  step={1}
                  suffix={isTr ? "gün" : "d"}
                  slider
                />
                <NumberField
                  label={isTr ? "Stopaj Vergisi Oranı (%)" : "Withholding Tax (%)"}
                  value={depStopaj}
                  onChange={setDepStopaj}
                  min={0}
                  max={35}
                  step={0.5}
                  suffix="%"
                  hint={isTr ? "≤6 ay: %17,5" : "≤6m: 17.5%"}
                  slider
                />
              </div>
            </div>

            {/* Ranked Deposit Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">#</th>
                      <th className="px-4 py-3 font-semibold">{isTr ? "Banka / Mevduat Ürünü" : "Bank / Product"}</th>
                      <th className="px-4 py-3 text-right font-semibold">{isTr ? "Yıllık Brüt Oran" : "Gross Rate"}</th>
                      <th className="px-4 py-3 text-right font-semibold">{isTr ? "Stopaj" : "Tax"}</th>
                      <th className="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                        {isTr ? `${depDays} Gün Net Kazanç` : `${depDays}d Net Profit`}
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">{isTr ? "Vade Sonu Bakiye" : "Ending Balance"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
                    {rankedDeposits.map((b, i) => (
                      <tr key={b.id} className="hover:bg-emerald-50/40 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-bold text-slate-400">{i + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[11px] font-extrabold text-white"
                              style={{ backgroundColor: b.color }}
                            >
                              {b.bank.slice(0, 2).toUpperCase()}
                            </span>
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white">{b.bank}</span>
                              {i === 0 ? (
                                <span className="ml-2 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                                  {isTr ? "EN YÜKSEK" : "TOP"}
                                </span>
                              ) : null}
                              <p className="text-[11px] text-slate-500">
                                {b.product}
                                {"checkedAt" in b && b.checkedAt ? ` • ${isTr ? "Kontrol" : "Checked"}: ${b.checkedAt}` : ""}
                                {"sourceUrl" in b && b.sourceUrl ? (
                                  <>
                                    {" • "}
                                    <a
                                      href={b.sourceUrl}
                                      target="_blank"
                                      rel="noopener noreferrer nofollow"
                                      className="font-semibold text-emerald-700 underline hover:text-emerald-800 dark:text-emerald-400"
                                    >
                                      {isTr ? "Resmî Kaynak ↗" : "Source ↗"}
                                    </a>
                                  </>
                                ) : null}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-extrabold text-slate-900 dark:text-white">
                          %{b.ratePct.toFixed(2).replace(".", ",")}
                        </td>
                        <td className="px-4 py-3 text-right text-amber-700 dark:text-amber-400">
                          -{formatCurrency(b.taxPaid, "TRY", 0)}
                        </td>
                        <td className="px-4 py-3 text-right font-extrabold text-emerald-700 dark:text-emerald-400">
                          +{formatCurrency(b.netInterest, "TRY")}
                        </td>
                        <td className="px-4 py-3 text-right font-bold">
                          {formatCurrency(b.finalBalance, "TRY", 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : tab === "housing" || tab === "personal" ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500">
                  {isTr ? "Hızlı Kredi Tutarı:" : "Quick Loan:"}
                </span>
                {LOAN_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() =>
                      tab === "housing" ? setHousingPrincipal(amt) : setPersonalPrincipal(amt)
                    }
                    className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-bold text-slate-600 hover:border-emerald-400 dark:border-slate-700 dark:text-slate-300"
                  >
                    {formatNumber(amt, "tr", 0)} TL
                  </button>
                ))}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <NumberField
                  label={isTr ? "Kredi Tutarı (TL)" : "Loan Principal (TRY)"}
                  value={tab === "housing" ? housingPrincipal : personalPrincipal}
                  onChange={tab === "housing" ? setHousingPrincipal : setPersonalPrincipal}
                  min={25000}
                  max={tab === "housing" ? 15000000 : 2000000}
                  step={tab === "housing" ? 50000 : 10000}
                  prefix="₺"
                  slider
                />
                <NumberField
                  label={isTr ? "Vade Süresi (Ay)" : "Term (Months)"}
                  value={tab === "housing" ? housingMonths : personalMonths}
                  onChange={tab === "housing" ? setHousingMonths : setPersonalMonths}
                  min={6}
                  max={tab === "housing" ? 180 : 36}
                  step={6}
                  suffix={isTr ? "ay" : "mo"}
                  hint={tab === "housing" ? "KKDF %0 • BSMV %0" : "KKDF %15 • BSMV %15"}
                  slider
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-semibold">#</th>
                      <th className="px-4 py-3 font-semibold">{isTr ? "Banka / Kredi Ürünü" : "Bank / Product"}</th>
                      <th className="px-4 py-3 text-right font-semibold">{isTr ? "Aylık Faiz" : "Monthly %"}</th>
                      <th className="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                        {isTr ? "Aylık Taksit" : "Monthly Payment"}
                      </th>
                      <th className="px-4 py-3 text-right font-semibold">{isTr ? "Toplam Geri Ödeme" : "Total Repaid"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
                    {(tab === "housing" ? rankedHousing : rankedPersonal).map((b, i) => (
                      <tr key={b.id} className="hover:bg-emerald-50/40 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-bold text-slate-400">{i + 1}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[11px] font-extrabold text-white"
                              style={{ backgroundColor: b.color }}
                            >
                              {b.bank.slice(0, 2).toUpperCase()}
                            </span>
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white">{b.bank}</span>
                              {i === 0 ? (
                                <span className="ml-2 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                                  {isTr ? "EN UYGUN" : "LOWEST"}
                                </span>
                              ) : null}
                              <p className="text-[11px] text-slate-500">
                                {b.product}
                                {"checkedAt" in b && b.checkedAt ? ` • ${isTr ? "Kontrol" : "Checked"}: ${b.checkedAt}` : ""}
                                {"sourceUrl" in b && b.sourceUrl ? (
                                  <>
                                    {" • "}
                                    <a
                                      href={b.sourceUrl}
                                      target="_blank"
                                      rel="noopener noreferrer nofollow"
                                      className="font-semibold text-emerald-700 underline hover:text-emerald-800 dark:text-emerald-400"
                                    >
                                      {isTr ? "Resmî Kaynak ↗" : "Source ↗"}
                                    </a>
                                  </>
                                ) : null}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-extrabold text-slate-900 dark:text-white">
                          %{b.monthlyRatePct.toFixed(2).replace(".", ",")}
                        </td>
                        <td className="px-4 py-3 text-right font-extrabold text-emerald-700 dark:text-emerald-400">
                          {formatCurrency(b.monthly, "TRY")}
                        </td>
                        <td className="px-4 py-3 text-right font-bold">
                          {formatCurrency(b.total, "TRY", 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <NumberField
                  label={isTr ? "ABD Yüksek Faizli Tasarruf Mevduatı ($)" : "US High-Yield Savings Deposit ($)"}
                  value={usDeposit}
                  onChange={setUsDeposit}
                  min={1000}
                  max={500000}
                  step={5000}
                  prefix="$"
                  slider
                />
                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {bankRates.us.hysa.map((h) => (
                    <div key={h.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{h.bank}</p>
                        <p className="text-slate-500">
                          {h.product}
                          {"checkedAt" in h && h.checkedAt ? ` • ${h.checkedAt}` : ""}
                          {"sourceUrl" in h && h.sourceUrl ? (
                            <>
                              {" • "}
                              <a
                                href={h.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer nofollow"
                                className="font-semibold text-emerald-700 underline dark:text-emerald-400"
                              >
                                {isTr ? "Kaynak ↗" : "Official ↗"}
                              </a>
                            </>
                          ) : null}
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-extrabold text-emerald-700 dark:text-emerald-400">{h.apyPct.toFixed(2)}% APY</p>
                        <p className="text-slate-600 dark:text-slate-300">
                          +{formatCurrency(usDeposit * (h.apyPct / 100), "USD", 0)}/yr
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <NumberField
                  label={isTr ? "ABD Konut Kredisi Tutarı ($)" : "US Mortgage Loan Principal ($)"}
                  value={usMortgage}
                  onChange={setUsMortgage}
                  min={100000}
                  max={2000000}
                  step={10000}
                  prefix="$"
                  slider
                />
                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {bankRates.us.mortgages.map((m) => {
                    const months = m.id.includes("15") ? 180 : 360;
                    const res = calculateLoan({
                      principal: usMortgage,
                      ratePct: m.aprPct,
                      ratePeriod: "annual",
                      termMonths: months,
                    });
                    return (
                      <div key={m.id} className="flex items-center justify-between py-2.5 text-xs">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{m.product}</p>
                          <p className="text-slate-500">
                            {m.bank}
                            {"checkedAt" in m && m.checkedAt ? ` • ${m.checkedAt}` : ""}
                            {"sourceUrl" in m && m.sourceUrl ? (
                              <>
                                {" • "}
                                <a
                                  href={m.sourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer nofollow"
                                  className="font-semibold text-emerald-700 underline dark:text-emerald-400"
                                >
                                  {isTr ? "Kaynak ↗" : "Official ↗"}
                                </a>
                              </>
                            ) : null}
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="font-extrabold text-emerald-700 dark:text-emerald-400">{m.aprPct.toFixed(2)}% APR</p>
                          <p className="text-slate-600 dark:text-slate-300">
                            {formatCurrency(res.monthlyPrincipalInterest, "USD", 0)}/mo
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Official Disclaimer */}
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-white/80 px-4 py-3 text-xs text-slate-500 dark:bg-slate-900/80 dark:text-slate-400">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{isTr ? bankRates.disclaimerTr : bankRates.disclaimerEn}</span>
        </div>
      </section>

      {/* Deep Calculator CTAs */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          href={isTr ? "/tr/hesaplayicilar/mevduat-faizi-ve-stopaj-hesaplama" : "/en/calculators/deposit-hysa-yield-calculator"}
          className="flex items-center justify-between rounded-2xl bg-[#0B1F3A] p-5 text-white transition hover:bg-slate-900"
        >
          <div className="flex items-center gap-3">
            <Calculator className="h-6 w-6 text-emerald-400" />
            <div>
              <p className="text-sm font-bold">{isTr ? "Bileşik Vade Yenileme Hesaplayıcı" : "Full Rollover Deposit Calculator"}</p>
              <p className="text-xs text-slate-300">{isTr ? "12 dönem bileşik faiz + CSV indir" : "Multi-cycle compounding + CSV export"}</p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-emerald-400" />
        </Link>

        <Link
          href={isTr ? "/tr/hesaplayicilar/kredi-ve-konut-kredisi-hesaplama" : "/en/calculators/loan-mortgage-calculator"}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-emerald-400 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-emerald-600" />
            <div>
              <p className="text-sm font-bold text-slate-950 dark:text-white">
                {isTr ? "Detaylı Kredi Ödeme Planı (CSV)" : "Full Loan Amortization Schedule"}
              </p>
              <p className="text-xs text-slate-500">
                {isTr ? "Ekstra ara ödeme tasarrufu + tam taksit tablosu" : "Extra principal savings + full monthly schedule"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-emerald-600" />
        </Link>
      </div>

      <AdSlot placement="inContent" locale={locale} />

      {/* FAQ Section */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <HelpCircle className="h-5 w-5" />
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">
            {isTr ? "Banka Mevduat & Kredi Oranları Hakkında SSS" : "Bank Rates FAQ (2026)"}
          </h2>
        </div>
        <div className="mt-4 space-y-4">
          {faqs.map((f, i) => (
            <div key={i}>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{f.q}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <AdSlot placement="bottom" locale={locale} />
    </div>
  );
}
