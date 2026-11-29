import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { Building2, ChevronRight, Heart, Search } from "lucide-react-native";
import { CalcIcon } from "@/components/CalcIcon";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/theme/ThemeContext";
import {
  CALCULATORS,
  CATEGORY_LABELS,
  type CalculatorCategory,
} from "@/engine/calculators/registry";

const CATEGORIES: ("all" | CalculatorCategory)[] = [
  "all",
  "income",
  "credit",
  "investing",
  "housing",
  "business",
];

export default function ToolsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { locale, favorites, toggleFavorite } = useApp();
  const isTr = locale === "tr";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | CalculatorCategory>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CALCULATORS.filter((c) => {
      if (category !== "all" && c.category !== category) return false;
      if (!q) return true;
      const loc = c[locale];
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.shortName.toLowerCase().includes(q) ||
        loc.tagline.toLowerCase().includes(q)
      );
    });
  }, [query, category, locale]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.text }]}>
          {isTr ? "Tüm Hesaplayıcılar" : "All Calculators"}
        </Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>
          {isTr
            ? `${CALCULATORS.length} ücretsiz, reklamsız kesintisiz hesaplama aracı`
            : `${CALCULATORS.length} verified 2026–2027 offline-ready financial tools`}
        </Text>

        {/* Dedicated Live Bank Rates Hub Banner */}
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            router.push("/bank-rates");
          }}
          style={[styles.bankHubCard, { backgroundColor: colors.navy }]}
        >
          <Building2 size={22} color="#34D399" />
          <View style={{ flex: 1 }}>
            <Text style={styles.bankHubTitle}>
              {isTr ? "Bankaların Güncel Mevduat & Kredi Oranları" : "Live Bank Deposit & Loan Rates"}
            </Text>
            <Text style={styles.bankHubSub}>
              {isTr ? "13 mevduat + 20 kredi bankasını anlık karşılaştır" : "Compare 13 deposit & 20 loan rates live"}
            </Text>
          </View>
          <ChevronRight size={19} color="#34D399" />
        </Pressable>

        {/* Search Input */}
        <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={17} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={isTr ? "Maaş, MTV, tapu, kredi, fazla mesai ara..." : "Search salary, mortgage, FIRE, overtime..."}
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>

        {/* Category Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          <View style={styles.catRow}>
            {CATEGORIES.map((cat) => {
              const active = cat === category;
              const label = cat === "all" ? (isTr ? "Tümü" : "All") : CATEGORY_LABELS[cat][locale];
              return (
                <Pressable
                  key={cat}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setCategory(cat);
                  }}
                  style={[
                    styles.catPill,
                    {
                      backgroundColor: active ? colors.emerald : colors.surface,
                      borderColor: active ? colors.emerald : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.catText, { color: active ? "#FFFFFF" : colors.textSecondary }]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {/* List */}
        {filtered.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              {isTr ? "Aramanızla eşleşen hesaplayıcı bulunamadı." : "No matching calculators found."}
            </Text>
          </View>
        ) : (
          filtered.map((calc) => {
            const loc = calc[locale];
            const isFav = favorites.includes(calc.id);
            return (
              <Pressable
                key={calc.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  router.push(`/calculator/${calc.id}`);
                }}
                style={[styles.rowCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <View style={[styles.iconBox, { backgroundColor: colors.emeraldSoft }]}>
                  <CalcIcon name={calc.icon} size={20} color={colors.emeraldDark} />
                </View>
                <View style={styles.rowBody}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>{loc.shortName}</Text>
                  <Text numberOfLines={2} style={[styles.rowDesc, { color: colors.textMuted }]}>
                    {loc.tagline}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    toggleFavorite(calc.id);
                  }}
                  hitSlop={10}
                  style={styles.favBtn}
                >
                  <Heart
                    size={18}
                    color={isFav ? "#EF4444" : colors.textMuted}
                    fill={isFav ? "#EF4444" : "transparent"}
                  />
                </Pressable>
                <ChevronRight size={18} color={colors.textMuted} />
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: "900", letterSpacing: -0.4 },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 14 },
  bankHubCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  bankHubTitle: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  bankHubSub: { color: "#A7F3D0", fontSize: 11, fontWeight: "600", marginTop: 2 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, fontWeight: "600", padding: 0 },
  catScroll: { marginBottom: 14 },
  catRow: { flexDirection: "row", gap: 8 },
  catPill: {
    borderRadius: 99,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  catText: { fontSize: 12, fontWeight: "700" },
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  rowBody: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: "800" },
  rowDesc: { fontSize: 12, lineHeight: 17, marginTop: 2 },
  favBtn: { padding: 4 },
  emptyBox: { borderRadius: 16, borderWidth: 1, padding: 24, alignItems: "center" },
  emptyText: { fontSize: 13, fontWeight: "600" },
});
