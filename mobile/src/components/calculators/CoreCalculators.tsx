import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowRight, Building2 } from "lucide-react-native";
import {
  CalcHeaderActions,
  ComparisonBars,
  FinSliderField,
  MetricCard,
  PillPresets,
  SegmentedTabs,
} from "@/components/UiPrimitives";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/theme/ThemeContext";
import {
  calculateCompound,
  calculateDeposit,
  calculateFire,
  calculateGlobalSeverance,
  calculateLoan,
  calculateTrMemur2027,
  calculateTrMinWage2027,
  calculateTrRetiree2027,
  calculateTrSalary,
  calculateTrSeverance,
  calculateTrYdo2027,
  calculateUsCola2027,
  calculateUsSalary,
  type UsFilingStatus,
} from "@/engine/calculators";
import { formatCurrency, formatPercent, type Locale } from "@/engine/i18n";
import { TOP_US_STATE_SLUGS, calculateUsStatePaycheck, getUsStateBySlug } from "@/engine/us-states";

interface CalcProps {
  locale: Locale;
}

export function Raises2027MobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { colors } = useTheme();
  const { rates, favorites, toggleFavorite, saveCalculation } = useApp();
  const [tab, setTab] = useState<"memur" | "emekli" | "asgari" | "ydo" | "us">(
    isTr ? "memur" : "us"
  );

  const [memurNet, setMemurNet] = useState(64500);
  const [cpi6m, setCpi6m] = useState(rates.tr.jan2027SskBagkurProjectedTotalPct);
  const [welfare, setWelfare] = useState(0);
  const [emekliNet, setEmekliNet] = useState(22500);
  const [asgariPct, setAsgariPct] = useState(25);
  const [ydoPct, setYdoPct] = useState(rates.tr.ydo2027OfficialPct);
  const [mtv26, setMtv26] = useState(6200);
  const [usSalary, setUsSalary] = useState(100000);
  const [usBenefit, setUsBenefit] = useState(2095);

  const memur = useMemo(
    () => calculateTrMemur2027({ currentMonthlyNet: memurNet, sixMonthInflationPct: cpi6m, welfareBonusPct: welfare }),
    [memurNet, cpi6m, welfare]
  );
  const emekli = useMemo(() => calculateTrRetiree2027(emekliNet, cpi6m, welfare), [emekliNet, cpi6m, welfare]);
  const asgari = useMemo(() => calculateTrMinWage2027(asgariPct), [asgariPct]);
  const ydo = useMemo(() => calculateTrYdo2027(ydoPct, mtv26), [ydoPct, mtv26]);
  const cola = useMemo(() => calculateUsCola2027(usBenefit), [usBenefit]);
  const us26 = useMemo(
    () => calculateUsSalary({ annualGross: usSalary, filingStatus: "single", retirement401kPct: 0, healthInsuranceAnnual: 0, stateTaxRatePct: 0, taxYear: 2026 }),
    [usSalary]
  );
  const us27 = useMemo(
    () => calculateUsSalary({ annualGross: usSalary, filingStatus: "single", retirement401kPct: 0, healthInsuranceAnnual: 0, stateTaxRatePct: 0, taxYear: 2027 }),
    [usSalary]
  );

  const primarySummary =
    tab === "memur"
      ? { label: isTr ? "Ocak 2027 Memur Net" : "Jan 2027 Civil Servant", value: formatCurrency(memur.newMonthlyNet, "TRY") }
      : tab === "emekli"
        ? { label: isTr ? "Ocak 2027 Emekli" : "Jan 2027 Pension", value: formatCurrency(emekli.newMonthlyNet, "TRY") }
        : tab === "asgari"
          ? { label: isTr ? "2027 Net Asgari Ücret" : "2027 Net Min Wage", value: formatCurrency(asgari.newNet, "TRY") }
          : tab === "ydo"
            ? { label: "2027 IMEI / MTV", value: formatCurrency(ydo.customMtv2027, "TRY", 0) }
            : { label: "2027 SSA (+3.6%)", value: formatCurrency(cola.newMonthlyBenefit, "USD") };

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("raises-2027")}
        onToggleFavorite={() => toggleFavorite("raises-2027")}
        onReset={() => {
          setMemurNet(64500);
          setCpi6m(rates.tr.jan2027SskBagkurProjectedTotalPct);
          setWelfare(0);
          setEmekliNet(22500);
          setAsgariPct(25);
          setYdoPct(rates.tr.ydo2027OfficialPct);
          setMtv26(6200);
          setUsSalary(100000);
          setUsBenefit(2095);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "raises-2027",
            title: isTr ? "Ocak 2027 Zam & YDO" : "2027 Raises & COLA",
            primaryLabel: primarySummary.label,
            primaryValue: primarySummary.value,
            details: `YDO %${ydoPct} • TÜFE %${cpi6m}`,
            locale,
          })
        }
        shareText={`${primarySummary.label}: ${primarySummary.value}`}
      />

      <SegmentedTabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "memur", label: isTr ? "Memur" : "TR Civil" },
          { id: "emekli", label: isTr ? "Emekli" : "Retiree" },
          { id: "asgari", label: isTr ? "Asgari" : "Min Wage" },
          { id: "ydo", label: "%27,83 YDO" },
          { id: "us", label: "US 2027" },
        ]}
      />

      {tab === "memur" ? (
        <>
          <PillPresets
            selectedValue={memurNet}
            onSelect={setMemurNet}
            items={[
              { label: "Öğretmen 64.5K", value: 64500 },
              { label: "Polis 71K", value: 71000 },
              { label: "Mühendis 82K", value: 82000 },
              { label: "Uz. Dr. 132K", value: 132000 },
            ]}
          />
          <FinSliderField label={isTr ? "Mevcut Aylık Net Maaş (2026)" : "Current Monthly Net"} value={memurNet} onChange={setMemurNet} min={20000} max={200000} step={500} prefix="₺" />
          <FinSliderField label={isTr ? "6 Aylık TÜFE Tahmini (%)" : "6-Month CPI Forecast"} value={cpi6m} onChange={setCpi6m} min={8} max={28} step={0.1} suffix="%" hint={isTr ? "4 aylık kesinleşen zam şimdiden %6,27" : "4-mo confirmed raise: 6.27%"} />
          <FinSliderField label={isTr ? "Olası Refah Payı (%)" : "Welfare Bonus (%)"} value={welfare} onChange={setWelfare} min={0} max={15} step={0.5} suffix="%" />

          <MetricCard highlight label={isTr ? "Ocak 2027 Yeni Net Maaş" : "Projected Jan 2027 Net"} value={formatCurrency(memur.newMonthlyNet, "TRY")} sublabel={`+${formatCurrency(memur.monthlyIncrease, "TRY")}/ay • Zam: %${memur.totalRaisePct.toFixed(2)}`} />
          <View style={styles.row2}>
            <MetricCard half label={isTr ? "2027 Kıdem Tavanı" : "2027 Severance Cap"} value={formatCurrency(memur.estimated2027SeveranceCap, "TRY", 0)} />
            <MetricCard half label={isTr ? "Yıllık Ek Gelir" : "Annual Increase"} value={`+${formatCurrency(memur.annualIncrease, "TRY", 0)}`} />
          </View>
        </>
      ) : tab === "emekli" ? (
        <>
          <FinSliderField label={isTr ? "Mevcut Aylık Emekli Maaşı" : "Current Pension"} value={emekliNet} onChange={setEmekliNet} min={12500} max={80000} step={500} prefix="₺" />
          <FinSliderField label={isTr ? "6 Aylık Enflasyon (%)" : "6-Month CPI"} value={cpi6m} onChange={setCpi6m} min={8} max={28} step={0.1} suffix="%" />
          <FinSliderField label={isTr ? "Refah Payı (%)" : "Welfare Bonus"} value={welfare} onChange={setWelfare} min={0} max={15} step={0.5} suffix="%" />
          <MetricCard highlight label={isTr ? "Ocak 2027 Yeni Emekli Maaşı" : "Projected Pension"} value={formatCurrency(emekli.newMonthlyNet, "TRY")} sublabel={`+${formatCurrency(emekli.monthlyIncrease, "TRY")}/ay (+%${emekli.totalRaisePct.toFixed(2)})`} />
        </>
      ) : tab === "asgari" ? (
        <>
          <PillPresets selectedValue={asgariPct} onSelect={setAsgariPct} items={[{ label: "%20", value: 20 }, { label: "%25", value: 25 }, { label: "%27,83", value: 27.83 }, { label: "%30", value: 30 }, { label: "%35", value: 35 }]} />
          <FinSliderField label={isTr ? "2027 Asgari Ücret Zam Oranı" : "2027 Min Wage Raise %"} value={asgariPct} onChange={setAsgariPct} min={10} max={50} step={0.5} suffix="%" />
          <MetricCard highlight label={isTr ? "2027 Tahmini Net Asgari Ücret" : "2027 Net Min Wage"} value={formatCurrency(asgari.newNet, "TRY")} sublabel={`${isTr ? "Brüt" : "Gross"}: ${formatCurrency(asgari.newGross, "TRY")}`} />
          <View style={styles.row2}>
            <MetricCard half label={isTr ? "İşveren Maliyeti (Teşvikli)" : "Employer Cost"} value={formatCurrency(asgari.employerCostIncentive, "TRY", 0)} />
            <MetricCard half label={isTr ? "2027 BES Devlet Katkısı" : "2027 BES Cap"} value={formatCurrency(asgari.newBesAnnualMatchCap, "TRY", 0)} />
          </View>
        </>
      ) : tab === "ydo" ? (
        <>
          <FinSliderField label={isTr ? "2027 Yeniden Değerleme Oranı" : "2027 Revaluation Rate"} value={ydoPct} onChange={setYdoPct} min={10} max={50} step={0.01} suffix="%" hint="Resmî Gazete: %27,83" />
          <FinSliderField label={isTr ? "2026 Yıllık MTV'niz" : "2026 Annual MTV"} value={mtv26} onChange={setMtv26} min={1000} max={45000} step={250} prefix="₺" />
          <MetricCard highlight label={isTr ? "2027 Tahmini Yıllık MTV" : "2027 Annual MTV"} value={formatCurrency(ydo.customMtv2027, "TRY", 0)} sublabel={`${isTr ? "Taksit başına" : "Per installment"}: ${formatCurrency(ydo.customMtv2027 / 2, "TRY", 0)}`} />
          <View style={[styles.tableCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {ydo.rows.map((r) => (
              <View key={r.id} style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                <Text style={[styles.tableLeft, { color: colors.textSecondary }]}>{isTr ? r.labelTr : r.labelEn}</Text>
                <Text style={[styles.tableRight, { color: colors.emeraldDark }]}>{formatCurrency(r.fee2027, "TRY", 0)}</Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <>
          <FinSliderField label="Annual Gross Salary (2026 vs 2027 IRS)" value={usSalary} onChange={setUsSalary} min={30000} max={350000} step={2500} prefix="$" />
          <FinSliderField label="2026 Monthly Social Security ($)" value={usBenefit} onChange={setUsBenefit} min={800} max={5000} step={25} prefix="$" hint="2027 SSA COLA: +3.6%" />
          <MetricCard highlight label="2027 IRS Federal Tax Savings" value={formatCurrency(Math.max(0, us26.federalTax - us27.federalTax), "USD")} sublabel={`2027 Single Std. Deduction: $16,600`} />
          <MetricCard label="2027 Social Security (+3.6% COLA)" value={formatCurrency(cola.newMonthlyBenefit, "USD")} sublabel={`+${formatCurrency(cola.monthlyIncrease, "USD")}/mo`} />
        </>
      )}
    </View>
  );
}

export function SalaryMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { colors } = useTheme();
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [region, setRegion] = useState<"tr" | "us">(isTr ? "tr" : "us");
  const [trMode, setTrMode] = useState<"gross-to-net" | "net-to-gross">("gross-to-net");
  const [trAmount, setTrAmount] = useState(80000);

  const [usGross, setUsGross] = useState(100000);
  const [usFiling, setUsFiling] = useState<UsFilingStatus>("single");
  const [usStateSlug, setUsStateSlug] = useState<string>("texas");
  const [us401k, setUs401k] = useState(6);

  const trRes = useMemo(() => calculateTrSalary({ mode: trMode, monthlyAmount: trAmount }), [trMode, trAmount]);
  const selectedState = getUsStateBySlug(usStateSlug) || getUsStateBySlug("texas")!;
  const usRes = useMemo(
    () => calculateUsStatePaycheck(selectedState, usGross, usFiling, us401k),
    [selectedState, usGross, usFiling, us401k]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("salary")}
        onToggleFavorite={() => toggleFavorite("salary")}
        onReset={() => {
          setTrAmount(80000);
          setUsGross(100000);
          setUsStateSlug("texas");
          setUs401k(6);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "salary",
            title: region === "tr" ? "2026 TR Maaş Bordrosu" : `2026 US Paycheck (${selectedState.code})`,
            primaryLabel: region === "tr" ? "Yıllık Ort. Aylık Net" : "Monthly Net Pay",
            primaryValue:
              region === "tr"
                ? formatCurrency(trRes.averageMonthlyNet, "TRY")
                : formatCurrency(usRes.monthlyNet, "USD"),
            details:
              region === "tr"
                ? `${trMode === "gross-to-net" ? "Brüt" : "Net"} ${formatCurrency(trAmount, "TRY", 0)}`
                : `$${usGross.toLocaleString()} • ${selectedState.name} (${usRes.stateEffectiveRatePct}%)`,
            locale,
          })
        }
        shareText={
          region === "tr"
            ? `2026 Maaş (${formatCurrency(trAmount, "TRY", 0)}): Ortalama Aylık Net ${formatCurrency(trRes.averageMonthlyNet, "TRY")}`
            : `2026 ${selectedState.name} Paycheck ($${usGross.toLocaleString()}): ${formatCurrency(usRes.monthlyNet, "USD")}/mo net`
        }
      />

      <SegmentedTabs
        active={region}
        onChange={setRegion}
        tabs={[
          { id: "tr", label: "🇹🇷 Türkiye 2026" },
          { id: "us", label: "🇺🇸 US 50 States" },
        ]}
      />

      {region === "tr" ? (
        <>
          <SegmentedTabs
            active={trMode}
            onChange={setTrMode}
            tabs={[
              { id: "gross-to-net", label: isTr ? "Brütten Nete" : "Gross → Net" },
              { id: "net-to-gross", label: isTr ? "Netten Brüte" : "Net → Gross" },
            ]}
          />
          <FinSliderField
            label={trMode === "gross-to-net" ? (isTr ? "Aylık Brüt Maaş (TL)" : "Monthly Gross (TRY)") : (isTr ? "Hedef Aylık Net Maaş" : "Target Monthly Net")}
            value={trAmount}
            onChange={setTrAmount}
            min={33030}
            max={350000}
            step={1000}
            prefix="₺"
            hint="2026 Asgari Ücret: 33.030 TL Brüt / 28.075,50 TL Net"
          />

          <MetricCard
            highlight
            label={isTr ? "12 Aylık Ortalama Net Maaş" : "12-Month Avg Net Salary"}
            value={formatCurrency(trRes.averageMonthlyNet, "TRY")}
            sublabel={`Ocak: ${formatCurrency(trRes.months[0].net, "TRY", 0)} → Aralık: ${formatCurrency(trRes.months[11].net, "TRY", 0)}`}
          />
          <View style={styles.row2}>
            <MetricCard half label={isTr ? "Yıllık Toplam Net" : "Annual Total Net"} value={formatCurrency(trRes.annualNet, "TRY", 0)} />
            <MetricCard half label={isTr ? "İşveren Maliyeti (Ort)" : "Avg Employer Cost"} value={formatCurrency(trRes.annualEmployerCost / 12, "TRY", 0)} />
          </View>

          <ComparisonBars
            items={[
              { label: isTr ? "Yıllık Net Kazanç" : "Annual Net", value: trRes.annualNet, formatted: formatCurrency(trRes.annualNet, "TRY", 0), color: "#10B981" },
              { label: isTr ? "SGK + İşsizlik (İşçi)" : "Social Security", value: trRes.annualSgkEmployee, formatted: formatCurrency(trRes.annualSgkEmployee, "TRY", 0), color: "#0284C7" },
              { label: isTr ? "Gelir + Damga Vergisi" : "Income & Stamp Tax", value: trRes.annualIncomeTax + trRes.annualStampTax, formatted: formatCurrency(trRes.annualIncomeTax + trRes.annualStampTax, "TRY", 0), color: "#F59E0B" },
            ]}
          />

          <View style={[styles.tableCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionMiniTitle, { color: colors.text }]}>
              {isTr ? "2026 12 Aylık Bordro Tablosu" : "2026 12-Month Payroll Table"}
            </Text>
            {trRes.months.map((m) => (
              <View key={m.month} style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                <Text style={[styles.tableLeft, { color: colors.textSecondary }]}>
                  {`${m.month}. ${isTr ? "Ay" : "Mo"} (${(m.marginalRate * 100).toFixed(0)}%)`}
                </Text>
                <Text style={[styles.tableRight, { color: colors.emeraldDark }]}>
                  {formatCurrency(m.net, "TRY")}
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
            <View style={styles.hRow}>
              {TOP_US_STATE_SLUGS.map((slug) => {
                const st = getUsStateBySlug(slug)!;
                const active = slug === usStateSlug;
                return (
                  <Text
                    key={slug}
                    onPress={() => setUsStateSlug(slug)}
                    style={[
                      styles.stateChip,
                      {
                        backgroundColor: active ? colors.emerald : colors.surface,
                        borderColor: active ? colors.emerald : colors.border,
                        color: active ? "#FFFFFF" : colors.textSecondary,
                      },
                    ]}
                  >
                    {st.code} {st.taxType === "none" ? "(0%)" : `${st.topRatePct}%`}
                  </Text>
                );
              })}
            </View>
          </ScrollView>

          <SegmentedTabs
            active={usFiling}
            onChange={setUsFiling}
            tabs={[
              { id: "single", label: "Single" },
              { id: "married", label: "Married Joint" },
              { id: "hoh", label: "Head of House" },
            ]}
          />
          <FinSliderField label={`Annual Gross Salary (${selectedState.name})`} value={usGross} onChange={setUsGross} min={25000} max={400000} step={2500} prefix="$" />
          <FinSliderField label="Pre-Tax 401(k) Contribution" value={us401k} onChange={setUs401k} min={0} max={25} step={1} suffix="%" />

          <MetricCard
            highlight
            label={`2026 Monthly Net (${selectedState.name})`}
            value={formatCurrency(usRes.monthlyNet, "USD")}
            sublabel={`Biweekly: ${formatCurrency(usRes.biweeklyNet, "USD")} • Annual: ${formatCurrency(usRes.annualNet, "USD", 0)}`}
          />
          <View style={styles.row2}>
            <MetricCard half label="Federal Tax" value={formatCurrency(usRes.federalTax, "USD", 0)} sublabel={`Marg: ${usRes.marginalFederalRate.toFixed(0)}%`} />
            <MetricCard half label={`${selectedState.code} State + FICA`} value={formatCurrency(usRes.stateTax + usRes.socialSecurityTax + usRes.medicareTax, "USD", 0)} sublabel={`State: ${formatCurrency(usRes.stateTax, "USD", 0)}`} />
          </View>
        </>
      )}
    </View>
  );
}

export function LoanMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const router = useRouter();
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [profile, setProfile] = useState<"tr-ihtiyac" | "tr-konut" | "us-mortgage">(
    isTr ? "tr-ihtiyac" : "us-mortgage"
  );
  const [principal, setPrincipal] = useState(isTr ? 250000 : 350000);
  const [rate, setRate] = useState(isTr ? 3.49 : 6.5);
  const [months, setMonths] = useState(isTr ? 24 : 360);
  const [extra, setExtra] = useState(0);

  const isMonthly = profile !== "us-mortgage";
  const currency = profile === "us-mortgage" ? "USD" : "TRY";

  const res = useMemo(
    () =>
      calculateLoan({
        principal,
        ratePct: rate,
        ratePeriod: isMonthly ? "monthly" : "annual",
        termMonths: months,
        kkdfPct: profile === "tr-ihtiyac" ? 15 : 0,
        bsmvPct: profile === "tr-ihtiyac" ? 15 : 0,
        extraMonthlyPayment: extra,
      }),
    [principal, rate, isMonthly, months, profile, extra]
  );

  const switchProfile = (p: "tr-ihtiyac" | "tr-konut" | "us-mortgage") => {
    setProfile(p);
    if (p === "tr-ihtiyac") {
      setPrincipal(250000);
      setRate(3.49);
      setMonths(24);
    } else if (p === "tr-konut") {
      setPrincipal(2500000);
      setRate(2.89);
      setMonths(120);
    } else {
      setPrincipal(350000);
      setRate(6.5);
      setMonths(360);
    }
    setExtra(0);
  };

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("loan")}
        onToggleFavorite={() => toggleFavorite("loan")}
        onReset={() => switchProfile(profile)}
        onSave={() =>
          saveCalculation({
            calcId: "loan",
            title: isTr ? "Kredi Taksit Planı" : "Loan Amortization",
            primaryLabel: isTr ? "Aylık Taksit" : "Monthly Payment",
            primaryValue: formatCurrency(res.monthlyPrincipalInterest, currency),
            details: `${formatCurrency(principal, currency, 0)} • ${months} ay • %${rate}`,
            locale,
          })
        }
        shareText={`${isTr ? "Aylık Kredi Taksiti" : "Monthly Payment"}: ${formatCurrency(res.monthlyPrincipalInterest, currency)} (${months} ay)`}
      />

      <SegmentedTabs
        active={profile}
        onChange={switchProfile}
        tabs={[
          { id: "tr-ihtiyac", label: isTr ? "İhtiyaç (KKDF+BSMV)" : "TR Personal" },
          { id: "tr-konut", label: isTr ? "Konut (%0 Vergi)" : "TR Mortgage" },
          { id: "us-mortgage", label: "US Mortgage" },
        ]}
      />

      <FinSliderField label={isTr ? "Kredi Tutarı" : "Loan Principal"} value={principal} onChange={setPrincipal} min={25000} max={profile === "tr-konut" ? 15000000 : 1500000} step={profile === "tr-konut" ? 50000 : 5000} prefix={currency === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isMonthly ? (isTr ? "Aylık Faiz Oranı (%)" : "Monthly Rate (%)") : "Annual APR (%)"} value={rate} onChange={setRate} min={0.5} max={12} step={0.05} suffix="%" />
      <FinSliderField label={isTr ? "Vade (Ay)" : "Term (Months)"} value={months} onChange={setMonths} min={6} max={360} step={6} suffix={isTr ? "ay" : "mo"} />
      <FinSliderField label={isTr ? "Aylık Ekstra Ara Ödeme" : "Extra Monthly Principal"} value={extra} onChange={setExtra} min={0} max={Math.round(principal * 0.05)} step={250} prefix={currency === "TRY" ? "₺" : "$"} />

      <MetricCard highlight label={isTr ? "Aylık Eşit Taksit" : "Monthly P&I Payment"} value={formatCurrency(res.monthlyPrincipalInterest, currency)} sublabel={`${isTr ? "Toplam Geri Ödeme" : "Total Paid"}: ${formatCurrency(res.totalPayment, currency, 0)}`} />
      <View style={styles.row2}>
        <MetricCard half label={isTr ? "Toplam Faiz + Vergi" : "Total Interest & Tax"} value={formatCurrency(res.totalInterestAndTax, currency, 0)} />
        <MetricCard half label={isTr ? "Ekstra Ödeme Tasarrufu" : "Interest Saved"} value={formatCurrency(res.interestSaved, currency, 0)} sublabel={res.monthsSaved > 0 ? `${res.monthsSaved} ay erken` : undefined} />
      </View>

      <ComparisonBars
        items={[
          { label: isTr ? "Anapara" : "Principal", value: principal, formatted: formatCurrency(principal, currency, 0), color: "#0284C7" },
          { label: isTr ? "Toplam Faiz" : "Interest", value: Math.max(0, res.totalInterestAndTax - res.totalTaxOnInterest), formatted: formatCurrency(Math.max(0, res.totalInterestAndTax - res.totalTaxOnInterest), currency, 0), color: "#F59E0B" },
          ...(res.totalTaxOnInterest > 0
            ? [{ label: "KKDF + BSMV", value: res.totalTaxOnInterest, formatted: formatCurrency(res.totalTaxOnInterest, currency, 0), color: "#EF4444" }]
            : []),
        ]}
      />

      <Pressable
        onPress={() => router.push(profile === "tr-konut" ? "/bank-rates?tab=housing" : "/bank-rates?tab=personal")}
        style={styles.bankLinkBtn}
      >
        <Building2 size={18} color="#34D399" />
        <Text style={styles.bankLinkText}>
          {isTr ? "Bankaların Güncel Kredi Oranlarını Karşılaştır" : "Compare Live Bank Loan Rates"}
        </Text>
        <ArrowRight size={17} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

export function DepositMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const router = useRouter();
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(43);
  const [days, setDays] = useState(32);
  const [stopaj, setStopaj] = useState(17.5);
  const [cycles, setCycles] = useState(1);

  const res = useMemo(
    () => calculateDeposit({ principal, annualRatePct: rate, termDays: days, withholdingTaxPct: stopaj, renewalCycles: cycles }),
    [principal, rate, days, stopaj, cycles]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("deposit")}
        onToggleFavorite={() => toggleFavorite("deposit")}
        onReset={() => {
          setPrincipal(500000);
          setRate(43);
          setDays(32);
          setStopaj(17.5);
          setCycles(1);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "deposit",
            title: isTr ? "Mevduat Net Faiz" : "Deposit Net Yield",
            primaryLabel: `${days} ${isTr ? "Gün Net Faiz" : "Days Net"}`,
            primaryValue: formatCurrency(res.totalNetInterest, "TRY"),
            details: `${formatCurrency(principal, "TRY", 0)} • %${rate} • Stopaj %${stopaj}`,
            locale,
          })
        }
        shareText={`${formatCurrency(principal, "TRY", 0)} mevduat (%${rate}, ${days} gün): Net ${formatCurrency(res.totalNetInterest, "TRY")}`}
      />

      <PillPresets selectedValue={days} onSelect={setDays} items={[{ label: "32 Gün", value: 32 }, { label: "92 Gün", value: 92 }, { label: "181 Gün", value: 181 }, { label: "365 Gün", value: 365 }]} />
      <FinSliderField label={isTr ? "Mevduat Anaparası (TL)" : "Deposit Principal"} value={principal} onChange={setPrincipal} min={10000} max={10000000} step={25000} prefix="₺" />
      <FinSliderField label={isTr ? "Yıllık Brüt Faiz Oranı (%)" : "Gross Annual Rate (%)"} value={rate} onChange={setRate} min={1} max={65} step={0.25} suffix="%" />
      <FinSliderField label={isTr ? "Stopaj Vergisi Oranı (%)" : "Withholding Tax (%)"} value={stopaj} onChange={setStopaj} min={0} max={35} step={0.5} suffix="%" hint={isTr ? "Kasım 2026 ≤6 ay TL mevduat stopajı %17,5" : "Nov 2026 ≤6mo TR stopaj: 17.5%"} />
      <FinSliderField label={isTr ? "Bileşik Vade Yenileme Sayısı" : "Rollover Cycles"} value={cycles} onChange={setCycles} min={1} max={12} step={1} suffix={isTr ? "kez" : "x"} />

      <MetricCard highlight label={isTr ? "Toplam Net Faiz Kazancı" : "Total Net Interest"} value={formatCurrency(res.totalNetInterest, "TRY")} sublabel={`${isTr ? "Vade Sonu Bakiye" : "Ending Balance"}: ${formatCurrency(res.finalBalance, "TRY", 0)}`} />
      <View style={styles.row2}>
        <MetricCard half label={isTr ? "Stopaj Kesintisi" : "Tax Withheld"} value={formatCurrency(res.totalTaxPaid, "TRY")} />
        <MetricCard half label={isTr ? "Efektif Yıllık Net" : "Effective Net APY"} value={formatPercent(res.effectiveAnnualNetYieldPct, locale)} />
      </View>

      <Pressable
        onPress={() => router.push("/bank-rates?tab=deposit")}
        style={styles.bankLinkBtn}
      >
        <Building2 size={18} color="#34D399" />
        <Text style={styles.bankLinkText}>
          {isTr ? "Bankaların Güncel Mevduat Oranlarını Karşılaştır (13 Banka)" : "Compare Live Bank Deposit Rates"}
        </Text>
        <ArrowRight size={17} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

export function CompoundMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [initial, setInitial] = useState(isTr ? 100000 : 10000);
  const [monthly, setMonthly] = useState(isTr ? 10000 : 500);
  const [rate, setRate] = useState(isTr ? 32 : 8);
  const [inflation, setInflation] = useState(isTr ? 22 : 2.5);
  const [years, setYears] = useState(15);
  const cur = isTr ? "TRY" : "USD";

  const res = useMemo(
    () => calculateCompound({ initialPrincipal: initial, monthlyContribution: monthly, annualRatePct: rate, years, frequency: "monthly", annualInflationPct: inflation }),
    [initial, monthly, rate, years, inflation]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("compound")}
        onToggleFavorite={() => toggleFavorite("compound")}
        onReset={() => {
          setInitial(isTr ? 100000 : 10000);
          setMonthly(isTr ? 10000 : 500);
          setRate(isTr ? 32 : 8);
          setInflation(isTr ? 22 : 2.5);
          setYears(15);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "compound",
            title: isTr ? "Bileşik Getiri Projeksiyonu" : "Compound Growth",
            primaryLabel: `${years} ${isTr ? "Yıl Nominal" : "Yr Nominal"}`,
            primaryValue: formatCurrency(res.finalNominalBalance, cur, 0),
            details: `${isTr ? "Reel Alım Gücü" : "Real Value"}: ${formatCurrency(res.finalRealBalance, cur, 0)}`,
            locale,
          })
        }
        shareText={`${years} yıllık bileşik getiri: Nominal ${formatCurrency(res.finalNominalBalance, cur, 0)}, Reel ${formatCurrency(res.finalRealBalance, cur, 0)}`}
      />

      <FinSliderField label={isTr ? "Başlangıç Sermayesi" : "Initial Investment"} value={initial} onChange={setInitial} min={0} max={isTr ? 2000000 : 250000} step={isTr ? 10000 : 1000} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Aylık Düzenli Ekleme" : "Monthly Contribution"} value={monthly} onChange={setMonthly} min={0} max={isTr ? 100000 : 10000} step={isTr ? 1000 : 100} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Yıllık Beklenen Getiri (%)" : "Expected Return (%)"} value={rate} onChange={setRate} min={1} max={60} step={0.5} suffix="%" />
      <FinSliderField label={isTr ? "Yıllık Enflasyon (%)" : "Annual Inflation (%)"} value={inflation} onChange={setInflation} min={0} max={50} step={0.5} suffix="%" />
      <FinSliderField label={isTr ? "Vade (Yıl)" : "Horizon (Years)"} value={years} onChange={setYears} min={1} max={40} step={1} suffix={isTr ? "yıl" : "yr"} />

      <MetricCard highlight label={isTr ? "Dönem Sonu Nominal Portföy" : "Future Nominal Value"} value={formatCurrency(res.finalNominalBalance, cur, 0)} sublabel={`${isTr ? "Bugünkü Reel Alım Gücü" : "Inflation-Adjusted Real"}: ${formatCurrency(res.finalRealBalance, cur, 0)}`} />
      <ComparisonBars
        items={[
          { label: isTr ? "Toplam Yatırılan Anapara" : "Total Contributed", value: res.totalContributions, formatted: formatCurrency(res.totalContributions, cur, 0), color: "#0284C7" },
          { label: isTr ? "Bileşik Getiri Kazancı" : "Compound Gains", value: res.totalInterestEarned, formatted: formatCurrency(res.totalInterestEarned, cur, 0), color: "#10B981" },
          { label: isTr ? "Reel Alım Gücü (Bugün)" : "Real Purchasing Power", value: res.finalRealBalance, formatted: formatCurrency(res.finalRealBalance, cur, 0), color: "#8B5CF6" },
        ]}
      />
    </View>
  );
}

