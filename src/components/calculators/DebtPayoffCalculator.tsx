"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  CalcActionBar,
  CurrencySelector,
  NumberField,
  StatCard,
} from "@/components/calculators/CalcPrimitives";
import { AreaLineChart } from "@/components/charts/AreaLineChart";
import { calculateDebtPayoff, type DebtItem } from "@/lib/calculators";
import { CURRENCY_META, formatCurrency, type CurrencyCode, type Locale } from "@/lib/i18n";

const DEFAULT_TR_DEBTS: DebtItem[] = [
  { id: "1", name: "Kredi Kartı A", balance: 85000, annualRatePct: 54, minPayment: 17000 },
  { id: "2", name: "Kredi Kartı B", balance: 45000, annualRatePct: 48, minPayment: 9000 },
  { id: "3", name: "KMH / Ek Hesap", balance: 30000, annualRatePct: 60, minPayment: 5000 },
];

const DEFAULT_EN_DEBTS: DebtItem[] = [
  { id: "1", name: "Credit Card A", balance: 8500, annualRatePct: 24.99, minPayment: 220 },
  { id: "2", name: "Credit Card B", balance: 3200, annualRatePct: 19.99, minPayment: 95 },
  { id: "3", name: "Personal Loan", balance: 6500, annualRatePct: 11.5, minPayment: 190 },
];

