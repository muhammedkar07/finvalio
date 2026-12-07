# 10 Aralık 2026 TCMB Faiz Kararı — Hazır Sosyal Medya Paketi (14:00 TRT)

> **Kullanım:** 10 Aralık 2026 Perşembe saat **14:00 TRT**'de TCMB resmî kararı açıklandığı anda `{{TCMB_ORAN}}` ve `{{YON}}` alanlarını doldurup yayınlayın. (Resmî açıklama gelmeden tahmini oran yayınlamayın.)

## 1. YouTube Shorts & Instagram Reels Videosu
- **Script:** `youtube/scripts/tcmb-aralik-2026-faiz-shorts.json`
- **Render Komutu (14:01 TRT):**
  ```bash
  python youtube/render_youtube.py youtube/scripts/tcmb-aralik-2026-faiz-shorts.json
  ```
- **Çıktılar:**
  - 9:16 Dikey Video: `youtube/output/tcmb-aralik-2026-faiz-karari-shorts.mp4`
  - Kırmızı Temalı Kapak: `youtube/output/tcmb-aralik-2026-faiz-karari-shorts-thumb.png`
- **Instagram Reels Notu:** Paylaşım ekranında *"Yapay zeka bilgisi" (AI info)* etiketini açık tutun (TTS seslendirme kuralı).

## 2. X (`@finvalio`) Anlık Paylaşım Metni (14:02 TRT)
```text
🚨 SON DAKİKA | TCMB Aralık 2026 PPK Faiz Kararı Açıklandı:
• Yeni Politika Faizi: %{{TCMB_ORAN}} ({{YON}})

💰 Güncel banka oranlarıyla (%17,5 stopaj sonrası):
• 500.000 TL (32 gün net): ~₺16.274
• En düşük konut kredisi: %2,89 | İhtiyaç: %2,49

🧮 15+ bankanın canlı mevduat & kredi tablosu:
https://finvalio.com/tr/banka-faiz-oranlari/

YTD #TCMB #FaizKararı #Mevduat #BIST100
```

## 3. Instagram Story Metni (14:03 TRT)
- **Görsel:** `tcmb-aralik-2026-faiz-karari-shorts.mp4` veya kırmızı kapak kartı
- **Link Çıkartması:** `https://finvalio.com/tr/banka-faiz-oranlari/` ("Canlı Faiz Tablosu")
- **Anket Çıkartması (Etkileşim için):** *"TCMB kararı sonrası tercihin?"* → `TL Mevduat` / `Altın & Borsa`
