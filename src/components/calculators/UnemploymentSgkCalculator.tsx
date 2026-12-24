"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import {
  calculateTrSgkBorrowingAndGss,
  calculateTrUnemployment,
  calculateUsUnemployment,
  type TrBorrowingType,
} from "@/lib/calculators";
import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";

const TR_GROSS_PRESETS = [
  { label: "Asgari (42.966 TL)", val: 42966 },
  { label: "65.000 TL", val: 65000 },
  { label: "90.000 TL", val: 90000 },
  { label: "120.000 TL", val: 120000 },
];

const US_STATE_UI_PRESETS = [
  { label: "CA ($450/wk)", max: 450, pct: 50 },
  { label: "TX ($591/wk)", max: 591, pct: 52 },
  { label: "NY ($504/wk)", max: 504, pct: 50 },
  { label: "WA ($823/wk)", max: 823, pct: 50 },
];

export function UnemploymentSgkCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [tab, setTab] = useState<"tr-unemployment" | "tr-borrowing" | "us-unemployment">(
    isTr ? "tr-unemployment" : "us-unemployment"
  );

  // TR Unemployment (İŞKUR 2027 / 2026)
  const [trYear, setTrYear] = useState<2027 | 2026>(2027);
  const [avgGross4m, setAvgGross4m] = useState<number>(60000);
  const [premiumDays, setPremiumDays] = useState<number>(1080);

  // TR SGK Borrowing & GSS
  const [borrowingType, setBorrowingType] = useState<TrBorrowingType>("maternity");
  const [borrowingDays, setBorrowingDays] = useState<number>(720);
  const [baseMultiplier, setBaseMultiplier] = useState<number>(1);
  const [householdIncome, setHouseholdIncome] = useState<number>(16000);
  const [gssMonths, setGssMonths] = useState<number>(12);

  // US State Unemployment Insurance
  const [usHighQ, setUsHighQ] = useState<number>(22000);
  const [usReplacePct, setUsReplacePct] = useState<number>(50);
  const [usWeeklyMax, setUsWeeklyMax] = useState<number>(591);
  const [usWeeks, setUsWeeks] = useState<number>(26);
  const [usW4vPct, setUsW4vPct] = useState<number>(10);

  const trUnempRes = useMemo(
    () =>
      calculateTrUnemployment({
        year: trYear,
        avgMonthlyGross4m: avgGross4m,
        last3YearsPremiumDays: premiumDays,
      }),
    [trYear, avgGross4m, premiumDays]
  );

  const trBorrowRes = useMemo(
    () =>
      calculateTrSgkBorrowingAndGss({
        year: trYear,
        borrowingType,
        borrowingDays,
        baseMultiplier,
        householdPerCapitaIncome: householdIncome,
        gssMonths,
      }),
    [trYear, borrowingType, borrowingDays, baseMultiplier, householdIncome, gssMonths]
  );

  const usRes = useMemo(
    () =>
      calculateUsUnemployment({
        quarterlyHighGross: usHighQ,
        replacementRatePct: usReplacePct,
        stateWeeklyMax: usWeeklyMax,
        durationWeeks: usWeeks,
        federalTaxWithholdingPct: usW4vPct,
      }),
    [usHighQ, usReplacePct, usWeeklyMax, usWeeks, usW4vPct]
  );

  const handleReset = () => {
    setTrYear(2027);
    setAvgGross4m(60000);
    setPremiumDays(1080);
    setBorrowingType("maternity");
    setBorrowingDays(720);
    setBaseMultiplier(1);
    setHouseholdIncome(16000);
    setGssMonths(12);
    setUsHighQ(22000);
    setUsReplacePct(50);
    setUsWeeklyMax(591);
    setUsWeeks(26);
    setUsW4vPct(10);
  };

  const guideHref = isTr
    ? "/tr/rehberler/2027-issizlik-maasi-gss-ve-borclanma-rehberi"
    : "/en/guides/2027-turkey-sgk-unemployment-and-us-ui-guide";

  const tabs = [
    {
      id: "tr-unemployment" as const,
      label: isTr ? "2027 İşsizlik Maaşı (İŞKUR)" : "TR Unemployment (İŞKUR)",
    },
    {
      id: "tr-borrowing" as const,
      label: isTr ? "Doğum/Askerlik Borçlanma & GSS" : "TR Borrowing & GSS",
    },
    {
      id: "us-unemployment" as const,
      label: isTr ? "ABD Eyalet İşsizlik (UI)" : "US State UI Estimator",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-950 dark:border-emerald-900/70 dark:bg-emerald-950/40 dark:text-emerald-200">
        {isTr ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>23–24 Aralık 2026 Resmî Güncelleme:</strong> 2027 Brüt Asgari Ücret{" "}
              <strong>42.966 TL</strong> (Net <strong>36.521,10 TL</strong>) ile İşsizlik Maaşı{" "}
              <strong>17.056–34.112 TL</strong>, GSS Primi <strong>2.577,96 TL</strong>, Doğum
              Borçlanması <strong>458,30 TL/gün</strong>, İmalat 5 Puan Prim Desteği{" "}
              <strong>31.12.2027&apos;ye</strong> uzatıldı.
            </span>
            <Link
              href={guideHref}
              className="font-bold underline decoration-emerald-600/60 underline-offset-2 hover:text-emerald-700 dark:hover:text-emerald-100"
            >
              Tam Rehber →
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Dec 23–24, 2026 Official Update:</strong> Turkey&apos;s 2027 gross min wage (
              <strong>42,966 TRY</strong>) sets İŞKUR unemployment pay at{" "}
              <strong>17,056–34,112 TRY/mo</strong>, GSS at <strong>2,577.96 TRY/mo</strong>, and
              extends the 5-pt manufacturing SGK discount through <strong>Dec 31, 2027</strong>.
            </span>
            <Link
              href={guideHref}
              className="font-bold underline decoration-emerald-600/60 underline-offset-2 hover:text-emerald-700 dark:hover:text-emerald-100"
            >
              Full Guide →
            </Link>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700 dark:bg-slate-800/80">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                tab === item.id
                  ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <CalcActionBar locale={locale} onReset={handleReset} />
      </div>

      {tab === "tr-unemployment" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isTr ? "Hesaplama Yılı" : "Statutory Year"}
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                {([2027, 2026] as const).map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setTrYear(y)}
                    className={`rounded-md px-3 py-1 text-xs font-bold transition ${
                      trYear === y
                        ? "bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {y}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isTr ? "Hızlı Brüt Maaş Seçimi" : "Quick Gross Salary Presets"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TR_GROSS_PRESETS.map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setAvgGross4m(p.val)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      avgGross4m === p.val
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <NumberField
              label={isTr ? "Son 4 Ay Ortalama Brüt Maaş" : "4-Mo Avg Gross Salary"}
              value={avgGross4m}
              onChange={setAvgGross4m}
              min={10000}
              max={350000}
              step={500}
              prefix="₺"
              slider
              locale={locale}
            />

            <NumberField
              label={isTr ? "Son 3 Yıldaki Prim Günü" : "Last 3-Yr Premium Days"}
              value={premiumDays}
              onChange={setPremiumDays}
              min={0}
              max={1080}
              step={30}
              suffix={isTr ? "gün" : "days"}
              slider
              hint={
                trUnempRes.eligible
                  ? isTr
                    ? `${trUnempRes.durationMonths} ay (${trUnempRes.durationDays} gün) ödeme`
                    : `${trUnempRes.durationMonths} mo (${trUnempRes.durationDays} days)`
                  : isTr
                    ? "En az 600 gün şart"
                    : "Min 600 days required"
              }
              locale={locale}
            />

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white">
                {isTr ? "4447 Sayılı Kanun Prim Süreleri" : "Statutory Payout Duration"}
              </p>
              <ul className="mt-1.5 space-y-1">
                <li>• 600–899 {isTr ? "gün prim" : "days"} → 180 {isTr ? "gün (6 ay)" : "days (6 mo)"}</li>
                <li>• 900–1079 {isTr ? "gün prim" : "days"} → 240 {isTr ? "gün (8 ay)" : "days (8 mo)"}</li>
                <li>• 1080+ {isTr ? "gün prim" : "days"} → 300 {isTr ? "gün (10 ay)" : "days (10 mo)"}</li>
              </ul>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard
                label={
                  isTr
                    ? `${trYear} Aylık Net İşsizlik Maaşı`
                    : `${trYear} Monthly Net Benefit`
                }
                value={
                  trUnempRes.eligible
                    ? formatCurrency(trUnempRes.monthlyNet, "TRY")
                    : isTr
                      ? "Hak Kazanılamadı"
                      : "Ineligible (<600d)"
                }
                sublabel={
                  trUnempRes.isCapApplied
                    ? isTr
                      ? "Brüt asgari ücretin %80 tavanı uygulandı"
                      : "Capped at 80% of gross min wage"
                    : trUnempRes.isFloorApplied
                      ? isTr
                        ? "Brüt asgari ücretin %40 tabanı uygulandı"
                        : "Floored at 40% of gross min wage"
                      : isTr
                        ? `Brüt ${formatCurrency(trUnempRes.monthlyGross, "TRY")} − Damga V.`
                        : `Gross ${formatCurrency(trUnempRes.monthlyGross, "TRY")} − Stamp Tax`
                }
                highlight
              />
              <StatCard
                label={
                  isTr
                    ? `Toplam Net Ödeme (${trUnempRes.durationMonths} Ay)`
                    : `Total Net Payout (${trUnempRes.durationMonths} Mo)`
                }
                value={formatCurrency(trUnempRes.totalNetPayout, "TRY")}
                sublabel={
                  isTr
                    ? `${trUnempRes.durationDays} gün boyunca İŞKUR tarafından ödenir`
                    : `Paid across ${trUnempRes.durationDays} days by İŞKUR`
                }
              />
              <StatCard
                label={isTr ? `${trYear} Alt & Üst Net Sınır` : `${trYear} Net Floor & Cap`}
                value={`${formatCurrency(trUnempRes.minMonthlyNetFloor, "TRY")} – ${formatCurrency(trUnempRes.maxMonthlyNetCap, "TRY")}`}
                sublabel={
                  isTr
                    ? "Binde 7,59 damga vergisi kesilmiş resmi aralık"
                    : "Official range after 0.759% stamp tax"
                }
              />
              <StatCard
                label={
                  trYear === 2027
                    ? isTr
                      ? "2026'ya Göre Aylık Fark"
                      : "Monthly Gain vs 2026"
                    : isTr
                      ? "2027 Resmi Maaş Karşılığı"
                      : "2027 Equivalent Benefit"
                }
                value={`${trUnempRes.monthlyDiffVsOtherYear >= 0 ? "+" : ""}${formatCurrency(
                  trYear === 2027 ? trUnempRes.monthlyDiffVsOtherYear : trUnempRes.compareOtherYearMonthlyNet,
                  "TRY"
                )}`}
                sublabel={
                  trYear === 2027
                    ? isTr
                      ? `2026 tutarı: ${formatCurrency(trUnempRes.compareOtherYearMonthlyNet, "TRY")}/ay`
                      : `2026 rate: ${formatCurrency(trUnempRes.compareOtherYearMonthlyNet, "TRY")}/mo`
                    : isTr
                      ? "2027'de %30,08 asgari ücret artışıyla güncellenir"
                      : "Updated with 2027 +30.08% min wage"
                }
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {isTr
                  ? "2027 İşsizlik Maaşı & İşveren SGK Maliyeti Özeti"
                  : "2027 Unemployment & Employer SGK Breakdown"}
              </h3>
              <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {isTr ? "Brüt Aylık Ödenek (%40)" : "Gross Monthly Benefit (40%)"}
                  </dt>
                  <dd className="tabular-nums font-bold text-slate-900 dark:text-white">
                    {formatCurrency(trUnempRes.monthlyGross, "TRY")}
                  </dd>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {isTr ? "Damga Vergisi (%0,759)" : "Stamp Tax (0.759%)"}
                  </dt>
                  <dd className="tabular-nums font-bold text-rose-600 dark:text-rose-400">
                    −{formatCurrency(trUnempRes.stampTax, "TRY")}
                  </dd>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {isTr ? "İmalat 5 Puan İndirimli Maliyet" : "2027 Mfg Employer Cost (5-pt off)"}
                  </dt>
                  <dd className="tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(51022.13, "TRY")}
                  </dd>
                </div>
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {isTr ? "Teşviksiz Asgari Ücret Maliyeti" : "2027 Standard Employer Cost"}
                  </dt>
                  <dd className="tabular-nums font-bold text-slate-900 dark:text-white">
                    {formatCurrency(53170.43, "TRY")}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      ) : null}

      {tab === "tr-borrowing" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isTr ? "SGK Hizmet Borçlanma Türü" : "SGK Borrowing Type"}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "maternity", tr: "Doğum (%32)", en: "Maternity (32%)" },
                    { id: "military", tr: "Askerlik (%45)", en: "Military (45%)" },
                    { id: "abroad", tr: "Yurt Dışı (%45)", en: "Abroad (45%)" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setBorrowingType(item.id);
                      if (item.id === "maternity") setBorrowingDays(720);
                      else if (item.id === "military") setBorrowingDays(360);
                      else setBorrowingDays(1080);
                    }}
                    className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${
                      borrowingType === item.id
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {isTr ? item.tr : item.en}
                  </button>
                ))}
              </div>
            </div>

            <NumberField
              label={isTr ? "Borçlanılacak Gün Sayısı" : "Service Borrowing Days"}
              value={borrowingDays}
              onChange={setBorrowingDays}
              min={30}
              max={2160}
              step={30}
              suffix={isTr ? "gün" : "days"}
              slider
              hint={isTr ? `${(borrowingDays / 30).toFixed(1)} ay` : `${(borrowingDays / 30).toFixed(1)} mo`}
              locale={locale}
            />

            <NumberField
              label={isTr ? "Günlük Kazanç Katsayısı (1×–7,5×)" : "SGK Base Multiplier (1x–7.5x)"}
              value={baseMultiplier}
              onChange={setBaseMultiplier}
              min={1}
              max={7.5}
              step={0.5}
              suffix="×"
              slider
              hint={isTr ? "1× = En düşük taban" : "1x = Statutory minimum"}
              locale={locale}
            />

            <NumberField
              label={isTr ? "Hane Kişi Başı Aylık Gelir" : "Household Per-Capita Income"}
              value={householdIncome}
              onChange={setHouseholdIncome}
              min={0}
              max={100000}
              step={500}
              prefix="₺"
              slider
              locale={locale}
            />

            <NumberField
              label={isTr ? "Ödenecek GSS Ay Sayısı" : "GSS Coverage Months"}
              value={gssMonths}
              onChange={setGssMonths}
              min={1}
              max={24}
              step={1}
              suffix={isTr ? "ay" : "mo"}
              locale={locale}
            />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard
                label={
                  isTr
                    ? `2027 Toplam Borçlanma (${borrowingDays} Gün)`
                    : `2027 Total Borrowing Cost (${borrowingDays}d)`
                }
                value={formatCurrency(trBorrowRes.totalBorrowingCost, "TRY")}
                sublabel={
                  isTr
                    ? `Günlük ${formatCurrency(trBorrowRes.dailyCost, "TRY")} (%${trBorrowRes.ratePct} oran)`
                    : `${formatCurrency(trBorrowRes.dailyCost, "TRY")}/day (${trBorrowRes.ratePct}% rate)`
                }
                highlight
              />
              <StatCard
                label={isTr ? "2026'da Ödenirse vs 2027 Farkı" : "2027 vs 2026 Cost Increase"}
                value={`+${formatCurrency(trBorrowRes.costDiff2027Vs2026, "TRY")}`}
                sublabel={
                  isTr
                    ? `31 Aralık 2026 öncesi tutar: ${formatCurrency(trBorrowRes.cost2026AtSameDays, "TRY")}`
                    : `Before Dec 31, 2026: ${formatCurrency(trBorrowRes.cost2026AtSameDays, "TRY")}`
                }
              />
              <StatCard
                label={isTr ? "2027 Aylık GSS Primi (%6)" : "2027 Monthly GSS Premium (6%)"}
                value={
                  trBorrowRes.isFreeGssEligible
                    ? isTr
                      ? "0 TL (Ücretsiz GSS)"
                      : "0 TRY (Exempt)"
                    : formatCurrency(trBorrowRes.gssMonthlyPremium, "TRY")
                }
                sublabel={
                  trBorrowRes.isFreeGssEligible
                    ? isTr
                      ? `Geliriniz ${formatCurrency(trBorrowRes.gssFreeThreshold, "TRY")} sınırının altında`
                      : `Below ${formatCurrency(trBorrowRes.gssFreeThreshold, "TRY")} free threshold`
                    : isTr
                      ? `${gssMonths} aylık toplam: ${formatCurrency(trBorrowRes.annualGssCost, "TRY")}`
                      : `${gssMonths}-mo total: ${formatCurrency(trBorrowRes.annualGssCost, "TRY")}`
                }
              />
              <StatCard
                label={isTr ? "2027 SGK Taban & Tavan (7,5×)" : "2027 SGK Monthly Floor & Ceiling"}
                value={`${formatCurrency(trBorrowRes.sgkMonthlyFloor, "TRY")} – ${formatCurrency(trBorrowRes.sgkMonthlyCeiling, "TRY")}`}
                sublabel={
                  isTr
                    ? "Ücretsiz GSS gelir testi sınırı: 14.322 TL"
                    : "Free GSS per-capita cap: 14,322 TRY"
                }
              />
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              {isTr ? (
                <p>
                  <strong>Yıl Sonu Kritik Not:</strong> Doğum veya askerlik borçlanması dilekçesini{" "}
                  <strong>31 Aralık 2026</strong>&apos;ya kadar e-Devlet/SGK üzerinden verenler{" "}
                  <strong>2026 tabanından</strong> ({formatCurrency(trBorrowRes.cost2026AtSameDays, "TRY")})
                  yararlanır; 1 Ocak 2027 itibarıyla maliyet %30,08 artarak{" "}
                  <strong>{formatCurrency(trBorrowRes.cost2027AtSameDays, "TRY")}</strong> seviyesine çıkar.
                </p>
              ) : (
                <p>
                  <strong>Year-End Timing Note:</strong> Filing SGK service borrowing via e-Devlet on or
                  before <strong>Dec 31, 2026</strong> locks in 2026 rates (
                  {formatCurrency(trBorrowRes.cost2026AtSameDays, "TRY")}), saving{" "}
                  <strong>{formatCurrency(trBorrowRes.costDiff2027Vs2026, "TRY")}</strong> vs
                  2027 rates.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {tab === "us-unemployment" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isTr ? "Örnek ABD Eyalet Limitleri" : "Quick US State UI Caps"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {US_STATE_UI_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setUsWeeklyMax(p.max);
                      setUsReplacePct(p.pct);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      usWeeklyMax === p.max
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <NumberField
              label={isTr ? "En Yüksek Çeyrek Brüt Ücret" : "High-Quarter Gross Wages"}
              value={usHighQ}
              onChange={setUsHighQ}
              min={2000}
              max={100000}
              step={500}
              prefix="$"
              slider
              locale={locale}
            />
            <NumberField
              label={isTr ? "Eyalet Ödeme Oranı (%)" : "State Replacement Rate (%)"}
              value={usReplacePct}
              onChange={setUsReplacePct}
              min={30}
              max={70}
              step={1}
              suffix="%"
              locale={locale}
            />
            <NumberField
              label={isTr ? "Eyalet Haftalık Tavan ($)" : "State Weekly Max Benefit ($)"}
              value={usWeeklyMax}
              onChange={setUsWeeklyMax}
              min={200}
              max={1200}
              step={10}
              prefix="$"
              locale={locale}
            />
            <NumberField
              label={isTr ? "Ödeme Süresi (Hafta)" : "Benefit Duration (Weeks)"}
              value={usWeeks}
              onChange={setUsWeeks}
              min={12}
              max={30}
              step={1}
              suffix={isTr ? "hafta" : "wks"}
              locale={locale}
            />
            <NumberField
              label={isTr ? "Federal Stopaj Kesintisi (%)" : "Federal Tax Withholding (%)"}
              value={usW4vPct}
              onChange={setUsW4vPct}
              min={0}
              max={25}
              step={1}
              suffix="%"
              locale={locale}
            />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard
                label={isTr ? "Haftalık Net İşsizlik Ödeneği" : "Weekly Net UI Benefit"}
                value={formatCurrency(usRes.weeklyNetBenefit, "USD")}
                sublabel={
                  usRes.isCapped
                    ? isTr
                      ? `Eyalet haftalık tavanı (${formatCurrency(usWeeklyMax, "USD")}) uygulandı`
                      : `Capped at state max (${formatCurrency(usWeeklyMax, "USD")}/wk)`
                    : isTr
                      ? `Brüt: ${formatCurrency(usRes.weeklyGrossBenefit, "USD")}/hafta`
                      : `Gross: ${formatCurrency(usRes.weeklyGrossBenefit, "USD")}/wk`
                }
                highlight
              />
              <StatCard
                label={
                  isTr
                    ? `Toplam Net Ödeme (${usWeeks} Hafta)`
                    : `Total Net Payout (${usWeeks} Weeks)`
                }
                value={formatCurrency(usRes.totalNetBenefit, "USD")}
                sublabel={
                  isTr
                    ? `Toplam brüt: ${formatCurrency(usRes.totalGrossBenefit, "USD")}`
                    : `Total gross: ${formatCurrency(usRes.totalGrossBenefit, "USD")}`
                }
              />
              <StatCard
                label={isTr ? "Aylık Tahmini Brüt" : "Estimated Monthly Gross"}
                value={formatCurrency(usRes.monthlyGrossEstimate, "USD")}
                sublabel={
                  isTr
                    ? `Çeyrek ort. haftalık ücret: ${formatCurrency(usRes.avgWeeklyWage, "USD")}`
                    : `Base avg weekly wage: ${formatCurrency(usRes.avgWeeklyWage, "USD")}`
                }
              />
              <StatCard
                label={isTr ? "IRS Form W-4V Stopaj" : "IRS Form W-4V Tax Withheld"}
                value={`${formatCurrency(usRes.weeklyTaxWithheld, "USD")}/wk`}
                sublabel={
                  isTr
                    ? `${formatPercent(usW4vPct, locale, 0)} isteğe bağlı federal kesinti`
                    : `${formatPercent(usW4vPct, locale, 0)} voluntary federal withholding`
                }
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
