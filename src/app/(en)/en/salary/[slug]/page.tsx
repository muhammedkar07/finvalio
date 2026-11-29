import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Calculator, ChevronRight } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { SITE_CONFIG } from "@/config/site";
import { calculateUsSalary } from "@/lib/calculators";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/i18n";
import {
  US_SALARY_AMOUNTS,
  getUsSalarySlug,
  parseUsSalarySlug,
} from "@/lib/scenarios";
import { TOP_US_STATE_SLUGS, getUsStateBySlug } from "@/lib/us-states";

export function generateStaticParams() {
  return US_SALARY_AMOUNTS.map((amount) => ({ slug: getUsSalarySlug(amount) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const amount = parseUsSalarySlug(slug);
  if (!amount) return {};
  const fmt = formatNumber(amount, "en", 0);
  const single0 = calculateUsSalary({
    annualGross: amount,
    filingStatus: "single",
    retirement401kPct: 0,
    healthInsuranceAnnual: 0,
    stateTaxRatePct: 0,
  });
  const url = `${SITE_CONFIG.url}/en/salary/${slug}/`;
  const ogImage = `${SITE_CONFIG.url}/og/finvalio-og.png`;

  return {
    title: `$${fmt} After Tax 2026: US Take-Home Pay | FinValio`,
    description: `Making $${fmt}/yr in 2026 nets ${formatCurrency(single0.annualNet, "USD", 0)} (${formatCurrency(single0.monthlyNet, "USD", 0)}/mo) Single in 0% tax states. Compare Married & state rates.`,
    alternates: {
      canonical: url,
      languages: {
        en: url,
        tr: `${SITE_CONFIG.url}/tr/hesaplayicilar/brutten-nete-maas-hesaplama/`,
      },
    },
    openGraph: {
      title: `$${fmt} a Year After Taxes (2026 US Breakdown)`,
      description: `Single 0% State: ${formatCurrency(single0.monthlyNet, "USD")}/mo net • IRS 2026 & FICA breakdown.`,
      url,
      locale: "en_US",
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", images: [ogImage] },
  };
}

export default async function UsSalaryScenarioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const amount = parseUsSalarySlug(slug);
  if (!amount) notFound();

  const fmt = formatNumber(amount, "en", 0);
  const scenarios = [
    {
      label: "Single (0% State Tax — TX, FL, WA)",
      res: calculateUsSalary({
        annualGross: amount,
        filingStatus: "single",
        retirement401kPct: 0,
        healthInsuranceAnnual: 0,
        stateTaxRatePct: 0,
      }),
    },
    {
      label: "Single (5% Avg State Tax — IL, CO, NC)",
      res: calculateUsSalary({
        annualGross: amount,
        filingStatus: "single",
        retirement401kPct: 0,
        healthInsuranceAnnual: 0,
        stateTaxRatePct: 5,
      }),
    },
    {
      label: "Single (9% High State Tax — CA, NY, OR)",
      res: calculateUsSalary({
        annualGross: amount,
        filingStatus: "single",
        retirement401kPct: 0,
        healthInsuranceAnnual: 0,
        stateTaxRatePct: 9,
      }),
    },
    {
      label: "Married Filing Jointly (0% State Tax)",
      res: calculateUsSalary({
        annualGross: amount,
        filingStatus: "married",
        retirement401kPct: 0,
        healthInsuranceAnnual: 0,
        stateTaxRatePct: 0,
      }),
    },
    {
      label: "Married Filing Jointly (5% State Tax)",
      res: calculateUsSalary({
        annualGross: amount,
        filingStatus: "married",
        retirement401kPct: 0,
        healthInsuranceAnnual: 0,
        stateTaxRatePct: 5,
      }),
    },
  ];

  const base = scenarios[0].res;
  const state5 = scenarios[1].res;

  const faqs = [
    {
      q: `How much is $${fmt} a year per month after taxes in 2026?`,
      a: `For a Single filer in 2026 using the $16,100 standard deduction, $${fmt} gross yields ${formatCurrency(base.monthlyNet, "USD")} per month (${formatCurrency(base.biweeklyNet, "USD")} biweekly) in a no-income-tax state, or ${formatCurrency(state5.monthlyNet, "USD")}/month with a 5% state income tax.`,
    },
    {
      q: `What federal tax bracket is $${fmt} in for 2026?`,
      a: `A Single filer earning $${fmt} falls into the ${base.marginalFederalRate.toFixed(0)}% marginal federal tax bracket after the $16,100 standard deduction, while their effective federal income tax rate is only ${formatPercent(base.effectiveFederalRate, "en")}.`,
    },
    {
      q: `How much FICA (Social Security & Medicare) is deducted from $${fmt}?`,
      a: `In 2026, Social Security (6.2% up to the $184,500 cap) is ${formatCurrency(base.socialSecurityTax, "USD")} and Medicare (1.45% + any Additional Medicare) is ${formatCurrency(base.medicareTax, "USD")}.`,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/en" className="hover:text-emerald-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/en/calculators/salary-paycheck-calculator" className="hover:text-emerald-600">
          2026 Salary Calculator
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">${fmt} After Tax</span>
      </nav>

      <header className="mb-7">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          2026 Official IRS Brackets &amp; FICA Wage Cap ($184,500)
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-950 sm:text-4xl dark:text-white">
          ${fmt} a Year After Taxes (2026 US Take-Home Pay)
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          On a <strong>${fmt}</strong> annual salary in 2026, a Single filer takes home{" "}
          <strong>{formatCurrency(base.annualNet, "USD", 0)}/year</strong> ({formatCurrency(base.monthlyNet, "USD")}/month)
          in a 0% state tax state, or <strong>{formatCurrency(state5.annualNet, "USD", 0)}/year</strong> ({formatCurrency(state5.monthlyNet, "USD")}/month)
          in a 5% state tax state.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
          <p className="text-xs font-medium text-slate-500">Monthly Take-Home (0% State)</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {formatCurrency(base.monthlyNet, "USD")}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Biweekly Paycheck (26/yr)</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(base.biweeklyNet, "USD")}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Federal Marginal / Effective</p>
          <p className="tabular-nums mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
            {base.marginalFederalRate.toFixed(0)}% / {formatPercent(base.effectiveFederalRate, "en", 1)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Total FICA (SS + Medicare)</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(base.socialSecurityTax + base.medicareTax, "USD", 0)}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-5 text-white sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Calculator className="h-6 w-6 text-emerald-400" />
          <div>
            <p className="text-sm font-bold">Want to include 401(k), health premiums, or your exact state rate?</p>
            <p className="text-xs text-slate-300">Customize every deduction in our live 2026 US Paycheck Calculator.</p>
          </div>
        </div>
        <Link
          href="/en/calculators/salary-paycheck-calculator"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
        >
          Customize Salary <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <AdSlot placement="top" locale="en" />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            2026 Take-Home Pay Comparison for ${fmt} Salary
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Filing Status &amp; State Tax</th>
                <th className="px-4 py-3 text-right font-semibold">Federal Tax</th>
                <th className="px-4 py-3 text-right font-semibold">FICA</th>
                <th className="px-4 py-3 text-right font-semibold">State Tax</th>
                <th className="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                  Annual Net
                </th>
                <th className="px-4 py-3 text-right font-semibold">Monthly Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
              {scenarios.map((s) => (
                <tr key={s.label}>
                  <td className="px-4 py-3 font-semibold">{s.label}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(s.res.federalTax, "USD", 0)}</td>
                  <td className="px-4 py-3 text-right">
                    {formatCurrency(s.res.socialSecurityTax + s.res.medicareTax, "USD", 0)}
                  </td>
                  <td className="px-4 py-3 text-right">{formatCurrency(s.res.stateTax, "USD", 0)}</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(s.res.annualNet, "USD", 0)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatCurrency(s.res.monthlyNet, "USD")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">
          Budgeting &amp; Tax Optimization Tips on a ${fmt} Salary (2026)
        </h2>
        <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <p>
            On a <strong>${fmt}</strong> gross salary, your effective total federal + FICA tax rate in a 0% state tax
            jurisdiction is <strong>{formatPercent(base.effectiveTotalTaxRate, "en", 1)}</strong>, leaving{" "}
            <strong>{formatCurrency(base.monthlyNet, "USD")}</strong> per month. Under the 50/30/20 framework, aim to
            keep housing + core essentials near{" "}
            <strong>{formatCurrency(base.monthlyNet * 0.5, "USD", 0)}/mo</strong> and direct at least{" "}
            <strong>{formatCurrency(base.monthlyNet * 0.2, "USD", 0)}/mo</strong> toward 401(k), Roth IRA, or index investing.
          </p>
          <p>
            Contributing pre-tax dollars to a workplace 401(k) saves{" "}
            <strong>{base.marginalFederalRate.toFixed(0)}¢</strong> in federal tax for every $1 contributed from your top
            marginal bracket — plus any applicable state tax savings.
          </p>
        </div>
      </section>

      <AdSlot placement="inContent" locale="en" />

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Frequently Asked Questions</h2>
        <div className="mt-4 space-y-4">
          {faqs.map((f, i) => (
            <div key={i}>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{f.q}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          Explore Other 2026 US Salary Breakdowns
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {US_SALARY_AMOUNTS.map((amt) => (
            <Link
              key={amt}
              href={`/en/salary/${getUsSalarySlug(amt)}`}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                amt === amount
                  ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : "border-slate-200 text-slate-600 hover:border-emerald-400 dark:border-slate-700 dark:text-slate-300"
              }`}
            >
              ${formatNumber(amt, "en", 0)} After Tax
            </Link>
          ))}
        </div>
        <h3 className="mt-5 text-xs font-bold text-slate-700 dark:text-slate-200">
          Compare 2026 Paychecks by US State
        </h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {TOP_US_STATE_SLUGS.slice(0, 12).map((slug) => {
            const st = getUsStateBySlug(slug)!;
            return (
              <Link
                key={st.slug}
                href={`/en/salary/state/${st.slug}`}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-300"
              >
                {st.name} {st.taxType === "none" ? "(0%)" : ""}
              </Link>
            );
          })}
        </div>
      </section>

      <AdSlot placement="bottom" locale="en" />
    </div>
  );
}
