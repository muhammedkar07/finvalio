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
  mobileLabel: string;
  shortName: string;
  name: string;
  tagline: string;
  badge: string;
}

const MOBILE_LABELS: Record<string, { tr: string; en: string }> = {
  salary: { tr: "Brüt-Net Maaş", en: "Salary & Tax" },
  loan: { tr: "Kredi Hesapla", en: "Loans" },
  compound: { tr: "Bileşik Getiri", en: "Compound" },
  deposit: { tr: "Mevduat Faizi", en: "Deposit" },
  "bank-rates": { tr: "Banka Faizleri", en: "Bank Rates" },
  severance: { tr: "Kıdem & İhbar", en: "Severance" },
  fire: { tr: "FIRE Emeklilik", en: "FIRE Plan" },
  "rent-buy": { tr: "Kira & Konut", en: "Rent vs Buy" },
  "inflation-vat": { tr: "Enflasyon KDV", en: "Inflation VAT" },
  debt: { tr: "Borç Kapatma", en: "Debt Payoff" },
  ecommerce: { tr: "E-Ticaret Kâr", en: "E-Commerce" },
  "retirement-match": { tr: "BES %30", en: "401(k) / BES" },
  "raises-2027": { tr: "2027 Zam & YDO", en: "2027 Raises" },
  "title-deed-mtv": { tr: "Tapu & MTV", en: "Tapu & MTV" },
  "overtime-leave": { tr: "Mesai & İzin", en: "Overtime PTO" },
  "debt-restructuring": { tr: "Borç Yapılandırma", en: "Debt Restructure" },
  "unemployment-sgk": { tr: "İşsizlik & SGK", en: "UI & SGK 2027" },
  "vehicle-tax": { tr: "Araç ÖTV & KDV", en: "Vehicle OTV" },
  "card-minimum-interest": { tr: "Kart Asgari Faiz", en: "Card Interest" },
  "retirement-age": { tr: "Emeklilik & EYT", en: "Retirement EYT" },
};

const MOBILE_ICON_TINT: Record<CalculatorCategory, string> = {
  income: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400",
  credit: "bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-400",
  investing: "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-400",
  housing: "bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400",
  business: "bg-violet-50 text-violet-700 dark:bg-violet-950/70 dark:text-violet-400",
};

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
      mobileLabel: MOBILE_LABELS["bank-rates"][locale],
      shortName: isTr ? "Banka Mevduat Oranları" : "Bank Deposit Rates",
      name: isTr
        ? "Bankaların Güncel Mevduat & Kredi Faiz Oranları"
        : "Live Bank Deposit, HYSA & Loan Rates",
      tagline: isTr
        ? "15 mevduat ve 24 konut/ihtiyaç kredisi bankasının günlük güncellenen oranlarıyla net kazanç ve taksit karşılaştırma."
        : "Compare live 2026 bank deposit, US HYSA, mortgage & personal loan rates side by side.",
      badge: isTr ? "Günlük Güncel" : "Live Bank Rates",
    };

    const items: GridToolCard[] = [];
    for (const c of CALCULATORS) {
      const loc = c[locale];
      items.push({
        id: c.id,
        href: getCalculatorUrl(c, locale),
        category: c.category,
        icon: c.icon,
        mobileLabel: MOBILE_LABELS[c.id]?.[locale] ?? loc.shortName,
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
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.searchPlaceholder}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-4 pl-10 text-xs text-slate-900 shadow-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 sm:rounded-2xl sm:py-2.5 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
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

      {/* Mobile: 4-column banking-app icon-card launcher | Tablet: 2-col | Desktop: 4-col rich cards */}
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {filtered.map((tool) => (
          <Link
            key={tool.id}
            href={tool.href}
            aria-label={tool.shortName}
            className="group flex min-w-0 flex-col items-center justify-start overflow-hidden rounded-2xl border border-slate-200 bg-white px-1 py-2.5 text-center shadow-xs transition duration-200 active:scale-95 hover:border-emerald-400 sm:items-stretch sm:justify-between sm:p-5 sm:text-left sm:hover:-translate-y-0.5 sm:hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600"
          >
            <div className="flex w-full min-w-0 flex-col items-center sm:block">
              <div className="flex items-center justify-center sm:justify-between sm:gap-2">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition group-hover:bg-emerald-600 group-hover:text-white sm:h-10 sm:w-10 ${MOBILE_ICON_TINT[tool.category]}`}
                >
                  <CalcIcon name={tool.icon} />
                </div>
                <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 sm:inline-block dark:bg-slate-800 dark:text-slate-300">
                  {tool.badge}
                </span>
              </div>
              <h3 className="mt-1.5 line-clamp-2 w-full break-words text-[10.5px] leading-[1.2] font-bold text-slate-900 group-hover:text-emerald-700 sm:hidden dark:text-white dark:group-hover:text-emerald-400">
                {tool.mobileLabel}
              </h3>
              <h3 className="mt-4 hidden text-base font-bold text-slate-950 group-hover:text-emerald-700 sm:block dark:text-white dark:group-hover:text-emerald-400">
                {tool.shortName}
              </h3>
              <p className="mt-1.5 hidden text-xs leading-relaxed text-slate-500 sm:block dark:text-slate-400">
                {tool.tagline}
              </p>
            </div>

            <div className="mt-4 hidden items-center gap-1 text-xs font-bold text-emerald-700 sm:flex dark:text-emerald-400">
              <span>{t.openCalculator}</span>
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
