"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarClock,
  CreditCard,
  Flame,
  Home,
  Landmark,
  Percent,
  PiggyBank,
  Search,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  CALCULATORS,
  CATEGORY_LABELS,
  getCalculatorUrl,
  type CalculatorCategory,
  type CalculatorDefinition,
} from "@/lib/calculators/registry";
import { STATIC_ROUTES, UI_TEXT, type Locale } from "@/lib/i18n";

type GridIconName = CalculatorDefinition["icon"] | "building-2";

interface GridToolCard {
  id: string;
  href: string;
  category: CalculatorCategory;
  icon: GridIconName;
  shortName: string;
  name: string;
  tagline: string;
  badge: string;
}

function CalcIcon({ name }: { name: GridIconName }) {
  const cls = "h-5 w-5";
  switch (name) {
    case "wallet":
      return <Wallet className={cls} />;
    case "landmark":
      return <Landmark className={cls} />;
    case "trending-up":
      return <TrendingUp className={cls} />;
    case "piggy-bank":
      return <PiggyBank className={cls} />;
    case "briefcase":
      return <Briefcase className={cls} />;
    case "flame":
      return <Flame className={cls} />;
    case "home":
      return <Home className={cls} />;
    case "percent":
      return <Percent className={cls} />;
    case "credit-card":
      return <CreditCard className={cls} />;
    case "shopping-bag":
      return <ShoppingBag className={cls} />;
    case "shield-check":
      return <ShieldCheck className={cls} />;
    case "calendar-clock":
      return <CalendarClock className={cls} />;
    case "building-2":
      return <Building2 className={cls} />;
  }
}

export function HomeToolsGrid({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | CalculatorCategory>("all");
  const t = UI_TEXT[locale];
  const isTr = locale === "tr";

  const categories: ("all" | CalculatorCategory)[] = [
    "all",
    "income",
    "credit",
    "investing",
    "housing",
    "business",
  ];

  const allTools = useMemo<GridToolCard[]>(() => {
    const bankRatesTool: GridToolCard = {
      id: "bank-rates",
      href: STATIC_ROUTES.bankRates[locale],
      category: "investing",
      icon: "building-2",
      shortName: isTr ? "Banka Mevduat Oranları" : "Bank Deposit Rates",
      name: isTr
        ? "Bankaların Güncel Mevduat & Kredi Faiz Oranları"
        : "Live Bank Deposit, HYSA & Loan Rates",
      tagline: isTr
        ? "13 mevduat ve 10 konut/ihtiyaç kredisi bankasının güncel oranlarıyla net kazanç ve taksit karşılaştırma."
        : "Compare live 2026 bank deposit, US HYSA, mortgage & personal loan rates side by side.",
      badge: isTr ? "13 Banka • Güncel" : "Live Bank Rates",
    };

    const items: GridToolCard[] = [];
    for (const c of CALCULATORS) {
      const loc = c[locale];
      items.push({
        id: c.id,
        href: getCalculatorUrl(c, locale),
        category: c.category,
        icon: c.icon,
        shortName: loc.shortName,
        name: loc.name,
        tagline: loc.tagline,
        badge: loc.badge,
      });
      // Place Bank Deposit Rates as its own standalone tool right beside Deposit & Stopaj
      if (c.id === "deposit") {
        items.push(bankRatesTool);
      }
    }
    return items;
  }, [isTr, locale]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTools.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortName.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q)
      );
    });
  }, [query, category, allTools]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.searchPlaceholder}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 shadow-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {cat === "all" ? t.allCategories : CATEGORY_LABELS[cat][locale]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {isTr
            ? `"${query}" aramasıyla eşleşen hesaplayıcı bulunamadı. Farklı bir anahtar kelime deneyin veya filtreyi sıfırlayın.`
            : `No calculators matched "${query}". Try a different keyword or reset the category filter.`}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((tool) => (
          <Link
            key={tool.id}
            href={tool.href}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-950/70 dark:text-emerald-400">
                  <CalcIcon name={tool.icon} />
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {tool.badge}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-400">
                {tool.shortName}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {tool.tagline}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <span>{t.openCalculator}</span>
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
