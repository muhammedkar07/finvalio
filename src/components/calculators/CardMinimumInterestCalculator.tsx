"use client";

import { useMemo, useState } from "react";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import { calculateCardMinimumInterest, getTcmb2027CardRates } from "@/lib/calculators";
import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";

export function CardMinimumInterestCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [statementBalance, setStatementBalance] = useState<number>(60000);
  const [cardLimit, setCardLimit] = useState<number>(150000);
  const [amountPaid, setAmountPaid] = useState<number>(18000);
  const [autoTcmbTier, setAutoTcmbTier] = useState<boolean>(true);
  const [contractualRate, setContractualRate] = useState<number>(3.58);
  const [defaultRate, setDefaultRate] = useState<number>(3.88);

  const activeTcmbTier = getTcmb2027CardRates(statementBalance);
  const activeContractual = autoTcmbTier ? activeTcmbTier.contractualRatePct : contractualRate;
  const activeDefault = autoTcmbTier ? activeTcmbTier.defaultRatePct : defaultRate;

  const res = useMemo(
    () =>
      calculateCardMinimumInterest({
        statementBalance,
        cardLimit,
        amountPaid,
        contractualRatePct: activeContractual,
        defaultRatePct: activeDefault,
      }),
    [statementBalance, cardLimit, amountPaid, activeContractual, activeDefault]
  );

  const handlePayMinimum = () => {
    const ratio = cardLimit <= 100000 ? 0.2 : cardLimit <= 200000 ? 0.3 : 0.4;
    setAmountPaid(Math.round(statementBalance * ratio));
  };

  const handleStatementChange = (nextBalance: number) => {
    setStatementBalance(nextBalance);
    if (autoTcmbTier) {
      const tier = getTcmb2027CardRates(nextBalance);
      setContractualRate(tier.contractualRatePct);
      setDefaultRate(tier.defaultRatePct);
    }
  };

  const handleReset = () => {
    setStatementBalance(60000);
    setCardLimit(150000);
    setAmountPaid(18000);
    setAutoTcmbTier(true);
    setContractualRate(3.58);
    setDefaultRate(3.88);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePayMinimum}
            className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
          >
            {isTr
              ? `Sadece Asgari Tutarı Öde (${formatCurrency(res.minPaymentAmount, "TRY")})`
              : `Set Paid = Minimum (${formatCurrency(res.minPaymentAmount, "TRY")})`}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !autoTcmbTier;
              setAutoTcmbTier(next);
              if (next) {
                const tier = getTcmb2027CardRates(statementBalance);
                setContractualRate(tier.contractualRatePct);
                setDefaultRate(tier.defaultRatePct);
              }
            }}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              autoTcmbTier
                ? "border-sky-400 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200"
                : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {isTr
              ? `TCMB 2027 Kademeli Oran: ${autoTcmbTier ? "Açık" : "Manuel"}`
              : `2027 CBRT Tier Auto-Rate: ${autoTcmbTier ? "On" : "Manual"}`}
          </button>
        </div>
        <CalcActionBar locale={locale} onReset={handleReset} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <NumberField
            label={isTr ? "Ekstre Dönem Borcu (TL)" : "Statement Balance (TRY)"}
            value={statementBalance}
            onChange={handleStatementChange}
            min={1000}
            max={1000000}
            step={1000}
            prefix="₺"
            hint={isTr ? activeTcmbTier.tierLabelTr : activeTcmbTier.tierLabelEn}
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
              value={activeContractual}
              onChange={(v) => {
                setAutoTcmbTier(false);
                setContractualRate(v);
              }}
              min={0}
              max={15}
              step={0.05}
              suffix="%"
              locale={locale}
            />
            <NumberField
              label={isTr ? "Aylık Gecikme Faizi (%)" : "Monthly Default Rate (%)"}
              value={activeDefault}
              onChange={(v) => {
                setAutoTcmbTier(false);
                setDefaultRate(v);
              }}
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
                <strong>1 Ocak 2027 TCMB Kademeleri:</strong> Dönem borcuna göre azami akdi faiz 40.000 TL altında{" "}
                <strong>%3,08</strong>, 40.001–200.000 TL arasında <strong>%3,58</strong>, 200.000 TL üzerinde{" "}
                <strong>%4,08</strong> olarak uygulanır (gecikme +%0,30). Faize ek %15 KKDF ve %15 BSMV bindiği için
                %3,58 akdi faizin efektif aylık maliyeti <strong>%4,654</strong> olur; 48 ay (%2,94) yapılandırma için
                Borç Yapılandırma aracını inceleyebilirsiniz.
              </p>
            ) : (
              <p>
                <strong>Jan 1, 2027 CBRT Tiers:</strong> Monthly contractual caps depend on statement balance:
                <strong>3.08%</strong> (≤40K TRY), <strong>3.58%</strong> (40K–200K TRY), and <strong>4.08%</strong>{" "}
                (&gt;200K TRY), with +0.30% default surcharge. Adding 15% KKDF + 15% BSMV lifts a 3.58% nominal rate to{" "}
                <strong>4.654%</strong> effective monthly cost.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
