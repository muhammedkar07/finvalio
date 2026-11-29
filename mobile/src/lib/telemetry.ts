import { Platform } from "react-native";
import Constants from "expo-constants";

const API_BASE =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) || "https://api.finvalio.com";
const APP_VERSION = Constants.expoConfig?.version || "1.0.1";

/**
 * Strictly anonymous, privacy-first mobile analytics & crash reporter.
 * NEVER transmits user financial inputs, names, emails, or device identifiers.
 */
export function trackMobileEvent(
  event: string,
  meta?: { calcId?: string; locale?: "tr" | "en"; screen?: string }
): void {
  if (__DEV__) return;
  try {
    fetch(`${API_BASE}/v1/telemetry/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: String(event).slice(0, 64),
        calcId: meta?.calcId ? String(meta.calcId).slice(0, 40) : undefined,
        screen: meta?.screen ? String(meta.screen).slice(0, 40) : undefined,
        locale: meta?.locale === "en" ? "en" : "tr",
        platform: Platform.OS === "ios" ? "ios" : "android",
        version: APP_VERSION,
      }),
    }).catch(() => {});
  } catch {
    // Silent fire-and-forget
  }
}

export function reportMobileError(message: string, stack?: string, screen?: string): void {
  try {
    fetch(`${API_BASE}/v1/telemetry/error`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform: Platform.OS === "ios" ? "ios" : "android",
        version: APP_VERSION,
        path: screen || "mobile-app",
        message: String(message || "Unknown mobile error").slice(0, 300),
        stack: stack ? String(stack).slice(0, 600) : "",
      }),
    }).catch(() => {});
  } catch {
    // Silent fire-and-forget
  }
}
