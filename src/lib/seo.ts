import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import type { Locale } from "@/lib/i18n";

function withSlash(path: string): string {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

export function buildMetadata(options: {
  locale: Locale;
  title: string;
  description: string;
  enPath: string;
  trPath: string;
  type?: "website" | "article";
  noIndex?: boolean;
}): Metadata {
  const canonicalPath = withSlash(options.locale === "tr" ? options.trPath : options.enPath);
  const canonicalUrl = `${SITE_CONFIG.url}${canonicalPath}`;
  const enUrl = `${SITE_CONFIG.url}${withSlash(options.enPath)}`;
  const trUrl = `${SITE_CONFIG.url}${withSlash(options.trPath)}`;
  const ogImageUrl = `${SITE_CONFIG.url}/og/finvalio-og.png`;

  return {
    title: options.title,
    description: options.description,
    metadataBase: new URL(SITE_CONFIG.url),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: enUrl,
        tr: trUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      title: options.title,
      description: options.description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      locale: options.locale === "tr" ? "tr_TR" : "en_US",
      alternateLocale: options.locale === "tr" ? "en_US" : "tr_TR",
      type: options.type || "website",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt:
            options.locale === "tr"
              ? "FinValio — 2026–2027 Maaş, Vergi, Kredi ve Finans Hesaplama Merkezi"
              : "FinValio — 2026–2027 Salary, Tax, Loan & Financial Calculators",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: SITE_CONFIG.social.handle,
      creator: SITE_CONFIG.social.handle,
      title: options.title,
      description: options.description,
      images: [ogImageUrl],
    },
    robots: options.noIndex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
          },
        },
  };
}
