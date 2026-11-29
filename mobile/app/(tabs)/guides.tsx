import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { BookOpen, ChevronRight, Clock } from "lucide-react-native";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/theme/ThemeContext";
import { GUIDES } from "@/engine/guides";

export default function GuidesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { locale } = useApp();
  const isTr = locale === "tr";

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: colors.text }]}>
          {isTr ? "Finans & Vergi Rehberleri" : "Finance & Tax Guides"}
        </Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>
          {isTr
            ? `${GUIDES.length} uzman onaylı 2026–2027 strateji ve mevzuat rehberi`
            : `${GUIDES.length} verified 2026–2027 tax, payroll & investing playbooks`}
        </Text>

        {GUIDES.map((guide) => {
          const g = guide[locale];
          return (
            <Pressable
              key={guide.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                router.push(`/guide/${guide.id}`);
              }}
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.metaRow}>
                <View style={[styles.badge, { backgroundColor: colors.emeraldSoft }]}>
                  <BookOpen size={12} color={colors.emeraldDark} />
                  <Text style={[styles.badgeText, { color: colors.emeraldDark }]}>{g.categoryLabel}</Text>
                </View>
                <View style={styles.timeRow}>
                  <Clock size={12} color={colors.textMuted} />
                  <Text style={[styles.timeText, { color: colors.textMuted }]}>
                    {g.readTimeMin} {isTr ? "dk" : "min"}
                  </Text>
                </View>
              </View>

              <Text style={[styles.cardTitle, { color: colors.text }]}>{g.title}</Text>
              <Text numberOfLines={2} style={[styles.cardExcerpt, { color: colors.textMuted }]}>
                {g.excerpt}
              </Text>

              <View style={styles.readMoreRow}>
                <Text style={[styles.readMore, { color: colors.emerald }]}>
                  {isTr ? "Rehberi Oku" : "Read Guide"}
                </Text>
                <ChevronRight size={15} color={colors.emerald} />
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: "900", letterSpacing: -0.4 },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 16 },
  card: { borderRadius: 16, borderWidth: 1, padding: 15, marginBottom: 12 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
  },
  badgeText: { fontSize: 11, fontWeight: "800" },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  timeText: { fontSize: 11, fontWeight: "600" },
  cardTitle: { fontSize: 16, fontWeight: "800", lineHeight: 22 },
  cardExcerpt: { fontSize: 13, lineHeight: 19, marginTop: 5 },
  readMoreRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 10 },
  readMore: { fontSize: 12, fontWeight: "800" },
});
