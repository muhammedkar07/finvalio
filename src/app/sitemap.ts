import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import rates from "@/data/rates.json";
import { CALCULATORS, getCalculatorUrl } from "@/lib/calculators/registry";
import { GUIDES, getGuideUrl } from "@/lib/guides";
import { STATIC_ROUTES, type StaticPageId } from "@/lib/i18n";
import {
  TR_DEPOSIT_AMOUNTS,
  TR_SALARY_AMOUNTS,
  US_SALARY_AMOUNTS,
  getTrDepositSlug,
  getTrSalarySlug,
  getUsSalarySlug,
} from "@/lib/scenarios";
import { US_STATES } from "@/lib/us-states";

export const dynamic = "force-static";

function toFullUrl(path: string): string {
  const clean = path.endsWith("/") ? path : `${path}/`;
  return `${SITE_CONFIG.url}${clean}`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const ratesModified = new Date(rates.lastUpdated);
  const legalModified = new Date("2026-11-26");
  const entries: MetadataRoute.Sitemap = [];

  const staticIds: StaticPageId[] = [
    "home",
    "calculators",
    "bankRates",
    "guides",
    "about",
    "contact",
    "privacy",
    "terms",
    "disclaimer",
  ];

  for (const id of staticIds) {
    const enUrl = toFullUrl(STATIC_ROUTES[id].en);
    const trUrl = toFullUrl(STATIC_ROUTES[id].tr);
    const priority =
      id === "home"
        ? 1.0
        : id === "calculators" || id === "bankRates"
          ? 0.95
          : id === "guides"
            ? 0.85
            : 0.4;
    const changeFrequency =
      id === "home" || id === "calculators" || id === "bankRates" || id === "guides"
        ? "weekly"
        : "monthly";
    const lastModified =
      id === "home" || id === "calculators" || id === "bankRates" || id === "guides"
        ? ratesModified
        : legalModified;

    entries.push(
      {
        url: enUrl,
        lastModified,
        changeFrequency,
        priority,
        alternates: { languages: { en: enUrl, tr: trUrl, "x-default": enUrl } },
      },
      {
        url: trUrl,
        lastModified,
        changeFrequency,
        priority,
        alternates: { languages: { en: enUrl, tr: trUrl, "x-default": enUrl } },
      }
    );
  }

  for (const calc of CALCULATORS) {
    const enUrl = toFullUrl(getCalculatorUrl(calc, "en"));
    const trUrl = toFullUrl(getCalculatorUrl(calc, "tr"));
    entries.push(
      {
        url: enUrl,
        lastModified: ratesModified,
        changeFrequency: "weekly",
        priority: 0.95,
        alternates: { languages: { en: enUrl, tr: trUrl, "x-default": enUrl } },
      },
      {
        url: trUrl,
        lastModified: ratesModified,
        changeFrequency: "weekly",
        priority: 0.95,
        alternates: { languages: { en: enUrl, tr: trUrl, "x-default": enUrl } },
      }
    );
  }

  for (const guide of GUIDES) {
    const enUrl = toFullUrl(getGuideUrl(guide, "en"));
    const trUrl = toFullUrl(getGuideUrl(guide, "tr"));
    const modified = new Date(guide.updatedAt);
    entries.push(
      {
        url: enUrl,
        lastModified: modified,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: { languages: { en: enUrl, tr: trUrl, "x-default": enUrl } },
      },
      {
        url: trUrl,
        lastModified: modified,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: { languages: { en: enUrl, tr: trUrl, "x-default": enUrl } },
      }
    );
  }

  for (const amount of TR_SALARY_AMOUNTS) {
    const url = toFullUrl(`/tr/maas/${getTrSalarySlug(amount)}`);
    entries.push({
      url,
      lastModified: ratesModified,
      changeFrequency: "monthly",
      priority: 0.85,
      alternates: {
        languages: {
          tr: url,
          en: toFullUrl("/en/calculators/salary-paycheck-calculator"),
        },
      },
    });
  }

  for (const amount of TR_DEPOSIT_AMOUNTS) {
    const url = toFullUrl(`/tr/mevduat/${getTrDepositSlug(amount)}`);
    entries.push({
      url,
      lastModified: ratesModified,
      changeFrequency: "monthly",
      priority: 0.82,
      alternates: {
        languages: {
          tr: url,
          en: toFullUrl("/en/calculators/deposit-hysa-yield-calculator"),
        },
      },
    });
  }

  for (const amount of US_SALARY_AMOUNTS) {
    const url = toFullUrl(`/en/salary/${getUsSalarySlug(amount)}`);
    entries.push({
      url,
      lastModified: ratesModified,
      changeFrequency: "monthly",
      priority: 0.85,
      alternates: {
        languages: {
          en: url,
          tr: toFullUrl("/tr/hesaplayicilar/brutten-nete-maas-hesaplama"),
        },
      },
    });
  }

  for (const state of US_STATES) {
    const url = toFullUrl(`/en/salary/state/${state.slug}`);
    entries.push({
      url,
      lastModified: ratesModified,
      changeFrequency: "monthly",
      priority: 0.84,
      alternates: {
        languages: {
          en: url,
          tr: toFullUrl("/tr/hesaplayicilar/brutten-nete-maas-hesaplama"),
        },
      },
    });
  }

  return entries;
}
