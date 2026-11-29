import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  CalcHeaderActions,
  ComparisonBars,
  FinSliderField,
  MetricCard,
  PillPresets,
  SegmentedTabs,
} from "@/components/UiPrimitives";
import { useApp } from "@/context/AppContext";
import {
  calculateDebtPayoff,
  calculateEcommerceProfit,
  calculateFreelanceRate,
  calculateInflation,
  calculateRentIncrease,
  calculateRentVsBuy,
  calculateTrAnnualLeave,
  calculateTrBes,
  calculateTrMtv,
  calculateTrOvertime,
  calculateTrTitleDeed,
  calculateUs401k,
  calculateUsClosingCosts,
  calculateUsOvertime,
  calculateVat,
  type MtvAgeBracket,
  type MtvEngineBracket,
} from "@/engine/calculators";
import { formatCurrency, formatPercent, type Locale } from "@/engine/i18n";

interface CalcProps {
  locale: Locale;
}

export function RentBuyMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { rates, favorites, toggleFavorite, saveCalculation } = useApp();
  const [tab, setTab] = useState<"rent-inc" | "rent-buy">(isTr ? "rent-inc" : "rent-buy");

  const [rent, setRent] = useState(25000);
  const [incPct, setIncPct] = useState(rates.tr.legalRentIncreaseCapPct);

  const [homePrice, setHomePrice] = useState(isTr ? 5500000 : 420000);
  const [monthlyRent, setMonthlyRent] = useState(isTr ? 28000 : 2200);
  const [downPct, setDownPct] = useState(20);
  const [horizon, setHorizon] = useState(10);
  const cur = isTr ? "TRY" : "USD";

  const rentInc = useMemo(() => calculateRentIncrease({ currentMonthlyRent: rent, increaseRatePct: incPct }), [rent, incPct]);
  const rvb = useMemo(
    () =>
      calculateRentVsBuy({
        homePrice,
        downPaymentPct: downPct,
        mortgageAnnualRatePct: isTr ? 34 : 6.5,
        loanYears: isTr ? 10 : 30,
        monthlyRent,
        annualRentGrowthPct: isTr ? 25 : 3.5,
        homeAppreciationPct: isTr ? 26 : 3.5,
        investmentReturnPct: isTr ? 32 : 7.5,
        annualOwnershipCostPct: 1.2,
        horizonYears: horizon,
      }),
    [homePrice, downPct, isTr, monthlyRent, horizon]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("rent-buy")}
        onToggleFavorite={() => toggleFavorite("rent-buy")}
        onReset={() => {
          setRent(25000);
          setIncPct(rates.tr.legalRentIncreaseCapPct);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "rent-buy",
            title: tab === "rent-inc" ? "Yasal Kira Artışı" : "Ev Al vs. Kirala",
            primaryLabel: tab === "rent-inc" ? "Yeni Aylık Kira" : `${horizon} Yıl Kazananı`,
            primaryValue:
              tab === "rent-inc"
                ? formatCurrency(rentInc.newMonthlyRent, "TRY")
                : rvb.winner === "buy"
                  ? isTr ? "Satın Alma" : "Buying"
                  : isTr ? "Kiralama" : "Renting",
            details: tab === "rent-inc" ? `%${incPct} TÜFE` : `${formatCurrency(homePrice, cur, 0)}`,
            locale,
          })
        }
        shareText={tab === "rent-inc" ? `Yeni Kira (%${incPct} TÜFE): ${formatCurrency(rentInc.newMonthlyRent, "TRY")}` : `Ev Al vs Kirala (${horizon} yıl): ${rvb.winner}`}
      />

      <SegmentedTabs active={tab} onChange={setTab} tabs={[{ id: "rent-inc", label: isTr ? "Yasal Kira Artışı (TÜFE)" : "TR Rent Increase" }, { id: "rent-buy", label: isTr ? "Ev Al vs. Kirala" : "Rent vs. Buy" }]} />

      {tab === "rent-inc" ? (
        <>
          <FinSliderField label={isTr ? "Mevcut Aylık Kira (TL)" : "Current Monthly Rent"} value={rent} onChange={setRent} min={5000} max={150000} step={500} prefix="₺" />
          <FinSliderField label={isTr ? "12 Aylık TÜFE Oranı (%)" : "Legal CPI Cap (%)"} value={incPct} onChange={setIncPct} min={5} max={75} step={0.01} suffix="%" hint={`${rates.tr.legalRentIncreaseMonth}: %${rates.tr.legalRentIncreaseCapPct}`} />
          <MetricCard highlight label={isTr ? "Yeni Aylık Kira Tutarı" : "New Monthly Rent"} value={formatCurrency(rentInc.newMonthlyRent, "TRY")} sublabel={`+${formatCurrency(rentInc.monthlyIncrease, "TRY")}/ay artış`} />
          <MetricCard label={isTr ? "Yeni Yıllık Toplam Kira" : "Annual Total Rent"} value={formatCurrency(rentInc.newAnnualRent, "TRY", 0)} />
        </>
      ) : (
        <>
          <FinSliderField label={isTr ? "Konut Fiyatı" : "Home Price"} value={homePrice} onChange={setHomePrice} min={isTr ? 1500000 : 150000} max={isTr ? 25000000 : 2000000} step={isTr ? 100000 : 10000} prefix={cur === "TRY" ? "₺" : "$"} />
          <FinSliderField label={isTr ? "Aylık Kira" : "Monthly Rent"} value={monthlyRent} onChange={setMonthlyRent} min={isTr ? 10000 : 800} max={isTr ? 150000 : 8000} step={isTr ? 1000 : 100} prefix={cur === "TRY" ? "₺" : "$"} />
          <FinSliderField label={isTr ? "Peşinat (%)" : "Down Payment (%)"} value={downPct} onChange={setDownPct} min={10} max={60} step={5} suffix="%" />
          <FinSliderField label={isTr ? "Karşılaştırma Süresi (Yıl)" : "Horizon (Years)"} value={horizon} onChange={setHorizon} min={3} max={25} step={1} suffix={isTr ? "yıl" : "yr"} />
          <MetricCard highlight label={`${horizon} ${isTr ? "Yıl Sonunda Daha Avantajlı" : "Year Winner"}`} value={rvb.winner === "buy" ? (isTr ? "Ev Satın Almak" : "Buying Wins") : (isTr ? "Kiralayıp Yatırmak" : "Rent & Invest Wins")} sublabel={`${isTr ? "Net Servet Farkı" : "Net Worth Advantage"}: ${formatCurrency(rvb.advantageAmount, cur, 0)}`} />
        </>
      )}
    </View>
  );
}

