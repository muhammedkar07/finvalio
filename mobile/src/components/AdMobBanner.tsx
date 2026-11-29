import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Constants from "expo-constants";
import { useTheme } from "@/theme/ThemeContext";
import type { Locale } from "@/engine/i18n";

/**
 * Policy-compliant Google AdMob Banner Adapter.
 * - Inside Expo Go (development preview), renders nothing or a subtle preview frame so Expo Go never crashes.
 * - Inside EAS Development / Production Builds (Google Play & Apple App Store) with `react-native-google-mobile-ads`
 *   installed and real Ad Unit IDs configured in app.json, renders an anchored Adaptive Banner.
 */
export function AdMobBanner({
  placement = "bottom",
  locale = "tr",
}: {
  placement?: "top" | "inline" | "bottom";
  locale?: Locale;
}) {
  const { colors } = useTheme();
  const admobCfg = (Constants.expoConfig?.extra?.admob || {}) as {
    androidBannerId?: string;
    iosBannerId?: string;
  };
  const unitId = Platform.OS === "ios" ? admobCfg.iosBannerId : admobCfg.androidBannerId;
  const isExpoGo = Constants.appOwnership === "expo";

  // Attempt dynamic load of native Google Mobile Ads only in native EAS builds with valid unit ID
  if (!isExpoGo && unitId) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const gma = require("react-native-google-mobile-ads");
      const BannerAd = gma.BannerAd;
      const BannerAdSize = gma.BannerAdSize;
      if (BannerAd && BannerAdSize) {
        return (
          <View style={styles.nativeWrap}>
            <BannerAd
              unitId={unitId}
              size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
              requestOptions={{ requestNonPersonalizedAdsOnly: false }}
            />
          </View>
        );
      }
    } catch {
      // Fallback cleanly if native module is not linked yet
    }
  }

  // In production without unit ID yet, collapse cleanly (0 empty boxes!)
  if (!__DEV__) return null;

  return (
    <View
      style={[
        styles.devPlaceholder,
        {
          backgroundColor: colors.surfaceAlt,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.devLabel, { color: colors.textMuted }]}>
        {locale === "tr"
          ? `AdMob Alanı (${placement}) • Mağaza derlemesinde aktifleşir`
          : `AdMob Slot (${placement}) • Active in Store Build`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  nativeWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
    minHeight: 60,
  },
  devPlaceholder: {
    marginVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  devLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
});
