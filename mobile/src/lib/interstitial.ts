import { Platform } from "react-native";
import Constants from "expo-constants";
import { canRequestAds, getNonPersonalizedOnly } from "@/lib/adsConsent";

/**
 * Policy-compliant Google AdMob Interstitial Manager.
 * - Strict 3-minute minimum cooldown between interstitials so UX stays 5-star and AdMob policy-safe.
 * - Respects Google UMP & iOS ATT consent state before requesting any ad.
 * - Never crashes in Expo Go; automatically uses Google Test IDs during __DEV__.
 */
const COOLDOWN_MS = 3 * 60 * 1000;
let lastShownAt = 0;

export function maybeShowInterstitial(): void {
  const now = Date.now();
  if (now - lastShownAt < COOLDOWN_MS) return;
  if (Constants.appOwnership === "expo") return;
  if (!canRequestAds()) return;

  const admobCfg = (Constants.expoConfig?.extra?.admob || {}) as {
    androidInterstitialId?: string;
    iosInterstitialId?: string;
  };
  const prodUnitId =
    Platform.OS === "ios" ? admobCfg.iosInterstitialId : admobCfg.androidInterstitialId;
  if (!prodUnitId) return;

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const gma = require("react-native-google-mobile-ads");
    const { InterstitialAd, AdEventType, TestIds } = gma;
    if (!InterstitialAd || !AdEventType) return;

    const unitId = __DEV__ && TestIds?.INTERSTITIAL ? TestIds.INTERSTITIAL : prodUnitId;
    const interstitial = InterstitialAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: getNonPersonalizedOnly(),
    });

    const unsubLoaded = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      lastShownAt = Date.now();
      interstitial.show().catch(() => {});
      unsubLoaded();
    });

    interstitial.load();
  } catch {
    // Native AdMob module not linked in Expo Go
  }
}
