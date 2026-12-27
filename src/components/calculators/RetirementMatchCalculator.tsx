"use client";

import { useMemo, useState } from "react";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import { AreaLineChart } from "@/components/charts/AreaLineChart";
import { calculateTrBes, calculateUs401k } from "@/lib/calculators";
import { formatCurrency, type Locale } from "@/lib/i18n";

export function RetirementMatchCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [mode, setMode] = useState<"bes" | "401k">(isTr ? "bes" : "401k");

  // TR BES 2026
  const [besMonthly, setBesMonthly] = useState<number>(6000);
  const [besInitial, setBesInitial] = useState<number>(50000);
  const [besReturn, setBesReturn] = useState<number>(36);
  const [besYears, setBesYears] = useState<number>(10);
  const [besAge56, setBesAge56] = useState<boolean>(true);

  // US 401(k)
  const [usSalary, setUsSalary] = useState<number>(95000);
  const [usBalance, setUsBalance] = useState<number>(35000);
  const [usEmpPct, setUsEmpPct] = useState<number>(10);
  const [usMatchPct, setUsMatchPct] = useState<number>(100);
  const [usMatchCap, setUsMatchCap] = useState<number>(4);
  const [usReturn, setUsReturn] = useState<number>(8);
  const [usYears, setUsYears] = useState<number>(25);

  const besRes = useMemo(
    () =>
      calculateTrBes({
        monthlyContribution: besMonthly,
        initialBalance: besInitial,
        annualFundReturnPct: besReturn,
        years: besYears,
        reachesAge56: besAge56,
      }),
    [besMonthly, besInitial, besReturn, besYears, besAge56]
  );

  const k401Res = useMemo(
    () =>
      calculateUs401k({
        annualSalary: usSalary,
        currentBalance: usBalance,
        employeeContributionPct: usEmpPct,
        employerMatchPct: usMatchPct,
        employerMatchCapPct: usMatchCap,
        annualReturnPct: usReturn,
        years: usYears,
        annualSalaryGrowthPct: 3,
      }),
    [usSalary, usBalance, usEmpPct, usMatchPct, usMatchCap, usReturn, usYears]
  );

  const handleReset = () => {
    setBesMonthly(6000);
    setBesInitial(50000);
    setBesReturn(36);
    setBesYears(10);
    setBesAge56(true);
    setUsSalary(95000);
    setUsBalance(35000);
    setUsEmpPct(10);
    setUsMatchPct(100);
    setUsMatchCap(4);
    setUsReturn(8);
    setUsYears(25);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setMode("bes")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              mode === "bes"
                ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {isTr ? "Türkiye 2027 BES (%30 Devlet Katkısı)" : "Turkey 2027 BES (30% State Match)"}
          </button>
          <button
            type="button"
            onClick={() => setMode("401k")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              mode === "401k"
                ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {isTr ? "ABD 401(k) İşveren Katkısı ($)" : "US 401(k) Employer Match ($)"}
          </button>
        </div>
        <CalcActionBar locale={locale} onReset={handleReset} />
      </div>

      {mode === "bes" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Aylık BES Katkı Payı (TL)" : "Monthly BES Contribution (TRY)"}
              value={besMonthly}
              onChange={setBesMonthly}
              min={500}
              max={60000}
              step={500}
              prefix="₺"
              hint={isTr ? "2027 Tavan: 42.966₺/ay (154.677₺/yıl)" : "2027 Max Match: 42,966₺/mo"}
              slider
            />
            <NumberField
              label={isTr ? "Mevcut BES Birikimi (TL)" : "Current BES Balance (TRY)"}
              value={besInitial}
              onChange={setBesInitial}
              min={0}
              step={5000}
              prefix="₺"
            />
            <NumberField
              label={isTr ? "Beklenen Yıllık Fon Getirisi (%)" : "Expected Annual Fund Return (%)"}
              value={besReturn}
              onChange={setBesReturn}
              min={5}
              max={80}
              step={1}
              suffix="%"
              slider
            />
            <NumberField
              label={isTr ? "Sistemde Kalış Süresi (Yıl)" : "Years in BES"}
              value={besYears}
              onChange={setBesYears}
              min={1}
              max={30}
              suffix={isTr ? "yıl" : "yrs"}
              slider
            />
            <label className="flex cursor-pointer items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {isTr ? "56 Yaş + 10 Yıl Emeklilik (%100 Hak Ediş)" : "Age 56 + 10 Yrs (100% Vesting)"}
              </span>
              <input
                type="checkbox"
                checked={besAge56}
                onChange={(e) => setBesAge56(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
            </label>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard
                highlight
                label={isTr ? "Hak Edilen Toplam BES Birikimi" : "Vested Ending BES Balance"}
                value={formatCurrency(besRes.vestedEndingBalance, "TRY", 0)}
                sublabel={`${isTr ? "Devlet Katkısı Hak Ediş" : "State Match Vesting"}: %${besRes.vestingRatePct}`}
              />
              <StatCard
                label={isTr ? "2026 Yıllık Devlet Katkınız (%30)" : "2026 Annual State Match (30%)"}
                value={formatCurrency(besRes.effectiveAnnualStateMatch, "TRY", 0)}
                sublabel={`${isTr ? "2026 Yıllık Üst Limit" : "2026 Annual Cap"}: ${formatCurrency(besRes.annualStateMatchCap, "TRY", 0)}`}
              />
              <StatCard
                label={isTr ? "Cebinizden Çıkan Toplam Tutar" : "Total Personal Contributions"}
                value={formatCurrency(besRes.totalEmployeePaid, "TRY", 0)}
              />
              <StatCard
                label={isTr ? "Hak Edilen Devlet Katkısı + Getirisi" : "Vested State Match Value"}
                value={formatCurrency(besRes.vestedStateMatchValue, "TRY", 0)}
              />
            </div>

            {besRes.points.length >= 2 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                  {isTr ? "BES Birikim ve Devlet Katkısı Büyümesi" : "BES Growth With 30% State Match"}
                </h3>
                <AreaLineChart
                  labels={besRes.points.map((p) => `${isTr ? "Yıl" : "Yr"} ${p.year}`)}
                  series={[
                    {
                      id: "total",
                      label: isTr ? "Toplam BES Portföyü" : "Total BES Portfolio",
                      color: "#059669",
                      values: besRes.points.map((p) => p.totalBalance),
                      fillOpacity: 0.14,
                    },
                    {
                      id: "emp",
                      label: isTr ? "Kendi Katkınız" : "Your Contributions",
                      color: "#94a3b8",
                      values: besRes.points.map((p) => p.employeeTotal),
                      dashed: true,
                    },
                  ]}
                  formatY={(v) => formatCurrency(v, "TRY", 0)}
                />
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Yıllık Brüt Maaş ($)" : "Annual Gross Salary ($)"}
              value={usSalary}
              onChange={setUsSalary}
              min={20000}
              max={400000}
              step={2500}
              prefix="$"
              slider
            />
            <NumberField
              label={isTr ? "Mevcut 401(k) Bakiyesi ($)" : "Current 401(k) Balance ($)"}
              value={usBalance}
              onChange={setUsBalance}
              min={0}
              step={2500}
              prefix="$"
            />
            <NumberField
              label={isTr ? "Çalışan Katkı Oranı (%)" : "Your Contribution (% of Salary)"}
              value={usEmpPct}
              onChange={setUsEmpPct}
              min={1}
              max={35}
              step={0.5}
              suffix="%"
              slider
            />
            <div className="grid grid-cols-2 gap-3">
              <NumberField
                label={isTr ? "İşveren Eşleşme (%)" : "Employer Match (%)"}
                value={usMatchPct}
                onChange={setUsMatchPct}
                min={0}
                max={100}
                suffix="%"
              />
              <NumberField
                label={isTr ? "Maaşın % Kaçına Kadar" : "Up to % of Salary"}
                value={usMatchCap}
                onChange={setUsMatchCap}
                min={0}
                max={12}
                step={0.5}
                suffix="%"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberField
                label={isTr ? "Yıllık Getiri (%)" : "Annual Return (%)"}
                value={usReturn}
                onChange={setUsReturn}
                min={1}
                max={15}
                step={0.25}
                suffix="%"
              />
              <NumberField
                label={isTr ? "Büyüme Süresi (Yıl)" : "Years to Grow"}
                value={usYears}
                onChange={setUsYears}
                min={1}
                max={45}
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard
                highlight
                label={isTr ? `${usYears} Yıl Sonunda 401(k)` : `Projected 401(k) in ${usYears} Years`}
                value={formatCurrency(k401Res.endingBalance, "USD", 0)}
              />
              <StatCard
                label={isTr ? "İşverenden Ücretsiz Katkı (Toplam)" : "Free Employer Match (Total)"}
                value={formatCurrency(k401Res.totalEmployerMatch, "USD", 0)}
                sublabel={`${isTr ? "İlk Yıl" : "Year 1"}: +${formatCurrency(k401Res.firstYearEmployerMatch, "USD", 0)}/yr`}
              />
              <StatCard
                label={isTr ? "Sizin Toplam Katkınız" : "Your Total Contributions"}
                value={formatCurrency(k401Res.totalEmployeePaid, "USD", 0)}
                sublabel={`${isTr ? "İlk Yıl" : "Year 1"}: ${formatCurrency(k401Res.firstYearEmployee, "USD", 0)}/yr`}
              />
              <StatCard
                label={isTr ? "Bileşik Yatırım Kazancı" : "Total Investment Growth"}
                value={formatCurrency(k401Res.totalInvestmentGrowth, "USD", 0)}
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                {isTr ? "401(k) Portföy Büyümesi vs. Kendi Katkınız" : "401(k) Portfolio Growth vs. Contributions"}
              </h3>
              <AreaLineChart
                labels={k401Res.points.map((p) => `${isTr ? "Yıl" : "Yr"} ${p.year}`)}
                series={[
                  {
                    id: "total",
                    label: isTr ? "Toplam 401(k) Bakiyesi" : "Total 401(k) Balance",
                    color: "#059669",
                    values: k401Res.points.map((p) => p.totalBalance),
                    fillOpacity: 0.14,
                  },
                  {
                    id: "emp",
                    label: isTr ? "Kendi Katkınız" : "Your Contributions",
                    color: "#94a3b8",
                    values: k401Res.points.map((p) => p.employeeTotal),
                    dashed: true,
                  },
                ]}
                formatY={(v) => formatCurrency(v, "USD", 0)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
