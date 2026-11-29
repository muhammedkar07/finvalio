import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Calculator, ChevronRight } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";
import { SITE_CONFIG } from "@/config/site";
import { calculateDeposit } from "@/lib/calculators";
import { formatCurrency, formatNumber } from "@/lib/i18n";
import {
  TR_DEPOSIT_AMOUNTS,
  getTrDepositSlug,
  parseTrDepositSlug,
} from "@/lib/scenarios";

const RATES = [35, 38, 40, 42, 45, 48] as const;

export function generateStaticParams() {
  return TR_DEPOSIT_AMOUNTS.map((amount) => ({ slug: getTrDepositSlug(amount) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const amount = parseTrDepositSlug(slug);
  if (!amount) return {};
  const formatted = formatNumber(amount, "tr", 0);
  const sample = calculateDeposit({
    principal: amount,
    annualRatePct: 42,
    termDays: 32,
    withholdingTaxPct: 15,
    renewalCycles: 1,
  });
  const url = `${SITE_CONFIG.url}/tr/mevduat/${slug}/`;
  const ogImage = `${SITE_CONFIG.url}/og/finvalio-og.png`;

  return {
    title: `${formatted} TL 32 Gün Mevduat Faizi 2026 | FinValio`,
    description: `${formatted} TL mevduatın %35–%48 faizle 32, 92 ve 181 günlük stopaj sonrası net kazancı: %42 faizde 32 günde net ${formatNumber(sample.firstTermNetInterest, "tr", 0)} TL.`,
    alternates: {
      canonical: url,
      languages: {
        tr: url,
        en: `${SITE_CONFIG.url}/en/calculators/deposit-hysa-yield-calculator/`,
      },
    },
    openGraph: {
      title: `${formatted} TL 32 Günlük Mevduat Faizi 2026`,
      description: `%42 faiz ve %15 stopajda 32 günlük net kazanç: ${formatNumber(sample.firstTermNetInterest, "tr", 0)} TL.`,
      url,
      locale: "tr_TR",
      type: "article",
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", images: [ogImage] },
  };
}

export default async function TrDepositScenarioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const amount = parseTrDepositSlug(slug);
  if (!amount) notFound();

  const formatted = formatNumber(amount, "tr", 0);
  const rows = RATES.map((rate) => ({
    rate,
    d32: calculateDeposit({ principal: amount, annualRatePct: rate, termDays: 32, withholdingTaxPct: 15, renewalCycles: 1 }),
    d92: calculateDeposit({ principal: amount, annualRatePct: rate, termDays: 92, withholdingTaxPct: 15, renewalCycles: 1 }),
    d181: calculateDeposit({ principal: amount, annualRatePct: rate, termDays: 181, withholdingTaxPct: 12.5, renewalCycles: 1 }),
  }));

  const ref42 = rows.find((r) => r.rate === 42)!;

  const faqs = [
    {
      q: `${formatted} TL 32 günlük vadeli mevduatta %42 faizle net kaç TL getirir?`,
      a: `%42 yıllık brüt faiz ve %15 stopaj kesintisiyle ${formatted} TL'nin 32 günlük brüt getirisi ${formatCurrency(ref42.d32.firstTermGrossInterest, "TRY")}, stopaj kesintisi ${formatCurrency(ref42.d32.firstTermTax, "TRY")}, elinize geçen net faiz ise ${formatCurrency(ref42.d32.firstTermNetInterest, "TRY")} olur.`,
    },
    {
      q: `${formatted} TL mevduatta 32 gün mü 92 gün mü daha kârlı?`,
      a: `Faiz oranları sabit kalırsa 32 günlük vade her ay faizi anaparaya ekleyerek bileşik etki yaratır. Ancak faiz indirimi bekleniyorsa daha uzun vadede yüksek oranı sabitlemek toplam getiriyi korur.`,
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
        <Link href="/tr" className="hover:text-emerald-600">
          Ana Sayfa
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/tr/hesaplayicilar/mevduat-faizi-ve-stopaj-hesaplama" className="hover:text-emerald-600">
          Mevduat Faizi Hesaplama
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">{formatted} TL Mevduat</span>
      </nav>

      <header className="mb-7">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          2026 Stopaj Kesintisi Dahil Net Tablo
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-950 sm:text-4xl dark:text-white">
          {formatted} TL 32 Günlük Mevduat Faizi Ne Kadar Getirir? (2026)
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          <strong>{formatted} TL</strong> anaparanın farklı banka faiz oranlarında (%35–%48) 32 gün, 92 gün ve 181 gün vadelerde stopaj düşüldükten sonra elde edeceği net faiz kazançları aşağıda karşılaştırılmıştır.
        </p>
      </header>

      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-5 text-white sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Calculator className="h-6 w-6 text-emerald-400" />
          <div>
            <p className="text-sm font-bold">Kendi bankanızın özel faiz ve stopaj oranıyla mı deneyeceksiniz?</p>
            <p className="text-xs text-slate-300">Vade yenilemeli (bileşik) mevduat hesaplayıcısında anında simüle edin.</p>
          </div>
        </div>
        <Link
          href="/tr/hesaplayicilar/mevduat-faizi-ve-stopaj-hesaplama"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
        >
          Mevduat Hesaplayıcı <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <AdSlot placement="top" locale="tr" />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            {formatted} TL Faiz Oranına Göre Net Mevduat Getirisi (32 / 92 / 181 Gün)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Brüt Yıllık Faiz</th>
                <th className="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                  32 Gün Net (%15 Stp.)
                </th>
                <th className="px-4 py-3 text-right font-semibold">32 Gün Sonu Toplam</th>
                <th className="px-4 py-3 text-right font-semibold">92 Gün Net (%15 Stp.)</th>
                <th className="px-4 py-3 text-right font-semibold">181 Gün Net (%12,5 Stp.)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.rate}>
                  <td className="px-4 py-3 font-bold">%{r.rate}</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700 dark:text-emerald-400">
                    +{formatCurrency(r.d32.firstTermNetInterest, "TRY")}
                  </td>
                  <td className="px-4 py-3 text-right">{formatCurrency(r.d32.finalBalance, "TRY")}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    +{formatCurrency(r.d92.firstTermNetInterest, "TRY")}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    +{formatCurrency(r.d181.firstTermNetInterest, "TRY")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">
          {formatted} TL Mevduatta Bileşik Yenileme ve Reel Getiri Analizi
        </h2>
        <p className="mt-2.5 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <strong>{formatted} TL</strong> anaparayı %42 brüt faiz (%15 stopaj) ile 32 günlük vadede tuttuğunuzda
          ilk dönem net <strong>{formatCurrency(ref42.d32.firstTermNetInterest, "TRY")}</strong> kazanç elde edilir.
          Faizi çekmeden her 32 günde bir anaparaya ekleyerek 1 yıl boyunca yenilediğinizde bileşik etkiyle efektif yıllık
          net getiri <strong>%{ref42.d32.effectiveAnnualNetYieldPct.toFixed(2)}</strong> seviyesine yükselir. Bankalar arası
          hoş geldin faizi farkı %3–%5 puan olduğunda yıllık kazançta ciddi fark oluştuğu için vade yenileme günlerini mutlaka takip edin.
        </p>
      </section>

      <AdSlot placement="inContent" locale="tr" />

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-950 dark:text-white">Sıkça Sorulan Sorular</h2>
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
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">Diğer Mevduat Tutarları</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {TR_DEPOSIT_AMOUNTS.map((amt) => (
            <Link
              key={amt}
              href={`/tr/mevduat/${getTrDepositSlug(amt)}`}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                amt === amount
                  ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : "border-slate-200 text-slate-600 hover:border-emerald-400 dark:border-slate-700 dark:text-slate-300"
              }`}
            >
              {formatNumber(amt, "tr", 0)} TL Mevduat
            </Link>
          ))}
        </div>
      </section>

      <AdSlot placement="bottom" locale="tr" />
    </div>
  );
}
