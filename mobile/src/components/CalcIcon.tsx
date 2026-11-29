import React from "react";
import {
  Briefcase,
  CalendarClock,
  CreditCard,
  Flame,
  Home,
  Landmark,
  Percent,
  PiggyBank,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react-native";
import type { CalculatorDefinition } from "@/engine/calculators/registry";

export function CalcIcon({
  name,
  size = 20,
  color = "#10B981",
}: {
  name: CalculatorDefinition["icon"];
  size?: number;
  color?: string;
}) {
  switch (name) {
    case "wallet":
      return <Wallet size={size} color={color} />;
    case "landmark":
      return <Landmark size={size} color={color} />;
    case "trending-up":
      return <TrendingUp size={size} color={color} />;
    case "piggy-bank":
      return <PiggyBank size={size} color={color} />;
    case "briefcase":
      return <Briefcase size={size} color={color} />;
    case "flame":
      return <Flame size={size} color={color} />;
    case "home":
      return <Home size={size} color={color} />;
    case "percent":
      return <Percent size={size} color={color} />;
    case "credit-card":
      return <CreditCard size={size} color={color} />;
    case "shopping-bag":
      return <ShoppingBag size={size} color={color} />;
    case "shield-check":
      return <ShieldCheck size={size} color={color} />;
    case "calendar-clock":
      return <CalendarClock size={size} color={color} />;
  }
}
