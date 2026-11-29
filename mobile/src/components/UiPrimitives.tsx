import React, { useEffect, useState } from "react";
import {
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Slider from "@react-native-community/slider";
import * as Haptics from "expo-haptics";
import { Bookmark, Check, Heart, HelpCircle, RotateCcw, Share2 } from "lucide-react-native";
import Svg, { Rect } from "react-native-svg";
import { useApp } from "@/context/AppContext";
import { getFieldHelp } from "@/engine/field-help";
import { maybeShowInterstitial } from "@/lib/interstitial";
import { useTheme } from "@/theme/ThemeContext";
import type { Locale } from "@/engine/i18n";

export function FinSliderField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  prefix = "",
  suffix = "",
  hint,
  helpText,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
  min: number;
  max: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  hint?: string;
  helpText?: string;
}) {
  const { colors } = useTheme();
  const { locale } = useApp();
  const [focused, setFocused] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const resolvedHelp = getFieldHelp(label, locale, helpText);

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  const commitText = (text: string) => {
    let cleaned = text.replace(",", ".").replace(/[^0-9.]/g, "");
    const firstDot = cleaned.indexOf(".");
    if (firstDot !== -1) {
      cleaned =
        cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, "");
    }
    // Strip leading zeros before another digit ("05" -> "5", keep "0" and "0.5")
    cleaned = cleaned.replace(/^0+(?=\d)/, "");

    setDraft(cleaned);
    if (cleaned === "" || cleaned === ".") {
      onChange(0);
      return;
    }
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) {
      onChange(Math.max(0, parsed));
    }
  };

  return (
    <View style={[styles.fieldWrap, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <View style={styles.fieldTopRow}>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setShowHelp((v) => !v);
          }}
          hitSlop={6}
          style={styles.labelWithHelp}
        >
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
          <HelpCircle
            size={15}
            color={showHelp ? colors.emerald : colors.textMuted}
          />
        </Pressable>
        <View style={[styles.inputBadge, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
          {prefix ? <Text style={[styles.affix, { color: colors.textMuted }]}>{prefix}</Text> : null}
          <TextInput
            value={draft}
            placeholder="0"
            placeholderTextColor={colors.textMuted}
            onFocus={() => {
              setFocused(true);
              if (draft === "0") setDraft("");
            }}
            onBlur={() => {
              setFocused(false);
              setDraft(String(value));
            }}
            onChangeText={commitText}
            keyboardType="decimal-pad"
            selectTextOnFocus
            style={[styles.numInput, { color: colors.text }]}
          />
          {suffix ? <Text style={[styles.affix, { color: colors.textMuted }]}>{suffix}</Text> : null}
        </View>
      </View>

      {showHelp ? (
        <View
          style={[
            styles.helpBubble,
            { backgroundColor: colors.emeraldSoft, borderColor: colors.emeraldBorder },
          ]}
        >
          <Text style={[styles.helpBubbleText, { color: colors.emeraldDark }]}>{resolvedHelp}</Text>
        </View>
      ) : null}

      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        minimumTrackTintColor={colors.emerald}
        maximumTrackTintColor={colors.border}
        thumbTintColor={colors.emerald}
        onValueChange={(v) => {
          const rounded = step < 1 ? Number(v.toFixed(2)) : Math.round(v);
          onChange(rounded);
          setDraft(String(rounded));
        }}
        onSlidingComplete={() => {
          Haptics.selectionAsync().catch(() => {});
        }}
      />

      {hint ? <Text style={[styles.hintText, { color: colors.textMuted }]}>{hint}</Text> : null}
    </View>
  );
}

export function MetricCard({
  label,
  value,
  sublabel,
  highlight = false,
  half = false,
}: {
  label: string;
  value: string;
  sublabel?: string;
  highlight?: boolean;
  half?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.metricCard,
        half && styles.metricHalf,
        {
          backgroundColor: highlight ? colors.emeraldSoft : colors.surface,
          borderColor: highlight ? colors.emeraldBorder : colors.border,
        },
      ]}
    >
      <Text style={[styles.metricLabel, { color: highlight ? colors.emeraldDark : colors.textMuted }]}>
        {label}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          styles.metricValue,
          { color: highlight ? colors.emeraldDark : colors.text },
        ]}
      >
        {value}
      </Text>
      {sublabel ? (
        <Text style={[styles.metricSub, { color: colors.textMuted }]}>{sublabel}</Text>
      ) : null}
    </View>
  );
}

