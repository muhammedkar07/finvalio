/**
 * Concise plain-language Turkish & English explanations shown when a user taps
 * the "?" help icon next to any financial calculator input field.
 */
interface HelpRule {
  match: RegExp;
  tr: string;
  en: string;
}

const HELP_RULES: HelpRule[] = [
  {
    match: /swr|güvenli çekim|safe withdrawal/i,
    tr: "Emeklilikte birikiminizi tüketmeden her yıl portföyden çekebileceğiniz oran. Dünyaca bilinen %4 kuralına göre yıllık giderinizin 25 katı birikim yeterlidir.",
    en: "Percentage of your portfolio you can safely withdraw in year 1 of retirement (inflation-adjusted each year). The classic 4% rule equals 25× annual spending.",
  },
  {
    match: /stopaj|withholding tax/i,
    tr: "Mevduat faiz kazancından bankanın devlete otomatik kestiği gelir vergisidir. Kasım 2026'da 6 aya kadar TL mevduatlarda standart oran %17,5'tir.",
    en: "Tax automatically withheld on interest earnings. In Turkey, ≤6-month TL deposits carry 17.5% stopaj; in the US, use your marginal federal/state income tax rate.",
  },
  {
    match: /yenileme|rollover/i,
    tr: "Vade bittiğinde kazandığınız net faizin anaparaya eklenerek kaç dönem arka arkaya tekrar faize yatırılacağını (bileşik etkiyi) belirler.",
    en: "Number of consecutive cycles where net interest is added back to principal and automatically reinvested for compounding.",
  },
  {
    match: /refah payı|welfare bonus/i,
    tr: "6 aylık enflasyon farkı ve toplu sözleşme zammına ek olarak hükümet kararıyla verilebilecek ilave zam oranıdır.",
    en: "Optional discretionary government bonus percentage added on top of statutory CPI inflation adjustments.",
  },
  {
    match: /6 aylık tüfe|6 aylık enflasyon|6-month cpi|6-month inflation/i,
    tr: "Temmuz–Aralık arası 6 aylık toplam TÜİK enflasyonudur. SSK/Bağ-Kur emeklileri doğrudan bu oranda zam alır; memurlar %5 toplu sözleşme + enflasyon farkı alır.",
    en: "Cumulative 6-month CPI inflation from July through December used to determine January retiree and civil servant pay raises.",
  },
  {
    match: /yeniden değerleme|revaluation|ydo/i,
    tr: "Her yılbaşında MTV, pasaport, ehliyet, IMEI ve trafik cezalarına uygulanacak resmi artış oranıdır. 2027 için Resmî Gazete oranı %27,83'tür.",
    en: "Turkey's official annual statutory revaluation rate applied to MTV vehicle tax, passports, licenses, and IMEI registration (27.83% for 2027).",
  },
  {
    match: /mtv/i,
    tr: "Motorlu Taşıtlar Vergisi: Aracınız için 2026 yılında (Ocak + Temmuz toplamı) ödediğiniz yıllık vergi tutarıdır.",
    en: "Turkey's annual Motor Vehicle Tax (MTV), paid in two equal installments in January and July.",
  },
  {
    match: /401\(k\)|employer match|işveren katkısı/i,
    tr: "ABD işveren emeklilik planına vergi öncesi (pre-tax) aktarılan maaş yüzdesi. Hem federal hem eyalet gelir vergisi matrahınızı düşürür.",
    en: "Pre-tax percentage of gross pay contributed to a workplace 401(k). Lowers your federal and state taxable income immediately.",
  },
  {
    match: /bes|devlet katkısı/i,
    tr: "Bireysel Emeklilik Sistemi'ne her ay yatırdığınız tutar. Devlet 2026 yılında yıllık brüt asgari ücret sınırına kadar yatırdığınızın %30'u kadar ek katkı sağlar (maks. 118.908 TL/yıl).",
    en: "Monthly private pension contribution. Turkey matches 30% up to the annual statutory cap (118,908 TRY/year in 2026).",
  },
  {
    match: /yan hak|extras|giydirilmiş/i,
    tr: "Maaşınıza ek düzenli verilen yol, yemek kartı ve ikramiyelerin aylık brüt karşılığı. Kıdem tazminatı hesabına dahil edilir.",
    en: "Regular monthly taxable benefits (meal allowance, commute, guaranteed bonuses) added to base pay for statutory severance calculations.",
  },
  {
    match: /ekstra|ara ödeme|extra monthly/i,
    tr: "Normal aylık taksitinizin üzerine her ay doğrudan anaparadan düşmek için ekleyeceğiniz tutar. Kredi süresini kısaltır ve büyük faiz tasarrufu sağlar.",
    en: "Additional amount paid straight toward loan principal each month, permanently shortening your loan term and slashing total interest.",
  },
  {
    match: /sigorta|escrow|pmi/i,
    tr: "Aylık kredi taksitine eklenen konut sigortası, emlak vergisi veya DASK/hayat sigortası gibi sabit aylık ek ödemelerdir.",
    en: "Optional monthly property tax, homeowners insurance, and PMI escrowed alongside your principal and interest payment.",
  },
  {
    match: /kkdf/i,
    tr: "Kaynak Kullanımını Destekleme Fonu: Türkiye'de ihtiyaç ve taşıt kredisi faizine eklenen %15 vergidir (konut kredisinde %0).",
    en: "Turkey Resource Utilization Support Fund tax on consumer/auto loan interest (15%; 0% on housing mortgages).",
  },
  {
    match: /bsmv/i,
    tr: "Banka ve Sigorta Muameleleri Vergisi: İhtiyaç ve taşıt kredisi faizine eklenen %15 vergidir (konut kredisinde %0).",
    en: "Turkey Banking & Insurance Transactions Tax on consumer/auto loan interest (15%; 0% on housing mortgages).",
  },
  {
    match: /peşinat|down payment/i,
    tr: "Konut alırken kredi kullanmadan kendi nakdinizden ödeyeceğiniz başlangıç yüzdesidir (genellikle %20).",
    en: "Percentage of the home purchase price paid upfront in cash. Putting 20% down typically avoids private mortgage insurance (PMI).",
  },
  {
    match: /tüfe|kira art|legal cpi/i,
    tr: "TÜİK tarafından açıklanan 12 aylık TÜFE ortalamasıdır; Türkiye'de konut ve işyeri kira yenilemelerinde yasal üst sınırı belirler.",
    en: "12-month trailing CPI average announced by TÜİK, serving as Turkey's statutory ceiling for residential and commercial rent renewals.",
  },
  {
    match: /döner sermaye|land registry/i,
    tr: "Tapu müdürlüğünde işlem yapılırken tapu harcına ek olarak ödenen resmi hizmet bedelidir (ilçenin yöresel katsayısına göre değişir).",
    en: "Official Land Registry processing fee paid in addition to the 4% title deed transfer tax.",
  },
  {
    match: /ekspertiz|dask|appraisal/i,
    tr: "Konut kredisi alırken zorunlu olan banka değerleme (ekspertiz) raporu, Zorunlu Deprem Sigortası (DASK) ve ipotek tesis masrafları toplamı.",
    en: "Estimated buyer closing extras including bank property appraisal, mandatory earthquake insurance (DASK), and mortgage filing.",
  },
  {
    match: /tevkifat/i,
    tr: "Belirli hizmet sektörlerinde hesaplanan KDV'nin bir kısmının satıcı yerine doğrudan alıcı tarafından vergi dairesine ödenmesi oranıdır (örn. 5/10).",
    en: "Split VAT withholding ratio where the buyer remits part of the VAT directly to the tax office instead of the seller.",
  },
  {
    match: /faturalanabilir|billable/i,
    tr: "Toplantı, teklif hazırlama ve idari işler hariç; müşteriye doğrudan ücretli saat olarak faturalayabildiğiniz haftalık çalışma saati.",
    en: "Hours per week directly billed to clients (excluding admin, sales, marketing, and unpaid breaks).",
  },
  {
    match: /komisyon|marketplace fee|commission/i,
    tr: "Trendyol, Hepsiburada, Amazon veya Etsy gibi pazaryerlerinin her satış tutarı üzerinden kestiği kategori komisyon yüzdesidir.",
    en: "Percentage fee charged by the marketplace (Amazon, Etsy, Trendyol, etc.) on each gross order sale.",
  },
  {
    match: /reklam|ppc|ad cost/i,
    tr: "Bir siparişi getirmek için Meta, Google veya pazaryeri sponsorlu reklamlarına harcadığınız ortalama sipariş başı reklam tutarıdır.",
    en: "Average advertising spend (PPC / paid social) required to acquire one completed order.",
  },
  {
    match: /iade|return rate/i,
    tr: "İptal veya iade edilen siparişlerin yüzdesi; gidiş-dönüş kargo kaybı birim kârınızı doğrudan etkiler.",
    en: "Estimated percentage of orders returned, factoring in round-trip shipping and handling loss per sale.",
  },
  {
    match: /hafta içi.*mesai|weekday ot|1\.5×|overtime hours/i,
    tr: "Haftalık yasal çalışma süresini (TR: 45 saat, ABD: 40 saat) aşan normal mesai saatleri; saatlik ücretin %50 fazlasıyla (1,5 kat) ödenir.",
    en: "Extra hours worked beyond standard weekly hours (40h US FLSA / 45h Turkey), legally compensated at 1.5× your base hourly rate.",
  },
  {
    match: /bayram|tatil|holiday|double-time|2\.0×/i,
    tr: "Ulusal bayram ve resmi tatil günlerindeki çalışma saatleri; ek tam ücretle toplamda 2 kat (2,0×) olarak hesaplanır.",
    en: "Hours worked on statutory public holidays or double-time shifts, compensated at 2.0× your base hourly rate.",
  },
  {
    match: /kullanılmamış izin|unused leave|unused pto/i,
    tr: "İşten ayrılırken henüz kullanmadığınız birikmiş yıllık ücretli izin gün/saat sayısı. İstifa etseniz bile son brüt ücretiniz üzerinden ödenir.",
    en: "Accrued paid time off days or hours remaining upon separation, paid out at your final base wage rate.",
  },
  {
    match: /brüt maaş|gross salary|annual gross/i,
    tr: "SGK primi, gelir vergisi ve damga vergisi kesilmeden önceki sözleşme maaşınızdır. Kesintiler bu tutar üzerinden hesaplanır.",
    en: "Total pre-tax salary before income tax, Social Security/FICA, and retirement deductions.",
  },
  {
    match: /net maaş|monthly net|target.*net/i,
    tr: "Tüm vergi ve SGK kesintileri düşüldükten sonra banka hesabınıza fiilen yatan tutardır.",
    en: "Actual take-home amount deposited into your bank account after all taxes and deductions.",
  },
  {
    match: /enflasyon|inflation/i,
    tr: "Paranın alım gücündeki yıllık ortalama düşüş oranı. Gelecekteki birikiminizin bugünkü gerçek değerini (reel getiri) görmek için kullanılır.",
    en: "Expected average annual price inflation used to calculate the true purchasing power (real value) of your future money.",
  },
  {
    match: /getiri|return/i,
    tr: "Yatırım portföyünüzden (fon, hisse, mevduat, ETF) beklediğiniz yıllık ortalama nominal kazanç yüzdesidir.",
    en: "Expected average annual nominal rate of return on your invested portfolio before adjusting for inflation.",
  },
  {
    match: /kredi tutarı|principal|anapara|mevduat/i,
    tr: "Faizin üzerinden hesaplanacağı başlangıç para tutarıdır (çekilen kredi veya yatırılan sermaye).",
    en: "Starting cash amount borrowed or invested on which interest is calculated.",
  },
  {
    match: /faiz oranı|apr|rate/i,
    tr: "Bankanın uyguladığı brüt faiz oranıdır. Türkiye kredilerinde genellikle aylık, ABD kredileri ve mevduatta yıllık olarak girilir.",
    en: "Nominal interest rate quoted by the lender or bank before compounding or extra taxes.",
  },
  {
    match: /vade|süre|term|horizon|years|yıl/i,
    tr: "Ödeme veya yatırımın toplam süresi. Süre uzadıkça bileşik getiri artar, kredilerde ise aylık taksit düşerken toplam faiz yükselir.",
    en: "Total duration of the loan or investment plan. Longer horizons amplify compounding gains or total borrowing interest.",
  },
  {
    match: /yaş|age/i,
    tr: "Mevcut yaşınız — emeklilik hedefinize kaç yıl kaldığını veya 50+ yaş yasal yıllık izin hakkını hesaplamak için kullanılır.",
    en: "Your current age, used to project years to retirement or statutory age-based leave thresholds.",
  },
  {
    match: /kıdem|tenure|service/i,
    tr: "Aynı işverene bağlı olarak çalıştığınız toplam süre; kıdem tazminatı, ihbar haftaları ve yıllık izin hakkını belirler.",
    en: "Total completed service time with your employer, determining statutory severance, notice weeks, and leave entitlement.",
  },
  {
    match: /borç|debt|card|kmh/i,
    tr: "Kredi kartı, KMH veya kredi hesabınızda şu an kalan toplam ödenmemiş anapara borç bakiyesidir.",
    en: "Current remaining unpaid balance on your credit card or loan account.",
  },
  {
    match: /gider|spending|expenses/i,
    tr: "Emeklilik döneminde bugünün fiyatlarıyla 1 yılda (veya ayda) ihtiyaç duyacağınız toplam yaşam masrafıdır.",
    en: "Estimated living expenses in today's dollars needed to cover your lifestyle during retirement.",
  },
  {
    match: /satış|fiyat|price|cost|maliyet/i,
    tr: "İşleme esas toplam satış bedeli veya ürün/konut birim maliyetidir.",
    en: "Total transaction sale price or unit product/property cost used as the calculation base.",
  },
  {
    match: /saatlik|hourly/i,
    tr: "1 saatlik normal çalışmanız karşılığında aldığınız temel brüt ücrettir.",
    en: "Your standard pre-tax base pay earned for one regular hour of work.",
  },
  {
    match: /kira|rent/i,
    tr: "Aylık ödediğiniz (veya alacağınız) mevcut kira tutarıdır.",
    en: "Current monthly rent payment used as the baseline for renewal or buy-vs-rent comparison.",
  },
  {
    match: /ssa|social security|emekli maaş|pension/i,
    tr: "Mevcut durumda her ay elinize geçen emekli aylığı tutarıdır; yeni zam bu rakam üzerinden hesaplanır.",
    en: "Current monthly pension or Social Security benefit before applying the upcoming annual adjustment.",
  },
  {
    match: /birikim|contribution|katkı|ekleme|savings/i,
    tr: "Mevcut yatırım bakiyeniz veya her ay düzenli olarak birikime ayıracağınız tutardır.",
    en: "Existing invested capital or recurring monthly amount added to your investment plan.",
  },
];

export function getFieldHelp(label: string, locale: "tr" | "en", explicitHelp?: string): string {
  if (explicitHelp) return explicitHelp;
  for (const rule of HELP_RULES) {
    if (rule.match.test(label)) {
      return locale === "tr" ? rule.tr : rule.en;
    }
  }
  return locale === "tr"
    ? "Bu alana kendi rakamınızı yazabilir veya kaydırıcıyla anlık senaryoları test edebilirsiniz."
    : "Enter your own figure here or drag the slider to simulate scenarios instantly.";
}
