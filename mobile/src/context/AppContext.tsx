import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import bundledRates from "@/engine/data/rates.json";
import bundledBankRates from "@/engine/data/bank-rates.json";
import type { CalculatorId } from "@/engine/calculators/registry";
import type { Locale } from "@/engine/i18n";

export interface LiveFxData {
  base: string;
  usdTry: number | null;
  eurTry: number | null;
  gbpTry: number | null;
  source: string;
  updatedAt: string | null;
}

export interface AnnouncementItem {
  id: string;
  badge: string;
  title: string;
  body: string;
  targetCalc: CalculatorId;
  updatedAt: string;
}

export interface SavedCalculation {
  id: string;
  calcId: CalculatorId;
  title: string;
  primaryLabel: string;
  primaryValue: string;
  details: string;
  createdAt: string;
  locale: Locale;
}

interface AppContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  rates: typeof bundledRates;
  bankRates: typeof bundledBankRates;
  fx: LiveFxData;
  announcements: AnnouncementItem[];
  isRefreshingLive: boolean;
  refreshLiveData: () => Promise<void>;
  history: SavedCalculation[];
  saveCalculation: (item: Omit<SavedCalculation, "id" | "createdAt">) => void;
  deleteCalculation: (id: string) => void;
  clearHistory: () => void;
  favorites: CalculatorId[];
  toggleFavorite: (id: CalculatorId) => void;
  pushEnabled: boolean;
  enablePushNotifications: () => Promise<boolean>;
}

const API_BASE =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) || "https://api.finvalio.com";

const KEYS = {
  locale: "finvalio_mobile_locale",
  history: "finvalio_mobile_history_v1",
  favorites: "finvalio_mobile_favorites_v1",
  liveCache: "finvalio_mobile_live_cache_v1",
  pushEnabled: "finvalio_mobile_push_enabled",
};

const DEFAULT_FX: LiveFxData = {
  base: "TRY",
  usdTry: null,
  eurTry: null,
  gbpTry: null,
  source: "TCMB",
  updatedAt: null,
};

