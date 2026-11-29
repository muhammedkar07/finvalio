"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, Info } from "lucide-react";
import bundledBankRates from "@/data/bank-rates.json";
import { calculateDeposit, calculateLoan } from "@/lib/calculators";
import { formatCurrency, type Locale } from "@/lib/i18n";

export function useLiveBankRates() {
  const [data, setData] = useState(bundledBankRates);
  useEffect(() => {
    fetch("https://api.finvalio.com/v1/bank-rates")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.bankRates?.tr?.deposits32Day) {
          setData(json.bankRates);
        }
      })
      .catch(() => {});
  }, []);
  return data;
}

export function WebBankDepositComparison({
  principal,
  termDays,
  stopajPct,
  cycles,
  selectedRatePct,
  onSelectRate,
  locale,
}: {
  principal: number;
  termDays: number;
  stopajPct: number;
  cycles: number;
  selectedRatePct: number;
  onSelectRate: (ratePct: number) => void;
  locale: Locale;
}) {
  const isTr = locale === "tr";
  const bankRates = useLiveBankRates();

  const ranked = useMemo(() => {
    return bankRates.tr.deposits32Day
      .map((b) => {
        const res = calculateDeposit({
          principal,
          annualRatePct: b.ratePct,
          termDays,
          withholdingTaxPct: stopajPct,
          renewalCycles: cycles,
        });
        return { ...b, netInterest: res.totalNetInterest, finalBalance: res.finalBalance };
      })
      .sort((a, b) => b.netInterest - a.netInterest);
  }, [bankRates, principal, termDays, stopajPct, cycles]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-12 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-white">
              {isTr
                ? `Bankaların Güncel Mevduat Faiz Oranları (${formatCurrency(principal, "TRY", 0)} • ${termDays} Gün)`
                : `Live Turkey Bank Deposit Comparison (${formatCurrency(principal, "TRY", 0)} • ${termDays} Days)`}
            </h3>
            <p className="text-[11px] text-slate-500">
              {isTr
                ? `TCMB Politika Faizi: %${bankRates.tr.tcmbPolicyRatePct} • Güncelleme: ${bankRates.lastUpdated} • Oranı uygulamak için bankaya tıklayın`
                : `CBRT Policy Rate: ${bankRates.tr.tcmbPolicyRatePct}% • Updated: ${bankRates.lastUpdated} • Click any bank to apply`}
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            <tr>
              <th className="px-4 py-2.5 font-semibold">{isTr ? "Banka / Ürün" : "Bank / Product"}</th>
              <th className="px-4 py-2.5 text-right font-semibold">{isTr ? "Brüt Oran" : "Gross Rate"}</th>
              <th className="px-4 py-2.5 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                {isTr ? "Net Faiz Kazancı" : "Net Interest"}
              </th>
              <th className="px-4 py-2.5 text-right font-semibold">{isTr ? "Vade Sonu Tutar" : "Ending Balance"}</th>
              <th className="px-4 py-2.5 text-right font-semibold">{isTr ? "Seç" : "Apply"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
            {ranked.map((b, idx) => {
              const active = Math.abs(selectedRatePct - b.ratePct) < 0.01;
              return (
                <tr
                  key={b.id}
                  onClick={() => onSelectRate(b.ratePct)}
                  className={`cursor-pointer transition ${
                    active
                      ? "bg-emerald-50/70 dark:bg-emerald-950/30"
                      : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold text-white"
                        style={{ backgroundColor: b.color }}
                      >
                        {b.bank.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{b.bank}</span>
                        {idx === 0 ? (
                          <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                            {isTr ? "En Yüksek" : "Top Rate"}
                          </span>
                        ) : null}
                        <p className="text-[11px] text-slate-500">{b.product}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                    %{b.ratePct.toFixed(2).replace(".", ",")}
                  </td>
                  <td className="px-4 py-2.5 text-right font-extrabold text-emerald-700 dark:text-emerald-400">
                    +{formatCurrency(b.netInterest, "TRY", 0)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold">
                    {formatCurrency(b.finalBalance, "TRY", 0)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <span className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {active ? (isTr ? "Seçili" : "Active") : isTr ? "Uygula" : "Use"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-start gap-2 bg-slate-50 px-4 py-2.5 text-[11px] text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>{isTr ? bankRates.disclaimerTr : bankRates.disclaimerEn}</span>
      </div>
    </div>
  );
}

export function WebBankLoanComparison({
  loanKind,
  principal,
  termMonths,
  selectedRatePct,
  onSelectRate,
  locale,
}: {
  loanKind: "tr-personal" | "tr-housing" | "us-mortgage";
  principal: number;
  termMonths: number;
  selectedRatePct: number;
  onSelectRate: (ratePct: number) => void;
  locale: Locale;
}) {
  const isTr = locale === "tr";
  const bankRates = useLiveBankRates();

  const ranked = useMemo(() => {
    if (loanKind === "us-mortgage") {
      return bankRates.us.mortgages.map((m) => {
        const res = calculateLoan({
          principal,
          ratePct: m.aprPct,
          ratePeriod: "annual",
          termMonths,
        });
        return {
          id: m.id,
          bank: m.bank,
          product: m.product,
          ratePct: m.aprPct,
          color: m.color,
          monthly: res.monthlyPrincipalInterest,
          total: res.totalPayment,
          currency: "USD" as const,
        };
      });
    }
    const list = loanKind === "tr-housing" ? bankRates.tr.housingLoans : bankRates.tr.personalLoans;
    const hasTax = loanKind === "tr-personal";
    return list
      .map((b) => {
        const res = calculateLoan({
          principal,
          ratePct: b.monthlyRatePct,
          ratePeriod: "monthly",
          termMonths,
          kkdfPct: hasTax ? 15 : 0,
          bsmvPct: hasTax ? 15 : 0,
        });
        return {
          id: b.id,
          bank: b.bank,
          product: b.product,
          ratePct: b.monthlyRatePct,
          color: b.color,
          monthly: res.monthlyPrincipalInterest,
          total: res.totalPayment,
          currency: "TRY" as const,
        };
      })
      .sort((a, b) => a.monthly - b.monthly);
  }, [bankRates, loanKind, principal, termMonths]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-12 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-white">
              {loanKind === "tr-housing"
                ? isTr
                  ? "Bankaların Güncel Konut Kredisi Faiz Oranları"
                  : "Live Turkey Housing Loan Comparison"
                : loanKind === "tr-personal"
                  ? isTr
                    ? "Bankaların Güncel İhtiyaç Kredisi Faiz Oranları"
                    : "Live Turkey Personal Loan Comparison"
                  : "2026 US National Mortgage Benchmark Rates"}
            </h3>
            <p className="text-[11px] text-slate-500">
              {isTr
                ? `En düşük aylık taksitten sıralı • Güncelleme: ${bankRates.lastUpdated} • Oranı uygulamak için tıklayın`
                : `Ranked lowest monthly payment first • Updated: ${bankRates.lastUpdated}`}
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            <tr>
              <th className="px-4 py-2.5 font-semibold">{isTr ? "Banka / Ürün" : "Bank / Product"}</th>
              <th className="px-4 py-2.5 text-right font-semibold">
                {loanKind === "us-mortgage" ? "APR" : isTr ? "Aylık Faiz" : "Monthly %"}
              </th>
              <th className="px-4 py-2.5 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                {isTr ? "Aylık Taksit" : "Monthly Payment"}
              </th>
              <th className="px-4 py-2.5 text-right font-semibold">{isTr ? "Toplam Geri Ödeme" : "Total Paid"}</th>
              <th className="px-4 py-2.5 text-right font-semibold">{isTr ? "Seç" : "Apply"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-800">
            {ranked.map((b, idx) => {
              const active = Math.abs(selectedRatePct - b.ratePct) < 0.01;
              return (
                <tr
                  key={b.id}
                  onClick={() => onSelectRate(b.ratePct)}
                  className={`cursor-pointer transition ${
                    active
                      ? "bg-emerald-50/70 dark:bg-emerald-950/30"
                      : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold text-white"
                        style={{ backgroundColor: b.color }}
                      >
                        {b.bank.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{b.bank}</span>
                        {idx === 0 ? (
                          <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                            {isTr ? "En Uygun" : "Lowest"}
                          </span>
                        ) : null}
                        <p className="text-[11px] text-slate-500">{b.product}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                    %{b.ratePct.toFixed(2).replace(".", ",")}
                  </td>
                  <td className="px-4 py-2.5 text-right font-extrabold text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(b.monthly, b.currency)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold">
                    {formatCurrency(b.total, b.currency, 0)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <span className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {active ? (isTr ? "Seçili" : "Active") : isTr ? "Uygula" : "Use"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex items-start gap-2 bg-slate-50 px-4 py-2.5 text-[11px] text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>{isTr ? bankRates.disclaimerTr : bankRates.disclaimerEn}</span>
      </div>
    </div>
  );
}
