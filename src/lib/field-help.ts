/**
 * Concise plain-language Turkish & English explanations shown when a user taps
 * the "?" help icon next to any financial calculator input field.
 *
 * Rules are ordered from most specific to most general so narrower domain
 * labels (e.g., real estate agent commission, shipping/FBA, order return %,
 * health insurance premiums, tax withholding) always match before broader
 * terms (e.g., marketplace commission, investment return, mortgage insurance).
 */
export interface HelpRule {
  id: string;
  match: RegExp;
  tr: string;
  en: string;
}

const HELP_RULES: HelpRule[] = [
  {
    id: "vehicle-matrah-showroom",
    match: /araç matrah|vergisiz araç|anahtar teslim|vehicle matrah|showroom sale/,
    tr: "Aracın ÖTV ve KDV eklenmeden önceki vergisiz fabrika/ithalat matrahı veya bayideki anahtar teslim satış fiyatıdır.",
    en: "Tax-free factory/import vehicle base matrah before OTV and VAT, or the final dealer showroom price.",
  },
  {
    id: "vehicle-otv-rate",
    match: /ötv oranı|vehicle otv/,
    tr: "Aracın motor hacmi, yakıt tipi ve matrahına göre uygulanan Özel Tüketim Vergisi yüzdesidir (elektriklide %10-%60, içten yanmalıda %45-%220).",
    en: "Special Consumption Tax (OTV) percentage based on vehicle engine size, fuel type, and base price tier.",
  },
  {
    id: "card-statement-limit-paid",
    match: /ekstre dönem|statement balance|kartı limiti|card limit|ödenecek tutar|amount paid this month/,
    tr: "Kredi kartı dönem borcunuz, toplam kart limitiniz (100B altı %20, 100-200B arası %30, 200B üstü %40 asgari) veya bu ay ödeyeceğiniz tutardır.",
    en: "Your current credit card statement balance, total card limit (determines 20%, 30%, or 40% minimum tier), or payment amount this month.",
  },
  {
    id: "card-contractual-default-rate",
    match: /^aylık akdi faiz|^aylık gecikme faiz|monthly contractual rate|monthly default rate/,
    tr: "TCMB tarafından belirlenen aylık kredi kartı akdi veya gecikme faiz oranıdır; üzerine ayrıca %15 KKDF ve %15 BSMV eklenir.",
    en: "Monthly credit card contractual or default interest rate set by the central bank, before 15% KKDF and 15% BSMV taxes.",
  },
  {
    id: "retirement-birth-paid-days",
    match: /doğum yılı|birth year|sgk prim günü|paid sgk days|yıllık ortalama prim|expected annual paid days/,
    tr: "SGK emeklilik yaşınızı ve kalan hizmet sürenizi hesaplamak için doğum yılınız, e-Devlet'teki mevcut prim gününüz ve yıllık çalışma gününüzdür.",
    en: "Your birth year, total paid social security days so far, and expected working days per year (full-time is 360 days/yr).",
  },
  {
    id: "tr-unemployment-avg-gross",
    match: /son 4 ay ortalama brüt|4-mo avg gross/,
    tr: "İŞKUR işsizlik maaşı, işten ayrılmadan önceki son 4 ayda SGK'ya bildirilen ortalama brüt prime esas kazancınızın %40'ı üzerinden hesaplanır.",
    en: "Turkey's ISKUR unemployment benefit equals 40% of your last 4-month average gross insured salary, subject to statutory minimum-wage caps.",
  },
  {
    id: "tr-unemployment-premium-days",
    match: /son 3 yıldaki prim|last 3-yr premium/,
    tr: "Son 3 yılda ödenmiş işsizlik sigortası prim gün sayısı: 600 gün = 6 ay, 900 gün = 8 ay, 1080+ gün = 10 ay ödeme süresi verir.",
    en: "Unemployment insurance days paid over the past 3 years: 600 days = 6 months, 900 days = 8 months, and 1,080+ days = 10 months of payout.",
  },
  {
    id: "tr-borrowing-days",
    match: /borçlanılacak gün|service borrowing days/,
    tr: "Emeklilik prim gününe eklemek istediğiniz toplam gün sayısıdır (doğumda çocuk başı 720 güne kadar, askerlikte fiili süre kadar).",
    en: "Total past service days to purchase toward retirement eligibility (up to 720 days per child for maternity, or actual military service length).",
  },
  {
    id: "tr-borrowing-multiplier",
    match: /günlük kazanç katsayısı|sgk base multiplier/,
    tr: "Borçlanma tutarını asgari ücret tabanının kaç katı üzerinden ödeyeceğinizi belirler (1× en düşük taban; 7,5× SGK tavanı).",
    en: "Multiplier applied to the statutory daily gross minimum wage base (1x = minimum cost; up to 7.5x = SGK ceiling).",
  },
  {
    id: "tr-gss-household-income",
    match: /hane kişi başı aylık|household per-capita/,
    tr: "Aynı hanede yaşayan tüm bireylerin toplam net gelirinin kişi sayısına bölümüdür; 2027'de 14.322 TL veya altındaysa GSS ücretsizdir.",
    en: "Total monthly household net income divided by household members; if 14,322 TRY or less in 2027, GSS health coverage is free.",
  },
  {
    id: "tr-gss-months",
    match: /ödenecek gss ay|gss coverage months/,
    tr: "Çalışmadığınız ve bakmakla yükümlü olunmadığınız dönemde ödeyeceğiniz toplam GSS prim ayı sayısıdır (2027 aylık prim: 2.577,96 TL).",
    en: "Number of uncovered months for which you pay the monthly GSS health premium (2,577.96 TRY/month in 2027).",
  },
  {
    id: "us-ui-high-quarter",
    match: /en yüksek çeyrek|high-quarter gross/,
    tr: "ABD temel döneminde en yüksek kazanç elde ettiğiniz 3 aylık (çeyrek) brüt maaş toplamıdır; haftalık ödenek hesabında 13 haftaya bölünür.",
    en: "Gross wages earned during your highest-paid 3-month quarter in the base period, divided by 13 to estimate your average weekly wage.",
  },
  {
    id: "us-ui-replacement",
    match: /eyalet ödeme oranı|state replacement rate/,
    tr: "ABD eyalet işsizlik kurumunun ortalama haftalık brüt ücretinizin yüzde kaçını ödediğidir (eyalete göre genellikle %45–%55).",
    en: "Percentage of your average weekly wage replaced by your state's unemployment formula (commonly 45%–55% before the state weekly cap).",
  },
  {
    id: "us-ui-weekly-max",
    match: /eyalet haftalık tavan|state weekly max/,
    tr: "ABD'de yaşadığınız eyaletin haftalık olarak ödediği azami işsizlik ödeneği üst sınırıdır (ör. CA $450, TX $591, WA $823).",
    en: "Maximum weekly unemployment check permitted by your state law (e.g., $450 in California, $591 in Texas, $823 in Washington).",
  },
  {
    id: "us-ui-duration-weeks",
    match: /ödeme süresi \(hafta\)|benefit duration \(weeks\)/,
    tr: "Eyaletin normal şartlarda işsizlik maaşı ödediği azami hafta sayısıdır (ABD genelinde standart olarak 26 hafta).",
    en: "Maximum number of weeks your state pays regular unemployment benefits (typically 26 weeks in most US states).",
  },
  {
    id: "us-ui-w4v-withholding",
    match: /federal stopaj kesintisi|federal tax withholding/,
    tr: "ABD'de işsizlik ödeneği federal gelir vergisine tabidir; IRS Form W-4V ile isteğe bağlı %10 stopaj kesintisi seçebilirsiniz.",
    en: "US unemployment benefits are federally taxable income; you can elect voluntary 10% federal withholding using IRS Form W-4V.",
  },
  {
    id: "bddk-restructuring-rate",
    match: /yapılandırma faiz|restructuring rate/,
    tr: "BDDK 17 Aralık 2026 kararı kapsamında kredi kartı ve ihtiyaç kredisi yapılandırmasında uygulanan aylık nominal faiz oranıdır (TCMB Aralık 2026 azami tavanı %2,94).",
    en: "Monthly nominal interest rate applied to BDDK Dec 2026 credit card and personal loan restructuring (capped at TCMB's 2.94% reference rate).",
  },
  {
    id: "card-revolving-rate",
    match: /akdi\/gecikme faizi|revolving rate/,
    tr: "Yapılandırma yapmadığınızda kredi kartı veya KMH borcuna işleyen mevcut aylık akdi/gecikme faizi; yapılandırma tasarrufunu karşılaştırmak için kullanılır.",
    en: "Standard monthly credit card revolving or overdue interest rate used as a baseline to measure restructuring interest savings.",
  },
  {
    id: "gib-tax-debt",
    match: /vergi \/ sgk borcu|tax \/ sgk debt/,
    tr: "30 Kasım 2026 ve öncesi vadesi geçmiş, gecikme zammı dahil toplam vergi, MTV, trafik cezası veya SGK borç tutarınız.",
    en: "Total eligible tax, MTV, traffic fine, or SGK public debt balance (including accrued late charges) due on or before Nov 30, 2026.",
  },
  {
    id: "gib-installments",
    match: /taksit sayısı|installments \(max/,
    tr: "GİB Seri: B Sıra No: 21 kapsamında seçtiğiniz borç türüne göre ödeyeceğiniz toplam aylık taksit sayısı (KDV: en fazla 36 ay; diğer vergiler: 48–72 ay).",
    en: "Total monthly installments under GIB Series B No. 21 (up to 36 months for VAT/KDV; 48–72 months for other eligible public debts).",
  },
  {
    id: "gib-tecil-rate",
    match: /tecil faizi|deferral interest/,
    tr: "6183 sayılı Kanun kapsamında taksitlendirilen kamu borçlarına uygulanan yıllık basit tecil faizidir (3 Aralık 2026 Resmî Gazete ile %18 olarak sabitlenmiştir).",
    en: "Annual simple deferral interest rate applied to restructured public debts under Law 6183 (reduced to 18%/year by the Dec 3, 2026 Official Gazette).",
  },
  {
    id: "swr",
    match: /swr|güvenli çekim|safe withdrawal/,
    tr: "Emeklilikte birikiminizi tüketmeden her yıl portföyden çekebileceğiniz oran. Dünyaca bilinen %4 kuralına göre yıllık giderinizin 25 katı birikim yeterlidir.",
    en: "Percentage of your portfolio you can safely withdraw in year 1 of retirement (inflation-adjusted each year). The classic 4% rule equals 25× annual spending.",
  },
  {
    id: "stopaj",
    match: /stopaj|withholding\s*\/\s*marginal|withholding tax/,
    tr: "Mevduat faiz kazancından bankanın devlete otomatik kestiği gelir vergisidir. Kasım 2026'da 6 aya kadar TL mevduatlarda standart oran %17,5'tir.",
    en: "Tax automatically withheld on interest earnings. In Turkey, ≤6-month TL deposits carry 17.5% stopaj; in the US, use your marginal federal/state income tax rate.",
  },
  {
    id: "rollover",
    match: /yenileme|rollover/,
    tr: "Vade bittiğinde kazandığınız net faizin anaparaya eklenerek kaç dönem arka arkaya tekrar faize yatırılacağını (bileşik etkiyi) belirler.",
    en: "Number of consecutive cycles where net interest is added back to principal and automatically reinvested for compounding.",
  },
  {
    id: "welfare-bonus",
    match: /refah payı|welfare bonus/,
    tr: "6 aylık enflasyon farkı ve toplu sözleşme zammına ek olarak hükümet kararıyla verilebilecek ilave zam oranıdır.",
    en: "Optional discretionary government bonus percentage added on top of statutory CPI inflation adjustments.",
  },
  {
    id: "six-month-cpi",
    match: /6 aylık tüfe|6 aylık enflasyon|6-month cpi|6-month inflation/,
    tr: "Temmuz–Aralık arası 6 aylık toplam TÜİK enflasyonudur. SSK/Bağ-Kur emeklileri doğrudan bu oranda zam alır; memurlar %5 toplu sözleşme + enflasyon farkı alır.",
    en: "Cumulative 6-month CPI inflation from July through December used to determine January retiree and civil servant pay raises.",
  },
  {
    id: "min-wage-raise",
    match: /asgari ücret|min wage/,
    tr: "2027 yılı için tahmin ettiğiniz asgari ücret artış yüzdesidir; yeni net/brüt maaşı, işveren maliyetini ve BES devlet katkısı tavanını anında günceller.",
    en: "Projected percentage increase for Turkey's 2027 statutory minimum wage; automatically updates net pay, employer cost, and the BES state match cap.",
  },
  {
    id: "ydo",
    match: /yeniden değerleme|revaluation|\bydo\b/,
    tr: "Her yılbaşında MTV, pasaport, ehliyet, IMEI ve trafik cezalarına uygulanacak resmi artış oranıdır. 2027 için Resmî Gazete oranı %27,83'tür.",
    en: "Turkey's official annual statutory revaluation rate applied to MTV vehicle tax, passports, licenses, and IMEI registration (27.83% for 2027).",
  },
  {
    id: "mtv",
    match: /\bmtv\b|vehicle tax/,
    tr: "Motorlu Taşıtlar Vergisi: Aracınız için 2026 yılında (Ocak + Temmuz toplamı) ödediğiniz yıllık vergi tutarıdır.",
    en: "Turkey's annual Motor Vehicle Tax (MTV), paid in two equal installments in January and July.",
  },
  {
    id: "health-insurance",
    match: /sağlık sigorta|health premium|health insurance/,
    tr: "ABD maaş bordrosundan vergi öncesi (pre-tax) kesilen yıllık sağlık, diş veya göz sigortası primleridir; vergi matrahınızı düşürür.",
    en: "Annual pre-tax payroll deductions for medical, dental, or vision health insurance, which lower your taxable wages.",
  },
  {
    id: "existing-portfolio",
    match: /mevcut bes|current bes|mevcut 401\(k\)|current 401\(k\)|mevcut yatırım portföyü|current invested/,
    tr: "Hesabınızda bugün halihazırda birikmiş bulunan toplam yatırım veya emeklilik bakiyesidir.",
    en: "Existing portfolio or retirement account balance you already have invested today.",
  },
  {
    id: "plan-years",
    match: /sistemde kalış|years in bes|years in plan|years to grow|büyüme süresi/,
    tr: "Birikiminizin sistemde kaç yıl boyunca bileşik getiriyle büyüyeceğini belirler. BES'te devlet katkısının %100'ü 10 yıl + 56 yaş şartıyla hak edilir.",
    en: "Number of years your retirement balance stays invested to compound. In Turkey's BES, 100% of the state match vests after 10 years and age 56.",
  },
  {
    id: "match-cap",
    match: /maaşın % kaçına|up to % of salary/,
    tr: "İşverenin 401(k) eşleşme katkısı ödeyeceği azami maaş yüzdesidir (ör. maaşın %4'üne kadar %100 eşleşme).",
    en: "Maximum percentage of your salary eligible for employer 401(k) matching (e.g., 100% match up to 4% of pay).",
  },
  {
    id: "employer-match",
    match: /işveren eşleşme|employer match/,
    tr: "İşverenin sizin 401(k) katkınıza karşılık ücretsiz eklediği eşleşme oranıdır (ör. %100 birebir veya %50 yarı oranında).",
    en: "Percentage your employer contributes on top of your 401(k) contributions (e.g., 100% dollar-for-dollar or 50% match).",
  },
  {
    id: "401k-contribution",
    match: /401\(k\)|çalışan katkı|your contribution|employee contribution/,
    tr: "ABD işveren emeklilik planına (401(k)) maaşınızdan vergi öncesi aktardığınız yüzdedir; federal ve eyalet vergi matrahınızı anında düşürür.",
    en: "Pre-tax percentage of gross pay contributed to a workplace 401(k). Lowers your federal and state taxable income immediately.",
  },
  {
    id: "bes-monthly",
    match: /\bbes\b|devlet katkısı/,
    tr: "Bireysel Emeklilik Sistemi'ne her ay yatırdığınız tutar. Devlet 2026 yılında yıllık brüt asgari ücret sınırına kadar yatırdığınızın %30'u kadar ek katkı sağlar (maks. 118.908 TL/yıl).",
    en: "Monthly private pension contribution. Turkey matches 30% up to the annual statutory cap (118,908 TRY/year in 2026).",
  },
  {
    id: "regular-benefits",
    match: /yan hak|extras|regular benefits|giydirilmiş/,
    tr: "Maaşınıza ek düzenli verilen yol, yemek kartı ve ikramiyelerin aylık brüt karşılığıdır. Kıdem tazminatı hesabına dahil edilir.",
    en: "Regular monthly taxable benefits (meal allowance, commute, guaranteed bonuses) added to base pay for statutory severance calculations.",
  },
  {
    id: "extra-payment",
    match: /ekstra|ara ödeme|extra monthly/,
    tr: "Normal aylık taksitinizin üzerine her ay doğrudan anaparadan düşmek için ekleyeceğiniz tutar. Kredi süresini kısaltır ve büyük faiz tasarrufu sağlar.",
    en: "Additional amount paid straight toward loan or debt principal each month, shortening payoff time and slashing total interest.",
  },
  {
    id: "mortgage-escrow",
    match: /sigorta|escrow|pmi/,
    tr: "Aylık kredi taksitine eklenen konut sigortası, emlak vergisi veya DASK/hayat sigortası gibi sabit aylık ek ödemelerdir.",
    en: "Optional monthly property tax, homeowners insurance, and PMI escrowed alongside your principal and interest payment.",
  },
  {
    id: "kkdf",
    match: /kkdf/,
    tr: "Kaynak Kullanımını Destekleme Fonu: Türkiye'de ihtiyaç ve taşıt kredisi faizine eklenen %15 vergidir (konut kredisinde %0).",
    en: "Turkey Resource Utilization Support Fund tax on consumer/auto loan interest (15%; 0% on housing mortgages).",
  },
  {
    id: "bsmv",
    match: /bsmv/,
    tr: "Banka ve Sigorta Muameleleri Vergisi: İhtiyaç ve taşıt kredisi faizine eklenen %15 vergidir (konut kredisinde %0).",
    en: "Turkey Banking & Insurance Transactions Tax on consumer/auto loan interest (15%; 0% on housing mortgages).",
  },
  {
    id: "down-payment",
    match: /peşinat|down payment/,
    tr: "Konut alırken kredi kullanmadan kendi nakdinizden ödeyeceğiniz başlangıç yüzdesidir (genellikle %20).",
    en: "Percentage of the home purchase price paid upfront in cash. Putting 20% down typically avoids private mortgage insurance (PMI).",
  },
  {
    id: "buyer-closing",
    match: /kapanış masrafı|closing costs/,
    tr: "ABD'de alıcının kredi açılış, tapu sigortası (title insurance), ekspertiz ve emanet hesabı (escrow) için ödediği toplam kapanış gideri yüzdesidir (genellikle %2–%5).",
    en: "Buyer's loan origination, title insurance, appraisal, and escrow fees paid at closing (typically 2%–5% of purchase price).",
  },
  {
    id: "real-estate-agent-commission",
    match: /emlak komisyonu|agent commission/,
    tr: "Konut satışında satıcının emlak danışmanlarına ödediği toplam aracılık komisyonu yüzdesidir (ABD'de genellikle %5–%6).",
    en: "Total real estate brokerage commission paid by the seller at closing (typically 5%–6% split between listing and buyer agents).",
  },
  {
    id: "property-tax",
    match: /emlak vergisi|property tax/,
    tr: "Konutun piyasa değeri üzerinden belediyeye veya eyalete her yıl ödenen yerel emlak vergisi yüzdesidir.",
    en: "Annual local property tax percentage assessed on the home's value (typically 0.5%–2.2% depending on state and county).",
  },
  {
    id: "land-registry",
    match: /döner sermaye|land registry/,
    tr: "Tapu müdürlüğünde işlem yapılırken tapu harcına ek olarak ödenen resmi hizmet bedelidir (ilçenin yöresel katsayısına göre değişir).",
    en: "Official Land Registry processing fee paid in addition to the 4% title deed transfer tax.",
  },
  {
    id: "appraisal-dask",
    match: /ekspertiz|dask|appraisal/,
    tr: "Konut kredisi alırken zorunlu olan banka değerleme (ekspertiz) raporu, Zorunlu Deprem Sigortası (DASK) ve ipotek tesis masrafları toplamı.",
    en: "Estimated buyer closing extras including bank property appraisal, mandatory earthquake insurance (DASK), and mortgage filing.",
  },
  {
    id: "home-appreciation",
    match: /ev değer|home growth|appreciation/,
    tr: "Satın alınan evin piyasa değerinin her yıl ortalama yüzde kaç yükseleceğini tahmin eder.",
    en: "Expected average annual percentage increase in the property's market value.",
  },
  {
    id: "rent-increase",
    match: /tüfe|kira art|legal cpi|rent increase|rent growth/,
    tr: "Yıllık kira artış oranıdır. Türkiye'de konut ve işyeri kira yenilemelerinde TÜİK 12 aylık TÜFE ortalaması yasal üst sınırı belirler.",
    en: "Expected annual rent increase rate. In Turkey, the 12-month trailing TÜİK CPI average sets the statutory renewal ceiling.",
  },
  {
    id: "shipping-fba",
    match: /kargo|shipping|fba/,
    tr: "Sipariş başına ödediğiniz kargo gönderim, paketleme veya Amazon FBA lojistik ve depolama ücretidir.",
    en: "Per-order carrier shipping, packaging, or Amazon FBA fulfillment and handling cost.",
  },
  {
    id: "fixed-order-fee",
    match: /hizmet bedeli|sabit|fixed order fee/,
    tr: "Pazaryerinin satış tutarından bağımsız olarak her siparişten kestiği sabit platform/hizmet bedelidir (ör. Trendyol hizmet bedeli veya Etsy $0,20 listeleme ücreti).",
    en: "Flat per-order marketplace or platform fee charged regardless of item price (e.g., Etsy $0.20 listing fee or fixed service charge).",
  },
  {
    id: "payment-fee",
    match: /ödeme %|pay fee/,
    tr: "Sanal POS, iyzico, Stripe, PayPal veya Shopify Payments gibi ödeme altyapılarının her tahsilattan kestiği komisyon yüzdesidir.",
    en: "Payment processor fee percentage charged per transaction by Stripe, Shopify Payments, PayPal, or card gateways.",
  },
  {
    id: "marketplace-commission",
    match: /komisyon|marketplace fee|referral|comm\./,
    tr: "Trendyol, Hepsiburada, Amazon veya Etsy gibi pazaryerlerinin her satış tutarı üzerinden kestiği kategori komisyon yüzdesidir.",
    en: "Percentage referral or category commission charged by the marketplace (Amazon, Etsy, Trendyol, etc.) on each gross sale.",
  },
  {
    id: "ad-spend",
    match: /reklam|ppc|ad cost|ad spend/,
    tr: "Bir siparişi getirmek için Meta, Google veya pazaryeri sponsorlu reklamlarına harcadığınız ortalama sipariş başı reklam tutarıdır.",
    en: "Average advertising spend (PPC / paid social) required to acquire one completed order.",
  },
  {
    id: "return-rate",
    match: /iade|return rate|return %/,
    tr: "İptal veya iade edilen siparişlerin yüzdesi; gidiş-dönüş kargo ve operasyon kaybı birim net kârınızı düşürür.",
    en: "Estimated percentage of orders returned or refunded, accounting for round-trip shipping and handling loss per sale.",
  },
  {
    id: "product-cogs",
    match: /ürün alış|cogs|product cost/,
    tr: "Ürünü tedarikçiden satın alma veya kendi üretim birim maliyetinizdir (COGS).",
    en: "Direct unit purchase or manufacturing cost of the product sold (Cost of Goods Sold — COGS).",
  },
  {
    id: "vat-base",
    match: /matrah|kdv hariç|kdv dahil toplam|net base amount|net amount \(excl|tax-inclusive total/,
    tr: "KDV hesaplamasına esas alınacak fatura tutarıdır (seçtiğiniz moda göre KDV hariç net matrah veya KDV dahil genel toplam).",
    en: "Invoice amount used as the VAT or sales tax calculation base (either pre-tax net subtotal or tax-inclusive total depending on mode).",
  },
  {
    id: "vat-rate",
    match: /kdv\s*\(%|kdv oranı|vat\s*\(%|vat\s*\/\s*sales tax/,
    tr: "Ürüne veya hizmete uygulanan Katma Değer Vergisi oranıdır (Türkiye'de temel gıdada %1, giyim/hizmette %10, genel ürünlerde %20).",
    en: "Value-Added Tax (VAT) or sales tax percentage applied to the product or service.",
  },
  {
    id: "tevkifat",
    match: /tevkifat/,
    tr: "Belirli hizmet sektörlerinde hesaplanan KDV'nin bir kısmının satıcı yerine doğrudan alıcı tarafından vergi dairesine ödenmesi oranıdır (örn. 5/10).",
    en: "Split VAT withholding ratio where the buyer remits part of the VAT directly to the tax office instead of the seller.",
  },
  {
    id: "business-overhead",
    match: /işletme gider|business overhead/,
    tr: "Serbest meslek/şahıs şirketi için bir yılda ödediğiniz sabit işletme masraflarıdır (muhasebe, yazılım abonelikleri, Bağ-Kur, ofis/ekipman).",
    en: "Annual fixed business expenses (software subscriptions, accounting, equipment, insurance, and self-employment overhead).",
  },
  {
    id: "billable-weeks",
    match: /çalışma haftası|billable weeks/,
    tr: "Resmi tatiller, izinler ve hastalık günleri çıkarıldıktan sonra bir yılda aktif olarak gelir ürettiğiniz hafta sayısıdır (genellikle 44–48 hafta).",
    en: "Number of working weeks per year after subtracting holidays, vacations, and sick days (typically 44–48 weeks).",
  },
  {
    id: "billable-hours",
    match: /faturalanabilir|fatura saati|billable/,
    tr: "Toplantı, teklif hazırlama ve idari işler hariç; müşteriye doğrudan ücretli saat olarak faturalayabildiğiniz haftalık çalışma saatidir.",
    en: "Hours per week directly billed to clients, excluding unpaid admin, sales, proposals, and marketing.",
  },
  {
    id: "state-tax",
    match: /eyalet vergisi|state income tax/,
    tr: "ABD'de yaşadığınız eyaletin uyguladığı efektif gelir vergisi oranıdır (Texas ve Florida %0, Kaliforniya ve New York daha yüksektir).",
    en: "Estimated effective state income tax percentage for your US state (0% in Texas/Florida, higher in California/New York).",
  },
  {
    id: "effective-tax-withholding",
    match: /efektif vergi|vergi kesintisi|effective tax|tax withholding/,
    tr: "Brüt kazancınızdan gelir vergisi ve yasal kesintiler olarak düşülecek ortalama toplam vergi yüzdesidir.",
    en: "Estimated combined effective income and payroll tax percentage withheld from your gross earnings or payout.",
  },
  {
    id: "regular-hours",
    match: /normal çalışma|regular hours/,
    tr: "Standart saatlik ücretinizle (1,0×) ödenen normal haftalık çalışma saatinizdir (ABD FLSA standardında haftada 40 saat).",
    en: "Standard weekly work hours paid at your regular 1.0× base hourly wage (up to 40 hours/week under US FLSA rules).",
  },
  {
    id: "overtime-15x",
    match: /hafta içi.*mesai|fazla mesai|weekday ot|1[.,]5×|overtime hours/,
    tr: "Haftalık yasal çalışma süresini (TR: 45 saat, ABD: 40 saat) aşan normal mesai saatleri; saatlik ücretin %50 fazlasıyla (1,5 kat) ödenir.",
    en: "Extra hours worked beyond standard weekly hours (40h US FLSA / 45h Turkey), legally compensated at 1.5× your base hourly rate.",
  },
  {
    id: "overtime-2x",
    match: /bayram|tatil|çift mesai|holiday|double-time|2([.,]0)?×/,
    tr: "Ulusal bayram ve resmi tatil günlerindeki çalışma saatleri; ek tam ücretle toplamda 2 kat (2,0×) olarak hesaplanır.",
    en: "Hours worked on statutory public holidays or double-time shifts, compensated at 2.0× your base hourly rate.",
  },
  {
    id: "unused-leave",
    match: /kullanılmamış (izin|pto)|unused (leave|paid leave|pto)/,
    tr: "İşten ayrılırken henüz kullanmadığınız birikmiş yıllık ücretli izin gün/saat sayısı. İstifa etseniz bile son brüt ücretiniz üzerinden ödenir.",
    en: "Accrued paid time off days or hours remaining upon separation, paid out at your final base wage rate.",
  },
  {
    id: "weeks-per-year",
    match: /yıl başına hafta|weeks per year/,
    tr: "ABD şirketlerinin her hizmet yılı için verdiği standart kıdem haftasıdır (genellikle her çalışma yılı için 1 veya 2 haftalık maaş).",
    en: "Weeks of base salary granted per year of completed service in your severance agreement (commonly 1 to 2 weeks per year).",
  },
  {
    id: "min-payment",
    match: /asgari öd|min pay/,
    tr: "Bankanın gecikmeye düşmemek için her ay en az ödemenizi istediği asgari aylık ödeme tutarıdır.",
    en: "Minimum required monthly payment to keep this debt account current and avoid late fees.",
  },
  {
    id: "debt-balance",
    match: /^bakiye$|^balance$|borç|debt|kart.*borcu|card balance/,
    tr: "Kredi kartı, KMH veya kredi hesabınızda şu an kalan toplam ödenmemiş anapara borç bakiyesidir.",
    en: "Current remaining unpaid balance on your credit card or debt account.",
  },
  {
    id: "property-price",
    match: /tapuda beyan|konut.*fiyat|satış bedeli|property sale|home purchase|home price/,
    tr: "Satın alınan veya satılan taşınmazın (konut/arsa) tapu devrine esas satış bedelidir.",
    en: "Agreed purchase or declared sale price of the residential or commercial property.",
  },
  {
    id: "ecommerce-sale-price",
    match: /satış fiyatı|selling price|sale price/,
    tr: "Müşterinin ürün için ödediği etiket/vitrin satış fiyatıdır (Türkiye pazaryerlerinde genellikle KDV dahildir).",
    en: "Gross retail price the customer pays per unit on your store or marketplace.",
  },
  {
    id: "hourly-rate",
    match: /saatlik|hourly/,
    tr: "1 saatlik normal çalışmanız karşılığında aldığınız temel brüt ücrettir.",
    en: "Your standard pre-tax base pay earned for one regular hour of work.",
  },
  {
    id: "pension-ssa",
    match: /ssa|social security|emekli maaş|pension/,
    tr: "Mevcut durumda her ay elinize geçen emekli aylığı tutarıdır; yeni zam bu rakam üzerinden hesaplanır.",
    en: "Current monthly pension or Social Security benefit before applying the upcoming annual adjustment.",
  },
  {
    id: "gross-salary",
    match: /brüt maaş|gross salary|annual gross|annual salary|annual base salary|monthly gross/,
    tr: "SGK primi, gelir vergisi ve damga vergisi kesilmeden önceki sözleşme maaşınızdır. Kesintiler bu tutar üzerinden hesaplanır.",
    en: "Total pre-tax salary before income tax, Social Security/FICA, and retirement deductions.",
  },
  {
    id: "net-salary",
    match: /net maaş|net gelir|monthly net|target.*net|annual net/,
    tr: "Tüm vergi ve SGK kesintileri düşüldükten sonra banka hesabınıza fiilen yatan (veya hedeflediğiniz) net tutardır.",
    en: "Actual take-home amount deposited into your bank account (or your target net income) after taxes and deductions.",
  },
  {
    id: "age",
    match: /\bage\b|mevcut yaş|çalışan yaşı|\byaşınız\b/,
    tr: "Mevcut yaşınız — emeklilik hedefinize kaç yıl kaldığını veya 50+ yaş yasal yıllık izin hakkını hesaplamak için kullanılır.",
    en: "Your current age, used to project years to retirement or statutory age-based leave thresholds.",
  },
  {
    id: "cash-today",
    match: /bugünkü para|bugünkü nakit|today's money|cash amount today/,
    tr: "Enflasyon karşısında gelecekte alım gücünün ne olacağını test etmek istediğiniz bugünkü nakit tutardır.",
    en: "Cash amount in today's purchasing power that you want to project against future inflation.",
  },
  {
    id: "initial-investment",
    match: /başlangıç sermayesi|initial investment/,
    tr: "Yatırım planına ilk gün toplu olarak koyduğunuz başlangıç sermayesi tutarıdır.",
    en: "Lump-sum starting capital invested on day one of your compounding plan.",
  },
  {
    id: "inflation",
    match: /enflasyon|inflation/,
    tr: "Paranın alım gücündeki yıllık ortalama düşüş oranı. Gelecekteki birikiminizin bugünkü gerçek değerini (reel getiri) görmek için kullanılır.",
    en: "Expected average annual price inflation used to calculate the true purchasing power (real value) of your future money.",
  },
  {
    id: "investment-return",
    match: /getiri|yatırım get|invest return|expected return|nominal return|annual return|fund return/,
    tr: "Yatırım portföyünüzden (fon, hisse, mevduat, ETF) beklediğiniz yıllık ortalama nominal kazanç yüzdesidir.",
    en: "Expected average annual nominal rate of return on your invested portfolio before adjusting for inflation.",
  },
  {
    id: "principal",
    match: /kredi(?:si)? tutarı|principal|anapara|mevduat|hysa|savings deposit|loan amount/,
    tr: "Faizin üzerinden hesaplanacağı başlangıç para tutarıdır (çekilen kredi veya yatırılan sermaye).",
    en: "Starting cash amount borrowed or invested on which interest is calculated.",
  },
  {
    id: "interest-rate",
    match: /faiz|apr|interest rate|monthly rate|annual rate/,
    tr: "Bankanın uyguladığı brüt faiz oranıdır. Türkiye kredilerinde genellikle aylık, ABD kredileri ve mevduatta yıllık olarak girilir.",
    en: "Nominal interest rate quoted by the lender or bank before compounding or extra taxes.",
  },
  {
    id: "tenure",
    match: /kıdem|hizmet süresi|çalışma süresi|tenure|service/,
    tr: "Aynı işverene bağlı olarak çalıştığınız toplam süre; kıdem tazminatı, ihbar haftaları ve yıllık izin hakkını belirler.",
    en: "Total completed service time with your employer, determining statutory severance, notice weeks, and leave entitlement.",
  },
  {
    id: "extra-months",
    match: /^ek ay$|^ay$|^extra months$|^months$/,
    tr: "Tam yıllara ek olarak aynı işyerinde çalıştığınız artan ay sayısıdır (kıdem tazminatına gün bazında oransal eklenir).",
    en: "Additional completed months beyond full years of service (pro-rated into severance pay).",
  },
  {
    id: "extra-days",
    match: /^gün$|^days$/,
    tr: "Tam yıl ve aylara ek olarak çalıştığınız artan gün sayısıdır (kıdem tazminatına gün bazında oransal eklenir).",
    en: "Additional days worked beyond full years and months (pro-rated into severance pay).",
  },
  {
    id: "retirement-spending",
    match: /gider|spending|expenses/,
    tr: "Emeklilik döneminde bugünün fiyatlarıyla 1 yılda (veya ayda) ihtiyaç duyacağınız toplam yaşam masrafıdır.",
    en: "Estimated living expenses in today's dollars needed to cover your lifestyle during retirement.",
  },
  {
    id: "horizon-term",
    match: /vade|süre|term|horizon|\byears\b|\(yıl\)|^yıl$/,
    tr: "Ödeme veya yatırımın toplam süresi. Süre uzadıkça bileşik getiri artar, kredilerde ise aylık taksit düşerken toplam faiz yükselir.",
    en: "Total duration of the loan or investment plan. Longer horizons amplify compounding gains or total borrowing interest.",
  },
  {
    id: "rent",
    match: /kira|rent/,
    tr: "Aylık ödediğiniz (veya alacağınız) mevcut kira tutarıdır.",
    en: "Current monthly rent payment used as the baseline for renewal or buy-vs-rent comparison.",
  },
  {
    id: "monthly-savings",
    match: /birikim|contribution|katkı|ekleme|savings/,
    tr: "Her ay düzenli olarak yatırıma veya birikime ayıracağınız tutardır.",
    en: "Recurring monthly amount added to your savings or investment plan.",
  },
];

/**
 * Normalizes Turkish capital dotted "İ" (U+0130) to ASCII "i" before
 * lowercasing so Turkish words like "İade", "İşveren", "İzin", "İşletme"
 * match reliably alongside English labels like "Initial" and "Inflation".
 */
function normalizeLabel(label: string): string {
  return label.replace(/İ/g, "i").toLowerCase();
}

export function matchFieldHelpRule(label: string): HelpRule | null {
  const normalized = normalizeLabel(label);
  for (const rule of HELP_RULES) {
    if (rule.match.test(normalized)) {
      return rule;
    }
  }
  return null;
}

export function getFieldHelp(label: string, locale: "tr" | "en", explicitHelp?: string): string {
  if (explicitHelp) return explicitHelp;
  const rule = matchFieldHelpRule(label);
  if (rule) {
    return locale === "tr" ? rule.tr : rule.en;
  }
  return locale === "tr"
    ? "Bu alana kendi rakamınızı yazabilir veya kaydırıcıyla anlık senaryoları test edebilirsiniz."
    : "Enter your own figure here or drag the slider to simulate scenarios instantly.";
}
