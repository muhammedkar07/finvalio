import React from "react";
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Bookmark, Share2, Trash2 } from "lucide-react-native";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/theme/ThemeContext";

export default function HistoryScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { locale, history, deleteCalculation, clearHistory } = useApp();
  const isTr = locale === "tr";

  const confirmClear = () => {
    Alert.alert(
      isTr ? "Tüm Kayıtları Sil" : "Clear All History",
      isTr ? "Kaydedilen tüm hesaplamalar cihazdan silinecek." : "Delete all saved calculations from this device?",
      [
        { text: isTr ? "İptal" : "Cancel", style: "cancel" },
        { text: isTr ? "Sil" : "Clear", style: "destructive", onPress: clearHistory },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>
              {isTr ? "Kayıtlı Hesaplamalarım" : "Saved Calculations"}
            </Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>
              {isTr
                ? `${history.length} kayıt cihazınızda güvenle saklanıyor`
                : `${history.length} calculations stored privately on device`}
            </Text>
          </View>
          {history.length > 0 ? (
            <Pressable onPress={confirmClear} style={[styles.clearBtn, { borderColor: colors.border }]}>
              <Text style={[styles.clearText, { color: colors.danger }]}>
                {isTr ? "Temizle" : "Clear"}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {history.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Bookmark size={32} color={colors.emerald} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {isTr ? "Henüz kayıtlı hesaplama yok" : "No saved calculations yet"}
            </Text>
            <Text style={[styles.emptyBody, { color: colors.textMuted }]}>
              {isTr
                ? "Herhangi bir hesaplayıcıda 'Kaydet' butonuna dokunarak sonuçlarınızı burada karşılaştırabilirsiniz."
                : "Tap 'Save' inside any calculator to bookmark and compare your scenarios anytime."}
            </Text>
            <Pressable
              onPress={() => router.push("/(tabs)/tools")}
              style={[styles.ctaBtn, { backgroundColor: colors.emerald }]}
            >
              <Text style={styles.ctaText}>{isTr ? "Hesaplayıcılara Git" : "Browse Calculators"}</Text>
            </Pressable>
          </View>
        ) : (
          history.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                router.push(`/calculator/${item.calcId}`);
              }}
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
                  <Text style={[styles.cardDate, { color: colors.textMuted }]}>
                    {new Date(item.createdAt).toLocaleString(isTr ? "tr-TR" : "en-US")}
                  </Text>
                </View>
                <View style={styles.cardActions}>
                  <Pressable
                    onPress={() =>
                      Share.share({
                        message: `${item.title}\n${item.primaryLabel}: ${item.primaryValue}\n${item.details}\n\nFinValio — https://finvalio.com`,
                      }).catch(() => {})
                    }
                    hitSlop={8}
                    style={styles.smallBtn}
                  >
                    <Share2 size={16} color={colors.textMuted} />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      deleteCalculation(item.id);
                    }}
                    hitSlop={8}
                    style={styles.smallBtn}
                  >
                    <Trash2 size={16} color={colors.danger} />
                  </Pressable>
                </View>
              </View>

              <View style={[styles.valueBox, { backgroundColor: colors.emeraldSoft }]}>
                <Text style={[styles.valLabel, { color: colors.emeraldDark }]}>{item.primaryLabel}</Text>
                <Text style={[styles.valNum, { color: colors.emeraldDark }]}>{item.primaryValue}</Text>
              </View>
              <Text style={[styles.details, { color: colors.textSecondary }]}>{item.details}</Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  title: { fontSize: 24, fontWeight: "900", letterSpacing: -0.4 },
  sub: { fontSize: 13, marginTop: 4 },
  clearBtn: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  clearText: { fontSize: 12, fontWeight: "800" },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    marginTop: 20,
  },
  emptyTitle: { fontSize: 17, fontWeight: "800", marginTop: 12 },
  emptyBody: { fontSize: 13, textAlign: "center", lineHeight: 20, marginTop: 6 },
  ctaBtn: { marginTop: 16, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 11 },
  ctaText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 12 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  cardTitle: { fontSize: 15, fontWeight: "800" },
  cardDate: { fontSize: 11, marginTop: 2 },
  cardActions: { flexDirection: "row", gap: 10 },
  smallBtn: { padding: 4 },
  valueBox: {
    marginTop: 10,
    borderRadius: 12,
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  valLabel: { fontSize: 12, fontWeight: "700" },
  valNum: { fontSize: 16, fontWeight: "900", fontVariant: ["tabular-nums"] },
  details: { fontSize: 12, marginTop: 8, fontWeight: "600" },
});
