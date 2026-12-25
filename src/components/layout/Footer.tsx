import Link from "next/link";
import { CookieSettingsButton } from "@/components/ads/CookieSettingsButton";
import { SITE_CONFIG } from "@/config/site";
import { CALCULATORS, getCalculatorUrl } from "@/lib/calculators/registry";
import { GUIDES, getGuideUrl } from "@/lib/guides";
import { STATIC_ROUTES, UI_TEXT, type Locale } from "@/lib/i18n";

export function Footer({ locale }: { locale: Locale }) {
  const t = UI_TEXT[locale];

  return (
    <footer className="no-print mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Link
              href={STATIC_ROUTES.home[locale]}
              className="inline-flex items-center gap-2 text-lg font-bold text-slate-950 dark:text-white"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1F3A] text-xs font-extrabold text-white">
                F<span className="text-emerald-400">V</span>
              </span>
              <span>{SITE_CONFIG.name}</span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t.tagline}
            </p>
            <p className="rounded-lg border border-amber-200/70 bg-amber-50/70 p-2.5 text-[11px] leading-relaxed text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              {t.disclaimerShort}
            </p>
            <div className="pt-1">
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                {locale === "tr" ? "Bizi Takip Edin" : "Follow Us"}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <a
                  href={SITE_CONFIG.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FinValio Instagram"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500/60 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                    <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm8.95 1.35a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
                  </svg>
                  <span>Instagram</span>
                </a>
                <a
                  href={SITE_CONFIG.social.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FinValio X (Twitter)"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500/60 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>X (@finvalio)</span>
                </a>
                <a
                  href={SITE_CONFIG.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FinValio YouTube"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500/60 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
                  </svg>
                  <span>YouTube</span>
                </a>
              </div>
            </div>
            <div className="pt-2">
              <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                {locale === "tr" ? "Android Uygulaması" : "Android App"}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <a
                  href={SITE_CONFIG.apps.amazonAppstore}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FinValio on Amazon Appstore"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/80 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-slate-900 transition hover:border-amber-500 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:border-amber-500"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                    <path d="M17.523 15.341a.75.75 0 0 1-.066 1.058C15.563 18.08 13.347 19 10.95 19c-3.09 0-5.88-1.41-7.823-3.656a.75.75 0 1 1 1.136-.982C5.93 16.29 8.33 17.5 10.95 17.5c2.05 0 3.95-.78 5.515-2.172a.75.75 0 0 1 1.058.013ZM19.5 14.25a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-1.5 0v-1.36l-.618.436a.75.75 0 0 1-.864-1.226l1.8-1.27a.75.75 0 0 1 .432-.33ZM12 3a6 6 0 0 1 6 6v3.25a.75.75 0 0 1-1.5 0V9a4.5 4.5 0 1 0-9 0v3.25a.75.75 0 0 1-1.5 0V9a6 6 0 0 1 6-6Z" />
                  </svg>
                  <span>Amazon Appstore</span>
                </a>
                <a
                  href={SITE_CONFIG.apps.directApk}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FinValio Direct Android APK"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500/60 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
                >
                  <span>{locale === "tr" ? "APK İndir" : "Direct APK"}</span>
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
              {t.footer.calculatorsCol}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {CALCULATORS.map((calc) => (
                <li key={calc.id}>
                  <Link
                    href={getCalculatorUrl(calc, locale)}
                    className="text-slate-600 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
                  >
                    {calc[locale].shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
              {t.footer.guidesCol}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {GUIDES.map((g) => (
                <li key={g.id}>
                  <Link
                    href={getGuideUrl(g, locale)}
                    className="line-clamp-1 text-slate-600 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
                  >
                    {g[locale].title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
              {t.footer.companyCol}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href={STATIC_ROUTES.about[locale]}
                  className="text-slate-600 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  {t.footer.about}
                </Link>
              </li>
              <li>
                <Link
                  href={STATIC_ROUTES.contact[locale]}
                  className="text-slate-600 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  {t.footer.contact}
                </Link>
              </li>
              <li>
                <Link
                  href={STATIC_ROUTES.privacy[locale]}
                  className="text-slate-600 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  {t.footer.privacy}
                </Link>
              </li>
              <li>
                <Link
                  href={STATIC_ROUTES.terms[locale]}
                  className="text-slate-600 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  {t.footer.terms}
                </Link>
              </li>
              <li>
                <Link
                  href={STATIC_ROUTES.disclaimer[locale]}
                  className="text-slate-600 transition hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  {t.footer.disclaimer}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>
            © {SITE_CONFIG.foundedYear} {SITE_CONFIG.name} ({SITE_CONFIG.domain}).{" "}
            {t.footer.rights}
          </p>
          <div className="flex items-center gap-4">
            <CookieSettingsButton locale={locale} />
            <span>•</span>
            <Link href="/en" className="hover:text-emerald-600">
              English
            </Link>
            <span>•</span>
            <Link href="/tr" className="hover:text-emerald-600">
              Türkçe
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
