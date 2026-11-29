import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type ThemeMode = "system" | "light" | "dark";

export interface ThemeColors {
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  navy: string;
  emerald: string;
  emeraldDark: string;
  emeraldSoft: string;
  emeraldBorder: string;
  amber: string;
  amberSoft: string;
  danger: string;
  dangerSoft: string;
  tabBarBg: string;
}

const LIGHT_COLORS: ThemeColors = {
  isDark: false,
  bg: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceAlt: "#F1F5F9",
  border: "#E2E8F0",
  text: "#0F172A",
  textSecondary: "#334155",
  textMuted: "#64748B",
  navy: "#0B1F3A",
  emerald: "#10B981",
  emeraldDark: "#047857",
  emeraldSoft: "#ECFDF5",
  emeraldBorder: "#A7F3D0",
  amber: "#D97706",
  amberSoft: "#FFFBEB",
  danger: "#DC2626",
  dangerSoft: "#FEF2F2",
  tabBarBg: "#FFFFFF",
};

const DARK_COLORS: ThemeColors = {
  isDark: true,
  bg: "#020617",
  surface: "#0F172A",
  surfaceAlt: "#1E293B",
  border: "#1E293B",
  text: "#F8FAFC",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
  navy: "#0B1F3A",
  emerald: "#10B981",
  emeraldDark: "#34D399",
  emeraldSoft: "#064E3B",
  emeraldBorder: "#065F46",
  amber: "#F59E0B",
  amberSoft: "#451A03",
  danger: "#F87171",
  dangerSoft: "#450A0A",
  tabBarBg: "#0F172A",
};

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: "system",
  setMode: () => {},
  colors: LIGHT_COLORS,
});

const THEME_STORAGE_KEY = "finvalio_mobile_theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved === "light" || saved === "dark" || saved === "system") {
          setModeState(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
    AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {});
  };

  const colors = useMemo(() => {
    const resolvedDark = mode === "dark" || (mode === "system" && systemScheme === "dark");
    return resolvedDark ? DARK_COLORS : LIGHT_COLORS;
  }, [mode, systemScheme]);

  return (
    <ThemeContext.Provider value={{ mode, setMode, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