export function DebtPayoffCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [currency, setCurrency] = useState<CurrencyCode>(isTr ? "TRY" : "USD");
  const [debts, setDebts] = useState<DebtItem[]>(isTr ? DEFAULT_TR_DEBTS : DEFAULT_EN_DEBTS);
  const [extraPayment, setExtraPayment] = useState<number>(isTr ? 10000 : 350);

  const result = useMemo(
    () => calculateDebtPayoff(debts, extraPayment),
    [debts, extraPayment]
  );

  const sym = CURRENCY_META[currency].symbol;

  const updateDebt = (id: string, patch: Partial<DebtItem>) => {
    setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const addDebt = () => {
    setDebts((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        name: isTr ? `Borç #${prev.length + 1}` : `Debt #${prev.length + 1}`,
        balance: isTr ? 25000 : 2500,
        annualRatePct: isTr ? 45 : 21.99,
        minPayment: isTr ? 5000 : 75,
      },
    ]);
  };

  const removeDebt = (id: string) => {
    if (debts.length <= 1) return;
    setDebts((prev) => prev.filter((d) => d.id !== id));
  };

  const handleReset = () => {
    setCurrency(isTr ? "TRY" : "USD");
    setDebts(isTr ? DEFAULT_TR_DEBTS : DEFAULT_EN_DEBTS);
    setExtraPayment(isTr ? 10000 : 350);
  };

  const maxLen = Math.min(
    72,
    Math.max(result.avalanche.monthlyBalances.length, result.minimumOnly.monthlyBalances.length)
  );
  const step = Math.max(1, Math.ceil(maxLen / 24));
  const indices: number[] = [];
  for (let i = 0; i < maxLen; i += step) indices.push(i);
  if (indices[indices.length - 1] !== maxLen - 1 && maxLen > 1) indices.push(maxLen - 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CurrencySelector value={currency} onChange={setCurrency} locale={locale} />
        <CalcActionBar locale={locale} onReset={handleReset} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {isTr ? "Borçlarınız & Kartlarınız" : "Your Debts & Credit Cards"}
            </h3>
            <button
              type="button"
              onClick={addDebt}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
            >
              <Plus className="h-3.5 w-3.5" />
              {isTr ? "Borç Ekle" : "Add Debt"}
            </button>
          </div>

          <div className="space-y-3">
            {debts.map((debt) => (
              <div
                key={debt.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={debt.name}
                    onChange={(e) => updateDebt(debt.id, { name: e.target.value })}
                    className="w-full bg-transparent text-xs font-bold text-slate-900 outline-none dark:text-white"
                  />
                  {debts.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => removeDebt(debt.id)}
                      className="text-slate-400 hover:text-red-500"
                      aria-label="Remove debt"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <NumberField
                    label={isTr ? "Bakiye" : "Balance"}
                    value={debt.balance}
                    onChange={(v) => updateDebt(debt.id, { balance: v })}
                    min={0}
                    prefix={sym}
                  />
                  <NumberField
                    label={isTr ? "Yıllık Faiz %" : "APR (%)"}
                    value={debt.annualRatePct}
                    onChange={(v) => updateDebt(debt.id, { annualRatePct: v })}
                    min={0}
                    max={150}
                    step={0.5}
                    suffix="%"
                  />
                  <NumberField
                    label={isTr ? "Asgari Öd." : "Min Pay"}
                    value={debt.minPayment}
                    onChange={(v) => updateDebt(debt.id, { minPayment: v })}
                    min={1}
                    prefix={sym}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
            <NumberField
              label={isTr ? "Aylık Ekstra Borç Kapatma Bütçesi" : "Extra Monthly Payoff Budget"}
              value={extraPayment}
              onChange={setExtraPayment}
              min={0}
              max={currency === "TRY" ? 200000 : 5000}
              step={currency === "TRY" ? 500 : 25}
              prefix={sym}
              slider
            />
          </div>
        </div>

        <div className="space-y-5 lg:col-span-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard
              highlight
              label={isTr ? "Çığ Yöntemi (Avalanche) Süre" : "Avalanche Payoff Time"}
              value={`${result.avalanche.monthsToPayoff} ${isTr ? "Ay" : "Months"}`}
              sublabel={`${isTr ? "Toplam Faiz" : "Total Interest"}: ${formatCurrency(result.avalanche.totalInterest, currency, 0)}`}
            />
            <StatCard
              highlight
              label={isTr ? "Asgari Ödemeye Göre Faiz Tasarrufu" : "Interest Saved vs. Minimums"}
              value={formatCurrency(result.interestSavedVsMin, currency, 0)}
              sublabel={`${result.monthsSavedVsMin} ${isTr ? "ay daha erken borçsuz!" : "months faster debt-free!"}`}
            />
            <StatCard
              label={isTr ? "Kartopu Yöntemi (Snowball)" : "Snowball Method"}
              value={`${result.snowball.monthsToPayoff} ${isTr ? "Ay" : "Months"}`}
              sublabel={`${isTr ? "Toplam Faiz" : "Total Interest"}: ${formatCurrency(result.snowball.totalInterest, currency, 0)}`}
            />
            <StatCard
              label={isTr ? "Sadece Asgari Ödeme Tuzağı" : "Minimum Payments Only"}
              value={`${result.minimumOnly.monthsToPayoff} ${isTr ? "Ay" : "Months"}`}
              sublabel={`${isTr ? "Toplam Faiz" : "Total Interest"}: ${formatCurrency(result.minimumOnly.totalInterest, currency, 0)}`}
            />
          </div>

          {indices.length >= 2 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                {isTr
                  ? "Borç Bakiye Düşüşü: Çığ (Avalanche) vs. Sadece Asgari"
                  : "Debt Payoff Trajectory: Avalanche vs. Minimum Only"}
              </h3>
              <AreaLineChart
                labels={indices.map((i) => `${isTr ? "Ay" : "Mo"} ${i}`)}
                series={[
                  {
                    id: "min",
                    label: isTr ? "Sadece Asgari Ödeme" : "Minimum Only",
                    color: "#ef4444",
                    values: indices.map(
                      (i) => result.minimumOnly.monthlyBalances[i] ?? 0
                    ),
                    dashed: true,
                  },
                  {
                    id: "aval",
                    label: isTr ? "Çığ (Yüksek Faiz Önce)" : "Avalanche Strategy",
                    color: "#059669",
                    values: indices.map(
                      (i) => result.avalanche.monthlyBalances[i] ?? 0
                    ),
                    fillOpacity: 0.14,
                  },
                ]}
                formatY={(v) => formatCurrency(v, currency, 0)}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
