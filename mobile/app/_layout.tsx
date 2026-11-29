import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { MobileErrorBoundary } from "@/components/ErrorBoundary";
import { AppProvider } from "@/context/AppContext";
import { initAdsConsentAndSdk } from "@/lib/adsConsent";
import { trackMobileEvent } from "@/lib/telemetry";
import { ThemeProvider, useTheme } from "@/theme/ThemeContext";

function RootNavigator() {
  const { colors } = useTheme();

  useEffect(() => {
    initAdsConsentAndSdk().catch(() => {});
    trackMobileEvent("app_open", { screen: "root" });
  }, []);

  return (
    <>
      <StatusBar style={colors.isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="bank-rates" options={{ headerBackTitle: "" }} />
        <Stack.Screen name="calculator/[id]" options={{ headerBackTitle: "" }} />
        <Stack.Screen name="guide/[id]" options={{ headerBackTitle: "" }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <MobileErrorBoundary>
      <ThemeProvider>
        <AppProvider>
          <RootNavigator />
        </AppProvider>
      </ThemeProvider>
    </MobileErrorBoundary>
  );
}
