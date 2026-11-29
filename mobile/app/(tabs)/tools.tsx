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
  type CalculatorDefinition,
} from "@/engine/calculators/registry";

const CATEGORIES: ("all" | CalculatorCategory)[] = [
  "all",
  "income",
  "credit",
  "investing",
  "housing",
  "business",
];

interface ToolListItem {
  id: string;
  route: string;
  category: CalculatorCategory;
  shortName: string;
  name: string;
  tagline: string;
  isBankRates?: boolean;
  calc?: CalculatorDefinition;
}

export default function ToolsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { locale, favorites, toggleFavorite } = useApp();
  const isTr = locale === "tr";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | CalculatorCategory>("all");

  const allTools = useMemo<ToolListItem[]>(() => {
    const bankRatesTool: ToolListItem = {
      id: "bank-rates",
      route: "/bank-rates",
      category: "investing",
      shortName: isTr ? "Banka Mevduat Oranları" : "Bank Deposit Rates",
      name: isTr
        ? "Bankaların Güncel Mevduat & Kredi Faiz Oranları"
        : "Live Bank Deposit, HYSA & Loan Rates",
      tagline: isTr
        ? "13 mevduat ve 10 konut/ihtiyaç kredisi bankasının güncel oranlarıyla net kazanç ve taksit karşılaştırma."
        : "Compare live 2026 bank deposit, US HYSA, mortgage & personal loan rates across top banks.",
      isBankRates: true,
    };

    const list: ToolListItem[] = [];
    for (const c of CALCULATORS) {
      const loc = c[locale];
      list.push({
        id: c.id,
        route: `/calculator/${c.id}`,
        category: c.category,
        shortName: loc.shortName,
        name: loc.name,
        tagline: loc.tagline,
        calc: c,
      });
      if (c.id === "deposit") {
        list.push(bankRatesTool);
      }
    }
    return list;
  }, [isTr, locale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTools.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortName.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q)
      );
    });
  }, [query, category, allTools]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.text }]}>
          {isTr ? "Tüm Hesaplayıcılar" : "All Calculators"}
        </Text>
        <Text style={[styles.sub, { color: colors.textMuted }]}>
          {isTr
            ? `${allTools.length} ücretsiz, çevrimdışı çalışan finans hesaplama aracı`
            : `${allTools.length} verified 2026–2027 offline-ready financial tools`}
        </Text>

        {/* Search Input */}
        <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={17} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={isTr ? "Banka, mevduat, maaş, MTV, tapu, kredi ara..." : "Search bank rates, salary, mortgage, FIRE..."}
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
          filtered.map((item) => {
            const isFav = item.calc ? favorites.includes(item.calc.id) : false;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  router.push(item.route as never);
                }}
                style={[styles.rowCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <View style={[styles.iconBox, { backgroundColor: colors.emeraldSoft }]}>
                  {item.isBankRates || !item.calc ? (
                    <Building2 size={20} color={colors.emeraldDark} />
                  ) : (
                    <CalcIcon name={item.calc.icon} size={20} color={colors.emeraldDark} />
                  )}
                </View>
                <View style={styles.rowBody}>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>{item.shortName}</Text>
                  <Text numberOfLines={2} style={[styles.rowDesc, { color: colors.textMuted }]}>
                    {item.tagline}
                  </Text>
                </View>
                {item.calc ? (
                  <Pressable
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      toggleFavorite(item.calc!.id);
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
                ) : null}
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
