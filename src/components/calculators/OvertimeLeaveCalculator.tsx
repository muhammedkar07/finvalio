"use client";

import { useMemo, useState } from "react";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import {
  calculateTrAnnualLeave,
  calculateTrOvertime,
  calculateUsOvertime,
} from "@/lib/calculators";
import { formatCurrency, type Locale } from "@/lib/i18n";

export function OvertimeLeaveCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [tab, setTab] = useState<"tr-overtime" | "tr-leave" | "us-overtime">(
    isTr ? "tr-overtime" : "us-overtime"
  );

  // TR Overtime
  const [trGross, setTrGross] = useState(65000);
  const [weekdayHours, setWeekdayHours] = useState(12);
  const [holidayHours, setHolidayHours] = useState(8);
  const [taxBracket, setTaxBracket] = useState(20);

  // TR Annual Leave
  const [leaveYears, setLeaveYears] = useState(6);
  const [workerAge, setWorkerAge] = useState(34);
  const [unusedDays, setUnusedDays] = useState(18);

  // US Overtime & PTO
  const [usHourly, setUsHourly] = useState(38);
  const [usRegHours, setUsRegHours] = useState(40);
  const [usOtHours, setUsOtHours] = useState(8);
  const [usDtHours, setUsDtHours] = useState(0);
  const [usPtoHours, setUsPtoHours] = useState(0);
  const [usTaxPct, setUsTaxPct] = useState(24);

  const trOtRes = useMemo(
    () =>
      calculateTrOvertime({
        monthlyGrossSalary: trGross,
        weekdayOvertimeHours: weekdayHours,
        holidayOvertimeHours: holidayHours,
        taxBracketPct: taxBracket,
      }),
    [trGross, weekdayHours, holidayHours, taxBracket]
  );

  const trLeaveRes = useMemo(
    () =>
      calculateTrAnnualLeave({
        monthlyGrossSalary: trGross,
        yearsOfService: leaveYears,
        age: workerAge,
        unusedLeaveDays: unusedDays,
        taxBracketPct: taxBracket,
      }),
    [trGross, leaveYears, workerAge, unusedDays, taxBracket]
  );

  const usOtRes = useMemo(
    () =>
      calculateUsOvertime({
        hourlyRate: usHourly,
        regularHours: usRegHours,
        overtimeHours15x: usOtHours,
        doubleTimeHours2x: usDtHours,
        unusedPtoHours: usPtoHours,
        effectiveTaxPct: usTaxPct,
      }),
    [usHourly, usRegHours, usOtHours, usDtHours, usPtoHours, usTaxPct]
  );

  const handleReset = () => {
    setTrGross(65000);
    setWeekdayHours(12);
    setHolidayHours(8);
    setTaxBracket(20);
    setLeaveYears(6);
    setWorkerAge(34);
    setUnusedDays(18);
    setUsHourly(38);
    setUsRegHours(40);
    setUsOtHours(8);
    setUsDtHours(0);
    setUsPtoHours(0);
    setUsTaxPct(24);
  };

  const tabs = [
    { id: "tr-overtime" as const, label: isTr ? "Fazla Mesai & Bayram" : "TR Overtime (4857)" },
    { id: "tr-leave" as const, label: isTr ? "Yıllık İzin Ücreti" : "TR Unused Leave Pay" },
    { id: "us-overtime" as const, label: isTr ? "ABD Fazla Mesai & PTO" : "US Overtime & PTO" },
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

      {tab === "tr-overtime" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Aylık Brüt Maaş (TL)" : "Monthly Gross Salary (TRY)"}
              value={trGross}
              onChange={setTrGross}
              min={33030}
              max={300000}
              step={1000}
              prefix="₺"
              slider
            />
            <NumberField
              label={isTr ? "Hafta İçi Fazla Mesai (%50 Zamlı — Saat)" : "Weekday Overtime Hours (1.5×)"}
              value={weekdayHours}
              onChange={setWeekdayHours}
              min={0}
              max={120}
              step={1}
              suffix={isTr ? "saat" : "hrs"}
              slider
            />
            <NumberField
              label={isTr ? "Resmi Tatil / Bayram Çalışması (2× — Saat)" : "Holiday / Weekend Hours (2.0×)"}
              value={holidayHours}
              onChange={setHolidayHours}
              min={0}
              max={80}
              step={1}
              suffix={isTr ? "saat" : "hrs"}
              slider
            />
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isTr ? "Bulunduğunuz Gelir Vergisi Dilimi" : "Marginal Income Tax Bracket"}
              </label>
              <select
                value={taxBracket}
                onChange={(e) => setTaxBracket(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {[15, 20, 27, 35, 40].map((b) => (
                  <option key={b} value={b}>
                    %{b} {isTr ? "Vergi Dilimi" : "Bracket"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? "Tahmini Net Fazla Mesai Kazancı" : "Estimated Net Overtime Pay"}
              value={formatCurrency(trOtRes.totalOvertimeNet, "TRY")}
              sublabel={`${isTr ? "Brüt Toplam" : "Gross Total"}: ${formatCurrency(trOtRes.totalOvertimeGross, "TRY")}`}
            />
            <StatCard
              highlight
              label={isTr ? "Saatlik Fazla Mesai Ücretleri (Brüt)" : "Gross Overtime Hourly Rates"}
              value={`${formatCurrency(trOtRes.weekdayHourlyRate, "TRY")}/sa`}
              sublabel={`${isTr ? "Normal" : "Base"}: ${formatCurrency(trOtRes.hourlyBaseGross, "TRY")} • 2×: ${formatCurrency(trOtRes.holidayHourlyRate, "TRY")}`}
            />
            <StatCard
              label={isTr ? "SGK + İşsizlik Kesintisi (%15)" : "Social Security (15%)"}
              value={formatCurrency(trOtRes.sgkAndUnemployment, "TRY")}
            />
            <StatCard
              label={isTr ? "Gelir + Damga Vergisi" : "Income + Stamp Tax"}
              value={formatCurrency(trOtRes.incomeTax + trOtRes.stampTax, "TRY")}
              sublabel={`GV: ${formatCurrency(trOtRes.incomeTax, "TRY")} • DV: ${formatCurrency(trOtRes.stampTax, "TRY")}`}
            />
          </div>
        </div>
      ) : tab === "tr-leave" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Son Aylık Brüt Maaş (TL)" : "Last Monthly Gross Salary (TRY)"}
              value={trGross}
              onChange={setTrGross}
              min={33030}
              max={300000}
              step={1000}
              prefix="₺"
              slider
            />
            <NumberField
              label={isTr ? "Aynı İşyerindeki Kıdem (Yıl)" : "Years of Tenure"}
              value={leaveYears}
              onChange={setLeaveYears}
              min={0}
              max={35}
              step={1}
              suffix={isTr ? "yıl" : "yrs"}
              slider
            />
            <NumberField
              label={isTr ? "Çalışan Yaşı (50+ Yaş En Az 20 Gün)" : "Employee Age (50+ gets min 20d)"}
              value={workerAge}
              onChange={setWorkerAge}
              min={16}
              max={70}
              step={1}
            />
            <NumberField
              label={isTr ? "Kullanılmamış İzin Günü Sayısı" : "Unused Paid Leave Days"}
              value={unusedDays}
              onChange={setUnusedDays}
              min={0}
              max={150}
              step={1}
              suffix={isTr ? "gün" : "days"}
              slider
            />
          </div>

          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? "Ele Geçecek Net İzin Ücreti" : "Net Unused Leave Payout"}
              value={formatCurrency(trLeaveRes.netLeavePayout, "TRY")}
              sublabel={`${isTr ? "Brüt Tutar" : "Gross"}: ${formatCurrency(trLeaveRes.grossLeavePayout, "TRY")}`}
            />
            <StatCard
              highlight
              label={isTr ? "Yıllık Yasal İzin Hakkınız" : "Statutory Annual Leave"}
              value={`${trLeaveRes.statutoryAnnualDays} ${isTr ? "İş Günü" : "Work Days"}`}
              sublabel={isTr ? "4857 Sayılı İş Kanunu Md. 53" : "Turkish Labor Law Art. 53"}
            />
            <StatCard
              label={isTr ? "Günlük Brüt Ücret (Brüt ÷ 30)" : "Daily Gross Rate"}
              value={formatCurrency(trLeaveRes.dailyGross, "TRY")}
            />
            <StatCard
              label={isTr ? "Toplam Kesintiler (SGK + GV + DV)" : "Total Deductions"}
              value={formatCurrency(
                trLeaveRes.sgkAndUnemployment + trLeaveRes.incomeTax + trLeaveRes.stampTax,
                "TRY"
              )}
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Saatlik Brüt Ücret ($)" : "Base Hourly Rate ($)"}
              value={usHourly}
              onChange={setUsHourly}
              min={7.25}
              max={250}
              step={0.5}
              prefix="$"
              slider
            />
            <NumberField
              label={isTr ? "Normal Çalışma Saati (1.0×)" : "Regular Hours (1.0×)"}
              value={usRegHours}
              onChange={setUsRegHours}
              min={0}
              max={80}
              step={1}
              suffix="hrs"
            />
            <NumberField
              label={isTr ? "Fazla Mesai Saati (1.5× FLSA)" : "Overtime Hours (1.5× FLSA)"}
              value={usOtHours}
              onChange={setUsOtHours}
              min={0}
              max={40}
              step={1}
              suffix="hrs"
              slider
            />
            <NumberField
              label={isTr ? "Çift Mesai / Tatil Saati (2.0×)" : "Double-Time Hours (2.0×)"}
              value={usDtHours}
              onChange={setUsDtHours}
              min={0}
              max={30}
              step={1}
              suffix="hrs"
            />
            <NumberField
              label={isTr ? "Kullanılmamış PTO Saati" : "Unused PTO Payout Hours"}
              value={usPtoHours}
              onChange={setUsPtoHours}
              min={0}
              max={200}
              step={4}
              suffix="hrs"
            />
            <NumberField
              label={isTr ? "Tahmini Vergi Kesintisi (%)" : "Estimated Tax Withholding (%)"}
              value={usTaxPct}
              onChange={setUsTaxPct}
              min={0}
              max={45}
              step={1}
              suffix="%"
            />
          </div>

          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? "Tahmini Net Ödeme" : "Estimated Net Take-Home Pay"}
              value={formatCurrency(usOtRes.totalNetPay, "USD")}
              sublabel={`Gross: ${formatCurrency(usOtRes.totalGrossPay, "USD")}`}
            />
            <StatCard
              highlight
              label={isTr ? "1.5× Fazla Mesai Kazancı" : "1.5× Overtime Earnings"}
              value={formatCurrency(usOtRes.overtimePay15x, "USD")}
              sublabel={`Rate: ${formatCurrency(usHourly * 1.5, "USD")}/hr`}
            />
            <StatCard
              label={isTr ? "Normal + 2× Çift Mesai" : "Regular + Double-Time Gross"}
              value={formatCurrency(usOtRes.regularPay + usOtRes.doubleTimePay2x, "USD")}
            />
            <StatCard
              label={isTr ? "Tahmini Vergi + PTO Ödemesi" : "Est. Tax / PTO Payout"}
              value={`-${formatCurrency(usOtRes.estimatedTax, "USD")}`}
              sublabel={`PTO Gross: ${formatCurrency(usOtRes.ptoPayoutGross, "USD")}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