const DEFAULT_ANNOUNCEMENTS: Record<Locale, AnnouncementItem[]> = {
  tr: [
    {
      id: "ydo-2027",
      badge: "RESMÎ GAZETE",
      title: "2027 YDO %27,83 Kesinleşti (MTV, Pasaport, IMEI)",
      body: "2027 yeni harçları, 4 aylık %6,27 memur zammı ve asgari ücret senaryolarını hemen hesapla.",
      targetCalc: "raises-2027",
      updatedAt: bundledRates.lastUpdated,
    },
  ],
  en: [
    {
      id: "us-2027-irs",
      badge: "2027 OFFICIAL",
      title: "2027 IRS Brackets & +3.6% SSA COLA Updated",
      body: "Compare 2026 vs. 2027 net take-home pay and all 50 US states in seconds.",
      targetCalc: "raises-2027",
      updatedAt: bundledRates.lastUpdated,
    },
  ],
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("tr");
  const [rates, setRates] = useState<typeof bundledRates>(bundledRates);
  const [bankRates, setBankRates] = useState<typeof bundledBankRates>(bundledBankRates);
  const [fx, setFx] = useState<LiveFxData>(DEFAULT_FX);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(DEFAULT_ANNOUNCEMENTS.tr);
  const [isRefreshingLive, setIsRefreshingLive] = useState(false);
  const [history, setHistory] = useState<SavedCalculation[]>([]);
  const [favorites, setFavorites] = useState<CalculatorId[]>([
    "raises-2027",
    "salary",
    "deposit",
    "loan",
  ]);
  const [pushEnabled, setPushEnabled] = useState(false);

  // Hydrate persisted state
  useEffect(() => {
    (async () => {
      try {
        const [savedLoc, savedHist, savedFav, savedCache, savedPush] = await Promise.all([
          AsyncStorage.getItem(KEYS.locale),
          AsyncStorage.getItem(KEYS.history),
          AsyncStorage.getItem(KEYS.favorites),
          AsyncStorage.getItem(KEYS.liveCache),
          AsyncStorage.getItem(KEYS.pushEnabled),
        ]);
        if (savedLoc === "tr" || savedLoc === "en") {
          setLocaleState(savedLoc);
          setAnnouncements(DEFAULT_ANNOUNCEMENTS[savedLoc]);
        }
        if (savedHist) setHistory(JSON.parse(savedHist));
        if (savedFav) setFavorites(JSON.parse(savedFav));
        if (savedCache) {
          const parsed = JSON.parse(savedCache);
          if (parsed?.rates?.tr) setRates(parsed.rates);
          if (parsed?.bankRates?.tr) setBankRates(parsed.bankRates);
          if (parsed?.fx) setFx(parsed.fx);
        }
        if (savedPush === "true") setPushEnabled(true);
      } catch {
        // Ignore storage hydration errors
      }
    })();
  }, []);

  const refreshLiveData = useCallback(
    async (targetLocale?: Locale) => {
      const loc = targetLocale || locale;
      setIsRefreshingLive(true);
      try {
        const [ratesRes, bankRes, annRes] = await Promise.all([
          fetch(`${API_BASE}/v1/rates`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_BASE}/v1/bank-rates`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_BASE}/v1/announcements?locale=${loc}`)
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ]);

        const nextRates = ratesRes?.rates?.tr ? ratesRes.rates : rates;
        const nextBankRates = bankRes?.bankRates?.tr ? bankRes.bankRates : bankRates;
        const nextFx = ratesRes?.fx ? ratesRes.fx : fx;

        if (ratesRes?.rates?.tr) setRates(ratesRes.rates);
        if (bankRes?.bankRates?.tr) setBankRates(bankRes.bankRates);
        if (ratesRes?.fx) setFx(ratesRes.fx);

        if (ratesRes?.rates?.tr || bankRes?.bankRates?.tr) {
          AsyncStorage.setItem(
            KEYS.liveCache,
            JSON.stringify({ rates: nextRates, bankRates: nextBankRates, fx: nextFx })
          ).catch(() => {});
        }
        if (Array.isArray(annRes?.items) && annRes.items.length > 0) {
          setAnnouncements(annRes.items);
        }
      } finally {
        setIsRefreshingLive(false);
      }
    },
    [locale]
  );

  useEffect(() => {
    refreshLiveData(locale);
  }, [locale, refreshLiveData]);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    setAnnouncements(DEFAULT_ANNOUNCEMENTS[loc]);
    AsyncStorage.setItem(KEYS.locale, loc).catch(() => {});
  };

  const saveCalculation = (item: Omit<SavedCalculation, "id" | "createdAt">) => {
    const entry: SavedCalculation = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 60);
      AsyncStorage.setItem(KEYS.history, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const deleteCalculation = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((h) => h.id !== id);
      AsyncStorage.setItem(KEYS.history, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    AsyncStorage.removeItem(KEYS.history).catch(() => {});
  };

  const toggleFavorite = (id: CalculatorId) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      AsyncStorage.setItem(KEYS.favorites, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  const enablePushNotifications = async (): Promise<boolean> => {
    try {
      if (!Device.isDevice) {
        setPushEnabled(true);
        await AsyncStorage.setItem(KEYS.pushEnabled, "true");
        return true;
      }
      const { status: existing } = await Notifications.getPermissionsAsync();
      let finalStatus = existing;
      if (existing !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") return false;

      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("finvalio-alerts", {
          name: "FinValio Oran & Zam Bildirimleri",
          importance: Notifications.AndroidImportance.DEFAULT,
          vibrationPattern: [0, 200, 150, 200],
          lightColor: "#10B981",
        });
      }

      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      const tokenResp = projectId
        ? await Notifications.getExpoPushTokenAsync({ projectId })
        : await Notifications.getExpoPushTokenAsync();

      await fetch(`${API_BASE}/v1/devices/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: tokenResp.data,
          locale,
          platform: Platform.OS === "ios" ? "ios" : "android",
          topics: ["raises_2027", "rates", "min_wage"],
        }),
      }).catch(() => {});

      setPushEnabled(true);
      await AsyncStorage.setItem(KEYS.pushEnabled, "true");
      return true;
    } catch {
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        rates,
        bankRates,
        fx,
        announcements,
        isRefreshingLive,
        refreshLiveData,
        history,
        saveCalculation,
        deleteCalculation,
        clearHistory,
        favorites,
        toggleFavorite,
        pushEnabled,
        enablePushNotifications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
