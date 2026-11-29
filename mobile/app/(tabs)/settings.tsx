import React, { useEffect, useState } from "react";
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { Bell, ExternalLink, Globe, Moon, RefreshCw, ShieldCheck } from "lucide-react-native";
import { SegmentedTabs } from "@/components/UiPrimitives";
import { useApp } from "@/context/AppContext";
import {
  isPrivacyOptionsRequired,
  openAdPrivacyOptions,
  subscribeAdsConsent,
} from "@/lib/adsConsent";
import { useTheme, type ThemeMode } from "@/theme/ThemeContext";

export default function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const [showPrivacyOptions, setShowPrivacyOptions] = useState(isPrivacyOptionsRequired());

  useEffect(() => {
    setShowPrivacyOptions(isPrivacyOptionsRequired());
    return subscribeAdsConsent(() => setShowPrivacyOptions(isPrivacyOptionsRequired()));
  }, []);
  const {
    locale,
    setLocale,
    rates,
    fx,
    isRefreshingLive,
    refreshLiveData,
    pushEnabled,
    enablePushNotifications,
  } = useApp();
  const isTr = locale === "tr";

  const handleTogglePush = async () => {
    Haptics.selectionAsync().catch(() => {});
    const ok = await enablePushNotifications();
    if (!ok) {
      Alert.alert(
        isTr ? "Bildirim İzni Gerekli" : "Notification Permission Needed",
        isTr
          ? "2027 zam ve faiz bildirimleri için telefon ayarlarından FinValio bildirimlerine izin verin."
          : "Enable notifications in your device settings to receive 2027 tax & rate alerts."
      );
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: colors.text }]}>
          {isTr ? "Ayarlar & Canlı Veri" : "Settings & Live Sync"}
        </Text>

        {/* Language */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.rowHeader}>
            <Globe size={18} color={colors.emerald} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {isTr ? "Uygulama Dili" : "App Language"}
            </Text>
          </View>
          <SegmentedTabs
            active={locale}
            onChange={setLocale}
            tabs={[
              { id: "tr", label: "🇹🇷 Türkçe (TR)" },
              { id: "en", label: "🇺🇸 English (US)" },
            ]}
          />
        </View>

        {/* Theme */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.rowHeader}>
            <Moon size={18} color={colors.emerald} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {isTr ? "Görünüm Teması" : "Appearance"}
            </Text>
          </View>
          <SegmentedTabs<ThemeMode>
            active={mode}
            onChange={setMode}
            tabs={[
              { id: "system", label: isTr ? "Sistem" : "System" },
              { id: "light", label: isTr ? "Açık" : "Light" },
              { id: "dark", label: isTr ? "Koyu" : "Dark" },
            ]}
          />
        </View>

        {/* Push Notifications */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <View style={styles.rowHeader}>
                <Bell size={18} color={colors.emerald} />
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {isTr ? "Oran & 2027 Zam Bildirimleri" : "Official Rate & Tax Alerts"}
                </Text>
              </View>
              <Text style={[styles.cardSub, { color: colors.textMuted }]}>
                {isTr
                  ? "Asgari ücret, memur/emekli zammı, TÜFE kira sınırı ve TCMB kararları açıklandığında anında bildirim al."
                  : "Get instant alerts when IRS brackets, SSA COLA, or Turkey official rates update."}
              </Text>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={handleTogglePush}
              trackColor={{ false: colors.border, true: colors.emerald }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Live Oracle Cloud API Sync */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.rowHeader}>
            <RefreshCw size={18} color={colors.emerald} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {isTr ? "Canlı Oran & Kur Sunucusu" : "Live Rates & FX Sync"}
            </Text>
          </View>
          <Text style={[styles.cardSub, { color: colors.textMuted }]}>
            {isTr
              ? `Son resmi veri: ${rates.lastUpdated} • Kaynak: api.finvalio.com (${fx.source})`
              : `Latest verified table: ${rates.lastUpdated} • Source: api.finvalio.com (${fx.source})`}
          </Text>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              refreshLiveData();
            }}
            style={[styles.syncBtn, { backgroundColor: colors.emeraldSoft, borderColor: colors.emeraldBorder }]}
          >
            <Text style={[styles.syncBtnText, { color: colors.emeraldDark }]}>
              {isRefreshingLive
                ? isTr ? "Güncelleniyor..." : "Syncing..."
                : isTr ? "Şimdi Güncelle" : "Sync Now"}
            </Text>
          </Pressable>
        </View>

        {/* Legal & Web Links */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.rowHeader}>
            <ShieldCheck size={18} color={colors.emerald} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              {isTr ? "Gizlilik & Yasal Bilgiler" : "Privacy & Legal"}
            </Text>
          </View>
          {showPrivacyOptions ? (
            <Pressable
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                openAdPrivacyOptions().catch(() => {});
              }}
              style={[styles.linkRow, { borderTopColor: colors.border }]}
            >
              <Text style={[styles.linkText, { color: colors.emeraldDark }]}>
                {isTr ? "Reklam Gizliliği Tercihlerini Yönet (GDPR)" : "Manage Ad Privacy Options (GDPR)"}
              </Text>
              <ShieldCheck size={15} color={colors.emerald} />
            </Pressable>
          ) : null}
          {[
            {
              label: isTr ? "Gizlilik Politikası (finvalio.com)" : "Privacy Policy",
              url: isTr ? "https://finvalio.com/tr/gizlilik/" : "https://finvalio.com/en/privacy/",
            },
            {
              label: isTr ? "Yasal Uyarı & Metodoloji" : "Financial Disclaimer",
              url: isTr ? "https://finvalio.com/tr/yasal-uyari/" : "https://finvalio.com/en/disclaimer/",
            },
            {
              label: isTr ? "Kullanım Şartları" : "Terms of Service",
              url: isTr ? "https://finvalio.com/tr/kullanim-sartlari/" : "https://finvalio.com/en/terms/",
            },
          ].map((link) => (
            <Pressable
              key={link.url}
              onPress={() => Linking.openURL(link.url).catch(() => {})}
              style={[styles.linkRow, { borderTopColor: colors.border }]}
            >
              <Text style={[styles.linkText, { color: colors.textSecondary }]}>{link.label}</Text>
              <ExternalLink size={15} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>

        <Text style={[styles.version, { color: colors.textMuted }]}>
          FinValio Mobile v1.0.1 (OTA Ready) • finvalio.com
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 36 },
  title: { fontSize: 24, fontWeight: "900", letterSpacing: -0.4, marginBottom: 16 },
  card: { borderRadius: 16, borderWidth: 1, padding: 15, marginBottom: 12 },
  rowHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 },
  cardTitle: { fontSize: 15, fontWeight: "800" },
  cardSub: { fontSize: 12, lineHeight: 18 },
  switchRow: { flexDirection: "row", alignItems: "center" },
  syncBtn: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  syncBtnText: { fontSize: 13, fontWeight: "800" },
  linkRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  linkText: { fontSize: 13, fontWeight: "600" },
  version: { textAlign: "center", fontSize: 11, marginTop: 12, fontWeight: "600" },
});
