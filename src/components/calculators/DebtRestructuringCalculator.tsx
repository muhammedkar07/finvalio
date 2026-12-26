"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import {
  calculateBddkRestructuring,
  calculateGibTaxRestructuring,
  type GibTaxRestructuringInput,
} from "@/lib/calculators";
import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";

const BDDK_PRESETS = [
  { label: "50.000 TL", amount: 50000 },
  { label: "100.000 TL", amount: 100000 },
  { label: "250.000 TL", amount: 250000 },
  { label: "500.000 TL", amount: 500000 },
];

const GIB_PRESETS = [
  { label: "100.000 TL", amount: 100000 },
  { label: "500.000 TL", amount: 500000 },
  { label: "2.500.000 TL", amount: 2500000 },
  { label: "15.000.000 TL", amount: 15000000 },
];

export function DebtRestructuringCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [tab, setTab] = useState<"bddk" | "gib">("bddk");

  // BDDK Dec 17, 2026 Credit Card / Personal Loan / KMH Restructuring
  const [bddkDebt, setBddkDebt] = useState<number>(100000);
  const [bddkMonths, setBddkMonths] = useState<number>(48);
  const [bddkRate, setBddkRate] = useState<number>(2.94);
  const [includeTaxes, setIncludeTaxes] = useState<boolean>(true);
  const [revolvingRate, setRevolvingRate] = useState<number>(4.25);

  // GİB Dec 3, 2026 Seri: B Sıra No: 21 Tax & Public Debt Deferral
  const [gibDebt, setGibDebt] = useState<number>(500000);
  const [gibType, setGibType] = useState<GibTaxRestructuringInput["debtType"]>("vergi-48");
  const [gibMonths, setGibMonths] = useState<number>(48);
  const [gibRate, setGibRate] = useState<number>(18);

  const bddkRes = useMemo(
    () =>
      calculateBddkRestructuring({
        debtAmount: bddkDebt,
        termMonths: bddkMonths,
        monthlyRatePct: bddkRate,
        includeKkdfBsmv: includeTaxes,
        currentRevolvingRatePct: revolvingRate,
      }),
    [bddkDebt, bddkMonths, bddkRate, includeTaxes, revolvingRate]
  );

  const gibRes = useMemo(
    () =>
      calculateGibTaxRestructuring({
        debtAmount: gibDebt,
        debtType: gibType,
        termMonths: gibMonths,
        annualTecilRatePct: gibRate,
      }),
    [gibDebt, gibType, gibMonths, gibRate]
  );

  const handleGibTypeChange = (nextType: GibTaxRestructuringInput["debtType"]) => {
    setGibType(nextType);
    const maxMap: Record<GibTaxRestructuringInput["debtType"], number> = {
      kdv: 36,
      "vergi-48": 48,
      "vergi-60": 60,
      "vergi-72": 72,
    };
    const nextMax = maxMap[nextType];
    setGibMonths(nextMax);
  };

  const handleReset = () => {
    setBddkDebt(100000);
    setBddkMonths(48);
    setBddkRate(2.94);
    setIncludeTaxes(true);
    setRevolvingRate(4.25);
    setGibDebt(500000);
    setGibType("vergi-48");
    setGibMonths(48);
    setGibRate(18);
  };

  const guideHref = isTr
    ? "/tr/rehberler/2026-2027-borc-yapilandirma-rehberi"
    : "/en/guides/turkey-2026-2027-debt-restructuring-guide";

  return (
    <div className="space-y-6">
      {/* Official Live Banner */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/40 dark:text-amber-200">
        {isTr ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Resmî Aralık 2026 Düzenlemeleri:</strong> BDDK Kredi Kartı/Kredi{" "}
              <strong>48 Ay (%2,94 tavan)</strong> — Son Başvuru <strong>17 Mart 2027</strong> • GİB
              Vergi/SGK (Seri: B Sıra No: 21) <strong>%18 Yıllık Tecil Faizi / 36–72 Ay</strong> —
              Son Başvuru <strong>5 Şubat 2027</strong>.
            </span>
            <Link
              href={guideHref}
              className="font-bold underline decoration-amber-600/60 underline-offset-2 hover:text-amber-700 dark:hover:text-amber-100"
            >
              Tam Başvuru Rehberi →
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Official Dec 2026 Turkey Packages:</strong> BDDK Credit Card &amp; Consumer Loan{" "}
              <strong>48-Mo (2.94%/mo cap)</strong> — Deadline <strong>Mar 17, 2027</strong> • GİB Tax
              Deferral (Seri B No. 21) <strong>18%/yr / 36–72 Mo</strong> — Deadline{" "}
              <strong>Feb 5, 2027</strong>.
            </span>
            <Link
              href={guideHref}
              className="font-bold underline decoration-amber-600/60 underline-offset-2 hover:text-amber-700 dark:hover:text-amber-100"
            >
              Read Full Guide →
            </Link>
          </div>
        )}
      </div>

      {/* Tabs + Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setTab("bddk")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              tab === "bddk"
                ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
            }`}
          >
            {isTr ? "BDDK 48 Ay (Kredi Kartı / Kredi / KMH)" : "BDDK 48-Mo (Cards & Loans)"}
          </button>
          <button
            type="button"
            onClick={() => setTab("gib")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              tab === "gib"
                ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
            }`}
          >
            {isTr ? "GİB Vergi & SGK (%18 Faiz • 36–72 Ay)" : "GİB Tax & Public Debt (18%/yr)"}
          </button>
        </div>
        <CalcActionBar locale={locale} onReset={handleReset} />
      </div>

      {tab === "bddk" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Inputs */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {isTr ? "Hızlı Borç Tutarı Seçimi" : "Quick Debt Presets"}
              </p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2">
                {BDDK_PRESETS.map((p) => (
                  <button
                    key={p.amount}
                    type="button"
                    onClick={() => setBddkDebt(p.amount)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      bddkDebt === p.amount
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <NumberField
              label={
                isTr
                  ? "Yapılandırılacak Borç Tutarı (TL)"
                  : "Restructured Debt Balance (TRY)"
              }
              value={bddkDebt}
              onChange={setBddkDebt}
              min={1000}
              max={10000000}
              step={5000}
              prefix="₺"
            />

            <div>
              <NumberField
                label={isTr ? "Vade (Ay — Azami 48 Ay)" : "Term (Months — Max 48)"}
                value={bddkMonths}
                onChange={(v) => setBddkMonths(Math.max(3, Math.min(48, Math.round(v))))}
                min={3}
                max={48}
                step={1}
                suffix={isTr ? "Ay" : "Mo"}
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[12, 24, 36, 48].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setBddkMonths(m)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      bddkMonths === m
                        ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {m} {isTr ? "Ay" : "Mo"}
                  </button>
                ))}
              </div>
            </div>

            <NumberField
              label={
                isTr
                  ? "Aylık Yapılandırma Faiz Oranı (TCMB Tavanı: %2,94)"
                  : "Monthly Restructuring Rate (TCMB Cap: 2.94%)"
              }
              value={bddkRate}
              onChange={setBddkRate}
              min={0}
              max={10}
              step={0.01}
              suffix="%"
            />

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
              <span>
                {isTr
                  ? "KKDF (%15) + BSMV (%15) Vergilerini Dahil Et (×1,30)"
                  : "Include 15% KKDF + 15% BSMV Taxes (×1.30)"}
              </span>
              <input
                type="checkbox"
                checked={includeTaxes}
                onChange={(e) => setIncludeTaxes(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
            </label>

            <NumberField
              label={
                isTr
                  ? "Karşılaştırma: Mevcut Kart Akdi/Gecikme Faizi"
                  : "Comparison: Standard Credit Card Revolving Rate"
              }
              value={revolvingRate}
              onChange={setRevolvingRate}
              min={0}
              max={10}
              step={0.05}
              suffix="%"
            />
          </div>

          {/* Results */}
          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard
                label={isTr ? "Aylık Eşit Taksit" : "Monthly Installment"}
                value={formatCurrency(bddkRes.monthlyInstallment, "TRY")}
                sublabel={
                  isTr
                    ? `Efektif aylık oran: %${bddkRes.effectiveMonthlyRatePct.toFixed(3).replace(".", ",")}`
                    : `Effective monthly rate: ${bddkRes.effectiveMonthlyRatePct.toFixed(3)}%`
                }
                highlight
              />
              <StatCard
                label={isTr ? "Toplam Geri Ödeme" : "Total Repayment"}
                value={formatCurrency(bddkRes.totalPayment, "TRY")}
                sublabel={
                  isTr
                    ? `Faiz + Vergi: ${formatCurrency(bddkRes.totalInterestAndTax, "TRY")}`
                    : `Interest + Tax: ${formatCurrency(bddkRes.totalInterestAndTax, "TRY")}`
                }
              />
              <StatCard
                label={isTr ? "%50 Kart Limit Açılış Eşiği" : "50% Card Limit Unlock Rule"}
                value={
                  isTr
                    ? `${bddkRes.limitUnlockMonth}. Taksit Sonu`
                    : `Month ${bddkRes.limitUnlockMonth}`
                }
                sublabel={
                  isTr
                    ? `Ödenmesi gereken: ${formatCurrency(bddkRes.fiftyPercentThresholdAmount, "TRY")}`
                    : `Required paid: ${formatCurrency(bddkRes.fiftyPercentThresholdAmount, "TRY")}`
                }
              />
              <StatCard
                label={
                  isTr
                    ? `%${revolvingRate.toFixed(2).replace(".", ",")} Akdi Faize Göre Tasarruf`
                    : `Savings vs. ${revolvingRate.toFixed(2)}% Revolving`
                }
                value={formatCurrency(bddkRes.estimatedInterestSavingsVsRevolving, "TRY")}
                sublabel={
                  isTr
                    ? `Aylık ${formatCurrency(Math.max(0, bddkRes.comparisonAtRevolvingMonthly - bddkRes.monthlyInstallment), "TRY")} daha düşük taksit`
                    : `${formatCurrency(Math.max(0, bddkRes.comparisonAtRevolvingMonthly - bddkRes.monthlyInstallment), "TRY")}/mo lower payment`
                }
              />
            </div>

            {/* Tax & Cost Breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                {isTr ? "Maliyet Dağılımı & Ödeme Planı Özeti" : "Cost Breakdown & Schedule Preview"}
              </h3>
              <div className="mb-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400">
                    {isTr ? "Anapara" : "Principal"}
                  </div>
                  <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                    {formatCurrency(bddkRes.debtAmount, "TRY", 0)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400">
                    {isTr ? "Banka Faizi" : "Bank Interest"}
                  </div>
                  <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                    {formatCurrency(bddkRes.totalInterestOnly, "TRY", 0)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/70">
                  <div className="text-slate-500 dark:text-slate-400">
                    {isTr ? "KKDF + BSMV" : "KKDF + BSMV"}
                  </div>
                  <div className="mt-0.5 font-bold text-amber-700 dark:text-amber-400">
                    {formatCurrency(bddkRes.totalTaxKkdfBsmv, "TRY", 0)}
                  </div>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <tr>
                      <th className="px-3 py-2">{isTr ? "Taksit" : "Mo"}</th>
                      <th className="px-3 py-2">{isTr ? "Taksit Tutarı" : "Payment"}</th>
                      <th className="px-3 py-2">{isTr ? "Anapara" : "Principal"}</th>
                      <th className="px-3 py-2">{isTr ? "Faiz+Vergi" : "Int+Tax"}</th>
                      <th className="px-3 py-2">{isTr ? "Kalan Borç" : "Balance"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {bddkRes.schedule.map((row) => (
                      <tr
                        key={row.month}
                        className={
                          row.month === bddkRes.limitUnlockMonth
                            ? "bg-emerald-50/70 font-semibold dark:bg-emerald-950/30"
                            : ""
                        }
                      >
                        <td className="px-3 py-1.5">
                          {row.month}
                          {row.month === bddkRes.limitUnlockMonth ? " ★" : ""}
                        </td>
                        <td className="px-3 py-1.5">{formatCurrency(row.payment, "TRY")}</td>
                        <td className="px-3 py-1.5">{formatCurrency(row.principal, "TRY")}</td>
                        <td className="px-3 py-1.5">{formatCurrency(row.interestAndTax, "TRY")}</td>
                        <td className="px-3 py-1.5">{formatCurrency(row.remainingBalance, "TRY")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                {isTr
                  ? "★ İşaretli taksit, toplam yapılandırma borcunun %50'sinin ödendiği ve BDDK kuralına göre kart limit artış yasağının kalktığı aydır."
                  : "★ Marks the month when cumulative payments reach 50% of the restructured total, unlocking credit card limit increases under BDDK rules."}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
              {isTr ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>BDDK 11628 Sayılı Yeni Kart Limiti Kararı:</strong> Kullanılmayan kredi
                    kartı limitlerinin düşürülmesi zorunluluğu kaldırıldı. Gelir teyidi altyapısı için
                    bankalara <strong>1 Temmuz 2027</strong>&apos;ye kadar süre verilirken, bu tarihe
                    kadar banka bazında <strong>400.000 TL</strong>&apos;ye kadar taleplerde mevcut
                    uygulama sürecek.
                  </span>
                  <Link
                    href="/tr/rehberler/bddk-11628-kredi-karti-limiti-400-bin-tl-ve-kullanilmayan-limit-karari"
                    className="font-bold underline decoration-emerald-600/60 underline-offset-2"
                  >
                    Karar Detayı →
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>BDDK Decision No. 11628 (Credit Card Limits):</strong> Mandatory cuts on
                    unused credit card limits have been repealed ahead of Basel III (Apr 1, 2027).
                    Banks have until <strong>July 1, 2027</strong> to build income verification, with
                    existing rules applying up to <strong>400,000 TRY</strong> per bank.
                  </span>
                  <Link
                    href="/en/guides/turkey-bddk-11628-credit-card-limit-400k-rule"
                    className="font-bold underline decoration-emerald-600/60 underline-offset-2"
                  >
                    Decision Details →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* GİB Inputs */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                {isTr ? "Hızlı Vergi / SGK Borç Tutarı" : "Quick Public Debt Presets"}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {GIB_PRESETS.map((p) => (
                  <button
                    key={p.amount}
                    type="button"
                    onClick={() => setGibDebt(p.amount)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                      gibDebt === p.amount
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <NumberField
              label={
                isTr
                  ? "Toplam Vergi / SGK Borcu (Gecikme Zammı Dahil)"
                  : "Total Tax / SGK Debt Balance (TRY)"
              }
              value={gibDebt}
              onChange={setGibDebt}
              min={1000}
              max={100000000}
              step={10000}
              prefix="₺"
            />

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isTr ? "Borç Türü & Likidite Oranı (Seri: B Sıra No: 21)" : "Debt Category & Liquidity Tier"}
              </label>
              <select
                value={gibType}
                onChange={(e) =>
                  handleGibTypeChange(e.target.value as GibTaxRestructuringInput["debtType"])
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="kdv">
                  {isTr ? "KDV Borçları (En fazla 36 taksit)" : "VAT / KDV Debt (Max 36 months)"}
                </option>
                <option value="vergi-48">
                  {isTr
                    ? "Diğer Vergi / MTV / Ceza — Likidite ≥ 0,50 (Maks. 48 ay)"
                    : "Other Taxes — Liquidity ≥ 0.50 (Max 48 months)"}
                </option>
                <option value="vergi-60">
                  {isTr
                    ? "Diğer Vergi / SGK — Likidite 0,30–0,50 (Maks. 60 ay)"
                    : "Other Taxes — Liquidity 0.30–0.50 (Max 60 months)"}
                </option>
                <option value="vergi-72">
                  {isTr
                    ? "Çok Zor Durum (Likidite ≤ 0,30) / Belediye (Maks. 72 ay)"
                    : "Severe Hardship (≤ 0.30) / Municipalities (Max 72 months)"}
                </option>
              </select>
            </div>

            <NumberField
              label={
                isTr
                  ? `Taksit Sayısı (Maks. ${gibRes.maxAllowedMonths} Ay)`
                  : `Installments (Max ${gibRes.maxAllowedMonths} Mo)`
              }
              value={gibMonths}
              onChange={(v) =>
                setGibMonths(Math.max(1, Math.min(gibRes.maxAllowedMonths, Math.round(v))))
              }
              min={1}
              max={gibRes.maxAllowedMonths}
              step={1}
              suffix={isTr ? "Taksit" : "Mo"}
            />

            <NumberField
              label={
                isTr
                  ? "Yıllık Tecil Faizi (Resmî Gazete: %18)"
                  : "Annual Deferral Interest (Official: 18%)"
              }
              value={gibRate}
              onChange={setGibRate}
              min={0}
              max={60}
              step={0.5}
              suffix="%"
            />
          </div>

          {/* GİB Results */}
          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard
                label={isTr ? "Ortalama Aylık Eşit Taksit" : "Monthly Equal Installment"}
                value={formatCurrency(gibRes.monthlyEqualInstallment, "TRY")}
                sublabel={
                  isTr
                    ? `${gibRes.termMonths} taksit • Yıllık ${formatPercent(gibRes.annualTecilRatePct, locale, 1)} tecil faizi`
                    : `${gibRes.termMonths} installments at ${formatPercent(gibRes.annualTecilRatePct, locale, 1)}/yr`
                }
                highlight
              />
              <StatCard
                label={isTr ? "Toplam Ödeme" : "Total Payment"}
                value={formatCurrency(gibRes.totalPayment, "TRY")}
                sublabel={
                  isTr
                    ? `Toplam tecil faizi: ${formatCurrency(gibRes.totalTecilInterest, "TRY")}`
                    : `Total deferral interest: ${formatCurrency(gibRes.totalTecilInterest, "TRY")}`
                }
              />
              <StatCard
                label={isTr ? "Teminat Durumu (10M TL Sınırı)" : "Collateral Rule (10M TRY Cap)"}
                value={
                  gibRes.requiredCollateral === 0
                    ? isTr
                      ? "Teminat Gerekmez"
                      : "No Collateral Needed"
                    : formatCurrency(gibRes.requiredCollateral, "TRY", 0)
                }
                sublabel={
                  gibRes.requiredCollateral === 0
                    ? isTr
                      ? "10 milyon TL altı borçlar teminatsızdır"
                      : "Debts up to 10M TRY are collateral-free"
                    : isTr
                      ? "10M TL'yi aşan kısmın %50'si teminat gerekir"
                      : "50% collateral on excess over 10M TRY"
                }
              />
              <StatCard
                label={isTr ? '%10 "Borcu Yoktur" Eşiği' : '10% "No Debt" Certificate'}
                value={formatCurrency(gibRes.noDebtCertificateThreshold, "TRY")}
                sublabel={
                  isTr
                    ? `Yaklaşık ${gibRes.noDebtCertificateMonth}. taksitte ihale/borç yazısı açılır`
                    : `Unlocked around month ${gibRes.noDebtCertificateMonth}`
                }
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
                {isTr
                  ? "6183 Basit Tecil Faizi Takvimi (İlk ve Son Taksitler)"
                  : "6183 Simple Deferral Schedule"}
              </h3>
              <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                {isTr
                  ? "ÖTV, BSMV ve 2026 geçici vergi kapsam dışıdır. MTV/trafik cezası taksitlendirildiğinde taksitler aksatılmadığı sürece araç muayenesi yaptırılabilir."
                  : "ÖTV, BSMV, and 2026 provisional taxes are excluded. Vehicle inspection is permitted while MTV installments remain current."}
              </p>
              <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <tr>
                      <th className="px-3 py-2">{isTr ? "Taksit" : "Mo"}</th>
                      <th className="px-3 py-2">{isTr ? "Anapara Payı" : "Principal"}</th>
                      <th className="px-3 py-2">{isTr ? "Tecil Faizi" : "Interest"}</th>
                      <th className="px-3 py-2">{isTr ? "Aylık Tutar" : "Installment"}</th>
                      <th className="px-3 py-2">{isTr ? "Kalan Anapara" : "Remaining"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {gibRes.schedule.map((row) => (
                      <tr key={row.month}>
                        <td className="px-3 py-1.5">{row.month}</td>
                        <td className="px-3 py-1.5">{formatCurrency(row.principal, "TRY")}</td>
                        <td className="px-3 py-1.5">{formatCurrency(row.tecilInterest, "TRY")}</td>
                        <td className="px-3 py-1.5 font-semibold">
                          {formatCurrency(row.installment, "TRY")}
                        </td>
                        <td className="px-3 py-1.5">
                          {formatCurrency(row.remainingPrincipal, "TRY")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