export function SegmentedTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.tabsWrap, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Pressable
            key={tab.id}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              onChange(tab.id);
            }}
            style={[
              styles.tabPill,
              isActive && {
                backgroundColor: colors.isDark ? colors.emerald : colors.navy,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.tabLabel,
                { color: isActive ? "#FFFFFF" : colors.textSecondary },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function PillPresets<T>({
  items,
  selectedValue,
  onSelect,
}: {
  items: { label: string; value: T }[];
  selectedValue?: T;
  onSelect: (value: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.presetsWrap}>
      {items.map((item) => {
        const isSelected = selectedValue !== undefined && item.value === selectedValue;
        return (
          <Pressable
            key={item.label}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onSelect(item.value);
            }}
            style={[
              styles.presetChip,
              {
                backgroundColor: isSelected ? colors.emeraldSoft : colors.surface,
                borderColor: isSelected ? colors.emerald : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.presetText,
                { color: isSelected ? colors.emeraldDark : colors.textSecondary },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ComparisonBars({
  items,
}: {
  items: { label: string; value: number; formatted: string; color: string }[];
}) {
  const { colors } = useTheme();
  const maxVal = Math.max(1, ...items.map((i) => Math.max(0, i.value)));

  return (
    <View style={[styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {items.map((item) => {
        const pct = Math.min(100, Math.max(3, (Math.max(0, item.value) / maxVal) * 100));
        return (
          <View key={item.label} style={styles.barRow}>
            <View style={styles.barHeader}>
              <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{item.label}</Text>
              <Text style={[styles.barValue, { color: colors.text }]}>{item.formatted}</Text>
            </View>
            <View style={[styles.barTrack, { backgroundColor: colors.surfaceAlt }]}>
              <Svg width="100%" height={10}>
                <Rect x="0" y="0" width={`${pct}%`} height="10" rx="5" fill={item.color} />
              </Svg>
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function CalcHeaderActions({
  locale,
  isFavorite,
  onToggleFavorite,
  onSave,
  onReset,
  shareText,
}: {
  locale: Locale;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onSave: () => void;
  onReset: () => void;
  shareText: string;
}) {
  const { colors } = useTheme();
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onSave();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
    // Policy-safe interstitial with strict 3-minute cooldown (native store builds only)
    setTimeout(() => maybeShowInterstitial(), 600);
  };

  const handleShare = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      await Share.share({
        message: `${shareText}\n\nFinValio — https://finvalio.com`,
      });
    } catch {
      // User cancelled share
    }
  };

  return (
    <View style={styles.actionRow}>
      <Pressable
        onPress={handleSave}
        style={[
          styles.actionBtn,
          {
            backgroundColor: savedToast ? colors.emerald : colors.emeraldSoft,
            borderColor: colors.emeraldBorder,
          },
        ]}
      >
        {savedToast ? (
          <Check size={15} color="#FFFFFF" />
        ) : (
          <Bookmark size={15} color={colors.emeraldDark} />
        )}
        <Text
          style={[
            styles.actionBtnText,
            { color: savedToast ? "#FFFFFF" : colors.emeraldDark },
          ]}
        >
          {savedToast
            ? locale === "tr"
              ? "Kaydedildi"
              : "Saved"
            : locale === "tr"
              ? "Kaydet"
              : "Save"}
        </Text>
      </Pressable>

      <Pressable
        onPress={handleShare}
        style={[styles.actionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Share2 size={15} color={colors.textSecondary} />
        <Text style={[styles.actionBtnText, { color: colors.textSecondary }]}>
          {locale === "tr" ? "Paylaş" : "Share"}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          onToggleFavorite();
        }}
        style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Heart
          size={16}
          color={isFavorite ? "#EF4444" : colors.textMuted}
          fill={isFavorite ? "#EF4444" : "transparent"}
        />
      </Pressable>

      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          onReset();
        }}
        style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <RotateCcw size={16} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 6,
    marginBottom: 10,
  },
  fieldTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  fieldLabel: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  labelWithHelp: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  helpBubble: {
    marginTop: 8,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  helpBubbleText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "600",
  },
  inputBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    minWidth: 94,
    justifyContent: "flex-end",
  },
  affix: {
    fontSize: 13,
    fontWeight: "700",
  },
  numInput: {
    fontSize: 14,
    fontWeight: "800",
    textAlign: "right",
    minWidth: 50,
    padding: 0,
    marginHorizontal: 3,
    fontVariant: ["tabular-nums"],
  },
  slider: {
    width: "100%",
    height: 36,
    marginTop: 2,
  },
  hintText: {
    fontSize: 11,
    marginBottom: 4,
  },
  metricCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  metricHalf: {
    flex: 1,
    minWidth: "47%",
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  metricValue: {
    fontSize: 21,
    fontWeight: "800",
    marginTop: 4,
    fontVariant: ["tabular-nums"],
  },
  metricSub: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: "500",
  },
  tabsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  tabPill: {
    flexGrow: 1,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "700",
  },
  presetsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  presetChip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  presetText: {
    fontSize: 12,
    fontWeight: "700",
  },
  chartCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    gap: 10,
  },
  barRow: {
    gap: 5,
  },
  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  barLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  barValue: {
    fontSize: 13,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  barTrack: {
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
