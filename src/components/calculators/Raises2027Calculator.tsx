"use client";

import { useMemo, useState } from "react";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import rates from "@/data/rates.json";
import {
  calculateTrMemur2027,
  calculateTrMinWage2027,
  calculateTrRetiree2027,
  calculateTrYdo2027,
  calculateUsCola2027,
  calculateUsSalary,
  type UsFilingStatus,
} from "@/lib/calculators";
import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";

const MEMUR_PRESETS = [
  { label: "Öğretmen (1/4)", net: 64500 },
  { label: "Polis Memuru", net: 71000 },
  { label: "Hemşire (Üniv.)", net: 65500 },
  { label: "Mühendis (1/4)", net: 82000 },
  { label: "Uzman Doktor", net: 132000 },
  { label: "Emekli Memur", net: 31500 },
];

export function Raises2027Calculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [tab, setTab] = useState<"memur" | "emekli" | "asgari" | "ydo" | "us-2027">(
    isTr ? "memur" : "us-2027"
  );

  // TR Memur 2027
  const [memurNet, setMemurNet] = useState<number>(64500);
  const [memurCpi6m, setMemurCpi6m] = useState<number>(rates.tr.jan2027SskBagkurProjectedTotalPct);
  const [memurWelfare, setMemurWelfare] = useState<number>(0);

  // TR SSK/Bağ-Kur Emekli 2027
  const [emekliNet, setEmekliNet] = useState<number>(22500);
  const [emekliCpi6m, setEmekliCpi6m] = useState<number>(rates.tr.jan2027SskBagkurProjectedTotalPct);
  const [emekliWelfare, setEmekliWelfare] = useState<number>(0);

  // TR 2027 Asgari Ücret (22 Aralık 2026 Resmî ÇSGB Açıklaması: Net 36.521 TL / +%30,08)
  const [asgariRaise, setAsgariRaise] = useState<number>(rates.tr.minWage2027RaisePct);

  // TR 2027 YDO (Resmi Gazete %27,83)
  const [ydoPct, setYdoPct] = useState<number>(rates.tr.ydo2027OfficialPct);
  const [mtv2026, setMtv2026] = useState<number>(6200);

  // US 2027 COLA & IRS Tax Comparison
  const [usBenefit, setUsBenefit] = useState<number>(2095);
  const [usSalary, setUsSalary] = useState<number>(100000);
  const [usFiling, setUsFiling] = useState<UsFilingStatus>("single");

  const memurRes = useMemo(
    () =>
      calculateTrMemur2027({
        currentMonthlyNet: memurNet,
        sixMonthInflationPct: memurCpi6m,
        welfareBonusPct: memurWelfare,
      }),
    [memurNet, memurCpi6m, memurWelfare]
  );

  const emekliRes = useMemo(
    () => calculateTrRetiree2027(emekliNet, emekliCpi6m, emekliWelfare),
    [emekliNet, emekliCpi6m, emekliWelfare]
  );

  const asgariRes = useMemo(() => calculateTrMinWage2027(asgariRaise), [asgariRaise]);
  const ydoRes = useMemo(() => calculateTrYdo2027(ydoPct, mtv2026), [ydoPct, mtv2026]);
  const colaRes = useMemo(() => calculateUsCola2027(usBenefit), [usBenefit]);

  const usTax2026 = useMemo(
    () =>
      calculateUsSalary({
        annualGross: usSalary,
        filingStatus: usFiling,
        retirement401kPct: 0,
        healthInsuranceAnnual: 0,
        stateTaxRatePct: 0,
        taxYear: 2026,
      }),
    [usSalary, usFiling]
  );

  const usTax2027 = useMemo(
    () =>
      calculateUsSalary({
        annualGross: usSalary,
        filingStatus: usFiling,
        retirement401kPct: 0,
        healthInsuranceAnnual: 0,
        stateTaxRatePct: 0,
        taxYear: 2027,
      }),
    [usSalary, usFiling]
  );

  const handleReset = () => {
    setMemurNet(64500);
    setMemurCpi6m(rates.tr.jan2027SskBagkurProjectedTotalPct);
    setMemurWelfare(0);
    setEmekliNet(22500);
    setEmekliCpi6m(rates.tr.jan2027SskBagkurProjectedTotalPct);
    setEmekliWelfare(0);
    setAsgariRaise(rates.tr.minWage2027RaisePct);
    setYdoPct(rates.tr.ydo2027OfficialPct);
    setMtv2026(6200);
    setUsBenefit(2095);
    setUsSalary(100000);
    setUsFiling("single");
  };

  const tabs = [
    { id: "memur" as const, label: isTr ? "Ocak 2027 Memur & Kıdem" : "TR 2027 Civil Servant" },
    { id: "emekli" as const, label: isTr ? "SSK & Bağ-Kur Emekli" : "TR 2027 Retiree" },
    { id: "asgari" as const, label: isTr ? "2027 Asgari Ücret" : "TR 2027 Min Wage" },
    { id: "ydo" as const, label: isTr ? "%27,83 YDO (MTV/Pasaport/IMEI)" : "TR 27.83% Fees & MTV" },
    { id: "us-2027" as const, label: isTr ? "ABD 2027 IRS & %3,6 COLA" : "US 2027 IRS & 3.6% COLA" },
  ];

  return (
    <div className="space-y-6">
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

      {/* Live Official Data Ribbon */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
        {isTr ? (
          <span>
            <strong>Güncel Resmi Veri ({rates.lastUpdated}):</strong> 2027 Net Asgari Ücret{" "}
            <strong>36.521 TL (+%30,08)</strong> • 2027 YDO{" "}
            <strong>%{rates.tr.ydo2027OfficialPct}</strong> • 5 Aylık Kesinleşen Memur Zammı{" "}
            <strong>%{rates.tr.jan2027Memur4MonthConfirmedTotalPct}</strong> (%5 Toplu Sözleşme + %{rates.tr.jan2027Memur4MonthInflationDiffPct.toFixed(2).replace(".", ",")} Fark).
          </span>
        ) : (
          <span>
            <strong>Official Release Data ({rates.lastUpdated}):</strong> US 2027 SSA COLA{" "}
            <strong>+{rates.us.cola2027OfficialPct}%</strong> • 2027 IRS Single Std. Deduction{" "}
            <strong>$16,600</strong> (Married <strong>$33,200</strong>) • 2027 SS Wage Cap{" "}
            <strong>$192,300</strong> • Turkey 2027 Revaluation Rate <strong>27.83%</strong>.
          </span>
        )}
      </div>

      {tab === "memur" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Mevcut Aylık Net Maaşınız (2026)" : "Current Monthly Net Salary (TRY)"}
              value={memurNet}
              onChange={setMemurNet}
              min={15000}
              max={250000}
              step={500}
              prefix="₺"
              slider
            />
            <div className="flex flex-wrap gap-1.5">
              {MEMUR_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setMemurNet(p.net)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <NumberField
              label={isTr ? "6 Aylık TÜFE Beklentisi (Tem–Ara 2026 %)" : "6-Month CPI Forecast (%)"}
              value={memurCpi6m}
              onChange={setMemurCpi6m}
              min={8}
              max={30}
              step={0.1}
              suffix="%"
              hint={
                isTr
                  ? `5 aylık fark şimdiden %${rates.tr.jan2027Memur4MonthInflationDiffPct.toFixed(2).replace(".", ",")}`
                  : `5-mo diff already ${rates.tr.jan2027Memur4MonthInflationDiffPct}%`
              }
              slider
            />
            <NumberField
              label={isTr ? "Olası Refah Payı Eklemesi (%)" : "Optional Welfare Bonus (%)"}
              value={memurWelfare}
              onChange={setMemurWelfare}
              min={0}
              max={20}
              step={0.5}
              suffix="%"
              slider
            />
          </div>

          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? "Ocak 2027 Tahmini Yeni Net Maaş" : "Projected Jan 2027 Net Salary"}
              value={formatCurrency(memurRes.newMonthlyNet, "TRY")}
              sublabel={`+${formatCurrency(memurRes.monthlyIncrease, "TRY")} / ${isTr ? "ay artış" : "mo"}`}
            />
            <StatCard
              highlight
              label={isTr ? "Toplam Memur Zam Oranı" : "Total Civil Servant Raise %"}
              value={formatPercent(memurRes.totalRaisePct, locale)}
              sublabel={`${isTr ? "Toplu Sözleşme %5 + Enflasyon Farkı" : "5% Collective + Diff"}: ${formatPercent(memurRes.inflationDiffPct, locale)}`}
            />
            <StatCard
              label={isTr ? "Tahmini 2027 Kıdem Tazminatı Tavanı" : "Est. Jan 2027 Severance Cap"}
              value={formatCurrency(memurRes.estimated2027SeveranceCap, "TRY")}
              sublabel={isTr ? "2026 2. Yarı: 73.729,87 TL" : "H2 2026 Cap: 73,729.87 TL"}
            />
            <StatCard
              label={isTr ? "12 Aylık Ek Gelir Farkı" : "Annualized Net Increase"}
              value={`+${formatCurrency(memurRes.annualIncrease, "TRY", 0)}`}
            />
          </div>
        </div>
      ) : tab === "emekli" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Mevcut Aylık Emekli Maaşı (TL)" : "Current Monthly Pension (TRY)"}
              value={emekliNet}
              onChange={setEmekliNet}
              min={10000}
              max={100000}
              step={500}
              prefix="₺"
              slider
            />
            <NumberField
              label={isTr ? "6 Aylık Enflasyon (SSK/Bağ-Kur Zam %)" : "6-Month Inflation (%)"}
              value={emekliCpi6m}
              onChange={setEmekliCpi6m}
              min={8}
              max={30}
              step={0.1}
              suffix="%"
              slider
            />
            <NumberField
              label={isTr ? "Olası Refah Payı (%)" : "Optional Welfare Bonus (%)"}
              value={emekliWelfare}
              onChange={setEmekliWelfare}
              min={0}
              max={20}
              step={0.5}
              suffix="%"
              slider
            />
          </div>
          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? "Ocak 2027 Yeni Emekli Maaşı" : "Projected Jan 2027 Pension"}
              value={formatCurrency(emekliRes.newMonthlyNet, "TRY")}
              sublabel={`${isTr ? "Toplam Zam" : "Total Raise"}: +${formatPercent(emekliRes.totalRaisePct, locale)}`}
            />
            <StatCard
              label={isTr ? "Aylık Net Artış" : "Monthly Increase"}
              value={`+${formatCurrency(emekliRes.monthlyIncrease, "TRY")}`}
              sublabel={`${isTr ? "Yıllık Fark" : "Annual Diff"}: +${formatCurrency(emekliRes.annualIncrease, "TRY", 0)}`}
            />
          </div>
        </div>
      ) : tab === "asgari" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "2027 Asgari Ücret Zam Senaryosu (%)" : "2027 Min Wage Increase (%)"}
              value={asgariRaise}
              onChange={setAsgariRaise}
              min={10}
              max={60}
              step={1}
              suffix="%"
              slider
            />
            <div className="flex flex-wrap gap-1.5">
              {[20, 25, 27.83, 30, 35].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setAsgariRaise(pct)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                    asgariRaise === pct
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                      : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  }`}
                >
                  %{pct}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? "2027 Tahmini Net Asgari Ücret" : "Projected 2027 Net Min Wage"}
              value={formatCurrency(asgariRes.newNet, "TRY")}
              sublabel={`+${formatCurrency(asgariRes.netIncrease, "TRY")} / ${isTr ? "ay artış" : "mo"}`}
            />
            <StatCard
              label={isTr ? "2027 Tahmini Brüt Asgari Ücret" : "Projected 2027 Gross Min Wage"}
              value={formatCurrency(asgariRes.newGross, "TRY")}
              sublabel={`SGK+İşs.: ${formatCurrency(asgariRes.sgkEmployee + asgariRes.unemploymentEmployee, "TRY")}`}
            />
            <StatCard
              label={isTr ? "İşverene Toplam Maliyet (Teşvikli)" : "Employer Cost (5pt Incentive)"}
              value={formatCurrency(asgariRes.employerCostIncentive, "TRY")}
              sublabel={`${isTr ? "Teşviksiz" : "Standard"}: ${formatCurrency(asgariRes.employerCostStandard, "TRY")}`}
            />
            <StatCard
              label={isTr ? "Yeni 2027 BES %30 Devlet Katkısı Tavanı" : "New 2027 BES Annual Cap"}
              value={formatCurrency(asgariRes.newBesAnnualMatchCap, "TRY", 0)}
              sublabel={isTr ? "Yıllık maks. devlet katkısı" : "Max annual 30% state match"}
            />
          </div>
        </div>
      ) : tab === "ydo" ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <NumberField
                label={isTr ? "2027 Yeniden Değerleme Oranı (%)" : "2027 Revaluation Rate (%)"}
                value={ydoPct}
                onChange={setYdoPct}
                min={5}
                max={60}
                step={0.01}
                suffix="%"
                hint={isTr ? "Resmî Gazete: %27,83" : "Official: 27.83%"}
              />
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <NumberField
                label={isTr ? "Aracınızın 2026 Yıllık MTV'si (TL)" : "Your 2026 Annual Vehicle Tax (MTV)"}
                value={mtv2026}
                onChange={setMtv2026}
                min={500}
                step={250}
                prefix="₺"
              />
            </div>
            <StatCard
              highlight
              label={isTr ? "2027 Tahmini Yıllık MTV" : "Projected 2027 Annual MTV"}
              value={formatCurrency(ydoRes.customMtv2027, "TRY")}
              sublabel={`${isTr ? "2 Taksit (Oca & Tem)" : "Per Installment"}: ${formatCurrency(ydoRes.customMtv2027 / 2, "TRY")}`}
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {isTr
                  ? `2027 Harç ve Vergi Tablosu (%${ydoPct.toFixed(2)} Yeniden Değerleme)`
                  : `2027 Turkey Statutory Fee Table (+${ydoPct.toFixed(2)}%)`}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{isTr ? "Harç / Vergi Kalemi" : "Fee / Tax Item"}</th>
                    <th className="px-4 py-3 text-right font-semibold">2026</th>
                    <th className="px-4 py-3 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                      2027 ({ydoPct.toFixed(2)}%)
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">{isTr ? "Artış" : "Increase"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
                  {ydoRes.rows.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-2.5 font-semibold">{isTr ? r.labelTr : r.labelEn}</td>
                      <td className="px-4 py-2.5 text-right">{formatCurrency(r.fee2026, "TRY", 0)}</td>
                      <td className="px-4 py-2.5 text-right font-bold text-emerald-700 dark:text-emerald-400">
                        {formatCurrency(r.fee2027, "TRY", 0)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-amber-700 dark:text-amber-400">
                        +{formatCurrency(r.increase, "TRY", 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* US 2027 Official IRS & 3.6% SSA COLA */
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Yıllık Brüt Maaş (2026 vs. 2027 IRS Kıyaslama)" : "Annual Gross Salary (2026 vs 2027 IRS)"}
              value={usSalary}
              onChange={setUsSalary}
              min={20000}
              max={400000}
              step={2500}
              prefix="$"
              slider
            />
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isTr ? "ABD Vergi Beyan Statüsü" : "US Filing Status"}
              </label>
              <select
                value={usFiling}
                onChange={(e) => setUsFiling(e.target.value as UsFilingStatus)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="single">Single (2027 Std. Ded. $16,600)</option>
                <option value="married">Married Filing Jointly ($33,200)</option>
                <option value="hoh">Head of Household ($24,925)</option>
              </select>
            </div>
            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <NumberField
                label={isTr ? "Mevcut Aylık SSA Emekli Maaşı (2026 $)" : "Current Monthly Social Security Benefit (2026 $)"}
                value={usBenefit}
                onChange={setUsBenefit}
                min={500}
                max={5500}
                step={25}
                prefix="$"
                hint="2027 COLA: +3.6%"
                slider
              />
            </div>
          </div>

          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? "2027 IRS Federal Vergi Tasarrufu" : "2027 IRS Federal Tax Savings"}
              value={formatCurrency(Math.max(0, usTax2026.federalTax - usTax2027.federalTax), "USD")}
              sublabel={`2026 Fed: ${formatCurrency(usTax2026.federalTax, "USD", 0)} → 2027 Fed: ${formatCurrency(usTax2027.federalTax, "USD", 0)}`}
            />
            <StatCard
              highlight
              label={isTr ? "2027 Yeni SSA Maaşı (+%3,6 COLA)" : "New 2027 Social Security (+3.6% COLA)"}
              value={formatCurrency(colaRes.newMonthlyBenefit, "USD")}
              sublabel={`+${formatCurrency(colaRes.monthlyIncrease, "USD")}/mo (+${formatCurrency(colaRes.annualIncrease, "USD", 0)}/yr)`}
            />
            <StatCard
              label={isTr ? "2027 Aylık Net Maaş (0% Eyalet)" : "2027 Monthly Take-Home (0% State)"}
              value={formatCurrency(usTax2027.monthlyNet, "USD")}
              sublabel={`2026: ${formatCurrency(usTax2026.monthlyNet, "USD")}`}
            />
            <StatCard
              label={isTr ? "2027 Standard Deduction & SS Limiti" : "2027 Std. Deduction & SS Cap"}
              value={formatCurrency(usTax2027.standardDeduction, "USD", 0)}
              sublabel="2027 SS Wage Cap: $192,300"
            />
          </div>
        </div>
      )}
    </div>
  );
}
