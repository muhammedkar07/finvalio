import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Building2, Calculator, ChevronRight, MapPin, ShieldCheck } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { SITE_CONFIG } from "@/config/site";
import rates from "@/data/rates.json";
import { calculateUsSalary } from "@/lib/calculators";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/i18n";
import { US_STATE_GUIDES } from "@/lib/us-state-guides";
import {
  TOP_US_STATE_SLUGS,
  US_STATES,
  calculateUsStatePaycheck,
  getUsStateBySlug,
} from "@/lib/us-states";

const SALARY_TIERS = [50000, 75000, 100000, 125000, 150000, 200000] as const;

export function generateStaticParams() {
  return US_STATES.map((s) => ({ state: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state: slug } = await params;
  const info = getUsStateBySlug(slug);
  if (!info) return {};

  const sample100k = calculateUsStatePaycheck(info, 100000, "single", 0);
  const url = `${SITE_CONFIG.url}/en/salary/state/${info.slug}/`;
  const ogImage = `${SITE_CONFIG.url}/og/finvalio-og.png`;

  return {
    title: `${info.name} Paycheck Calculator 2026 | FinValio`,
    description: `2026 ${info.name} (${info.code}) take-home pay: a $100,000 Single salary nets ${formatCurrency(sample100k.annualNet, "USD", 0)}/yr (${formatCurrency(sample100k.monthlyNet, "USD", 0)}/mo). Compare IRS, FICA & ${info.code} state tax.`,
    alternates: {
      canonical: url,
      languages: {
        en: url,
        tr: `${SITE_CONFIG.url}/tr/hesaplayicilar/brutten-nete-maas-hesaplama/`,
      },
    },
    openGraph: {
      title: `${info.name} 2026 Paycheck & Tax Breakdown`,
      description: `${info.rateSummary} • $100k nets ${formatCurrency(sample100k.monthlyNet, "USD")}/mo in ${info.name}.`,
      url,
      locale: "en_US",
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", images: [ogImage] },
  };
}

export default async function UsStatePaycheckPage({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state: slug } = await params;
  const info = getUsStateBySlug(slug);
  if (!info) notFound();

  const rows = SALARY_TIERS.map((gross) => ({
    gross,
    single: calculateUsStatePaycheck(info, gross, "single", 0),
    married: calculateUsStatePaycheck(info, gross, "married", 0),
  }));

  const at100k = rows.find((r) => r.gross === 100000)!.single;
  const at100kMarried = rows.find((r) => r.gross === 100000)!.married;
  const at100k2027 = calculateUsSalary({
    annualGross: 100000,
    filingStatus: "single",
    retirement401kPct: 0,
    healthInsuranceAnnual: 0,
    stateTaxRatePct: at100k.stateEffectiveRatePct,
    taxYear: 2027,
  });
  const irs2027Savings = Math.max(0, at100k2027.annualNet - at100k.annualNet);
  const editorial = US_STATE_GUIDES[info.slug];
  const zeroTax100k = calculateUsSalary({
    annualGross: 100000,
    filingStatus: "single",
    retirement401kPct: 0,
    healthInsuranceAnnual: 0,
    stateTaxRatePct: 0,
    taxYear: 2026,
  });
  const annualStateTaxDiff = Math.max(0, zeroTax100k.annualNet - at100k.annualNet);

  const taxTypeLabel =
    info.taxType === "none"
      ? "0% No State Income Tax"
      : info.taxType === "flat"
        ? `Flat Tax (${info.topRatePct}%)`
        : `Progressive (Up to ${info.topRatePct}%)`;

  const faqs = [
    {
      q: `What is the state income tax rate in ${info.name} for 2026?`,
      a: `${info.name} (${info.code}) uses a ${info.taxType === "none" ? "0% no-income-tax system" : info.taxType === "flat" ? "flat income tax" : "progressive income tax"}: ${info.rateSummary}. On a $100,000 Single salary, the estimated effective state income tax rate is ${formatPercent(at100k.stateEffectiveRatePct, "en", 2)}.`,
    },
    {
      q: `How much is a $100,000 salary after taxes in ${info.name} in 2026?`,
      a: `In 2026, a Single filer earning $100,000 in ${info.name} takes home approximately ${formatCurrency(at100k.annualNet, "USD", 0)} per year (${formatCurrency(at100k.monthlyNet, "USD")}/month or ${formatCurrency(at100k.biweeklyNet, "USD")} biweekly) after Federal IRS tax (${formatCurrency(at100k.federalTax, "USD", 0)}), FICA (${formatCurrency(at100k.socialSecurityTax + at100k.medicareTax, "USD", 0)}), and ${info.code} state tax (${formatCurrency(at100k.stateTax, "USD", 0)}).`,
    },
    {
      q: `Does ${info.name} have local city or county income taxes?`,
      a: info.hasLocalTax
        ? `Yes. Certain cities, municipalities, or counties in ${info.name} levy additional local earned income taxes on top of state withholding. Check your municipality's exact local rate when finalizing your budget.`
        : `No. ${info.name} does not levy municipal or county personal wage income taxes on standard W-2 paychecks.`,
    },
    {
      q: `How does ${info.name} compare to a 0% income tax state like Texas or Florida?`,
      a:
        info.taxType === "none"
          ? `${info.name} is already one of the 9 US states with 0% state wage income tax, matching Texas and Florida on state paycheck withholding.`
          : `At $100,000 Single, living in ${info.name} costs roughly ${formatCurrency(annualStateTaxDiff, "USD", 0)} more per year (${formatCurrency(annualStateTaxDiff / 12, "USD", 0)}/month) in state income tax compared to a 0%-tax state like Texas or Florida.`,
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
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.url}/en/` },
      {
        "@type": "ListItem",
        position: 2,
        name: "2026 Salary Calculator",
        item: `${SITE_CONFIG.url}/en/calculators/salary-paycheck-calculator/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${info.name} Paycheck 2026`,
        item: `${SITE_CONFIG.url}/en/salary/state/${info.slug}/`,
      },
    ],
  };

  const peerStates = TOP_US_STATE_SLUGS.filter((s) => s !== info.slug)
    .slice(0, 12)
    .map((s) => getUsStateBySlug(s)!);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/en" className="hover:text-emerald-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/en/calculators/salary-paycheck-calculator" className="hover:text-emerald-600">
          2026 Salary Calculator
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">{info.name} ({info.code})</span>
      </nav>

      <header className="mb-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <MapPin className="h-3.5 w-3.5" />
            {taxTypeLabel}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            COL Index: {info.colIndex} (US Avg = 100)
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Updated {rates.lastUpdated}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-950 sm:text-4xl dark:text-white">
          {info.name} Paycheck Calculator &amp; Tax Rates (2026)
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {info.highlight} On a <strong>$100,000</strong> gross salary in 2026, a Single filer in{" "}
          <strong>{info.name}</strong> takes home{" "}
          <strong>{formatCurrency(at100k.annualNet, "USD", 0)}/year</strong> ({formatCurrency(at100k.monthlyNet, "USD")}/month)
          and a Married Filing Jointly household takes home{" "}
          <strong>{formatCurrency(at100kMarried.annualNet, "USD", 0)}/year</strong>.
        </p>
      </header>

      {/* Summary KPI Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
          <p className="text-xs font-medium text-slate-500">$100k Monthly Net (Single)</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {formatCurrency(at100k.monthlyNet, "USD")}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Biweekly: {formatCurrency(at100k.biweeklyNet, "USD")}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">{info.code} State Tax on $100k</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(at100k.stateTax, "USD", 0)}/yr
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Eff. {formatPercent(at100k.stateEffectiveRatePct, "en", 2)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Total Effective Tax ($100k)</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatPercent(at100k.effectiveTotalTaxRate, "en", 1)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">Federal + FICA + State</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">vs. 0% Tax State ($100k)</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            {annualStateTaxDiff === 0 ? "$0 diff" : `-${formatCurrency(annualStateTaxDiff, "USD", 0)}/yr`}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {annualStateTaxDiff === 0 ? "Lowest state tax tier" : "vs. TX / FL / WA"}
          </p>
        </div>
      </div>

      {/* CTA Banner */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-5 text-white sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Calculator className="h-6 w-6 text-emerald-400" />
          <div>
            <p className="text-sm font-bold">
              Calculate your exact {info.name} paycheck with 401(k), HSA &amp; health deductions
            </p>
            <p className="text-xs text-slate-300">
              Use {formatPercent(at100k.stateEffectiveRatePct, "en", 1)} state rate in our interactive 2026 &amp; 2027 IRS calculator.
            </p>
          </div>
        </div>
        <Link
          href="/en/calculators/salary-paycheck-calculator"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
        >
          Open Live Calculator <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <AdSlot placement="top" locale="en" />

      {/* 2026 Take-Home Pay Table Across Salaries */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            2026 {info.name} After-Tax Salary Table (Single Filer, Standard Deduction)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Annual Gross</th>
                <th className="px-4 py-3 text-right font-semibold">Federal Tax</th>
                <th className="px-4 py-3 text-right font-semibold">FICA</th>
                <th className="px-4 py-3 text-right font-semibold">{info.code} State Tax</th>
                <th className="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                  Annual Net
                </th>
                <th className="px-4 py-3 text-right font-semibold">Monthly Net</th>
                <th className="px-4 py-3 text-right font-semibold">Biweekly</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
              {rows.map(({ gross, single }) => (
                <tr key={gross}>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                    ${formatNumber(gross, "en", 0)}
                  </td>
                  <td className="px-4 py-3 text-right">{formatCurrency(single.federalTax, "USD", 0)}</td>
                  <td className="px-4 py-3 text-right">
                    {formatCurrency(single.socialSecurityTax + single.medicareTax, "USD", 0)}
                  </td>
                  <td className="px-4 py-3 text-right">{formatCurrency(single.stateTax, "USD", 0)}</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(single.annualNet, "USD", 0)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatCurrency(single.monthlyNet, "USD")}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                    {formatCurrency(single.biweeklyNet, "USD")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* State-Specific Tax & Cost-of-Living Analysis */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <Building2 className="h-5 w-5" />
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">
            {info.name} 2026 Tax Rules &amp; Purchasing Power Notes
          </h2>
        </div>
        <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <p>
            <strong>State Tax Structure:</strong> {info.rateSummary}. Combined with 2026 IRS federal brackets ($16,100
            Single / $32,200 Married standard deduction) and FICA payroll taxes (6.2% Social Security up to $184,500 +
            1.45% Medicare), a Married Filing Jointly household earning $100,000 in {info.name} retains{" "}
            <strong>{formatCurrency(at100kMarried.annualNet, "USD", 0)}/year</strong> (
            {formatCurrency(at100kMarried.monthlyNet, "USD")}/month).
          </p>
          {editorial ? (
            <>
              <p>
                <strong>Local Taxes &amp; Payroll Withholdings ({info.code}):</strong>{" "}
                {editorial.localAndPayrollNotes}
              </p>
              <p>
                <strong>401(k), HSA &amp; Retirement Tax Treatment:</strong>{" "}
                {editorial.retirementAndDeductionNotes}
              </p>
              <p>
                <strong>Job Hubs &amp; Purchasing Power ({editorial.majorMetros}):</strong>{" "}
                {editorial.relocationAndEconomyNotes} With a relative cost of living index of{" "}
                <strong>{info.colIndex}</strong> (US avg = 100), a $100,000 gross salary in {info.name} carries
                roughly <strong>{formatCurrency((100000 * 100) / info.colIndex, "USD", 0)}</strong> in
                national-average purchasing power.
              </p>
            </>
          ) : (
            <p>
              <strong>Cost of Living Context:</strong> {info.name}&apos;s relative cost of living index is{" "}
              <strong>{info.colIndex}</strong> (where 100 equals the US national average). That means a $100,000
              paycheck in {info.name} has roughly the local purchasing power of{" "}
              <strong>{formatCurrency((100000 * 100) / info.colIndex, "USD", 0)}</strong> in an average-cost US metro.
            </p>
          )}
          <p>
            <strong>2026 vs. 2027 Federal IRS Paycheck Preview:</strong> Under the official 2027 IRS inflation
            adjustments ($16,600 Single / $33,200 Married standard deduction and wider federal brackets), a $100,000
            Single earner in {info.name} is projected to keep{" "}
            <strong>{formatCurrency(at100k2027.annualNet, "USD", 0)}/year</strong> ({formatCurrency(at100k2027.monthlyNet, "USD")}/month)
            — saving approximately <strong>+{formatCurrency(irs2027Savings, "USD", 0)}/year</strong> in federal tax
            compared to 2026.
          </p>
        </div>
      </section>

      <AdSlot placement="inContent" locale="en" />

      {/* FAQ Section */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">
          {info.name} Paycheck FAQ (2026)
        </h2>
        <div className="mt-4 space-y-4">
          {faqs.map((f, i) => (
            <div key={i}>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{f.q}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Internal Links to Popular US States */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          Compare 2026 Paychecks in Other US States
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {peerStates.map((s) => (
            <Link
              key={s.slug}
              href={`/en/salary/state/${s.slug}`}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-300"
            >
              {s.name} ({s.taxType === "none" ? "0%" : `${s.topRatePct}%`})
            </Link>
          ))}
        </div>
      </section>

      <AdSlot placement="bottom" locale="en" />
    </div>
  );
}