export function SeveranceMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [region, setRegion] = useState<"tr" | "global">(isTr ? "tr" : "global");
  const [years, setYears] = useState(5);
  const [months, setMonths] = useState(4);
  const [gross, setGross] = useState(65000);
  const [extras, setExtras] = useState(5000);
  const [usSal, setUsSal] = useState(110000);
  const [usPto, setUsPto] = useState(10);

  const trRes = useMemo(
    () => calculateTrSeverance({ years, months, days: 0, monthlyGrossSalary: gross, monthlyExtras: extras, noticeTaxBracketPct: 20 }),
    [years, months, gross, extras]
  );
  const glRes = useMemo(
    () => calculateGlobalSeverance({ annualSalary: usSal, yearsOfService: years, weeksPerYear: 2, unusedPtoDays: usPto, taxWithholdingPct: 28 }),
    [usSal, years, usPto]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("severance")}
        onToggleFavorite={() => toggleFavorite("severance")}
        onReset={() => {
          setYears(5);
          setMonths(4);
          setGross(65000);
          setExtras(5000);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "severance",
            title: region === "tr" ? "2026 Kıdem & İhbar" : "Global Severance",
            primaryLabel: region === "tr" ? "Net Kıdem + İhbar" : "Net Package",
            primaryValue: region === "tr" ? formatCurrency(trRes.totalNetPayout, "TRY", 0) : formatCurrency(glRes.totalNetPackage, "USD", 0),
            details: `${years} yıl • ${region === "tr" ? `Brüt ${gross} TL` : `$${usSal}`}`,
            locale,
          })
        }
        shareText={region === "tr" ? `2026 Net Kıdem: ${formatCurrency(trRes.netSeverance, "TRY", 0)} • Net İhbar: ${formatCurrency(trRes.netNotice, "TRY", 0)}` : `Net Severance Package: ${formatCurrency(glRes.totalNetPackage, "USD", 0)}`}
      />

      <SegmentedTabs active={region} onChange={setRegion} tabs={[{ id: "tr", label: "🇹🇷 TR 2026 (73.729₺)" }, { id: "global", label: "🌐 Global / US" }]} />

      {region === "tr" ? (
        <>
          <FinSliderField label={isTr ? "Aylık Brüt Maaş (TL)" : "Monthly Gross"} value={gross} onChange={setGross} min={33030} max={250000} step={1000} prefix="₺" />
          <FinSliderField label={isTr ? "Yol + Yemek + Düzenli Yan Hak" : "Monthly Extras"} value={extras} onChange={setExtras} min={0} max={40000} step={500} prefix="₺" />
          <FinSliderField label={isTr ? "Çalışma Süresi (Yıl)" : "Years"} value={years} onChange={setYears} min={0} max={35} step={1} suffix={isTr ? "yıl" : "yr"} />
          <FinSliderField label={isTr ? "Ek Ay" : "Extra Months"} value={months} onChange={setMonths} min={0} max={11} step={1} suffix={isTr ? "ay" : "mo"} />

          <MetricCard highlight label={isTr ? "Toplam Net Kıdem + İhbar" : "Total Net Package"} value={formatCurrency(trRes.totalNetPayout, "TRY", 0)} sublabel={trRes.isCapApplied ? "2026 2. Yarı Tavanı (73.729,87 TL) uygulandı" : "Giydirilmiş brüt esas alındı"} />
          <View style={styles.row2}>
            <MetricCard half label={isTr ? "Net Kıdem" : "Net Severance"} value={formatCurrency(trRes.netSeverance, "TRY", 0)} />
            <MetricCard half label={`${isTr ? "Net İhbar" : "Net Notice"} (${trRes.noticeWeeks} hf)`} value={formatCurrency(trRes.netNotice, "TRY", 0)} />
          </View>
        </>
      ) : (
        <>
          <FinSliderField label="Annual Salary ($)" value={usSal} onChange={setUsSal} min={30000} max={400000} step={5000} prefix="$" />
          <FinSliderField label="Years of Service" value={years} onChange={setYears} min={1} max={30} step={1} suffix="yr" />
          <FinSliderField label="Unused PTO Days" value={usPto} onChange={setUsPto} min={0} max={40} step={1} suffix="days" />
          <MetricCard highlight label="Estimated Net Severance Package" value={formatCurrency(glRes.totalNetPackage, "USD", 0)} sublabel={`Gross: ${formatCurrency(glRes.totalGrossPackage, "USD", 0)}`} />
        </>
      )}
    </View>
  );
}