export function InflationVatMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [tab, setTab] = useState<"vat" | "inflation" | "freelance">(isTr ? "vat" : "inflation");

  const [vatAmt, setVatAmt] = useState(100000);
  const [vatRate, setVatRate] = useState(20);
  const [tevkifat, setTevkifat] = useState(0);

  const [infAmt, setInfAmt] = useState(100000);
  const [infRate, setInfRate] = useState(isTr ? 30 : 3);
  const [infYears, setInfYears] = useState(5);

  const [flTarget, setFlTarget] = useState(isTr ? 900000 : 90000);
  const [flHours, setFlHours] = useState(30);

  const vat = useMemo(() => calculateVat({ amount: vatAmt, vatRatePct: vatRate, mode: "exclusive", tevkifatRatio: tevkifat }), [vatAmt, vatRate, tevkifat]);
  const inf = useMemo(() => calculateInflation({ amount: infAmt, annualInflationPct: infRate, years: infYears }), [infAmt, infRate, infYears]);
  const fl = useMemo(() => calculateFreelanceRate({ targetAnnualNet: flTarget, annualExpenses: isTr ? 120000 : 8000, effectiveTaxRatePct: 28, billableWeeksPerYear: 46, billableHoursPerWeek: flHours }), [flTarget, isTr, flHours]);

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("inflation-vat")}
        onToggleFavorite={() => toggleFavorite("inflation-vat")}
        onReset={() => {
          setVatAmt(100000);
          setVatRate(20);
          setTevkifat(0);
          setInfAmt(100000);
          setInfYears(5);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "inflation-vat",
            title: tab === "vat" ? "KDV & Tevkifat" : tab === "inflation" ? "Enflasyon Alım Gücü" : "Freelance Saatlik Ücret",
            primaryLabel: tab === "vat" ? "Fatura Ödenecek Toplam" : tab === "inflation" ? "Reel Alım Gücü" : "Saatlik Ücret",
            primaryValue:
              tab === "vat"
                ? formatCurrency(vat.invoicePayableTotal, "TRY")
                : tab === "inflation"
                  ? formatCurrency(inf.purchasingPowerOfCash, isTr ? "TRY" : "USD", 0)
                  : formatCurrency(fl.hourlyRate, isTr ? "TRY" : "USD"),
            details: tab === "vat" ? `KDV %${vatRate}` : `${infYears} yıl`,
            locale,
          })
        }
        shareText={tab === "vat" ? `KDV (%${vatRate}) Fatura Toplamı: ${formatCurrency(vat.invoicePayableTotal, "TRY")}` : `Enflasyon Sonrası Alım Gücü: ${formatCurrency(inf.purchasingPowerOfCash, isTr ? "TRY" : "USD", 0)}`}
      />

      <SegmentedTabs active={tab} onChange={setTab} tabs={[{ id: "vat", label: "KDV / VAT" }, { id: "inflation", label: isTr ? "Enflasyon" : "Inflation" }, { id: "freelance", label: "Freelance" }]} />

      {tab === "vat" ? (
        <>
          <PillPresets selectedValue={vatRate} onSelect={setVatRate} items={[{ label: "%1", value: 1 }, { label: "%10", value: 10 }, { label: "%20", value: 20 }]} />
          <PillPresets selectedValue={tevkifat} onSelect={setTevkifat} items={[{ label: "Tevkifatsız", value: 0 }, { label: "5/10", value: 0.5 }, { label: "7/10", value: 0.7 }, { label: "9/10", value: 0.9 }]} />
          <FinSliderField label={isTr ? "KDV Hariç Tutar (Matrah)" : "Net Amount (Excl. VAT)"} value={vatAmt} onChange={setVatAmt} min={1000} max={2000000} step={1000} prefix="₺" />
          <MetricCard highlight label={isTr ? "Alıcıya Kesilecek Fatura Toplamı" : "Invoice Payable Total"} value={formatCurrency(vat.invoicePayableTotal, "TRY")} sublabel={`KDV: ${formatCurrency(vat.totalVat, "TRY")} • Tevkif: ${formatCurrency(vat.withheldVat, "TRY")}`} />
        </>
      ) : tab === "inflation" ? (
        <>
          <FinSliderField label={isTr ? "Bugünkü Nakit Tutar" : "Cash Amount Today"} value={infAmt} onChange={setInfAmt} min={1000} max={5000000} step={5000} prefix={isTr ? "₺" : "$"} />
          <FinSliderField label={isTr ? "Yıllık Enflasyon (%)" : "Annual Inflation (%)"} value={infRate} onChange={setInfRate} min={1} max={80} step={0.5} suffix="%" />
          <FinSliderField label={isTr ? "Süre (Yıl)" : "Years"} value={infYears} onChange={setInfYears} min={1} max={30} step={1} suffix={isTr ? "yıl" : "yr"} />
          <MetricCard highlight label={`${infYears} ${isTr ? "Yıl Sonraki Gerçek Alım Gücü" : "Yr Purchasing Power"}`} value={formatCurrency(inf.purchasingPowerOfCash, isTr ? "TRY" : "USD", 0)} sublabel={`${isTr ? "Aynı güç için gereken" : "Needed to match"}: ${formatCurrency(inf.equivalentFutureCost, isTr ? "TRY" : "USD", 0)}`} />
        </>
      ) : (
        <>
          <FinSliderField label={isTr ? "Hedef Yıllık Net Gelir" : "Target Annual Net"} value={flTarget} onChange={setFlTarget} min={isTr ? 300000 : 30000} max={isTr ? 5000000 : 350000} step={isTr ? 25000 : 5000} prefix={isTr ? "₺" : "$"} />
          <FinSliderField label={isTr ? "Haftalık Faturalanabilir Saat" : "Billable Hours / Week"} value={flHours} onChange={setFlHours} min={10} max={50} step={1} suffix="sa" />
          <MetricCard highlight label={isTr ? "Önerilen Saatlik Ücret" : "Required Hourly Rate"} value={`${formatCurrency(fl.hourlyRate, isTr ? "TRY" : "USD")}/sa`} sublabel={`${isTr ? "Günlük (8 sa)" : "Daily"}: ${formatCurrency(fl.dailyRate, isTr ? "TRY" : "USD", 0)}`} />
        </>
      )}
    </View>
  );
}

