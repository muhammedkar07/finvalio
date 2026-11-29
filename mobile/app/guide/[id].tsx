import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ArrowRight, Calculator } from "lucide-react-native";
import { AdMobBanner } from "@/components/AdMobBanner";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/theme/ThemeContext";
import { GUIDES } from "@/engine/guides";

export default function GuideDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { locale } = useApp();
  const isTr = locale === "tr";

  const guide = GUIDES.find((g) => g.id === id) || GUIDES[0];
  const g = guide[locale];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.scroll}
    >
      <Stack.Screen options={{ title: g.categoryLabel }} />

      <Text style={[styles.title, { color: colors.text }]}>{g.title}</Text>
      <Text style={[styles.meta, { color: colors.textMuted }]}>
        {guide.updatedAt} • {g.readTimeMin} {isTr ? "dk okuma" : "min read"}
      </Text>

      <Pressable
        onPress={() => router.push(`/calculator/${guide.relatedCalculatorId}`)}
        style={styles.ctaBanner}
      >
        <Calculator size={20} color="#34D399" />
        <Text style={styles.ctaText}>
          {isTr ? "İlgili Hesaplayıcıyı Hemen Aç" : "Open Related Calculator"}
        </Text>
        <ArrowRight size={17} color="#FFFFFF" />
      </Pressable>

      {g.sections.map((sec, idx) => (
        <View
          key={idx}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Text style={[styles.secHeading, { color: colors.text }]}>{sec.heading}</Text>
          {sec.paragraphs.map((p, pi) => (
            <Text key={pi} style={[styles.para, { color: colors.textSecondary }]}>
              {p}
            </Text>
          ))}
          {sec.bullets?.map((b, bi) => (
            <Text key={bi} style={[styles.bullet, { color: colors.textSecondary }]}>
              • {b}
            </Text>
          ))}
        </View>
      ))}

      <AdMobBanner placement="bottom" locale={locale} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: "900", lineHeight: 29 },
  meta: { fontSize: 12, fontWeight: "600", marginTop: 6, marginBottom: 14 },
  ctaBanner: {
    backgroundColor: "#0B1F3A",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  ctaText: { flex: 1, color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  card: { borderRadius: 16, borderWidth: 1, padding: 15, marginBottom: 12 },
  secHeading: { fontSize: 16, fontWeight: "800", marginBottom: 8 },
  para: { fontSize: 14, lineHeight: 22, marginBottom: 10 },
  bullet: { fontSize: 13, lineHeight: 20, marginBottom: 6, fontWeight: "600" },
});
