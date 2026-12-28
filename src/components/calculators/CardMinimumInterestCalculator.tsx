"use client";

import { useMemo, useState } from "react";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import { calculateCardMinimumInterest } from "@/lib/calculators";
import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";

export function CardMinimumInterestCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [statementBalance, setStatementBalance] = useState<number>(60000);
  const [cardLimit, setCardLimit] = useState<number>(150000);
  const [amountPaid, setAmountPaid] = useState<number>(18000);
  const [contractualRate, setContractualRate] = useState<number>(4.25);
  const [defaultRate, setDefaultRate] = useState<number>(4.55);

  const res = useMemo(
    () =>
      calculateCardMinimumInterest({
        statementBalance,
        cardLimit,
        amountPaid,
        contractualRatePct: contractualRate,
        defaultRatePct: defaultRate,
      }),
    [statementBalance, cardLimit, amountPaid, contractualRate, defaultRate]
  );

  const handlePayMinimum = () => {
    const ratio = cardLimit <= 100000 ? 0.2 : cardLimit <= 200000 ? 0.3 : 0.4;
    setAmountPaid(Math.round(statementBalance * ratio));
  };

  const handleReset = () => {
    setStatementBalance(60000);
    setCardLimit(150000);
    setAmountPaid(18000);
    setContractualRate(4.25);
    setDefaultRate(4.55);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePayMinimum}
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
        >
          {isTr
            ? `Sadece Asgari Tutarı Öde (${formatCurrency(res.minPaymentAmount, "TRY")})`
            : `Set Paid = Minimum (${formatCurrency(res.minPaymentAmount, "TRY")})`}
        </button>
        <CalcActionBar locale={locale} onReset={handleReset} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <NumberField
            label={isTr ? "Ekstre Dönem Borcu (TL)" : "Statement Balance (TRY)"}
            value={statementBalance}
            onChange={setStatementBalance}
            min={1000}
            max={1000000}
            step={1000}
            prefix="₺"
            slider
            locale={locale}
          />
          <NumberField
            label={isTr ? "Kredi Kartı Limiti (TL)" : "Credit Card Limit (TRY)"}
            value={cardLimit}
            onChange={setCardLimit}
            min={5000}
            max={1500000}
            step={5000}
            prefix="₺"
            hint={isTr ? "≤100B: %20 | 100-200B: %30 | >200B: %40" : "≤100K: 20% | 100-200K: 30% | >200K: 40%"}
            locale={locale}
          />
          <NumberField
            label={isTr ? "Bu Ay Ödenecek Tutar (TL)" : "Amount Paid This Month (TRY)"}
            value={amountPaid}
            onChange={setAmountPaid}
            min={0}
            max={statementBalance}
            step={1000}
            prefix="₺"
            slider
            locale={locale}
          />
          <div className="grid grid-cols-2 gap-3">
            <NumberField
              label={isTr ? "Aylık Akdi Faiz (%)" : "Monthly Contractual Rate (%)"}
              value={contractualRate}
              onChange={setContractualRate}
              min={0}
              max={15}
              step={0.05}
              suffix="%"
              locale={locale}
            />
            <NumberField
              label={isTr ? "Aylık Gecikme Faizi (%)" : "Monthly Default Rate (%)"}
              value={defaultRate}
              onChange={setDefaultRate}
              min={0}
              max={15}
              step={0.05}
              suffix="%"
              locale={locale}
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard
              label={isTr ? `Asgari Ödeme Tutarı (%${res.minPaymentRatioPct})` : `Minimum Payment (${res.minPaymentRatioPct}%)`}
              value={formatCurrency(res.minPaymentAmount, "TRY")}
              sublabel={
                res.unpaidMinShortfall > 0
                  ? isTr
                    ? `Eksik asgari: ${formatCurrency(res.unpaidMinShortfall, "TRY")} (gecikme faizi işler)`
                    : `Shortfall: ${formatCurrency(res.unpaidMinShortfall, "TRY")} (default rate applies)`
                  : isTr
                    ? "Asgari ödeme karşılandı"
                    : "Minimum payment met"
              }
              highlight
            />
            <StatCard
              label={isTr ? "Gelecek Ay Faiz + KKDF + BSMV" : "Next Month Interest + Taxes"}
              value={formatCurrency(res.totalInterestAndTax, "TRY")}
              sublabel={
                isTr
                  ? `Efektif aylık maliyet: ${formatPercent(res.effectiveMonthlyRatePct, locale, 2)}`
                  : `Effective monthly rate: ${formatPercent(res.effectiveMonthlyRatePct, locale, 2)}`
              }
            />
            <StatCard
              label={isTr ? "Vergi Yükü (%15 KKDF + %15 BSMV)" : "Tax Burden (15% KKDF + 15% BSMV)"}
              value={formatCurrency(res.kkdfAmount + res.bsmvAmount, "TRY")}
              sublabel={
                isTr
                  ? `Ana faiz: ${formatCurrency(res.baseInterest, "TRY")}`
                  : `Base interest: ${formatCurrency(res.baseInterest, "TRY")}`
              }
            />
            <StatCard
              label={isTr ? "3 Ay Sadece Asgari Ödenirse Faiz" : "3-Month Minimum-Only Interest"}
              value={formatCurrency(res.threeMonthMinOnlyInterest, "TRY")}
              sublabel={
                isTr
                  ? `Yeni harcama olmadan kalan borç: ${formatCurrency(res.nextStatementWithoutNewSpend, "TRY")}`
                  : `Next statement balance: ${formatCurrency(res.nextStatementWithoutNewSpend, "TRY")}`
              }
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
            {isTr ? (
              <p>
                <strong>2027 BDDK &amp; TCMB Notu:</strong> Kredi kartı faizine ek olarak %15 KKDF ve %15 BSMV kesildiği için
                aylık %4,25 akdi faizin gerçek maliyeti <strong>%5,525</strong>&apos;e ulaşır. Borcunuzu kapatmakta
                zorlanıyorsanız BDDK&apos;nın 48 ay (%2,94 referans faizli) yapılandırma seçeneğini Borç Yapılandırma
                aracımızda karşılaştırabilirsiniz.
              </p>
            ) : (
              <p>
                <strong>2027 BDDK &amp; CBRT Note:</strong> Because Turkey charges 15% KKDF and 15% BSMV on top of credit card
                interest, a 4.25% monthly rate becomes an effective <strong>5.525%</strong> monthly cost. Compare with the
                48-month BDDK restructuring option in our Debt Restructuring calculator.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