export function DebtMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [bal1, setBal1] = useState(isTr ? 85000 : 8500);
  const [apr1, setApr1] = useState(isTr ? 54 : 24.99);
  const [bal2, setBal2] = useState(isTr ? 40000 : 3200);
  const [extra, setExtra] = useState(isTr ? 5000 : 300);
  const cur = isTr ? "TRY" : "USD";

  const res = useMemo(
    () =>
      calculateDebtPayoff(
        [
          { id: "1", name: "Card 1", balance: bal1, annualRatePct: apr1, minPayment: Math.max(100, bal1 * 0.04) },
          { id: "2", name: "Card 2", balance: bal2, annualRatePct: Math.max(10, apr1 - 8), minPayment: Math.max(50, bal2 * 0.04) },
        ],
        extra
      ),
    [bal1, apr1, bal2, extra]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("debt")}
        onToggleFavorite={() => toggleFavorite("debt")}
        onReset={() => {
          setBal1(isTr ? 85000 : 8500);
          setBal2(isTr ? 40000 : 3200);
          setExtra(isTr ? 5000 : 300);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "debt",
            title: isTr ? "Borç Kapatma Planı" : "Debt Payoff Plan",
            primaryLabel: isTr ? "Çığ (Avalanche) Süresi" : "Avalanche Payoff",
            primaryValue: `${res.avalanche.monthsToPayoff} ${isTr ? "Ay" : "Mo"}`,
            details: `${isTr ? "Faiz Tasarrufu" : "Interest Saved"}: ${formatCurrency(res.interestSavedVsMin, cur, 0)}`,
            locale,
          })
        }
        shareText={`Borç Kapatma (Çığ): ${res.avalanche.monthsToPayoff} ay • Tasarruf: ${formatCurrency(res.interestSavedVsMin, cur, 0)}`}
      />

      <FinSliderField label={isTr ? "1. Kart / KMH Borcu" : "High-APR Card Balance"} value={bal1} onChange={setBal1} min={1000} max={isTr ? 500000 : 50000} step={isTr ? 2500 : 500} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Yıllık Faiz Oranı (%)" : "Annual APR (%)"} value={apr1} onChange={setApr1} min={10} max={90} step={1} suffix="%" />
      <FinSliderField label={isTr ? "2. Kart Borcu" : "Second Debt Balance"} value={bal2} onChange={setBal2} min={0} max={isTr ? 300000 : 30000} step={isTr ? 2500 : 500} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Aylık Ekstra Ödeme Bütçesi" : "Extra Monthly Budget"} value={extra} onChange={setExtra} min={0} max={isTr ? 50000 : 3000} step={isTr ? 500 : 50} prefix={cur === "TRY" ? "₺" : "$"} />

      <MetricCard highlight label={isTr ? "Çığ (Avalanche) ile Borçsuz Kalma" : "Debt-Free in (Avalanche)"} value={`${res.avalanche.monthsToPayoff} ${isTr ? "Ay" : "Months"}`} sublabel={`${isTr ? "Sadece asgariye göre tasarruf" : "Saved vs Min-Only"}: ${formatCurrency(res.interestSavedVsMin, cur, 0)}`} />
      <ComparisonBars
        items={[
          { label: isTr ? "Çığ (Avalanche) Toplam Faiz" : "Avalanche Interest", value: res.avalanche.totalInterest, formatted: formatCurrency(res.avalanche.totalInterest, cur, 0), color: "#10B981" },
          { label: isTr ? "Kartopu (Snowball) Faiz" : "Snowball Interest", value: res.snowball.totalInterest, formatted: formatCurrency(res.snowball.totalInterest, cur, 0), color: "#0284C7" },
          { label: isTr ? "Sadece Asgari Ödeme Faizi" : "Minimum-Only Interest", value: res.minimumOnly.totalInterest, formatted: formatCurrency(res.minimumOnly.totalInterest, cur, 0), color: "#EF4444" },
        ]}
      />
    </View>
  );
}

