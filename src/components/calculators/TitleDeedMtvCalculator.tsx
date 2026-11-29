"use client";

import { useMemo, useState } from "react";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import rates from "@/data/rates.json";
import {
  calculateTrMtv,
  calculateTrTitleDeed,
  calculateUsClosingCosts,
  type MtvAgeBracket,
  type MtvEngineBracket,
} from "@/lib/calculators";
import { formatCurrency, type Locale } from "@/lib/i18n";

const ENGINE_OPTIONS: { value: MtvEngineBracket; labelTr: string; labelEn: string }[] = [
  { value: "0-1300", labelTr: "1300 cc ve aşağısı", labelEn: "Up to 1,300 cc" },
  { value: "1301-1600", labelTr: "1301 – 1600 cc", labelEn: "1,301 – 1,600 cc" },
  { value: "1601-1800", labelTr: "1601 – 1800 cc", labelEn: "1,601 – 1,800 cc" },
  { value: "1801-2000", labelTr: "1801 – 2000 cc", labelEn: "1,801 – 2,000 cc" },
  { value: "2001-2500", labelTr: "2001 – 2500 cc", labelEn: "2,001 – 2,500 cc" },
  { value: "2501-3000", labelTr: "2501 – 3000 cc", labelEn: "2,501 – 3,000 cc" },
  { value: "3001+", labelTr: "3001 cc ve üzeri", labelEn: "3,001+ cc" },
];

const AGE_OPTIONS: { value: MtvAgeBracket; labelTr: string; labelEn: string }[] = [
  { value: "1-3", labelTr: "1 – 3 Yaş", labelEn: "1 – 3 Years" },
  { value: "4-6", labelTr: "4 – 6 Yaş", labelEn: "4 – 6 Years" },
  { value: "7-11", labelTr: "7 – 11 Yaş", labelEn: "7 – 11 Years" },
  { value: "12-15", labelTr: "12 – 15 Yaş", labelEn: "12 – 15 Years" },
  { value: "16+", labelTr: "16 Yaş ve Üzeri", labelEn: "16+ Years" },
];

