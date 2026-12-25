import Script from "next/script";
import { SITE_CONFIG } from "@/config/site";

export function AdSenseScript() {
  const gaId = SITE_CONFIG.gaId;
  const clarityId = SITE_CONFIG.clarityId;

  return (
    <>
      {/* Google Consent Mode v2: Region-aware defaults (EEA/UK/CH strict denied; US/TR granted unless user opts out) */}
      <Script id="google-consent-default" strategy="beforeInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          var saved = null;
          try { saved = localStorage.getItem('finvalio_consent'); } catch (e) {}

          if (saved === 'essential') {
            gtag('consent', 'default', {
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              analytics_storage: 'denied'
            });
          } else if (saved === 'all') {
            gtag('consent', 'default', {
              ad_storage: 'granted',
              ad_user_data: 'granted',
              ad_personalization: 'granted',
              analytics_storage: 'granted'
            });
          } else {
            gtag('consent', 'default', {
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              analytics_storage: 'denied',
              wait_for_update: 500,
              region: [
                'AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR',
                'HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK',
                'SI','ES','SE','IS','LI','NO','GB','CH'
              ]
            });
            gtag('consent', 'default', {
              ad_storage: 'granted',
              ad_user_data: 'granted',
              ad_personalization: 'granted',
              analytics_storage: 'granted'
            });
          }
        `}
      </Script>

      {gaId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}', { anonymize_ip: true });
            `}
          </Script>
        </>
      ) : null}

      {clarityId ? (
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(){
              function loadClarity(){
                if (window.__finvalioClarityLoaded) return;
                window.__finvalioClarityLoaded = true;
                (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                })(window, document, "clarity", "script", "${clarityId}");
              }
              try {
                if (localStorage.getItem('finvalio_consent') === 'all') loadClarity();
              } catch(e) {}
              window.addEventListener('finvalio:consent-updated', function(ev){
                if (ev && ev.detail === 'all') loadClarity();
              });
            })();
          `}
        </Script>
      ) : null}
    </>
  );
}
