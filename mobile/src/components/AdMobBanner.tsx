import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Constants from "expo-constants";
import {
  canRequestAds,
  getNonPersonalizedOnly,
  subscribeAdsConsent,
} from "@/lib/adsConsent";
import { useTheme } from "@/theme/ThemeContext";
import type { Locale } from "@/engine/i18n";

/**
 * Policy-compliant Google AdMob Banner Adapter.
 * - Waits for Google UMP (GDPR/EEA) + iOS ATT consent resolution before requesting ads.
 * - Inside Expo Go (development preview), never crashes.
 * - Inside EAS Store Builds with `react-native-google-mobile-ads` and real Ad Unit IDs,
 *   renders an Anchored Adaptive Banner respecting the user's consent choice.
 */
export function AdMobBanner({
  placement = "bottom",
  locale = "tr",
}: {
  placement?: "top" | "inline" | "bottom";
  locale?: Locale;
}) {
  const { colors } = useTheme();
  const [adsReady, setAdsReady] = useState(canRequestAds());
  const [npa, setNpa] = useState(getNonPersonalizedOnly());

  useEffect(() => {
    const sync = () => {
      setAdsReady(canRequestAds());
      setNpa(getNonPersonalizedOnly());
    };
    sync();
    return subscribeAdsConsent(sync);
  }, []);

  const admobCfg = (Constants.expoConfig?.extra?.admob || {}) as {
    androidBannerId?: string;
    iosBannerId?: string;
  };
  const unitId = Platform.OS === "ios" ? admobCfg.iosBannerId : admobCfg.androidBannerId;
  const isExpoGo = Constants.appOwnership === "expo";

  // Render native Google Mobile Ads only after UMP/ATT consent resolves
  if (!isExpoGo && unitId && adsReady) {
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
              requestOptions={{ requestNonPersonalizedAdsOnly: npa }}
            />
          </View>
        );
      }
    } catch {
      // Fallback cleanly if native module is not linked yet
    }
  }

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
