import React, { useEffect, useMemo, useState } from "react";
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { ArrowRight, Building2, ExternalLink, Info, ShieldCheck, TrendingUp } from "lucide-react-native";
import { AdMobBanner } from "@/components/AdMobBanner";
import { FinSliderField, PillPresets, SegmentedTabs } from "@/components/UiPrimitives";
import { useApp } from "@/context/AppContext";
import { trackMobileEvent } from "@/lib/telemetry";
import { useTheme } from "@/theme/ThemeContext";
import { calculateDeposit, calculateLoan } from "@/engine/calculators";
import { formatCurrency } from "@/engine/i18n";

type TabId = "deposit" | "housing" | "personal";

export default function BankRatesScreen() {
  const { tab: initialTab } = useLocalSearchParams<{ tab?: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { locale, bankRates, isRefreshingLive, refreshLiveData } = useApp();
  const isTr = locale === "tr";

  const [tab, setTab] = useState<TabId>(
    initialTab === "housing" || initialTab === "personal" ? initialTab : "deposit"
  );

  useEffect(() => {
    trackMobileEvent("calculator_open", { calcId: "bank-rates", locale, screen: "bank-rates" });
  }, [locale]);

  useEffect(() => {
    if (initialTab === "housing" || initialTab === "personal" || initialTab === "deposit") {
      setTab(initialTab);
    }
  }, [initialTab]);

  const [depPrincipal, setDepPrincipal] = useState(500000);
  const [depDays, setDepDays] = useState(32);
  const [depStopaj, setDepStopaj] = useState(bankRates.tr.defaultDepositStopajPct || 17.5);

  const [housingPrincipal, setHousingPrincipal] = useState(2000000);
  const [housingMonths, setHousingMonths] = useState(120);

  const [personalPrincipal, setPersonalPrincipal] = useState(250000);
  const [personalMonths, setPersonalMonths] = useState(24);

  const rankedDeposits = useMemo(() => {
    return bankRates.tr.deposits32Day
      .map((b) => {
        const res = calculateDeposit({
          principal: depPrincipal,
          annualRatePct: b.ratePct,
          termDays: depDays,
          withholdingTaxPct: depStopaj,
          renewalCycles: 1,
        });
        return { ...b, netInterest: res.totalNetInterest, finalBalance: res.finalBalance };
      })
      .sort((a, b) => b.netInterest - a.netInterest);
  }, [bankRates, depPrincipal, depDays, depStopaj]);

  const rankedHousing = useMemo(() => {
    return bankRates.tr.housingLoans
      .map((b) => {
        const res = calculateLoan({
          principal: housingPrincipal,
          ratePct: b.monthlyRatePct,
          ratePeriod: "monthly",
          termMonths: housingMonths,
          kkdfPct: 0,
          bsmvPct: 0,
        });
        return { ...b, monthly: res.monthlyPrincipalInterest, total: res.totalPayment };
      })
      .sort((a, b) => a.monthly - b.monthly);
  }, [bankRates, housingPrincipal, housingMonths]);

  const rankedPersonal = useMemo(() => {
    return bankRates.tr.personalLoans
      .map((b) => {
        const res = calculateLoan({
          principal: personalPrincipal,
          ratePct: b.monthlyRatePct,
          ratePeriod: "monthly",
          termMonths: personalMonths,
          kkdfPct: 15,
          bsmvPct: 15,
        });
        return { ...b, monthly: res.monthlyPrincipalInterest, total: res.totalPayment };
      })
      .sort((a, b) => a.monthly - b.monthly);
  }, [bankRates, personalPrincipal, personalMonths]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshingLive}
          onRefresh={() => refreshLiveData()}
          tintColor={colors.emerald}
        />
      }
    >
      <Stack.Screen
        options={{
          title: isTr ? "Banka Faiz Oranları" : "Live Bank Rates",
        }}
      />

      {/* Top Live Ribbon */}
      <View style={[styles.ribbon, { backgroundColor: colors.emeraldSoft, borderColor: colors.emeraldBorder }]}>
        <TrendingUp size={15} color={colors.emeraldDark} />
        <Text style={[styles.ribbonText, { color: colors.emeraldDark }]}>
          {isTr
            ? `TCMB Politika: %${bankRates.tr.tcmbPolicyRatePct} • Güncel: ${bankRates.lastUpdated} • Canlı Senkron`
            : `CBRT Policy: ${bankRates.tr.tcmbPolicyRatePct}% • Updated ${bankRates.lastUpdated}`}
        </Text>
      </View>

      <SegmentedTabs<TabId>
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "deposit", label: isTr ? "Mevduat (13)" : "Deposits (13)" },
          { id: "housing", label: isTr ? "Konut (10)" : "Housing (10)" },
          { id: "personal", label: isTr ? "İhtiyaç (10)" : "Personal (10)" },
        ]}
      />

      {tab === "deposit" ? (
        <>
          <PillPresets
            selectedValue={depPrincipal}
            onSelect={setDepPrincipal}
            items={[
              { label: "100 Bin", value: 100000 },
              { label: "250 Bin", value: 250000 },
              { label: "500 Bin", value: 500000 },
              { label: "1 Milyon", value: 1000000 },
              { label: "2,5 Milyon", value: 2500000 },
            ]}
          />
          <FinSliderField
            label={isTr ? "Mevduat Anaparası (TL)" : "Deposit Principal"}
            value={depPrincipal}
            onChange={setDepPrincipal}
            min={10000}
            max={10000000}
            step={25000}
            prefix="₺"
          />
          <FinSliderField
            label={isTr ? "Vade Süresi (Gün)" : "Term (Days)"}
            value={depDays}
            onChange={setDepDays}
            min={1}
            max={366}
            step={1}
            suffix={isTr ? "gün" : "d"}
          />
          <FinSliderField
            label={isTr ? "Stopaj Vergisi Oranı (%)" : "Withholding Tax (%)"}
            value={depStopaj}
            onChange={setDepStopaj}
            min={0}
            max={35}
            step={0.5}
            suffix="%"
            hint={isTr ? "Kasım 2026 ≤6 ay standart: %17,5" : "Nov 2026 ≤6mo: 17.5%"}
          />

          <View style={[styles.listCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {rankedDeposits.map((item, idx) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  router.push("/calculator/deposit");
                }}
                style={[styles.row, idx > 0 && { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth }]}
              >
                <View style={[styles.avatar, { backgroundColor: item.color }]}>
                  <Text style={styles.avatarText}>{item.bank.slice(0, 2).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={[styles.bankName, { color: colors.text }]}>{item.bank}</Text>
                    {idx === 0 ? (
                      <View style={[styles.topTag, { backgroundColor: colors.emeraldSoft }]}>
                        <Text style={[styles.topTagText, { color: colors.emeraldDark }]}>
                          {isTr ? "EN YÜKSEK" : "TOP"}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text numberOfLines={1} style={[styles.prodText, { color: colors.textMuted }]}>
                    {item.product} • {isTr ? "Sonu" : "End"}: {formatCurrency(item.finalBalance, "TRY", 0)}
                    {"checkedAt" in item && item.checkedAt ? ` • ${item.checkedAt}` : ""}
                  </Text>
                </View>
                <View style={styles.rightCol}>
                  <Text style={[styles.rateVal, { color: colors.emeraldDark }]}>
                    %{item.ratePct.toFixed(2).replace(".", ",")}
                  </Text>
                  <Text style={[styles.moneyVal, { color: colors.text }]}>
                    +{formatCurrency(item.netInterest, "TRY", 0)}
                  </Text>
                </View>
                {"sourceUrl" in item && item.sourceUrl ? (
                  <Pressable
                    hitSlop={8}
                    onPress={() => Linking.openURL(String(item.sourceUrl)).catch(() => {})}
                  >
                    <ExternalLink size={14} color={colors.textMuted} />
                  </Pressable>
                ) : null}
              </Pressable>
            ))}
          </View>
        </>
      ) : (
        <>
          <PillPresets
            selectedValue={tab === "housing" ? housingPrincipal : personalPrincipal}
            onSelect={tab === "housing" ? setHousingPrincipal : setPersonalPrincipal}
            items={
              tab === "housing"
                ? [
                    { label: "1 Milyon", value: 1000000 },
                    { label: "2 Milyon", value: 2000000 },
                    { label: "3,5 Milyon", value: 3500000 },
                    { label: "5 Milyon", value: 5000000 },
                  ]
                : [
                    { label: "100 Bin", value: 100000 },
                    { label: "250 Bin", value: 250000 },
                    { label: "500 Bin", value: 500000 },
                    { label: "1 Milyon", value: 1000000 },
                  ]
            }
          />
          <FinSliderField
            label={isTr ? "Kredi Tutarı (TL)" : "Loan Amount (TRY)"}
            value={tab === "housing" ? housingPrincipal : personalPrincipal}
            onChange={tab === "housing" ? setHousingPrincipal : setPersonalPrincipal}
            min={25000}
            max={tab === "housing" ? 15000000 : 2000000}
            step={tab === "housing" ? 50000 : 10000}
            prefix="₺"
          />
          <FinSliderField
            label={isTr ? "Vade (Ay)" : "Term (Months)"}
            value={tab === "housing" ? housingMonths : personalMonths}
            onChange={tab === "housing" ? setHousingMonths : setPersonalMonths}
            min={6}
            max={tab === "housing" ? 180 : 36}
            step={6}
            suffix={isTr ? "ay" : "mo"}
            hint={tab === "housing" ? "Konut: %0 KKDF/BSMV" : "İhtiyaç: %15 KKDF + %15 BSMV"}
          />

          <View style={[styles.listCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {(tab === "housing" ? rankedHousing : rankedPersonal).map((item, idx) => (
              <Pressable
                key={item.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  router.push("/calculator/loan");
                }}
                style={[styles.row, idx > 0 && { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth }]}
              >
                <View style={[styles.avatar, { backgroundColor: item.color }]}>
                  <Text style={styles.avatarText}>{item.bank.slice(0, 2).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={[styles.bankName, { color: colors.text }]}>{item.bank}</Text>
                    {idx === 0 ? (
                      <View style={[styles.topTag, { backgroundColor: colors.emeraldSoft }]}>
                        <Text style={[styles.topTagText, { color: colors.emeraldDark }]}>
                          {isTr ? "EN UYGUN" : "LOWEST"}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text numberOfLines={1} style={[styles.prodText, { color: colors.textMuted }]}>
                    {item.product} • {isTr ? "Toplam" : "Total"}: {formatCurrency(item.total, "TRY", 0)}
                    {"checkedAt" in item && item.checkedAt ? ` • ${item.checkedAt}` : ""}
                  </Text>
                </View>
                <View style={styles.rightCol}>
                  <Text style={[styles.rateVal, { color: colors.emeraldDark }]}>
                    %{item.monthlyRatePct.toFixed(2).replace(".", ",")}
                  </Text>
                  <Text style={[styles.moneyVal, { color: colors.text }]}>
                    {formatCurrency(item.monthly, "TRY", 0)}/{isTr ? "ay" : "mo"}
                  </Text>
                </View>
                {"sourceUrl" in item && item.sourceUrl ? (
                  <Pressable
                    hitSlop={8}
                    onPress={() => Linking.openURL(String(item.sourceUrl)).catch(() => {})}
                  >
                    <ExternalLink size={14} color={colors.textMuted} />
                  </Pressable>
                ) : null}
              </Pressable>
            ))}
          </View>
        </>
      )}

      <Pressable
        onPress={() => router.push(tab === "deposit" ? "/calculator/deposit" : "/calculator/loan")}
        style={styles.ctaBar}
      >
        <Building2 size={18} color="#34D399" />
        <Text style={styles.ctaText}>
          {tab === "deposit"
            ? isTr ? "Detaylı Bileşik Mevduat Hesaplayıcıyı Aç" : "Open Full Rollover Deposit Calculator"
            : isTr ? "Detaylı Kredi Ödeme Planını Aç" : "Open Full Loan Amortization Calculator"}
        </Text>
        <ArrowRight size={17} color="#FFFFFF" />
      </Pressable>

      <AdMobBanner placement="bottom" locale={locale} />

      <View style={[styles.disclaimerBox, { backgroundColor: colors.surfaceAlt }]}>
        <Info size={14} color={colors.textMuted} />
        <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
          {isTr ? bankRates.disclaimerTr : bankRates.disclaimerEn}
        </Text>
      </View>

      <View style={styles.footerTrust}>
        <ShieldCheck size={14} color={colors.emerald} />
        <Text style={[styles.footerTrustText, { color: colors.textMuted }]}>
          api.finvalio.com/v1/bank-rates
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  ribbon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginBottom: 12,
  },
  ribbonText: { flex: 1, fontSize: 12, fontWeight: "800" },
  listCard: { borderRadius: 18, borderWidth: 1, overflow: "hidden", marginTop: 4, marginBottom: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  avatar: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFFFFF", fontSize: 11, fontWeight: "900" },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  bankName: { fontSize: 14, fontWeight: "800" },
  topTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  topTagText: { fontSize: 9, fontWeight: "900" },
  prodText: { fontSize: 11, marginTop: 2 },
  rightCol: { alignItems: "flex-end" },
  rateVal: { fontSize: 13, fontWeight: "900", fontVariant: ["tabular-nums"] },
  moneyVal: { fontSize: 13, fontWeight: "800", marginTop: 2, fontVariant: ["tabular-nums"] },
  ctaBar: {
    backgroundColor: "#0B1F3A",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  ctaText: { flex: 1, color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  disclaimerBox: { flexDirection: "row", gap: 8, borderRadius: 12, padding: 12, marginTop: 6 },
  disclaimerText: { flex: 1, fontSize: 11, lineHeight: 16 },
  footerTrust: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, marginTop: 12 },
  footerTrustText: { fontSize: 11, fontWeight: "600" },
});
