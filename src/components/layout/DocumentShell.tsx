import type { ReactNode } from "react";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { AdSenseScript } from "@/components/ads/AdSenseScript";
import { CookieConsent } from "@/components/ads/CookieConsent";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { TelemetryTracker } from "@/components/TelemetryTracker";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SITE_CONFIG } from "@/config/site";
import type { Locale } from "@/lib/i18n";
import "@/app/globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jakarta",
  display: "swap",
});

export function DocumentShell({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <html lang={locale} suppressHydrationWarning className={`${inter.variable} ${jakarta.variable}`}>
      <head>
        <link rel="icon" href={`${SITE_CONFIG.basePath}/icon.svg`} type="image/svg+xml" />
        <link rel="manifest" href={`${SITE_CONFIG.basePath}/manifest.webmanifest`} />
        <meta name="theme-color" content="#0B1F3A" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href={`${SITE_CONFIG.basePath}/apple-touch-icon.png`}
        />
        {SITE_CONFIG.adsense.clientId ? (
          <>
            <meta name="google-adsense-account" content={SITE_CONFIG.adsense.clientId} />
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE_CONFIG.adsense.clientId}`}
              crossOrigin="anonymous"
            />
          </>
        ) : null}
        {SITE_CONFIG.googleSiteVerification ? (
          <meta name="google-site-verification" content={SITE_CONFIG.googleSiteVerification} />
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: SITE_CONFIG.name,
              url: SITE_CONFIG.url,
              logo: `${SITE_CONFIG.url}/apple-touch-icon.png`,
              sameAs: [SITE_CONFIG.social.instagram, SITE_CONFIG.social.x],
            }),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var t = localStorage.getItem('finvalio_theme');
                if (t === 'dark') document.documentElement.classList.add('dark');
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <AdSenseScript />
        <TelemetryTracker locale={locale} />
        <div className="flex min-h-screen flex-col">
          <Header locale={locale} />
          <main className="flex-1">
            <ErrorBoundary locale={locale}>{children}</ErrorBoundary>
          </main>
          <Footer locale={locale} />
        </div>
        <CookieConsent locale={locale} />
      </body>
    </html>
  );
}