export function FireMobileCalc({ locale }: CalcProps) {
  const isTr = locale === "tr";
  const { favorites, toggleFavorite, saveCalculation } = useApp();
  const [age, setAge] = useState(32);
  const [savings, setSavings] = useState(isTr ? 1000000 : 80000);
  const [monthlySave, setMonthlySave] = useState(isTr ? 30000 : 2000);
  const [annualExp, setAnnualExp] = useState(isTr ? 600000 : 52000);
  const [swr, setSwr] = useState(4);
  const cur = isTr ? "TRY" : "USD";

  const res = useMemo(
    () =>
      calculateFire({
        currentAge: age,
        currentSavings: savings,
        monthlyContribution: monthlySave,
        annualRetirementExpenses: annualExp,
        expectedReturnPct: isTr ? 32 : 8,
        inflationPct: isTr ? 24 : 2.5,
        safeWithdrawalRatePct: swr,
      }),
    [age, savings, monthlySave, annualExp, isTr, swr]
  );

  return (
    <View>
      <CalcHeaderActions
        locale={locale}
        isFavorite={favorites.includes("fire")}
        onToggleFavorite={() => toggleFavorite("fire")}
        onReset={() => {
          setAge(32);
          setSavings(isTr ? 1000000 : 80000);
          setMonthlySave(isTr ? 30000 : 2000);
          setAnnualExp(isTr ? 600000 : 52000);
          setSwr(4);
        }}
        onSave={() =>
          saveCalculation({
            calcId: "fire",
            title: isTr ? "FIRE Hedefi" : "FIRE Plan",
            primaryLabel: isTr ? "FIRE Hedef Portföyü" : "FIRE Number",
            primaryValue: formatCurrency(res.fireNumberToday, cur, 0),
            details: res.fireAge ? `${isTr ? "Hedef Yaş" : "Target Age"}: ${res.fireAge}` : "40+ yıl",
            locale,
          })
        }
        shareText={`FIRE Hedefim: ${formatCurrency(res.fireNumberToday, cur, 0)} (${res.fireAge ? `Yaş ${res.fireAge}` : "Uzun Vade"})`}
      />

      <FinSliderField label={isTr ? "Mevcut Yaşınız" : "Current Age"} value={age} onChange={setAge} min={18} max={60} step={1} />
      <FinSliderField label={isTr ? "Mevcut Yatırım Portföyü" : "Current Invested Savings"} value={savings} onChange={setSavings} min={0} max={isTr ? 15000000 : 1000000} step={isTr ? 50000 : 5000} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Aylık Birikim Tutarı" : "Monthly Contribution"} value={monthlySave} onChange={setMonthlySave} min={0} max={isTr ? 200000 : 15000} step={isTr ? 2500 : 250} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Emeklilikte Yıllık Gider (Bugün)" : "Annual Retirement Spending"} value={annualExp} onChange={setAnnualExp} min={isTr ? 180000 : 20000} max={isTr ? 3000000 : 200000} step={isTr ? 20000 : 2000} prefix={cur === "TRY" ? "₺" : "$"} />
      <FinSliderField label={isTr ? "Güvenli Çekim Oranı (SWR %)" : "Safe Withdrawal Rate (%)"} value={swr} onChange={setSwr} min={3} max={5} step={0.25} suffix="%" />

      <MetricCard
        highlight
        label={isTr ? "Finansal Özgürlük (FIRE) Sayınız" : "Your FIRE Number (Today's $)"}
        value={formatCurrency(res.fireNumberToday, cur, 0)}
        sublabel={
          res.fireAge
            ? `${isTr ? "Tahmini FIRE Yaşı" : "Target FIRE Age"}: ${res.fireAge} (${res.yearsToFire} ${isTr ? "yıl" : "yrs"})`
            : isTr
              ? "Mevcut tasarrufla 40+ yıl"
              : "40+ years at current rate"
        }
      />
      <MetricCard label="Coast FIRE Hedefi (65 Yaş)" value={formatCurrency(res.coastFireNumberAt65, cur, 0)} sublabel={isTr ? "Bugün bu tutara ulaşırsan ekleme yapmadan 65'te emekli" : "Invested today to coast to age 65"} />
    </View>
  );
}

const styles = StyleSheet.create({
  row2: {
    flexDirection: "row",
    gap: 10,
  },
  tableCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  sectionMiniTitle: {
    fontSize: 13,
    fontWeight: "800",
    marginBottom: 8,
  },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tableLeft: {
    fontSize: 12,
    fontWeight: "600",
  },
  tableRight: {
    fontSize: 13,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  hScroll: {
    marginBottom: 12,
  },
  hRow: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 2,
  },
  stateChip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: "700",
    overflow: "hidden",
  },
  bankLinkBtn: {
    backgroundColor: "#0B1F3A",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
  },
  bankLinkText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },
});