export function EcommerceMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [price, setPrice] = useState(isTr ? 650 : 49);
  const [cost, setCost] = useState(isTr ? 210 : 12);
  const [comm, setComm] = useState(isTr ? 21 : 15);
  const [ship, setShip] = useState(isTr ? 78 : 6);
  const [ads, setAds] = useState(isTr ? 45 : 7);
  const cur = isTr ? "TRY" : "USD";

  const res = useMemo(
    () =>
      calculateEcommerceProfit({
        salePrice: price,
        productCost: cost,
        commissionPct: comm,
        paymentFeePct: isTr ? 0 : 2.9,
        fixedOrderFee: isTr ? 10.99 : 0.3,
        shippingCost: ship,
        adCostPerOrder: ads,
        vatRatePct: isTr ? 20 : 0,
        vatIncludedInPrice: true,
        returnRatePct: 6,
      }),
    [price, cost, comm, isTr, ship, ads]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("ecommerce")}
        onToggleFavorite={() => toggleFavorite("ecommerce")}
        onReset={() => {
          setPrice(isTr ? 650 : 49);
          setCost(isTr ? 210 : 12);
          setComm(isTr ? 21 : 15);
          setShip(isTr ? 78 : 6);
          setAds(isTr ? 45 : 7);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "ecommerce",
            title: isTr ? "Pazaryeri Birim Kâr" : "E-Commerce Profit",
            primaryLabel: isTr ? "Sipariş Başı Net Kâr" : "Net Profit / Order",
            primaryValue: formatCurrency(res.netProfit, cur),
            details: `Marj %${res.profitMarginPct.toFixed(1)} • ROAS ${res.breakevenRoas.toFixed(2)}x`,
            locale,
          })
        }
        shareText={`E-Ticaret Net Kâr: ${formatCurrency(res.netProfit, cur)} (Marj %${res.profitMarginPct.toFixed(1)}, Başabaş ROAS ${res.breakevenRoas.toFixed(2)}x)`}
      />

      <FinSliderField label={isTr ? "Satış Fiyatı (KDV Dahil)" : "Sale Price"} value={price} onChange={setPrice} min={10} max={isTr ? 10000 : 500} step={isTr ? 10 : 1} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Ürün Alış Maliyeti" : "Product Cost (COGS)"} value={cost} onChange={setCost} min={1} max={isTr ? 5000 : 250} step={isTr ? 10 : 1} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Pazaryeri Komisyonu (%)" : "Marketplace Fee (%)"} value={comm} onChange={setComm} min={0} max={35} step={0.5} suffix="%" />
      <FinSliderField label={isTr ? "Kargo Maliyeti" : "Shipping / FBA"} value={ship} onChange={setShip} min={0} max={isTr ? 400 : 40} step={1} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Sipariş Başı Reklam (PPC)" : "Ad Cost per Order"} value={ads} onChange={setAds} min={0} max={isTr ? 500 : 60} step={1} prefix={cur === "TRY" ? "₺" : "$"} />

      <MetricCard highlight label={isTr ? "Sipariş Başı Gerçek Net Kâr" : "Net Profit per Order"} value={formatCurrency(res.netProfit, cur)} sublabel={`${isTr ? "Net Marj" : "Margin"}: ${formatPercent(res.profitMarginPct, locale, 1)} • ROI: ${formatPercent(res.roiPct, locale, 0)}`} />
      <View style={styles.row2}>
        <MetricCard half label={isTr ? "Başabaş ROAS" : "Breakeven ROAS"} value={`${res.breakevenRoas.toFixed(2)}×`} />
        <MetricCard half label={isTr ? "Komisyon + Ödenecek KDV" : "Fees + Tax"} value={formatCurrency(res.commissionAmount + res.payableVat, cur)} />
      </View>
    </View>
  );
}

