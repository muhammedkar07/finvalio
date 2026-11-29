import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Calculator, Calendar, ChevronRight, ShieldCheck } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { SITE_CONFIG, TR_2026_CONSTANTS } from "@/config/site";
import rates from "@/data/rates.json";
import { calculateTrSalary } from "@/lib/calculators";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/i18n";
import {
  TR_SALARY_AMOUNTS,
  getTrSalarySlug,
  parseTrSalarySlug,
} from "@/lib/scenarios";

const MONTHS_TR = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

export function generateStaticParams() {
  return TR_SALARY_AMOUNTS.map((amount) => ({ slug: getTrSalarySlug(amount) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const amount = parseTrSalarySlug(slug);
  if (!amount) return {};
  const formatted = formatNumber(amount, "tr", 0);
  const res = calculateTrSalary({ mode: "gross-to-net", monthlyAmount: amount });
  const avgNet = formatNumber(res.averageMonthlyNet, "tr", 0);
  const janNet = formatNumber(res.months[0].net, "tr", 0);
  const url = `${SITE_CONFIG.url}/tr/maas/${slug}/`;
  const ogImage = `${SITE_CONFIG.url}/og/finvalio-og.png`;

  return {
    title: `${formatted} TL Brüt Kaç Net? 2026 Tablosu | FinValio`,
    description: `2026 ${formatted} TL brüt maaşın Ocak neti ${janNet} TL, 12 aylık ortalama neti ${avgNet} TL. Vergi dilimleri, SGK ve işveren maliyeti.`,
    alternates: {
      canonical: url,
      languages: {
        tr: url,
        en: `${SITE_CONFIG.url}/en/calculators/salary-paycheck-calculator/`,
      },
    },
    openGraph: {
      title: `${formatted} TL Brüt Kaç TL Net Eder? (2026)`,
      description: `Ocak: ${janNet} TL • 12 Aylık Ortalama Net: ${avgNet} TL — 2026 tam bordro.`,
      url,
      locale: "tr_TR",
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      images: [ogImage],
    },
  };
}

export default async function TrSalaryScenarioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const amount = parseTrSalarySlug(slug);
  if (!amount) notFound();

  const res = calculateTrSalary({ mode: "gross-to-net", monthlyAmount: amount });
  const formatted = formatNumber(amount, "tr", 0);
  const firstBracketJump = res.months.find((m) => m.marginalRate > 15);
  const faqs = [
    {
      q: `2026 yılında ${formatted} TL brüt maaş aylık ortalama ne kadar net eder?`,
      a: `2026 resmi vergi dilimleri ve 33.030 TL asgari ücret istisnası ile ${formatted} TL sabit brüt maaşın Ocak ayı neti ${formatCurrency(res.months[0].net, "TRY")}, Aralık ayı neti ${formatCurrency(res.months[11].net, "TRY")}, 12 aylık ortalama net maaşı ise ${formatCurrency(res.averageMonthlyNet, "TRY")} olarak hesaplanır.`,
    },
    {
      q: `${formatted} TL brüt maaşta hangi ayda üst vergi dilimine girilir?`,
      a: firstBracketJump
        ? `Aylık ${formatted} TL brüt maaşta kümülatif vergi matrahı ${MONTHS_TR[firstBracketJump.month - 1]} ayında 190.000 TL sınırını aşarak %${firstBracketJump.marginalRate.toFixed(0)} dilimine geçer.`
        : `Bu tutarda kümülatif matrah yıl boyunca ilk dilim sınırlarına yakındır.`,
    },
    {
      q: `${formatted} TL brüt maaşın işverene toplam maliyeti nedir?`,
      a: `5 puanlık SGK hazine teşviki dahil edildiğinde aylık ortalama işveren maliyeti ${formatCurrency(res.annualEmployerCost / 12, "TRY")}, yıllık toplam işveren maliyeti ise ${formatCurrency(res.annualEmployerCost, "TRY", 0)} tutarındadır.`,
    },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: `${SITE_CONFIG.url}/tr` },
        {
          "@type": "ListItem",
          position: 2,
          name: "Brüt-Net Maaş Hesaplama",
          item: `${SITE_CONFIG.url}/tr/hesaplayicilar/brutten-nete-maas-hesaplama`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: `${formatted} TL Brüt Net (2026)`,
          item: `${SITE_CONFIG.url}/tr/maas/${slug}`,
        },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {jsonLd.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }}
        />
      ))}

      <nav className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
        <Link href="/tr" className="hover:text-emerald-600">
          Ana Sayfa
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/tr/hesaplayicilar/brutten-nete-maas-hesaplama" className="hover:text-emerald-600">
          Brüt-Net Maaş (2026)
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">{formatted} TL Brüt</span>
      </nav>

      <header className="mb-7">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          2026 Resmi Vergi Dilimleri &amp; Asgari Ücret İstisnası Dahil
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-950 sm:text-4xl dark:text-white">
          {formatted} TL Brüt Maaş Ne Kadar Net Eder? (2026)
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          2026 yılında aylık <strong>{formatted} TL brüt</strong> maaş alan bir çalışanın eline Ocak ayında{" "}
          <strong>{formatCurrency(res.months[0].net, "TRY")}</strong>, 12 ay ortalamasında ise aylık{" "}
          <strong>{formatCurrency(res.averageMonthlyNet, "TRY")}</strong> net geçer.
        </p>
      </header>

      {/* Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
          <p className="text-xs font-medium text-slate-500">12 Aylık Ortalama Net</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {formatCurrency(res.averageMonthlyNet, "TRY")}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Ocak → Aralık Net</p>
          <p className="tabular-nums mt-1 text-base font-bold text-slate-900 dark:text-white">
            {formatCurrency(res.months[0].net, "TRY", 0)} → {formatCurrency(res.months[11].net, "TRY", 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Yıllık Toplam Net</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(res.annualNet, "TRY", 0)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500">Efektif Kesinti Oranı</p>
          <p className="tabular-nums mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            {formatPercent(res.effectiveDeductionRate, "tr")}
          </p>
        </div>
      </div>

      {/* CTA to Interactive Tool */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-5 text-white sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Calculator className="h-6 w-6 text-emerald-400" />
          <div>
            <p className="text-sm font-bold">Farklı bir brüt veya net tutar mı hesaplayacaksınız?</p>
            <p className="text-xs text-slate-300">
              İnteraktif 2026 Brüt-Net ve Net-Brüt Maaş Hesaplayıcısında CSV dışa aktarmayla deneyin.
            </p>
          </div>
        </div>
        <Link
          href="/tr/hesaplayicilar/brutten-nete-maas-hesaplama"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
        >
          Hesaplayıcıyı Aç <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <AdSlot placement="top" locale="tr" />

      {/* 12-Month Exact Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            {formatted} TL Brüt Maaş 2026 12 Aylık Detaylı Net Tablosu
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Ay</th>
                <th className="px-4 py-3 text-right font-semibold">Brüt</th>
                <th className="px-4 py-3 text-right font-semibold">SGK+İşsizlik</th>
                <th className="px-4 py-3 text-right font-semibold">Ödenecek GV</th>
                <th className="px-4 py-3 text-right font-semibold">Damga V.</th>
                <th className="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                  Net Maaş
                </th>
                <th className="px-4 py-3 text-center font-semibold">Dilim</th>
                <th className="px-4 py-3 text-right font-semibold">İşveren Mal.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
              {res.months.map((r, i) => (
                <tr key={r.month}>
                  <td className="px-4 py-2.5 font-semibold">{MONTHS_TR[i]}</td>
                  <td className="px-4 py-2.5 text-right">{formatCurrency(r.gross, "TRY")}</td>
                  <td className="px-4 py-2.5 text-right text-slate-500">
                    {formatCurrency(r.sgkEmployee + r.unemploymentEmployee, "TRY")}
                  </td>
                  <td className="px-4 py-2.5 text-right text-amber-700 dark:text-amber-400">
                    {formatCurrency(r.payableIncomeTax, "TRY")}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-500">
                    {formatCurrency(r.payableStampTax, "TRY")}
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(r.net, "TRY")}
                  </td>
                  <td className="px-4 py-2.5 text-center">%{r.marginalRate.toFixed(0)}</td>
                  <td className="px-4 py-2.5 text-right">{formatCurrency(r.employerCost, "TRY")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Unique Tier Analysis (E-E-A-T & Anti-Thin Content) */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> FinValio 2026 Bordro Analizi
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" /> Son Güncelleme: {rates.lastUpdated}
          </span>
        </div>
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">
          {formatted} TL Brüt Maaş İçin 2026 Bütçe &amp; Vergi Dilimi Değerlendirmesi
        </h2>
        <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <p>
            Aylık <strong>{formatted} TL brüt</strong> maaş, 2026 brüt asgari ücretinin (33.030 TL) tam{" "}
            <strong>{(amount / TR_2026_CONSTANTS.minWageGross).toFixed(2)} katı</strong> seviyesindedir.
            Yıl başındaki Ocak neti ({formatCurrency(res.months[0].net, "TRY")}) ile Aralık neti (
            {formatCurrency(res.months[11].net, "TRY")}) arasında vergi dilimi geçişi nedeniyle aylık{" "}
            <strong>{formatCurrency(res.months[0].net - res.months[11].net, "TRY")}</strong> fark oluşur.
          </p>
          <p>
            50/30/20 kişisel bütçe kuralına göre aylık ortalama{" "}
            <strong>{formatCurrency(res.averageMonthlyNet, "TRY")}</strong> net gelirin yaklaşık{" "}
            <strong>{formatCurrency(res.averageMonthlyNet * 0.2, "TRY", 0)}</strong> tutarını düzenli
            tasarrufa/yatırıma (veya %30 devlet katkılı BES&apos;e) ayırmak uzun vadeli reel servet inşası için güçlü bir hedeftir.
          </p>
        </div>
      </section>

      <AdSlot placement="inContent" locale="tr" />

      {/* FAQ */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Sıkça Sorulan Sorular</h2>
        <div className="mt-4 space-y-4">
          {faqs.map((f, i) => (
            <div key={i} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{f.q}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sibling Salary Links */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          Diğer 2026 Brüt-Net Maaş Tabloları
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TR_SALARY_AMOUNTS.map((amt) => (
            <Link
              key={amt}
              href={`/tr/maas/${getTrSalarySlug(amt)}`}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                amt === amount
                  ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : "border-slate-200 text-slate-600 hover:border-emerald-400 dark:border-slate-700 dark:text-slate-300"
              }`}
            >
              {formatNumber(amt, "tr", 0)} TL Brüt → Net
            </Link>
          ))}
        </div>
      </section>

      <AdSlot placement="bottom" locale="tr" />
    </div>
  );
}
