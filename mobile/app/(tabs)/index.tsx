import React from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { ArrowRight, Bell, Globe, ShieldCheck, Sparkles, TrendingUp } from "lucide-react-native";
import { AdMobBanner } from "@/components/AdMobBanner";
import { CalcIcon } from "@/components/CalcIcon";
import { useApp } from "@/context/AppContext";
import { useTheme } from "@/theme/ThemeContext";
import { CALCULATORS, getCalculatorById } from "@/engine/calculators/registry";

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    locale,
    setLocale,
    rates,
    bankRates,
    fx,
    announcements,
    favorites,
    isRefreshingLive,
    refreshLiveData,
  } = useApp();
  const isTr = locale === "tr";

  const pinnedCalcs = favorites
    .map((id) => {
      try {
        return getCalculatorById(id);
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .slice(0, 6);

  const openCalc = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    router.push(`/calculator/${id}`);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshingLive}
            onRefresh={() => refreshLiveData()}
            tintColor={colors.emerald}
          />
        }
      >
        {/* Top Brand Row */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={[styles.logoBox, { backgroundColor: colors.navy }]}>
              <Text style={styles.logoText}>F</Text>
            </View>
            <View>
              <Text style={[styles.brandName, { color: colors.text }]}>FinValio</Text>
              <Text style={[styles.brandSub, { color: colors.textMuted }]}>
                {isTr ? "2026–2027 Finans Asistanı" : "2026–2027 Finance Suite"}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setLocale(isTr ? "en" : "tr");
            }}
            style={[styles.langBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Globe size={14} color={colors.emerald} />
            <Text style={[styles.langText, { color: colors.text }]}>{isTr ? "EN" : "TR"}</Text>
          </Pressable>
        </View>

        {/* Hero Banner Card */}
        <LinearGradient
          colors={["#0B1F3A", "#0F2E52", "#065F46"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroBadge}>
            <Sparkles size={13} color="#34D399" />
            <Text style={styles.heroBadgeText}>
              {isTr
                ? `GÜNCEL VERİ • ${rates.lastUpdated}`
                : `VERIFIED DATA • ${rates.lastUpdated}`}
            </Text>
          </View>

          <Text style={styles.heroTitle}>
            {isTr
              ? "2027 Zamları, Maaş, Kredi & Vergini Saniyeler İçinde Hesapla"
              : "Exact 2026–2027 Paycheck, Tax, Loan & 50-State Calculators"}
          </Text>
          <Text style={styles.heroDesc}>
            {isTr
              ? `%27,83 Resmî Gazete YDO, 4 aylık %${rates.tr.jan2027Memur4MonthConfirmedTotalPct} memur zammı, 2026 brüt-net bordro ve 14 ücretsiz araç çevrimdışı cebinde.`
              : `2026–2027 IRS brackets, +${rates.us.cola2027OfficialPct}% SSA COLA, all 50 US states & 14 offline-ready precision financial engines.`}
          </Text>

          <Pressable onPress={() => openCalc("raises-2027")} style={styles.heroCta}>
            <Text style={styles.heroCtaText}>
              {isTr ? "Ocak 2027 Zam & %27,83 YDO Hesapla" : "Explore 2027 Raises & IRS Tax"}
            </Text>
            <ArrowRight size={16} color="#064E3B" />
          </Pressable>
        </LinearGradient>

        {/* Live Oracle Cloud FX Ticker */}
        <View style={[styles.fxCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.fxHeader}>
            <View style={styles.fxTitleRow}>
              <TrendingUp size={15} color={colors.emerald} />
              <Text style={[styles.fxTitle, { color: colors.text }]}>
                {isTr ? "Canlı Piyasa & Resmi Oranlar" : "Live FX & Official Benchmarks"}
              </Text>
            </View>
            <Text style={[styles.fxSource, { color: colors.textMuted }]}>{fx.source}</Text>
          </View>
          <View style={styles.fxGrid}>
            <View style={[styles.fxPill, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={[styles.fxLabel, { color: colors.textMuted }]}>USD / TRY</Text>
              <Text style={[styles.fxVal, { color: colors.text }]}>
                {fx.usdTry ? `₺${fx.usdTry.toFixed(2)}` : "—"}
              </Text>
            </View>
            <View style={[styles.fxPill, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={[styles.fxLabel, { color: colors.textMuted }]}>EUR / TRY</Text>
              <Text style={[styles.fxVal, { color: colors.text }]}>
                {fx.eurTry ? `₺${fx.eurTry.toFixed(2)}` : "—"}
              </Text>
            </View>
            <View style={[styles.fxPill, { backgroundColor: colors.surfaceAlt }]}>
              <Text style={[styles.fxLabel, { color: colors.textMuted }]}>
                {isTr ? "2027 YDO" : "2027 COLA"}
              </Text>
              <Text style={[styles.fxVal, { color: colors.emeraldDark }]}>
                {isTr ? `%${rates.tr.ydo2027OfficialPct}` : `+${rates.us.cola2027OfficialPct}%`}
              </Text>
            </View>
          </View>
        </View>

        {/* Bank Rates Quick Compare Strip */}
        <View style={styles.bankStripRow}>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              router.push("/bank-rates?tab=deposit");
            }}
            style={[styles.bankStripCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.bankStripLabel, { color: colors.textMuted }]}>
              {isTr ? "EN YÜKSEK MEVDUAT" : "TOP TR DEPOSIT"}
            </Text>
            <Text style={[styles.bankStripVal, { color: colors.emeraldDark }]}>
              %{bankRates.tr.deposits32Day[0]?.ratePct.toFixed(1).replace(".", ",")}
            </Text>
            <Text numberOfLines={1} style={[styles.bankStripSub, { color: colors.textSecondary }]}>
              {bankRates.tr.deposits32Day[0]?.bank} • {isTr ? "13 Banka →" : "13 Banks →"}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              router.push("/bank-rates?tab=housing");
            }}
            style={[styles.bankStripCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.bankStripLabel, { color: colors.textMuted }]}>
              {isTr ? "EN UYGUN KONUT KREDİSİ" : "LOWEST TR MORTGAGE"}
            </Text>
            <Text style={[styles.bankStripVal, { color: colors.emeraldDark }]}>
              %{bankRates.tr.housingLoans[0]?.monthlyRatePct.toFixed(2).replace(".", ",")}
            </Text>
            <Text numberOfLines={1} style={[styles.bankStripSub, { color: colors.textSecondary }]}>
              {bankRates.tr.housingLoans[0]?.bank} • {isTr ? "10 Banka →" : "10 Banks →"}
            </Text>
          </Pressable>
        </View>

        {/* Dynamic Announcement Card from Oracle Cloud */}
        {announcements.slice(0, 1).map((a) => (
          <Pressable
            key={a.id}
            onPress={() => openCalc(a.targetCalc)}
            style={[
              styles.annCard,
              { backgroundColor: colors.emeraldSoft, borderColor: colors.emeraldBorder },
            ]}
          >
            <View style={styles.annTop}>
              <Bell size={14} color={colors.emeraldDark} />
              <Text style={[styles.annBadge, { color: colors.emeraldDark }]}>{a.badge}</Text>
            </View>
            <Text style={[styles.annTitle, { color: colors.text }]}>{a.title}</Text>
            <Text style={[styles.annBody, { color: colors.textSecondary }]}>{a.body}</Text>
          </Pressable>
        ))}

        {/* Pinned / Favorite Calculators */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {isTr ? "Hızlı Erişim & Favoriler" : "Quick Access & Favorites"}
          </Text>
          <Pressable onPress={() => router.push("/(tabs)/tools")}>
            <Text style={[styles.seeAll, { color: colors.emerald }]}>
              {isTr ? `Tümü (${CALCULATORS.length})` : `All (${CALCULATORS.length})`}
            </Text>
          </Pressable>
        </View>

        <View style={styles.grid2}>
          {pinnedCalcs.map((calc) => {
            if (!calc) return null;
            const c = calc[locale];
            return (
              <Pressable
                key={calc.id}
                onPress={() => openCalc(calc.id)}
                style={[
                  styles.toolCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={[styles.iconWrap, { backgroundColor: colors.emeraldSoft }]}>
                  <CalcIcon name={calc.icon} size={19} color={colors.emeraldDark} />
                </View>
                <Text numberOfLines={2} style={[styles.toolName, { color: colors.text }]}>
                  {c.shortName}
                </Text>
                <Text numberOfLines={1} style={[styles.toolBadge, { color: colors.textMuted }]}>
                  {c.badge}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <AdMobBanner placement="inline" locale={locale} />

        {/* Trust Footer */}
        <View style={[styles.trustBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ShieldCheck size={16} color={colors.emerald} />
          <Text style={[styles.trustText, { color: colors.textMuted }]}>
            {isTr
              ? "Verileriniz cihazınızda kalır. Tüm hesaplamalar internetsiz (offline) çalışır."
              : "100% private on-device math. All 14 calculators work completely offline."}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 28 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { color: "#10B981", fontSize: 20, fontWeight: "900" },
  brandName: { fontSize: 19, fontWeight: "900", letterSpacing: -0.4 },
  brandSub: { fontSize: 11, fontWeight: "600" },
  langBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  langText: { fontSize: 12, fontWeight: "800" },
  heroCard: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    backgroundColor: "rgba(16,185,129,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    marginBottom: 10,
  },
  heroBadgeText: { color: "#A7F3D0", fontSize: 11, fontWeight: "800" },
  heroTitle: { color: "#FFFFFF", fontSize: 21, fontWeight: "900", lineHeight: 27 },
  heroDesc: { color: "#CBD5E1", fontSize: 13, lineHeight: 19, marginTop: 8 },
  heroCta: {
    marginTop: 14,
    backgroundColor: "#34D399",
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  heroCtaText: { color: "#064E3B", fontSize: 13, fontWeight: "800" },
  fxCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  fxHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  fxTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  fxTitle: { fontSize: 13, fontWeight: "800" },
  fxSource: { fontSize: 11, fontWeight: "600" },
  fxGrid: { flexDirection: "row", gap: 8 },
  fxPill: { flex: 1, borderRadius: 12, padding: 10, alignItems: "center" },
  fxLabel: { fontSize: 10, fontWeight: "700" },
  fxVal: { fontSize: 15, fontWeight: "900", marginTop: 3, fontVariant: ["tabular-nums"] },
  bankStripRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  bankStripCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 12 },
  bankStripLabel: { fontSize: 9, fontWeight: "800", letterSpacing: 0.3 },
  bankStripVal: { fontSize: 20, fontWeight: "900", marginTop: 4, fontVariant: ["tabular-nums"] },
  bankStripSub: { fontSize: 11, fontWeight: "700", marginTop: 3 },
  annCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  annTop: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  annBadge: { fontSize: 11, fontWeight: "900" },
  annTitle: { fontSize: 14, fontWeight: "800" },
  annBody: { fontSize: 12, lineHeight: 18, marginTop: 3 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: "900" },
  seeAll: { fontSize: 13, fontWeight: "800" },
  grid2: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 10 },
  toolCard: {
    width: "48.3%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  toolName: { fontSize: 14, fontWeight: "800", lineHeight: 18 },
  toolBadge: { fontSize: 11, fontWeight: "600", marginTop: 4 },
  trustBar: {
    marginTop: 6,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  trustText: { flex: 1, fontSize: 11, lineHeight: 16, fontWeight: "600" },
});