export function RetirementMatchMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [mode, setMode] = useState<"bes" | "401k">(isTr ? "bes" : "401k");

  const [besMonthly, setBesMonthly] = useState(5000);
  const [besReturn, setBesReturn] = useState(32);
  const [besYears, setBesYears] = useState(12);

  const [usSal, setUsSal] = useState(95000);
  const [empPct, setEmpPct] = useState(10);
  const [years401k, setYears401k] = useState(25);

  const bes = useMemo(
    () => calculateTrBes({ monthlyContribution: besMonthly, initialBalance: 0, annualFundReturnPct: besReturn, years: besYears, reachesAge56: true }),
    [besMonthly, besReturn, besYears]
  );
  const k401 = useMemo(
    () => calculateUs401k({ annualSalary: usSal, currentBalance: 25000, employeeContributionPct: empPct, employerMatchPct: 100, employerMatchCapPct: 4, annualReturnPct: 8, years: years401k, annualSalaryGrowthPct: 3 }),
    [usSal, empPct, years401k]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("retirement-match")}
        onToggleFavorite={() => toggleFavorite("retirement-match")}
        onReset={() => {
          setBesMonthly(5000);
          setBesYears(12);
          setUsSal(95000);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "retirement-match",
            title: mode === "bes" ? "2026 BES %30 Devlet Katkısı" : "US 401(k) Match",
            primaryLabel: mode === "bes" ? `${besYears} Yıl BES Birikimi` : `${years401k} Yr 401(k)`,
            primaryValue: mode === "bes" ? formatCurrency(bes.totalEndingBalance, "TRY", 0) : formatCurrency(k401.endingBalance, "USD", 0),
            details: mode === "bes" ? `Aylık ${besMonthly} TL` : `$${usSal}/yr • ${empPct}%`,
            locale,
          })
        }
        shareText={mode === "bes" ? `BES ${besYears} Yıl Toplam Birikim: ${formatCurrency(bes.totalEndingBalance, "TRY", 0)}` : `401(k) ${years401k} Yr Balance: ${formatCurrency(k401.endingBalance, "USD", 0)}`}
      />

      <SegmentedTabs active={mode} onChange={setMode} tabs={[{ id: "bes", label: "🇹🇷 2026 BES (%30)" }, { id: "401k", label: "🇺🇸 US 401(k) Match" }]} />

      {mode === "bes" ? (
        <>
          <FinSliderField label={isTr ? "Aylık BES Katkı Payı (TL)" : "Monthly BES Contribution"} value={besMonthly} onChange={setBesMonthly} min={500} max={40000} step={500} prefix="₺" hint="2026 Maks. Devlet Katkısı: 118.908 TL/yıl" />
          <FinSliderField label={isTr ? "Yıllık Ortalama Fon Getirisi (%)" : "Annual Fund Return (%)"} value={besReturn} onChange={setBesReturn} min={10} max={60} step={1} suffix="%" />
          <FinSliderField label={isTr ? "Sistemde Kalış Süresi (Yıl)" : "Years in Plan"} value={besYears} onChange={setBesYears} min={3} max={30} step={1} suffix={isTr ? "yıl" : "yr"} />
          <MetricCard highlight label={isTr ? "Vade Sonu Toplam BES Birikimi" : "Projected BES Balance"} value={formatCurrency(bes.totalEndingBalance, "TRY", 0)} sublabel={`${isTr ? "Hak Ediş" : "Vesting"}: %${bes.vestingRatePct} • ${isTr ? "Yıllık Devlet Katkısı" : "Annual Match"}: ${formatCurrency(bes.effectiveAnnualStateMatch, "TRY", 0)}`} />
        </>
      ) : (
        <>
          <FinSliderField label={isTr ? "Yıllık Brüt Maaş ($)" : "Annual Salary ($)"} value={usSal} onChange={setUsSal} min={30000} max={350000} step={2500} prefix="$" />
          <FinSliderField label={isTr ? "Çalışan Katkı Oranı (%)" : "Employee Contribution (%)"} value={empPct} onChange={setEmpPct} min={1} max={25} step={1} suffix="%" />
          <FinSliderField label={isTr ? "Büyüme Süresi (Yıl)" : "Years to Grow"} value={years401k} onChange={setYears401k} min={5} max={40} step={1} suffix={isTr ? "yıl" : "yr"} />
          <MetricCard highlight label="Projected 401(k) Ending Balance" value={formatCurrency(k401.endingBalance, "USD", 0)} sublabel={`Year 1 Employer Match: ${formatCurrency(k401.firstYearEmployerMatch, "USD", 0)}`} />
        </>
      )}
    </View>
  );
}

