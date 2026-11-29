import { Platform } from "react-native";
import Constants from "expo-constants";

/**
 * Google UMP (User Messaging Platform) Consent + Apple ATT (App Tracking Transparency) Manager.
 *
 * - Runs Google's certified UMP consent check (GDPR / EEA / UK / Switzerland) via
 *   `react-native-google-mobile-ads` BEFORE initializing Mobile Ads.
 * - On iOS, also requests Apple App Tracking Transparency (ATT) if `expo-tracking-transparency`
 *   is linked in the native binary (required for Apple App Store AdMob compliance).
 * - Gracefully no-ops inside Expo Go so local preview never crashes.
 */
let initialized = false;
let canServeAds = false;
let nonPersonalizedOnly = false;
let privacyOptionsRequired = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      // ignore
    }
  }
}

export function subscribeAdsConsent(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function canRequestAds(): boolean {
  return canServeAds;
}

export function getNonPersonalizedOnly(): boolean {
  return nonPersonalizedOnly;
}

export function isPrivacyOptionsRequired(): boolean {
  return privacyOptionsRequired;
}

export async function initAdsConsentAndSdk(): Promise<void> {
  if (initialized) return;
  initialized = true;

  if (Constants.appOwnership === "expo") return;

  try {
    // 1. iOS App Tracking Transparency (ATT) — optional native module safe require
    if (Platform.OS === "ios") {
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const att = require("expo-tracking-transparency");
        if (att?.getTrackingPermissionsAsync && att?.requestTrackingPermissionsAsync) {
          const current = await att.getTrackingPermissionsAsync();
          if (current?.status === "undetermined") {
            const res = await att.requestTrackingPermissionsAsync();
            if (res?.status !== "granted") {
              nonPersonalizedOnly = true;
            }
          } else if (current?.status !== "granted") {
            nonPersonalizedOnly = true;
          }
        }
      } catch {
        // Native ATT module not linked in older binary; fall back to UMP
      }
    }

    // 2. Google UMP Consent (EEA / UK / Switzerland + US state privacy)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const gma = require("react-native-google-mobile-ads");
    const { AdsConsent, AdsConsentPrivacyOptionsRequirementStatus } = gma;
    const mobileAds = gma.default;

    if (AdsConsent) {
      try {
        const info = await AdsConsent.gatherConsent();
        canServeAds = Boolean(info?.canRequestAds);
        privacyOptionsRequired =
          info?.privacyOptionsRequirementStatus ===
          AdsConsentPrivacyOptionsRequirementStatus?.REQUIRED;

        // Check if user granted personalized ads consent via UMP
        try {
          const choices = await AdsConsent.getUserChoices();
          if (choices && choices.selectPersonalisedAds === false) {
            nonPersonalizedOnly = true;
          }
        } catch {
          // Older SDK version without getUserChoices — UMP handles TCF string automatically
        }
      } catch {
        // Offline or UMP check error: still allow non-personalized ads if cached consent permits
        try {
          const cached = await AdsConsent.getConsentInfo();
          canServeAds = Boolean(cached?.canRequestAds);
        } catch {
          canServeAds = true;
          nonPersonalizedOnly = true;
        }
      }
    } else {
      canServeAds = true;
    }

    // 3. Initialize Google Mobile Ads SDK only after consent resolves
    if (canServeAds && typeof mobileAds === "function") {
      await mobileAds().initialize();
    }
  } catch {
    // Native AdMob module not linked
  } finally {
    notifyListeners();
  }
}

export async function openAdPrivacyOptions(): Promise<boolean> {
  if (Constants.appOwnership === "expo") return false;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const gma = require("react-native-google-mobile-ads");
    if (gma?.AdsConsent?.showPrivacyOptionsForm) {
      const info = await gma.AdsConsent.showPrivacyOptionsForm();
      canServeAds = Boolean(info?.canRequestAds);
      notifyListeners();
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}
