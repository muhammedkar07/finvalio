import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Building2, ChevronDown, ChevronUp, Info } from "lucide-react-native";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/theme/ThemeContext";
import { calculateDeposit, calculateLoan } from "@/engine/calculators";
import { formatCurrency, type Locale } from "@/engine/i18n";

export function BankDepositComparison({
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
  const { colors } = useTheme();
  const { bankRates } = useApp();
  const [expanded, setExpanded] = useState(false);

  const ranked = useMemo(() => {
    const list = bankRates.tr.deposits32Day.map((b) => {
      const calc = calculateDeposit({
        principal,
        annualRatePct: b.ratePct,
        termDays,
        withholdingTaxPct: stopajPct,
        renewalCycles: cycles,
      });
      return { ...b, netInterest: calc.totalNetInterest, finalBalance: calc.finalBalance };
    });
    return list.sort((a, b) => b.netInterest - a.netInterest);
  }, [bankRates, principal, termDays, stopajPct, cycles]);

  const visible = expanded ? ranked : ranked.slice(0, 6);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Building2 size={17} color={colors.emerald} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>
              {isTr ? "Bankaların Güncel Mevduat Oranları" : "Live Turkey Bank Deposit Rates"}
            </Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              {isTr
                ? `TCMB Politika: %${bankRates.tr.tcmbPolicyRatePct.toFixed(0)} • Güncelleme: ${bankRates.lastUpdated} • Oranı uygulamak için bankaya dokun`
                : `CBRT Policy: ${bankRates.tr.tcmbPolicyRatePct}% • Updated ${bankRates.lastUpdated} • Tap a bank to apply`}
            </Text>
          </View>
        </View>
      </View>

      {visible.map((item, idx) => {
        const isPicked = Math.abs(selectedRatePct - item.ratePct) < 0.01;
        return (
          <Pressable
            key={item.id}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onSelectRate(item.ratePct);
            }}
            style={[
              styles.row,
              {
                borderTopColor: colors.border,
                backgroundColor: isPicked ? colors.emeraldSoft : "transparent",
              },
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: item.color }]}>
              <Text style={styles.avatarText}>{item.bank.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.bankTop}>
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
                {item.product}
              </Text>
            </View>
            <View style={styles.rightCol}>
              <Text style={[styles.ratePill, { color: colors.emeraldDark }]}>
                %{item.ratePct.toFixed(2).replace(".", ",")}
              </Text>
              <Text style={[styles.netAmt, { color: colors.text }]}>
                +{formatCurrency(item.netInterest, "TRY", 0)}
              </Text>
            </View>
          </Pressable>
        );
      })}

      {ranked.length > 6 ? (
        <Pressable
          onPress={() => setExpanded((v) => !v)}
          style={[styles.expandBtn, { borderTopColor: colors.border }]}
        >
          <Text style={[styles.expandText, { color: colors.emerald }]}>
            {expanded
              ? isTr ? "Daha Az Göster" : "Show Less"
              : isTr ? `Tüm ${ranked.length} Bankayı Gör` : `Show All ${ranked.length} Banks`}
          </Text>
          {expanded ? (
            <ChevronUp size={15} color={colors.emerald} />
          ) : (
            <ChevronDown size={15} color={colors.emerald} />
          )}
        </Pressable>
      ) : null}

      <View style={[styles.disclaimerBox, { backgroundColor: colors.surfaceAlt }]}>
        <Info size={13} color={colors.textMuted} />
        <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
          {isTr ? bankRates.disclaimerTr : bankRates.disclaimerEn}
        </Text>
      </View>
    </View>
  );
}