export function TitleDeedMtvCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [tab, setTab] = useState<"tapu" | "mtv" | "us-closing">(isTr ? "tapu" : "us-closing");

  // TR Tapu Harcı
  const [salePrice, setSalePrice] = useState(4500000);
  const [revolvingFund, setRevolvingFund] = useState(11838);
  const [includeAgent, setIncludeAgent] = useState(true);
  const [appraisalAndDask, setAppraisalAndDask] = useState(18500);

  // TR MTV
  const [engineBracket, setEngineBracket] = useState<MtvEngineBracket>("1301-1600");
  const [ageBracket, setAgeBracket] = useState<MtvAgeBracket>("1-3");
  const [isElectric, setIsElectric] = useState(false);

  // US Closing Costs
  const [usPrice, setUsPrice] = useState(450000);
  const [usDownPct, setUsDownPct] = useState(20);
  const [usBuyerClosePct, setUsBuyerClosePct] = useState(3.2);
  const [usSellerAgentPct, setUsSellerAgentPct] = useState(5.5);
  const [usPropTaxPct, setUsPropTaxPct] = useState(1.1);

  const tapuRes = useMemo(
    () =>
      calculateTrTitleDeed({
        salePrice,
        buyerFeePct: 2,
        sellerFeePct: 2,
        revolvingFundFee: revolvingFund,
        agentCommissionPct: 2,
        includeAgent,
        appraisalAndDask,
      }),
    [salePrice, revolvingFund, includeAgent, appraisalAndDask]
  );

  const mtvRes = useMemo(
    () =>
      calculateTrMtv({
        engineBracket,
        ageBracket,
        isElectric,
        ydo2027Pct: rates.tr.ydo2027OfficialPct,
      }),
    [engineBracket, ageBracket, isElectric]
  );

  const usRes = useMemo(
    () =>
      calculateUsClosingCosts({
        homePrice: usPrice,
        downPaymentPct: usDownPct,
        buyerClosingPct: usBuyerClosePct,
        sellerAgentPct: usSellerAgentPct,
        sellerTransferAndTitlePct: 1.2,
        annualPropertyTaxPct: usPropTaxPct,
      }),
    [usPrice, usDownPct, usBuyerClosePct, usSellerAgentPct, usPropTaxPct]
  );

  const handleReset = () => {
    setSalePrice(4500000);
    setRevolvingFund(11838);
    setIncludeAgent(true);
    setAppraisalAndDask(18500);
    setEngineBracket("1301-1600");
    setAgeBracket("1-3");
    setIsElectric(false);
    setUsPrice(450000);
    setUsDownPct(20);
    setUsBuyerClosePct(3.2);
    setUsSellerAgentPct(5.5);
    setUsPropTaxPct(1.1);
  };

  const tabs = [
    { id: "tapu" as const, label: isTr ? "Tapu Harcı & Masraflar" : "TR Title Deed (Tapu)" },
    { id: "mtv" as const, label: isTr ? "2026–2027 MTV Hesaplama" : "TR 2026–2027 MTV Tax" },
    { id: "us-closing" as const, label: isTr ? "ABD Konut Kapanış Maliyeti" : "US Home Closing Costs" },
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

      {tab === "tapu" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Tapuda Beyan Edilen Satış Bedeli (TL)" : "Declared Property Sale Price (TRY)"}
              value={salePrice}
              onChange={setSalePrice}
              min={500000}
              max={50000000}
              step={100000}
              prefix="₺"
              slider
            />
            <NumberField
              label={isTr ? "2026 Tapu Döner Sermaye Bedeli (TL)" : "2026 Land Registry Fee (TRY)"}
              value={revolvingFund}
              onChange={setRevolvingFund}
              min={0}
              max={50000}
              step={500}
              prefix="₺"
              hint={isTr ? "Bölge katsayısına göre değişir" : "Varies by regional multiplier"}
            />
            <NumberField
              label={isTr ? "Ekspertiz, DASK & İpotek Tahmini (TL)" : "Appraisal & DASK Insurance (TRY)"}
              value={appraisalAndDask}
              onChange={setAppraisalAndDask}
              min={0}
              max={100000}
              step={1000}
              prefix="₺"
            />
            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={includeAgent}
                onChange={(e) => setIncludeAgent(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              {isTr
                ? "Emlakçı Komisyonu Dahil Et (%2 + %20 KDV = %2,40)"
                : "Include Real Estate Agent Fee (2% + 20% VAT = 2.4%)"}
            </label>
          </div>

          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? "Toplam Tapu Harcı (%4)" : "Total Title Deed Fee (4%)"}
              value={formatCurrency(tapuRes.totalDeedFee, "TRY", 0)}
              sublabel={`${isTr ? "Alıcı %2" : "Buyer 2%"}: ${formatCurrency(tapuRes.buyerDeedFee, "TRY", 0)} • ${isTr ? "Satıcı %2" : "Seller 2%"}: ${formatCurrency(tapuRes.sellerDeedFee, "TRY", 0)}`}
            />
            <StatCard
              highlight
              label={isTr ? "Alıcının Toplam Nakit İhtiyacı" : "Buyer Total Cash Needed"}
              value={formatCurrency(tapuRes.buyerTotalCashNeeded, "TRY", 0)}
              sublabel={`${isTr ? "Alıcı Ek Masrafı" : "Buyer Closing Costs"}: +${formatCurrency(tapuRes.buyerTotalCost, "TRY", 0)}`}
            />
            <StatCard
              label={isTr ? "Satıcının Eline Geçecek Net Tutar" : "Seller Net Proceeds"}
              value={formatCurrency(tapuRes.sellerNetProceeds, "TRY", 0)}
              sublabel={`${isTr ? "Satıcı Kesintileri" : "Seller Costs"}: -${formatCurrency(tapuRes.sellerTotalCost, "TRY", 0)}`}
            />
            <StatCard
              label={isTr ? "Emlakçı Hizmet Bedeli (KDV Dahil)" : "Agent Fee per Side (Incl. VAT)"}
              value={formatCurrency(tapuRes.buyerAgentWithVat, "TRY", 0)}
              sublabel={includeAgent ? (isTr ? "Taraf başına %2,40" : "2.40% per party") : isTr ? "Dahil edilmedi" : "Excluded"}
            />
          </div>
        </div>
      ) : tab === "mtv" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isTr ? "Motor Silindir Hacmi (cc)" : "Engine Displacement (cc)"}
              </label>
              <select
                value={engineBracket}
                onChange={(e) => setEngineBracket(e.target.value as MtvEngineBracket)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {ENGINE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {isTr ? o.labelTr : o.labelEn}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isTr ? "Araç Yaşı" : "Vehicle Age"}
              </label>
              <select
                value={ageBracket}
                onChange={(e) => setAgeBracket(e.target.value as MtvAgeBracket)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                {AGE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {isTr ? o.labelTr : o.labelEn}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={isElectric}
                onChange={(e) => setIsElectric(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              {isTr
                ? "Sadece Elektrikli Araç (EV — %25 MTV Tarifesi)"
                : "100% Electric Vehicle (EV — 25% Statutory MTV Rate)"}
            </label>
          </div>

          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? `2027 Yıllık MTV (%${mtvRes.ydoPct} YDO)` : `2027 Annual MTV (+${mtvRes.ydoPct}%)`}
              value={formatCurrency(mtvRes.annual2027, "TRY", 0)}
              sublabel={`${isTr ? "Ocak & Temmuz Taksit" : "2 Installments"}: ${formatCurrency(mtvRes.installment2027, "TRY", 0)}`}
            />
            <StatCard
              label={isTr ? "2026 Yıllık MTV Tutarı" : "2026 Annual MTV"}
              value={formatCurrency(mtvRes.annual2026, "TRY", 0)}
              sublabel={`${isTr ? "2026 Taksit Başına" : "Per Installment"}: ${formatCurrency(mtvRes.installment2026, "TRY", 0)}`}
            />
            <StatCard
              label={isTr ? "2027 Yıllık Vergi Artışı" : "2027 Annual Increase"}
              value={`+${formatCurrency(mtvRes.increase2027, "TRY", 0)}`}
              sublabel={isTr ? "Resmî Gazete %27,83 YDO" : "Official 27.83% Revaluation"}
            />
            <StatCard
              label={isTr ? "Ödeme Ayları" : "Payment Deadlines"}
              value={isTr ? "Ocak & Temmuz" : "January & July"}
              sublabel={isTr ? "GİB İnteraktif Vergi Dairesi" : "Paid in 2 equal installments"}
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <NumberField
              label={isTr ? "Konut Satış Fiyatı ($)" : "Home Purchase Price ($)"}
              value={usPrice}
              onChange={setUsPrice}
              min={100000}
              max={3000000}
              step={10000}
              prefix="$"
              slider
            />
            <NumberField
              label={isTr ? "Peşinat Oranı (%)" : "Down Payment (%)"}
              value={usDownPct}
              onChange={setUsDownPct}
              min={3}
              max={50}
              step={1}
              suffix="%"
              slider
            />
            <NumberField
              label={isTr ? "Alıcı Kapanış Masrafı (%)" : "Buyer Closing Costs (%)"}
              value={usBuyerClosePct}
              onChange={setUsBuyerClosePct}
              min={1}
              max={6}
              step={0.1}
              suffix="%"
              hint={isTr ? "ABD ortalaması %2,5–%4" : "Typical US range: 2.5%–4%"}
            />
            <NumberField
              label={isTr ? "Satıcı Emlak Komisyonu (%)" : "Seller Agent Commission (%)"}
              value={usSellerAgentPct}
              onChange={setUsSellerAgentPct}
              min={0}
              max={7}
              step={0.25}
              suffix="%"
            />
            <NumberField
              label={isTr ? "Yıllık Emlak Vergisi Oranı (%)" : "Annual Property Tax Rate (%)"}
              value={usPropTaxPct}
              onChange={setUsPropTaxPct}
              min={0.2}
              max={3.0}
              step={0.05}
              suffix="%"
            />
          </div>

          <div className="grid gap-3 self-start sm:grid-cols-2 lg:col-span-7">
            <StatCard
              highlight
              label={isTr ? "Alıcı Toplam Kapanış Nakdi" : "Total Cash to Close (Buyer)"}
              value={formatCurrency(usRes.totalCashToClose, "USD", 0)}
              sublabel={`Down: ${formatCurrency(usRes.downPayment, "USD", 0)} + Fees: ${formatCurrency(usRes.buyerClosingCosts, "USD", 0)}`}
            />
            <StatCard
              highlight
              label={isTr ? "Satıcı Net Satış Geliri" : "Seller Net Proceeds"}
              value={formatCurrency(usRes.sellerNetProceeds, "USD", 0)}
              sublabel={`Costs: -${formatCurrency(usRes.sellerTotalCosts, "USD", 0)}`}
            />
            <StatCard
              label={isTr ? "Kredi Tutarı (Mortgage)" : "Estimated Mortgage Principal"}
              value={formatCurrency(usRes.loanAmount, "USD", 0)}
            />
            <StatCard
              label={isTr ? "Tahmini Emlak Vergisi" : "Estimated Property Tax"}
              value={`${formatCurrency(usRes.estimatedAnnualPropertyTax, "USD", 0)}/yr`}
              sublabel={`${formatCurrency(usRes.estimatedMonthlyPropertyTax, "USD", 0)}/mo escrow`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
