import React, { useEffect } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { ShieldCheck } from "lucide-react-native";
import { AdMobBanner } from "@/components/AdMobBanner";
import { MobileCalculatorRenderer } from "@/components/calculators/MobileCalculatorRenderer";
import { useApp } from "@/context/AppContext";
import { trackMobileEvent } from "@/lib/telemetry";
import { useTheme } from "@/theme/ThemeContext";
import { getCalculatorById, type CalculatorId } from "@/engine/calculators/registry";

export default function CalculatorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { locale, rates } = useApp();
  const isTr = locale === "tr";

  let calc;
  try {
    calc = getCalculatorById(id as CalculatorId);
  } catch {
    calc = getCalculatorById("salary");
  }
  const content = calc[locale];

  useEffect(() => {
    trackMobileEvent("calculator_open", { calcId: calc.id, locale, screen: "calculator" });
  }, [calc.id, locale]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: content.shortName }} />

      <View style={styles.header}>
        <View style={[styles.badge, { backgroundColor: colors.emeraldSoft }]}>
          <Text style={[styles.badgeText, { color: colors.emeraldDark }]}>{content.badge}</Text>
        </View>
        <Text style={[styles.title, { color: colors.text }]}>{content.name}</Text>
        <View style={styles.trustRow}>
          <ShieldCheck size={14} color={colors.emerald} />
          <Text style={[styles.trustText, { color: colors.textMuted }]}>
            {isTr ? `Resmî Veri Güncellemesi: ${rates.lastUpdated}` : `Verified Data: ${rates.lastUpdated}`}
          </Text>
        </View>
      </View>

      <MobileCalculatorRenderer id={calc.id} locale={locale} />

      <AdMobBanner placement="inline" locale={locale} />

      {/* Formula & Methodology */}
      <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.infoHeading, { color: colors.text }]}>{content.formulaTitle}</Text>
        <View style={styles.formulaBox}>
          <Text style={styles.formulaText}>{content.formulaExpression}</Text>
        </View>
        {content.methodologyPoints.map((pt, i) => (
          <Text key={i} style={[styles.bullet, { color: colors.textSecondary }]}>
            • {pt}
          </Text>
        ))}
      </View>

      {/* FAQs */}
      <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.infoHeading, { color: colors.text }]}>
          {isTr ? "Sıkça Sorulan Sorular" : "Frequently Asked Questions"}
        </Text>
        {content.faqs.map((faq, i) => (
          <View key={i} style={[styles.faqItem, i > 0 && { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10 }]}>
            <Text style={[styles.faqQ, { color: colors.text }]}>{faq.question}</Text>
            <Text style={[styles.faqA, { color: colors.textSecondary }]}>{faq.answer}</Text>
          </View>
        ))}
      </View>

      <AdMobBanner placement="bottom" locale={locale} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  header: { marginBottom: 14 },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    marginBottom: 8,
  },
  badgeText: { fontSize: 11, fontWeight: "800" },
  title: { fontSize: 21, fontWeight: "900", lineHeight: 27 },
  trustRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  trustText: { fontSize: 12, fontWeight: "600" },
  infoCard: { borderRadius: 16, borderWidth: 1, padding: 15, marginTop: 12 },
  infoHeading: { fontSize: 16, fontWeight: "800", marginBottom: 10 },
  formulaBox: {
    backgroundColor: "#0F172A",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  formulaText: { color: "#6EE7B7", fontSize: 12, fontWeight: "700" },
  bullet: { fontSize: 13, lineHeight: 20, marginBottom: 6 },
  faqItem: { marginBottom: 10 },
  faqQ: { fontSize: 14, fontWeight: "800", marginBottom: 4 },
  faqA: { fontSize: 13, lineHeight: 19 },
});
