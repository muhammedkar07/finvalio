"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { STATIC_ROUTES, type Locale } from "@/lib/i18n";

export type LegalPageType = "about" | "contact" | "privacy" | "terms" | "disclaimer";

export function LegalPageView({
  page,
  locale,
}: {
  page: LegalPageType;
  locale: Locale;
}) {
  const isTr = locale === "tr";
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [contactSent, setContactSent] = useState(false);
  const [consentResetDone, setConsentResetDone] = useState(false);
  const supportEmail = "applemuhammed07@gmail.com";

  const resetCookieConsent = () => {
    try {
      localStorage.removeItem("finvalio_consent");
      const gfc = (
        window as unknown as {
          googlefc?: { callbackQueue?: Array<() => void>; showRevocationMessage?: () => void };
        }
      ).googlefc;
      if (gfc?.showRevocationMessage) {
        gfc.showRevocationMessage();
      } else if (gfc?.callbackQueue) {
        gfc.callbackQueue.push(() => gfc.showRevocationMessage?.());
      }
      setConsentResetDone(true);
    } catch {
      // ignore
    }
  };

  if (page === "about") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            {isTr ? "Hakkımızda & Metodoloji" : "About & Methodology"}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-950 dark:text-white">
            {isTr ? `${SITE_CONFIG.name} Hakkında` : `About ${SITE_CONFIG.name}`}
          </h1>
          <div className="mt-6 space-y-5 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <p>
              {isTr
                ? `${SITE_CONFIG.name} (${SITE_CONFIG.domain}), bireylerin ve işletmelerin maaş, vergi, kredi, mevduat, kıdem tazminatı, kira artışı ve emeklilik kararlarını şeffaf matematikle alabilmesi için geliştirilmiş çift dilli (Türkçe & İngilizce) bir finans hesaplama platformudur.`
                : `${SITE_CONFIG.name} (${SITE_CONFIG.domain}) is an independent bilingual (English & Turkish) financial calculation platform built to make complex salary, tax, mortgage, savings, and retirement math transparent and accessible to everyone.`}
            </p>
            <h2 className="pt-2 text-lg font-bold text-slate-950 dark:text-white">
              {isTr ? "Veri Kaynaklarımız ve 2026 Doğrulama Politikamız" : "Data Sources & 2026 Verification Standards"}
            </h2>
            <ul className="space-y-2.5">
              {[
                isTr
                  ? "Türkiye 2026 Ücret Gelir Vergisi Tarifesi (193 Sayılı GVK Md. 103), 33.030 TL brüt asgari ücret vergi istisnası ve 2026 kıdem tazminatı tavanı (73.729,87 TL) resmi mevzuat değişiklikleriyle güncellenir."
                  : "US 2026 Federal Income Tax brackets, standard deductions ($16,100 / $32,200 / $24,150), and Social Security wage base ($184,500) reflect official IRS 2026 inflation adjustments.",
                isTr
                  ? "Kredi ve mevduat motorlarımız uluslararası anüite ve ACT/365 bankacılık standartlarına, ayrıca Türkiye KKDF (%15) ve BSMV (%15) vergi kurallarına uygun olarak otomatik birim testlerle doğrulanır."
                  : "Turkey payroll and severance modules strictly model GVK Article 103 cumulative brackets, minimum-wage exemptions, and Labor Law Article 17 notice tiers.",
                isTr
                  ? "Tüm hesaplamalar tamamen kullanıcının kendi tarayıcısında çalışır; maaş veya varlık rakamlarınız sunucularımıza gönderilmez."
                  : "Every calculation runs 100% locally in your browser — your personal income, savings, and debt numbers never leave your device.",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <h2 className="pt-2 text-lg font-bold text-slate-950 dark:text-white">
              {isTr ? "Editoryal Ekip, Doğrulama ve Düzeltme Politikası" : "Editorial Team, Fact-Check & Corrections Policy"}
            </h2>
            <p>
              {isTr
                ? "FinValio Finans Araştırma ve Yazılım Ekibi (Editör: Muhammed Kar, kurucu & geliştirici), her hesaplama formülünü otomatik birim testleri (npm run test:math) ile doğrular. TÜİK, GİB, Resmî Gazete, IRS ve SSA kaynaklarından yeni resmi oranlar yayımlandığında 24–72 saat içinde güncellenir ve her sayfanın üst kısmında 'Son Güncelleme' tarihi şeffaf biçimde gösterilir. Hata veya mevzuat değişikliği bildirimleri İletişim sayfamız üzerinden alınarak 1–2 iş günü içinde incelenir."
                : "The FinValio Financial Research & Engineering Team (Editor: Muhammed Kar, Founder & Lead Developer) validates every calculator formula with automated unit tests prior to every deployment. Official releases from IRS, SSA, Turkey GİB, TÜİK, and Resmî Gazete are reviewed and reflected within 24–72 hours with transparent 'Last Updated' timestamps on every page."}
            </p>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950/60">
              <p className="font-bold text-slate-900 dark:text-white">
                {isTr ? "Birincil Resmî Referans Kaynaklarımız:" : "Primary Official Government References:"}
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-emerald-700 dark:text-emerald-400">
                <a href="https://www.gib.gov.tr" target="_blank" rel="noopener noreferrer" className="underline">GİB (gib.gov.tr)</a>
                <a href="https://www.tuik.gov.tr" target="_blank" rel="noopener noreferrer" className="underline">TÜİK (tuik.gov.tr)</a>
                <a href="https://www.resmigazete.gov.tr" target="_blank" rel="noopener noreferrer" className="underline">Resmî Gazete</a>
                <a href="https://www.irs.gov" target="_blank" rel="noopener noreferrer" className="underline">IRS (irs.gov)</a>
                <a href="https://www.ssa.gov" target="_blank" rel="noopener noreferrer" className="underline">SSA (ssa.gov)</a>
              </div>
            </div>
            <h2 className="pt-2 text-lg font-bold text-slate-950 dark:text-white">
              {isTr ? "Nasıl Ücretsiz Kalıyoruz?" : "How We Keep FinValio Free"}
            </h2>
            <p>
              {isTr
                ? `${SITE_CONFIG.name} üzerindeki tüm hesaplayıcılar, grafikler ve CSV dışa aktarma özellikleri tamamen ücretsizdir ve üyelik gerektirmez. Platform giderlerimiz, kullanıcı deneyimini bozmayan sınırlı Google AdSense reklamlarıyla karşılanır.`
                : `All calculators, interactive charts, and CSV schedule exports on ${SITE_CONFIG.name} are 100% free with no sign-up walls. We fund hosting and editorial updates through non-intrusive display advertising (Google AdSense).`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (page === "contact") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-3xl font-extrabold text-slate-950 dark:text-white">
            {isTr ? "İletişim" : "Contact Us"}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {isTr
              ? "Hesaplama hatası bildirimi, 2026 mevzuat güncelleme önerisi, yeni araç talebi veya iş birliği için bize ulaşabilirsiniz."
              : "Spotted a formula question, want to request a new calculator, or interested in editorial partnerships? Reach out below."}
          </p>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
            <Mail className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
            <div className="text-sm">
              <p className="font-bold text-slate-900 dark:text-white">
                {isTr ? "Doğrudan E-posta" : "Direct Email"}
              </p>
              <a
                href={`mailto:${supportEmail}?subject=FinValio%20Contact`}
                className="font-semibold text-emerald-700 underline dark:text-emerald-400"
              >
                {supportEmail}
              </a>
            </div>
          </div>

          {contactSent ? (
            <div className="mt-6 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm font-medium text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
              {isTr
                ? `E-posta uygulamanız ${supportEmail} alıcısıyla açıldı. Uygulamanız açılmadıysa doğrudan ${supportEmail} adresine yazabilirsiniz — genellikle 1–2 iş günü içinde dönüş yapıyoruz.`
                : `Your email client opened addressed to ${supportEmail}. If it didn't launch automatically, email ${supportEmail} directly — we usually respond within 1–2 business days.`}
            </div>
          ) : (
            <form
              className="mt-6 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                const subject = encodeURIComponent(`[FinValio] ${contactName || "Message"}`);
                const body = encodeURIComponent(
                  `Name: ${contactName}\nEmail: ${contactEmail}\n\n${contactMsg}`
                );
                window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`;
                setContactSent(true);
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {isTr ? "Adınız Soyadınız" : "Your Name"}
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    required
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {isTr ? "E-posta Adresiniz" : "Email Address"}
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    required
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {isTr ? "Konu / Mesajınız" : "Message"}
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {isTr ? "E-posta ile Gönder" : "Send via Email"}
              </button>
            </form>
          )}

          <div className="mt-8 grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-slate-800">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                {isTr ? "Veri Doğrulama & Düzeltme Politikası" : "Data Verification & Correction Policy"}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {isTr
                  ? "FinValio üzerindeki tüm 2026–2027 maaş, gelir vergisi dilimi, SGK tavanı, kıdem tavanı, stopaj ve banka faiz oranları Resmî Gazete, GİB, TÜİK, TCMB ve IRS kaynaklarına göre düzenli olarak denetlenir. Hatalı veya güncellenmesi gereken bir parametre fark ettiğinizde ilgili hesaplayıcı bağlantısı ve resmî kaynak referansıyla bize yazabilirsiniz; doğrulanan düzeltmeler en geç 24–48 saat içinde yayına alınır."
                  : "All 2026–2027 salary, tax bracket, social security cap, withholding, and bank rate benchmarks on FinValio are audited against official IRS, GİB, TÜİK, and central bank publications. If you spot an outdated parameter or edge case, share the calculator URL and official reference; verified corrections are deployed within 24–48 hours."}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                {isTr ? "Resmî Kanallar & Yanıt Süresi" : "Official Channels & Response Time"}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {isTr
                  ? "Editoryal talepler, telif/gizlilik (KVKK/GDPR) başvuruları ve iş birliği mesajları hafta içi 1–2 iş günü içinde yanıtlanır. Günlük piyasa ve mevzuat güncellemeleri için resmî sosyal medya hesaplarımızı takip edebilirsiniz: "
                  : "Editorial inquiries, privacy/GDPR requests, and partnership messages are answered within 1–2 business days. Follow our official channels for daily market and tax updates: "}
                <a
                  href={SITE_CONFIG.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-700 underline dark:text-emerald-400"
                >
                  Instagram ({SITE_CONFIG.social.handle})
                </a>
                {" · "}
                <a
                  href={SITE_CONFIG.social.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-700 underline dark:text-emerald-400"
                >
                  X ({SITE_CONFIG.social.handle})
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (page === "privacy") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-bold uppercase">GDPR • KVKK • Google AdSense</span>
          </div>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-950 dark:text-white">
            {isTr ? "Gizlilik ve Çerez Politikası" : "Privacy & Cookie Policy"}
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            {isTr ? "Son güncelleme: 2026" : "Last updated: 2026"}
          </p>

          <div className="mt-6 space-y-5 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              {isTr ? "1. Hesaplama Verilerinin Gizliliği" : "1. Calculator Input Privacy"}
            </h2>
            <p>
              {isTr
                ? `${SITE_CONFIG.name} üzerindeki tüm finansal hesaplamalar doğrudan tarayıcınızda (istemci tarafında) gerçekleştirilir. Girdiğiniz maaş, kredi, mevduat veya birikim tutarları sunucularımıza gönderilmez, kaydedilmez ve üçüncü taraflarla paylaşılmaz.`
                : `All financial calculations on ${SITE_CONFIG.name} execute locally inside your web browser. Income, debt, tax, or investment figures you enter are never transmitted to or stored on our servers.`}
            </p>

            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              {isTr
                ? "2. Google AdSense, Google AdMob ve Reklam Onay Yönetimi (CMP / UMP / ATT)"
                : "2. Google AdSense, Google AdMob & Advertising Consent (CMP / UMP / ATT)"}
            </h2>
            <p>
              {isTr
                ? "Web sitemizde Google AdSense, mobil uygulamamızda (Android/iOS) Google AdMob kullanıyoruz. Google ve iş ortakları, önceki ziyaretlerinize veya cihaz reklam kimliğinize dayalı reklamlar sunmak için çerezler veya mobil tanımlayıcılar kullanabilir. Avrupa Ekonomik Alanı (AEA), Birleşik Krallık ve İsviçre kullanıcıları için Google sertifikalı Onay Yönetim Platformu (CMP / TCF v2.2) ve mobilde Google UMP SDK kullanılır; iOS cihazlarda ayrıca Apple App Tracking Transparency (ATT) izni sorulur. Kişiselleştirilmiş reklamları dilediğiniz zaman Google Reklam Ayarları (https://adssettings.google.com) üzerinden kapatabilirsiniz. Ayrıntılar: https://policies.google.com/technologies/partner-sites."
                : "We use Google AdSense on the web and Google AdMob inside our mobile apps (Android/iOS). Google and third-party vendors may use cookies or mobile advertising identifiers to serve personalized or non-personalized ads. For EEA, UK, and Swiss users, we implement Google's certified Consent Management Platform (TCF v2.2) on the web and Google UMP SDK on mobile, along with Apple App Tracking Transparency (ATT) on iOS. Manage personalized ads anytime at https://adssettings.google.com and learn how Google uses partner data at https://policies.google.com/technologies/partner-sites."}
            </p>

            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              {isTr
                ? "3. Analitik, Hata Takibi ve Anlık Bildirimler"
                : "3. Analytics, Crash Diagnostics & Push Notifications"}
            </h2>
            <p>
              {isTr
                ? "Hizmet kalitesini artırmak ve hesaplayıcı hatalarını tespit etmek amacıyla web sitemizde Google Analytics 4 (IP anonimleştirme açık) ve Microsoft Clarity, mobil uygulamamızda ise kişisel veri içermeyen anonim ekran kullanım sayaçları ve hata bildirimleri (api.finvalio.com) kullanılmaktadır. Mobil uygulamada isteğe bağlı olarak 2027 zam ve faiz bildirimlerini açarsanız, yalnızca anonim Expo Push cihaz jetonu (token) bildirim göndermek amacıyla kaydedilir ve Ayarlar ekranından istediğiniz zaman kapatılabilir."
                : "To improve usability and detect technical issues, our website uses Google Analytics 4 (with IP anonymization) and Microsoft Clarity, while our mobile app collects strictly anonymous aggregate calculator usage counts and crash diagnostics via api.finvalio.com (zero personal financial inputs are ever transmitted). If you opt in to mobile rate alerts, only your anonymous Expo Push Token is stored to deliver official tax and bank rate notifications."}
            </p>

            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              {isTr ? "4. KVKK ve GDPR Kapsamında Haklarınız" : "4. Your GDPR & KVKK Privacy Rights"}
            </h2>
            <p>
              {isTr
                ? `6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve Avrupa Birliği GDPR mevzuatı uyarınca, isteğe bağlı reklam ve analiz çerezlerine verdiğiniz onayı dilediğiniz zaman geri çekebilirsiniz. Çerez tercihlerinizi aşağıdan anında sıfırlayabilir veya ${supportEmail} adresinden bize ulaşabilirsiniz.`
                : `Under the EU General Data Protection Regulation (GDPR) and Turkish Law No. 6698 (KVKK), you have the right to withdraw consent for non-essential cookies at any time, request access or deletion of any email correspondence via ${supportEmail}, and manage consent preferences directly below.`}
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={resetCookieConsent}
                className="rounded-xl border border-emerald-500 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
              >
                {isTr ? "Çerez Onay Tercihlerimi Sıfırla" : "Reset My Cookie Consent Preferences"}
              </button>
              {consentResetDone ? (
                <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                  {isTr
                    ? "Tercihiniz sıfırlandı — sayfayı yenilediğinizde onay penceresi yeniden açılacaktır."
                    : "Consent preference cleared — reload the page to update your choice."}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (page === "terms") {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-3xl font-extrabold text-slate-950 dark:text-white">
            {isTr ? "Kullanım Şartları" : "Terms of Service"}
          </h1>
          <div className="mt-6 space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
            <p>
              {isTr
                ? `${SITE_CONFIG.domain} adresini ziyaret ederek aşağıdaki kullanım şartlarını kabul etmiş sayılırsınız. Platformda sunulan tüm hesaplayıcılar, grafikler ve yazılı içerikler kişisel ve bilgilendirici kullanım için ücretsiz olarak sunulur.`
                : `By accessing ${SITE_CONFIG.domain}, you agree to these Terms of Service. All calculators, visualizations, and written guides are provided free of charge for personal, educational, and informational use.`}
            </p>
            <p>
              {isTr
                ? "Veri ve formüllerin güncel ve doğru olması için azami özen gösterilmekle birlikte, vergi kanunları, banka faiz/masraf uygulamaları ve yerel düzenlemeler değişiklik gösterebilir. Hesaplama sonuçları 'olduğu gibi' sunulur ve resmi kurum/banka taahhüdü niteliği taşımaz."
                : "While we strive to keep 2026 tax brackets and financial formulas accurate, laws, lender fees, and individual tax situations vary. All results are provided 'as is' without warranty of completeness or suitability for formal filing."}
            </p>
            <p>
              {isTr
                ? "Sitenin kaynak kodunun, özgün içeriklerinin veya markasının izinsiz toplu kopyalanması (scraping) ve ticari amaçla yeniden yayınlanması yasaktır."
                : "Automated scraping, bulk republishing of original guides, or misrepresenting FinValio tools as your own product without written consent is prohibited."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Disclaimer
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-3xl font-extrabold text-slate-950 dark:text-white">
          {isTr ? "Finansal ve Yasal Sorumluluk Reddi" : "Financial & Tax Disclaimer"}
        </h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300">
          <p>
            {isTr
              ? `${SITE_CONFIG.name} (${SITE_CONFIG.domain}) üzerinde yer alan hesaplama araçları, tablolar, grafikler ve rehber yazıları yalnızca genel bilgilendirme ve ön simülasyon amacı taşır; hiçbir şekilde yatırım danışmanlığı, vergi müşavirliği, hukuki görüş veya bankacılık teklifi niteliğinde değildir.`
              : `The calculators, schedules, charts, and educational guides published on ${SITE_CONFIG.name} (${SITE_CONFIG.domain}) are strictly for informational and estimation purposes. Nothing on this website constitutes licensed financial, investment, tax, accounting, or legal advice.`}
          </p>
          <p>
            {isTr
              ? "Resmi bordro, vergi beyannamesi, iş hukuku (kıdem/ihbar tazminatı) veya konut/yatırım kararları öncesinde mutlaka yetkili bir Serbest Muhasebeci Mali Müşavir (SMMM), avukat, SPK lisanslı yatırım danışmanı veya ilgili bankadan yazılı teyit alınız."
              : "Before making binding tax filings, employment separation decisions, mortgage commitments, or investment allocations, always consult a qualified CPA, fiduciary financial advisor, attorney, or lending institution."}
          </p>
          <p>
            {isTr ? "Gizlilik uygulamalarımız için " : "See also our "}
            <Link href={STATIC_ROUTES.privacy[locale]} className="font-semibold text-emerald-700 underline">
              {isTr ? "Gizlilik Politikası" : "Privacy Policy"}
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