export function BankLoanComparison({
  profile,
  principal,
  termMonths,
  selectedRatePct,
  onSelectRate,
  locale,
}: {
  profile: "tr-ihtiyac" | "tr-konut" | "us-mortgage";
  principal: number;
  termMonths: number;
  selectedRatePct: number;
  onSelectRate: (ratePct: number) => void;
  locale: Locale;
}) {
  const isTr = locale === "tr";
  const { colors } = useTheme();
  const { bankRates } = useApp();
  const [expanded, setExpanded] = useState(false);

  const ranked = useMemo(() => {
    if (profile === "us-mortgage") {
      return bankRates.us.mortgages.map((m) => {
        const calc = calculateLoan({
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
          monthly: calc.monthlyPrincipalInterest,
          total: calc.totalPayment,
          currency: "USD" as const,
        };
      });
    }

    const src = profile === "tr-konut" ? bankRates.tr.housingLoans : bankRates.tr.personalLoans;
    const isPersonal = profile === "tr-ihtiyac";
    return src
      .map((b) => {
        const calc = calculateLoan({
          principal,
          ratePct: b.monthlyRatePct,
          ratePeriod: "monthly",
          termMonths,
          kkdfPct: isPersonal ? 15 : 0,
          bsmvPct: isPersonal ? 15 : 0,
        });
        return {
          id: b.id,
          bank: b.bank,
          product: b.product,
          ratePct: b.monthlyRatePct,
          color: b.color,
          monthly: calc.monthlyPrincipalInterest,
          total: calc.totalPayment,
          currency: "TRY" as const,
        };
      })
      .sort((a, b) => a.monthly - b.monthly);
  }, [bankRates, profile, principal, termMonths]);

  const visible = expanded ? ranked : ranked.slice(0, 6);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Building2 size={17} color={colors.emerald} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>
              {profile === "tr-konut"
                ? isTr ? "Bankaların Güncel Konut Kredisi Oranları" : "Turkey Housing Loan Rates"
                : profile === "tr-ihtiyac"
                  ? isTr ? "Bankaların Güncel İhtiyaç Kredisi Oranları" : "Turkey Personal Loan Rates"
                  : "2026 US National Mortgage Benchmarks"}
            </Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              {isTr
                ? `En düşük taksitten sıralı • ${bankRates.lastUpdated} • Seçmek için dokun`
                : `Ranked lowest payment first • Updated ${bankRates.lastUpdated}`}
            </Text>
          </View>
        </View>
      </View>

      {visible.map((item, idx) => {
        const isPicked = Math.abs(selectedRatePct - item.ratePct) < 0.01;
        return (
          <Pressable
            key={item.id}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onSelectRate(item.ratePct);
            }}
            style={[
              styles.row,
              {
                borderTopColor: colors.border,
                backgroundColor: isPicked ? colors.emeraldSoft : "transparent",
              },
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: item.color }]}>
              <Text style={styles.avatarText}>{item.bank.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.bankTop}>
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
                {item.product} • {isTr ? "Toplam" : "Total"}: {formatCurrency(item.total, item.currency, 0)}
              </Text>
            </View>
            <View style={styles.rightCol}>
              <Text style={[styles.ratePill, { color: colors.emeraldDark }]}>
                %{item.ratePct.toFixed(2).replace(".", ",")}
              </Text>
              <Text style={[styles.netAmt, { color: colors.text }]}>
                {formatCurrency(item.monthly, item.currency, 0)}/{isTr ? "ay" : "mo"}
              </Text>
            </View>
          </Pressable>
        );
      })}

      {ranked.length > 6 ? (
        <Pressable
          onPress={() => setExpanded((v) => !v)}
          style={[styles.expandBtn, { borderTopColor: colors.border }]}
        >
          <Text style={[styles.expandText, { color: colors.emerald }]}>
            {expanded
              ? isTr ? "Daha Az Göster" : "Show Less"
              : isTr ? `Tüm ${ranked.length} Bankayı Gör` : `Show All ${ranked.length} Banks`}
          </Text>
          {expanded ? (
            <ChevronUp size={15} color={colors.emerald} />
          ) : (
            <ChevronDown size={15} color={colors.emerald} />
          )}
        </Pressable>
      ) : null}

      <View style={[styles.disclaimerBox, { backgroundColor: colors.surfaceAlt }]}>
        <Info size={13} color={colors.textMuted} />
        <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
          {isTr ? bankRates.disclaimerTr : bankRates.disclaimerEn}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    marginTop: 6,
    marginBottom: 14,
  },
  headerRow: { padding: 14 },
  titleWrap: { flexDirection: "row", alignItems: "flex-start", gap: 9 },
  title: { fontSize: 15, fontWeight: "800" },
  sub: { fontSize: 11, marginTop: 2, lineHeight: 15 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#FFFFFF", fontSize: 11, fontWeight: "900" },
  bankTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  bankName: { fontSize: 13, fontWeight: "800" },
  topTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  topTagText: { fontSize: 9, fontWeight: "900" },
  prodText: { fontSize: 11, marginTop: 2 },
  rightCol: { alignItems: "flex-end" },
  ratePill: { fontSize: 12, fontWeight: "900", fontVariant: ["tabular-nums"] },
  netAmt: { fontSize: 13, fontWeight: "800", marginTop: 2, fontVariant: ["tabular-nums"] },
  expandBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 11,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  expandText: { fontSize: 12, fontWeight: "800" },
  disclaimerBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    padding: 10,
  },
  disclaimerText: { flex: 1, fontSize: 10, lineHeight: 14 },
});