export function TitleDeedMtvMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { rates, favorites, toggleFavorite, saveCalculation } = useApp();
  const [tab, setTab] = useState<"tapu" | "mtv" | "us">(isTr ? "tapu" : "us");

  const [salePrice, setSalePrice] = useState(4500000);
  const [includeAgent, setIncludeAgent] = useState(true);
  const [engine, setEngine] = useState<MtvEngineBracket>("1301-1600");
  const [age, setAge] = useState<MtvAgeBracket>("1-3");
  const [isEv, setIsEv] = useState(false);

  const [usPrice, setUsPrice] = useState(450000);
  const [usDown, setUsDown] = useState(20);

  const tapu = useMemo(
    () => calculateTrTitleDeed({ salePrice, buyerFeePct: 2, sellerFeePct: 2, revolvingFundFee: 11838, agentCommissionPct: 2, includeAgent, appraisalAndDask: 18500 }),
    [salePrice, includeAgent]
  );
  const mtv = useMemo(
    () => calculateTrMtv({ engineBracket: engine, ageBracket: age, isElectric: isEv, ydo2027Pct: rates.tr.ydo2027OfficialPct }),
    [engine, age, isEv, rates.tr.ydo2027OfficialPct]
  );
  const usClose = useMemo(
    () => calculateUsClosingCosts({ homePrice: usPrice, downPaymentPct: usDown, buyerClosingPct: 3.2, sellerAgentPct: 5.5, sellerTransferAndTitlePct: 1.2, annualPropertyTaxPct: 1.1 }),
    [usPrice, usDown]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("title-deed-mtv")}
        onToggleFavorite={() => toggleFavorite("title-deed-mtv")}
        onReset={() => {
          setSalePrice(4500000);
          setEngine("1301-1600");
          setAge("1-3");
          setIsEv(false);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "title-deed-mtv",
            title: tab === "tapu" ? "2026 Tapu Harcı" : tab === "mtv" ? "2026–2027 MTV" : "US Closing Costs",
            primaryLabel: tab === "tapu" ? "Toplam Tapu Harcı (%4)" : tab === "mtv" ? "2027 Yıllık MTV" : "Cash to Close",
            primaryValue:
              tab === "tapu"
                ? formatCurrency(tapu.totalDeedFee, "TRY", 0)
                : tab === "mtv"
                  ? formatCurrency(mtv.annual2027, "TRY", 0)
                  : formatCurrency(usClose.totalCashToClose, "USD", 0),
            details: tab === "mtv" ? `${engine} cc • ${age} yaş` : `${formatCurrency(salePrice, "TRY", 0)}`,
            locale,
          })
        }
        shareText={tab === "tapu" ? `Tapu Harcı (%4): ${formatCurrency(tapu.totalDeedFee, "TRY", 0)}` : `2027 Yıllık MTV: ${formatCurrency(mtv.annual2027, "TRY", 0)}`}
      />

      <SegmentedTabs active={tab} onChange={setTab} tabs={[{ id: "tapu", label: isTr ? "Tapu Harcı" : "TR Tapu" }, { id: "mtv", label: "2027 MTV" }, { id: "us", label: "US Closing" }]} />

      {tab === "tapu" ? (
        <>
          <FinSliderField label={isTr ? "Satış Bedeli (TL)" : "Property Sale Price"} value={salePrice} onChange={setSalePrice} min={500000} max={25000000} step={100000} prefix="₺" />
          <PillPresets
            selectedValue={includeAgent ? "yes" : "no"}
            onSelect={(v) => setIncludeAgent(v === "yes")}
            items={[
              { label: isTr ? "Emlakçılı (%2+KDV)" : "With Agent (2.4%)", value: "yes" },
              { label: isTr ? "Sahibinden (%0)" : "No Agent (0%)", value: "no" },
            ]}
          />
          <MetricCard highlight label={isTr ? "Toplam Tapu Harcı (%4)" : "Total Title Deed (4%)"} value={formatCurrency(tapu.totalDeedFee, "TRY", 0)} sublabel={`Alıcı %2: ${formatCurrency(tapu.buyerDeedFee, "TRY", 0)} • Satıcı %2: ${formatCurrency(tapu.sellerDeedFee, "TRY", 0)}`} />
          <View style={styles.row2}>
            <MetricCard half label={isTr ? "Alıcı Nakit İhtiyacı" : "Buyer Total Cash"} value={formatCurrency(tapu.buyerTotalCashNeeded, "TRY", 0)} />
            <MetricCard half label={isTr ? "Satıcı Net Ele Geçen" : "Seller Net"} value={formatCurrency(tapu.sellerNetProceeds, "TRY", 0)} />
          </View>
        </>
      ) : tab === "mtv" ? (
        <>
          <PillPresets
            selectedValue={engine}
            onSelect={setEngine}
            items={[
              { label: "≤1300 cc", value: "0-1300" as MtvEngineBracket },
              { label: "1301–1600", value: "1301-1600" as MtvEngineBracket },
              { label: "1601–1800", value: "1601-1800" as MtvEngineBracket },
              { label: "1801–2000", value: "1801-2000" as MtvEngineBracket },
              { label: "2001–2500", value: "2001-2500" as MtvEngineBracket },
            ]}
          />
          <PillPresets
            selectedValue={age}
            onSelect={setAge}
            items={[
              { label: "1–3 Yaş", value: "1-3" as MtvAgeBracket },
              { label: "4–6 Yaş", value: "4-6" as MtvAgeBracket },
              { label: "7–11 Yaş", value: "7-11" as MtvAgeBracket },
              { label: "12–15 Yaş", value: "12-15" as MtvAgeBracket },
              { label: "16+ Yaş", value: "16+" as MtvAgeBracket },
            ]}
          />
          <PillPresets
            selectedValue={isEv ? "ev" : "ice"}
            onSelect={(v) => setIsEv(v === "ev")}
            items={[
              { label: isTr ? "Benzin / Dizel / Hibrit" : "ICE / Hybrid", value: "ice" },
              { label: isTr ? "%100 Elektrikli (EV %25)" : "100% Electric (25%)", value: "ev" },
            ]}
          />
          <MetricCard highlight label={`2027 Yıllık MTV (%${mtv.ydoPct} YDO)`} value={formatCurrency(mtv.annual2027, "TRY", 0)} sublabel={`Ocak & Temmuz Taksit: ${formatCurrency(mtv.installment2027, "TRY", 0)}`} />
          <MetricCard label="2026 Yıllık MTV" value={formatCurrency(mtv.annual2026, "TRY", 0)} sublabel={`2027 Artış: +${formatCurrency(mtv.increase2027, "TRY", 0)}`} />
        </>
      ) : (
        <>
          <FinSliderField label={isTr ? "ABD Konut Satış Fiyatı ($)" : "US Home Price ($)"} value={usPrice} onChange={setUsPrice} min={100000} max={2500000} step={10000} prefix="$" />
          <FinSliderField label={isTr ? "Peşinat Oranı (%)" : "Down Payment (%)"} value={usDown} onChange={setUsDown} min={3} max={50} step={1} suffix="%" />
          <MetricCard highlight label="Buyer Total Cash to Close" value={formatCurrency(usClose.totalCashToClose, "USD", 0)} sublabel={`Closing Fees (~3.2%): ${formatCurrency(usClose.buyerClosingCosts, "USD", 0)}`} />
          <MetricCard label="Seller Net Proceeds" value={formatCurrency(usClose.sellerNetProceeds, "USD", 0)} />
        </>
      )}
    </View>
  );
}

export function OvertimeLeaveMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [tab, setTab] = useState<"ot" | "leave" | "us">(isTr ? "ot" : "us");

  const [gross, setGross] = useState(65000);
  const [wkHours, setWkHours] = useState(12);
  const [holHours, setHolHours] = useState(8);
  const [tenure, setTenure] = useState(6);
  const [unusedDays, setUnusedDays] = useState(18);

  const [usHourly, setUsHourly] = useState(38);
  const [usOt, setUsOt] = useState(8);

  const otRes = useMemo(
    () => calculateTrOvertime({ monthlyGrossSalary: gross, weekdayOvertimeHours: wkHours, holidayOvertimeHours: holHours, taxBracketPct: 20 }),
    [gross, wkHours, holHours]
  );
  const leaveRes = useMemo(
    () => calculateTrAnnualLeave({ monthlyGrossSalary: gross, yearsOfService: tenure, age: 34, unusedLeaveDays: unusedDays, taxBracketPct: 20 }),
    [gross, tenure, unusedDays]
  );
  const usRes = useMemo(
    () => calculateUsOvertime({ hourlyRate: usHourly, regularHours: 40, overtimeHours15x: usOt, doubleTimeHours2x: 0, unusedPtoHours: 0, effectiveTaxPct: 24 }),
    [usHourly, usOt]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("overtime-leave")}
        onToggleFavorite={() => toggleFavorite("overtime-leave")}
        onReset={() => {
          setGross(65000);
          setWkHours(12);
          setHolHours(8);
          setUnusedDays(18);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "overtime-leave",
            title: tab === "ot" ? "Fazla Mesai Hesabı" : tab === "leave" ? "Yıllık İzin Ücreti" : "US Overtime Pay",
            primaryLabel: tab === "ot" ? "Net Fazla Mesai" : tab === "leave" ? "Net İzin Parası" : "Weekly Net Pay",
            primaryValue:
              tab === "ot"
                ? formatCurrency(otRes.totalOvertimeNet, "TRY")
                : tab === "leave"
                  ? formatCurrency(leaveRes.netLeavePayout, "TRY")
                  : formatCurrency(usRes.totalNetPay, "USD"),
            details: tab === "ot" ? `${wkHours}s hafta içi + ${holHours}s bayram` : `${unusedDays} gün izin`,
            locale,
          })
        }
        shareText={tab === "ot" ? `Net Fazla Mesai: ${formatCurrency(otRes.totalOvertimeNet, "TRY")}` : `Net Yıllık İzin Ücreti: ${formatCurrency(leaveRes.netLeavePayout, "TRY")}`}
      />

      <SegmentedTabs active={tab} onChange={setTab} tabs={[{ id: "ot", label: isTr ? "Fazla Mesai" : "TR Overtime" }, { id: "leave", label: isTr ? "Yıllık İzin" : "TR Leave" }, { id: "us", label: "US 1.5× OT" }]} />

      {tab === "ot" ? (
        <>
          <FinSliderField label={isTr ? "Aylık Brüt Maaş (TL)" : "Monthly Gross"} value={gross} onChange={setGross} min={33030} max={250000} step={1000} prefix="₺" />
          <FinSliderField label={isTr ? "Hafta İçi Mesai (1,5× Saat)" : "Weekday OT (1.5×)"} value={wkHours} onChange={setWkHours} min={0} max={80} step={1} suffix="sa" />
          <FinSliderField label={isTr ? "Bayram / Tatil Mesaisi (2× Saat)" : "Holiday (2.0×)"} value={holHours} onChange={setHolHours} min={0} max={60} step={1} suffix="sa" />
          <MetricCard highlight label={isTr ? "Tahmini Net Fazla Mesai Kazancı" : "Estimated Net Overtime"} value={formatCurrency(otRes.totalOvertimeNet, "TRY")} sublabel={`Brüt: ${formatCurrency(otRes.totalOvertimeGross, "TRY")} • Saatlik 1,5×: ${formatCurrency(otRes.weekdayHourlyRate, "TRY")}`} />
        </>
      ) : tab === "leave" ? (
        <>
          <FinSliderField label={isTr ? "Son Brüt Maaş (TL)" : "Last Monthly Gross"} value={gross} onChange={setGross} min={33030} max={250000} step={1000} prefix="₺" />
          <FinSliderField label={isTr ? "Kıdem Süresi (Yıl)" : "Years of Service"} value={tenure} onChange={setTenure} min={1} max={30} step={1} suffix={isTr ? "yıl" : "yr"} />
          <FinSliderField label={isTr ? "Kullanılmamış İzin Günü" : "Unused Leave Days"} value={unusedDays} onChange={setUnusedDays} min={1} max={100} step={1} suffix={isTr ? "gün" : "days"} />
          <MetricCard highlight label={isTr ? "Net Yıllık İzin Ücreti" : "Net Unused Leave Payout"} value={formatCurrency(leaveRes.netLeavePayout, "TRY")} sublabel={`Yıllık Yasal Hak: ${leaveRes.statutoryAnnualDays} iş günü`} />
        </>
      ) : (
        <>
          <FinSliderField label={isTr ? "Saatlik Brüt Ücret ($)" : "Hourly Rate ($)"} value={usHourly} onChange={setUsHourly} min={10} max={180} step={1} prefix="$" />
          <FinSliderField label={isTr ? "Fazla Mesai Saati (1,5×)" : "Overtime Hours (1.5×)"} value={usOt} onChange={setUsOt} min={0} max={40} step={1} suffix={isTr ? "sa" : "hrs"} />
          <MetricCard highlight label="Weekly Net Pay (40h + OT)" value={formatCurrency(usRes.totalNetPay, "USD")} sublabel={`OT Earnings (1.5×): ${formatCurrency(usRes.overtimePay15x, "USD")}`} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row2: {
    flexDirection: "row",
    gap: 10,
  },
});
