import type { Locale } from "@/engine/i18n";

export type CalculatorId =
  | "salary"
  | "loan"
  | "compound"
  | "deposit"
  | "severance"
  | "fire"
  | "rent-buy"
  | "inflation-vat"
  | "debt"
  | "ecommerce"
  | "retirement-match"
  | "raises-2027"
  | "title-deed-mtv"
  | "overtime-leave"
  | "debt-restructuring"
  | "unemployment-sgk"
  | "vehicle-tax"
  | "card-minimum-interest"
  | "retirement-age";

export type CalculatorCategory = "income" | "credit" | "investing" | "housing" | "business";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface LocalizedCalcContent {
  slug: string;
  name: string;
  shortName: string;
  seoTitle: string;
  seoDescription: string;
  tagline: string;
  badge: string;
  intro: string;
  formulaTitle: string;
  formulaExpression: string;
  methodologyPoints: string[];
  workedExampleTitle: string;
  workedExampleSteps: string[];
  workedExampleSummary: string;
  faqs: FaqItem[];
}

export interface CalculatorDefinition {
  id: CalculatorId;
  category: CalculatorCategory;
  icon:
    | "wallet"
    | "landmark"
    | "trending-up"
    | "piggy-bank"
    | "briefcase"
    | "flame"
    | "home"
    | "percent"
    | "credit-card"
    | "shopping-bag"
    | "shield-check"
    | "calendar-clock";
  rpmTier: "high" | "very-high";
  relatedIds: CalculatorId[];
  en: LocalizedCalcContent;
  tr: LocalizedCalcContent;
}

export const CATEGORY_LABELS: Record<CalculatorCategory, Record<Locale, string>> = {
  income: { en: "Salary & Tax", tr: "Maaş & Vergi" },
  credit: { en: "Loans & Mortgage", tr: "Kredi & Konut" },
  investing: { en: "Investing & Savings", tr: "Yatırım & Mevduat" },
  housing: { en: "Real Estate & Rent", tr: "Konut & Kira" },
  business: { en: "VAT & Freelance", tr: "KDV & Enflasyon" },
};

export const CALCULATORS: CalculatorDefinition[] = [
  {
    id: "salary",
    category: "income",
    icon: "wallet",
    rpmTier: "very-high",
    relatedIds: ["severance", "compound", "inflation-vat"],
    en: {
      slug: "salary-paycheck-calculator",
      name: "2026 Salary & Take-Home Pay Calculator",
      shortName: "Salary & Tax (2026)",
      seoTitle: "Salary Calculator 2026: US IRS & Turkey | FinValio",
      seoDescription:
        "Calculate your exact 2026 net take-home pay with official IRS federal brackets, FICA caps, 401(k) deductions, or Turkey 12-month gross-to-net payroll.",
      tagline: "Exact 2026 federal tax, FICA, 401(k), state tax & 12-month Turkish payroll breakdown.",
      badge: "2026 Tax Tables",
      intro:
        "Understand what actually lands in your bank account in 2026. Switch seamlessly between the US Federal IRS 2026 Paycheck Engine (including the $16,100 / $32,200 standard deduction and $184,500 Social Security cap) and Turkey's 2026 progressive 12-month Gross-to-Net / Net-to-Gross payroll system.",
      formulaTitle: "2026 Progressive Income Tax & Payroll Formula",
      formulaExpression:
        "Net Pay = Gross Salary − Pre-Tax Deductions − Progressive Income Tax − Payroll / FICA Taxes",
      methodologyPoints: [
        "US Federal 2026 Standard Deduction: $16,100 (Single), $32,200 (Married Filing Jointly), and $24,150 (Head of Household).",
        "US 2026 FICA Taxes: 6.2% Social Security up to the $184,500 wage base limit ($11,439 max), plus 1.45% Medicare on all wages (+0.9% Additional Medicare over $200,000 single / $250,000 married).",
        "Pre-tax 401(k) lowers Federal and State taxable income while remaining subject to FICA payroll taxes; Section 125 health premiums reduce both.",
        "In Turkey mode, the engine applies the official 2026 GVK Article 103 brackets (15%, 20%, 27%, 35%, 40%) and the monthly 33,030 TRY minimum-wage tax exemption across all 12 months.",
      ],
      workedExampleTitle: "Example: $95,000 Annual Salary (Single, 2026, 5% State Tax, 6% 401k)",
      workedExampleSteps: [
        "Pre-tax 401(k) contribution (6%): $5,700/year reduces taxable income to $89,300.",
        "Subtract 2026 Single Standard Deduction ($16,100) → Federal Taxable Income = $73,200.",
        "Progressive Federal Tax: 10% on first $12,400 ($1,240) + 12% on next $38,000 ($4,560) + 22% on remaining $22,800 ($5,016) = $10,816.",
        "FICA Taxes on $95,000: Social Security (6.2% = $5,890) + Medicare (1.45% = $1,377.50) = $7,267.50.",
        "Estimated State Income Tax (5% on $89,300) = $4,465.00.",
      ],
      workedExampleSummary:
        "Estimated Annual Take-Home Pay: $66,751.50 ($5,562.63/month or $2,567.37 biweekly), with an effective federal rate of 11.39%.",
      faqs: [
        {
          question: "How do progressive tax brackets work in 2026?",
          answer:
            "Only the portion of your taxable income that falls inside a higher bracket is taxed at that higher marginal rate. Moving into the 22% or 24% bracket never causes your earlier dollars to be taxed at that higher percentage.",
        },
        {
          question: "What is the 2026 Social Security wage base limit?",
          answer:
            "For 2026, the IRS Social Security (OASDI) wage base limit is $184,500. Employees pay 6.2% up to that threshold (a maximum of $11,439 for the year), while Medicare (1.45%) has no income cap.",
        },
        {
          question: "Why does monthly net salary change during the year in Turkey mode?",
          answer:
            "Turkey uses cumulative year-to-date taxable income brackets (190,000 TL, 400,000 TL, 1,500,000 TL, 5,300,000 TL). As your cumulative taxable base crosses into a higher bracket mid-year, monthly net pay drops slightly under a fixed gross contract.",
        },
        {
          question: "Are my salary figures sent to any server?",
          answer:
            "No. Every calculation runs locally inside your browser using JavaScript. FinValio never stores, transmits, or logs your income data.",
        },
      ],
    },
    tr: {
      slug: "brutten-nete-maas-hesaplama",
      name: "2026 Brüt-Net Maaş Hesaplama (12 Aylık)",
      shortName: "Brüt-Net Maaş (2026)",
      seoTitle: "Maaş Hesaplama 2026: Brüt-Net 12 Aylık | FinValio",
      seoDescription:
        "2026 güncel gelir vergisi dilimleri (190K-5.3M TL), 33.030 TL asgari ücret vergi istisnası ve SGK tavanıyla 12 aylık brütten nete ve netten brüte maaş hesaplama.",
      tagline: "2026 GİB vergi dilimleri, asgari ücret istisnası, işveren maliyeti ve 12 aylık detaylı bordro.",
      badge: "2026 Güncel Tarife",
      intro:
        "2026 yılı resmi ücret gelir vergisi dilimleri ve 33.030 TL brüt asgari ücret vergi istisnası ile maaşınızın yıl boyunca hangi ayda ne kadar değişeceğini kuruşu kuruşuna görün. Hem Brütten Nete hem Netten Brüte hesaplama ve 5 puanlık SGK işveren teşviki analizi tek ekranda.",
      formulaTitle: "2026 Türkiye Ücret Bordrosu ve Vergi Dilimi Formülü",
      formulaExpression:
        "Net Maaş = Brüt Maaş − SGK İşçi (%14) − İşsizlik (%1) − (Gelir Vergisi − Asgari Ücret GV İstisnası) − (Damga Vergisi − İstisna)",
      methodologyPoints: [
        "2026 Gelir Vergisi Dilimleri (Ücretliler): 190.000 TL'ye kadar %15, 400.000 TL'ye kadar %20, 1.500.000 TL'ye kadar %27, 5.300.000 TL'ye kadar %35, fazlası %40.",
        "2026 Asgari Ücret İstisnası: Aylık 33.030 TL brüt asgari ücrete (28.075,50 TL vergi matrahı) tekabül eden gelir vergisi ve damga vergisi tüm çalışanların bordrosundan otomatik düşülür.",
        "SGK Prime Esas Kazanç Tavanı: Aylık brüt asgari ücretin 7,5 katı olan 247.725 TL üzeri kazançlardan SGK ve işsizlik primi kesilmez.",
        "Netten Brüte modunda, sabit net maaş anlaşmalarında yılın ilerleyen aylarında vergi dilimi arttıkça işverenin üstlendiği brüt maliyetin yükselişi her ay için ayrı ayrı çözülür.",
      ],
      workedExampleTitle: "Örnek Hesaplama: 2026 Yılında Aylık 80.000 TL Sabit Brüt Maaş",
      workedExampleSteps: [
        "SGK İşçi Payı (%14): 11.200,00 TL ve İşsizlik Sigortası İşçi Payı (%1): 800,00 TL düşülür.",
        "Aylık Gelir Vergisi Matrahı: 80.000 − 12.000 = 68.000,00 TL olur.",
        "Ocak ayında (%15 dilimi): Ham gelir vergisi 10.200 TL'dir; 4.211,33 TL asgari ücret istisnası düşülünce ödenecek gelir vergisi 5.988,68 TL olur.",
        "Damga Vergisi: 607,20 TL − 250,70 TL istisna = 356,50 TL ödenir.",
        "Ocak ayı net maaşı: 61.654,82 TL olarak ele geçer. Mart sonunda kümülatif matrah 190.000 TL'yi aşınca %20 dilimine, Haziran'da ise 400.000 TL'yi aşınca %27 dilimine girilir.",
      ],
      workedExampleSummary:
        "80.000 TL sabit brüt maaşta Ocak neti ~61.655 TL iken yıl sonuna doğru %27 dilimi etkisiyle aylık net düşer; yıllık ortalama aylık net ~56.860 TL seviyesinde gerçekleşir.",
      faqs: [
        {
          question: "2026 yılında net asgari ücret ne kadardır?",
          answer:
            "2026 yılı için brüt asgari ücret 33.030,00 TL, SGK (%14) ve işsizlik (%1) kesintileri sonrası net asgari ücret 28.075,50 TL'dir. Gelir ve damga vergisi istisnası sayesinde 12 ay boyunca net tutar sabit kalır.",
        },
        {
          question: "Brüt anlaşmada maaşım yıl içinde neden düşüyor?",
          answer:
            "Türkiye'de gelir vergisi yıllık kümülatif matrah üzerinden artan oranlı (%15'ten %40'a) hesaplanır. Yıl içinde üst dilimlere (190.000 TL, 400.000 TL, 1.500.000 TL) geçtikçe kesilen vergi artar ve sabit brüt maaşta elinize geçen net tutar azalır.",
        },
        {
          question: "Net maaş anlaşmasında vergi dilimi farkını kim öder?",
          answer:
            "Net anlaşmalı çalışanların yıl boyu eline geçen tutar değişmez; artan vergi yükünü işveren brüt maaşı yukarı çekerek karşılar. Aracımızda 'Netten Brüte' sekmesiyle işverene aylık toplam maliyeti görebilirsiniz.",
        },
        {
          question: "SGK tavanı aşılırsa ne olur?",
          answer:
            "Aylık brüt ücretiniz 2026 yılı SGK tavanı olan 247.725 TL'nin üzerindeyse, sadece tavan tutar üzerinden %14 SGK ve %1 işsizlik primi kesilir; aşan kısım için yalnızca gelir ve damga vergisi hesaplanır.",
        },
      ],
    },
  },
  {
    id: "loan",
    category: "credit",
    icon: "landmark",
    rpmTier: "very-high",
    relatedIds: ["rent-buy", "deposit", "compound"],
    en: {
      slug: "loan-mortgage-calculator",
      name: "Loan & Mortgage Amortization Calculator",
      shortName: "Loan & Mortgage",
      seoTitle: "Mortgage & Loan Calculator 2026 (CSV) | FinValio",
      seoDescription:
        "Calculate monthly mortgage or personal loan payments, total interest, extra payment payoff savings, KKDF/BSMV tax impact, and export full CSV schedules.",
      tagline: "Interactive amortization schedule, extra-payment interest savings, and CSV export.",
      badge: "CSV Export Included",
      intro:
        "Compare mortgage terms, auto loans, and personal credit offers with complete transparency. See how even a modest extra monthly principal payment shaves years off your loan and saves tens of thousands in interest — plus optional Turkey KKDF/BSMV tax support.",
      formulaTitle: "Standard Amortizing Loan Payment Formula",
      formulaExpression: "M = P × [ r(1 + r)^n ] / [ (1 + r)^n − 1 ]",
      methodologyPoints: [
        "P is the loan principal, r is the periodic effective monthly interest rate (Annual APR ÷ 12, or monthly rate × (1 + tax surcharge)), and n is total monthly installments.",
        "Every installment covers accrued monthly interest first; the remainder reduces principal, creating a compounding reduction in future interest.",
        "Extra monthly payments are applied 100% directly to principal, permanently shortening the payoff timeline and lowering total interest.",
        "Optional Monthly Escrow lets homeowners include property taxes, homeowners insurance, and PMI for realistic monthly cash-flow planning.",
      ],
      workedExampleTitle: "Example: $350,000 30-Year Mortgage at 6.50% APR (+$250/mo Extra)",
      workedExampleSteps: [
        "Standard monthly Principal & Interest payment on $350,000 at 6.50% over 360 months is $2,212.24.",
        "Without extra payments, total interest paid over 30 years reaches $446,405.71 (total paid: $796,405.71).",
        "Adding just $250/month extra toward principal cuts the payoff time from 360 months to 274 months (saving 7 years and 2 months).",
        "Total interest drops to $321,880 — saving over $124,500 in lifetime interest.",
      ],
      workedExampleSummary:
        "Small recurring principal prepayments early in a mortgage yield a guaranteed, risk-free return equal to your mortgage APR.",
      faqs: [
        {
          question: "What is the difference between interest rate and APR?",
          answer:
            "The nominal interest rate calculates your monthly principal-and-interest payment, while APR (Annual Percentage Rate) reflects the true annualized borrowing cost including compounding, taxes, or origination fees.",
        },
        {
          question: "How much can extra monthly payments really save?",
          answer:
            "Because mortgages are front-loaded with interest in the early years, paying even 10% extra toward principal each month typically cuts 4 to 7 years off a 30-year loan and eliminates 20% to 30% of total interest.",
        },
        {
          question: "Does this calculator support Turkish loans with KKDF and BSMV?",
          answer:
            "Yes. Switch the rate period to 'Monthly %' and set KKDF (15%) and BSMV (15%) for Turkish consumer loans, or 0% for housing mortgages (Konut Kredisi), to match bank amortization schedules exactly.",
        },
        {
          question: "Can I export the payment table to Excel or Google Sheets?",
          answer:
            "Yes — click the 'Export CSV' button right below the amortization summary to download every month's payment, principal, interest, tax, and ending balance.",
        },
      ],
    },
    tr: {
      slug: "kredi-ve-konut-kredisi-hesaplama",
      name: "Kredi ve Konut Kredisi Hesaplama (KKDF & BSMV)",
      shortName: "Kredi & Konut Kredisi",
      seoTitle: "Kredi Hesaplama 2026: KKDF, BSMV & Konut | FinValio",
      seoDescription:
        "İhtiyaç, taşıt ve konut kredisi aylık taksit, toplam geri ödeme, KKDF (%15) ve BSMV (%15) vergi maliyeti, erken ödeme tasarrufu ve Excel/CSV ödeme planı.",
      tagline: "İhtiyaç, taşıt ve konut kredisi için KKDF/BSMV destekli tam ödeme planı ve CSV dışa aktarma.",
      badge: "KKDF & BSMV Dahil",
      intro:
        "Bankaların açıkladığı aylık faiz oranlarının gerçekte size ne kadara mal olduğunu anında görün. Konut kredisi (vergisiz) veya ihtiyaç/taşıt kredisi (%15 KKDF + %15 BSMV) profilleriyle aylık taksiti, toplam faizi ve ekstra ara ödemenin kaç ay kazandırdığını hesaplayın.",
      formulaTitle: "Anüite (Eşit Taksitli) Kredi ve Vergili Efektif Faiz Formülü",
      formulaExpression:
        "Efektif Aylık Oran (r) = Aylık Faiz × (1 + KKDF + BSMV)  |  Taksit = P × [r(1+r)^n] / [(1+r)^n − 1]",
      methodologyPoints: [
        "Konut Kredisi: Bireysel konut kredilerinde KKDF %0 ve BSMV %0 olarak uygulanır; faiz üzerine ekstra vergi binmez.",
        "İhtiyaç ve Taşıt Kredisi: Her ay oluşan faiz tutarı üzerinden %15 KKDF ve %15 BSMV (toplamda faizin %30'u kadar ek vergi) tahsil edilir.",
        "Efektif Yıllık Maliyet Oranı (APR), aylık vergili faizin 12 ay bileşik etkisiyle gerçek yıllık kredi maliyetini gösterir.",
        "Ekstra Aylık Ödeme simülasyonu ile her ay anaparaya küçük eklemeler yaptığınızda toplam faizden ne kadar tasarruf edeceğinizi görebilirsiniz.",
      ],
      workedExampleTitle: "Örnek Hesaplama: 250.000 TL İhtiyaç Kredisi (24 Ay, Aylık %3,49 Faiz)",
      workedExampleSteps: [
        "İhtiyaç kredisinde faiz üzerine %15 KKDF + %15 BSMV eklendiği için efektif aylık oran %3,49 × 1,30 = %4,537 olur.",
        "24 ay vadede aylık eşit taksit tutarı 17.326,41 TL olarak hesaplanır.",
        "24 ay sonunda bankaya ödenecek toplam tutar 415.833,84 TL olur.",
        "Toplam 165.833,84 TL'lik ek maliyetin 127.564,49 TL'si banka faizi, 38.269,35 TL'si ise KKDF ve BSMV vergisidir.",
      ],
      workedExampleSummary:
        "Aylık %3,49 görünen bir ihtiyaç kredisinde vergilerle birlikte gerçek aylık maliyet %4,54'e yaklaşır; karşılaştırma yaparken mutlaka toplam geri ödemeye bakılmalıdır.",
      faqs: [
        {
          question: "İhtiyaç kredisinde KKDF ve BSMV neden toplam maliyeti bu kadar artırıyor?",
          answer:
            "Bireysel ihtiyaç kredilerinde her taksit dönemindeki faiz tutarına %15 KKDF ve %15 BSMV eklenir. Bu durum efektif faiz oranını doğrudan 1,30 katına çıkarır.",
        },
        {
          question: "Konut kredisinde KKDF ve BSMV ödenir mi?",
          answer:
            "Hayır. Bireysel konut kredileri KKDF ve BSMV'den muaftır (%0). Hesaplayıcımızda 'Konut Kredisi' hazır profilini seçerek vergisiz hesaplama yapabilirsiniz.",
        },
        {
          question: "Kredi ödeme planını Excel'e aktarabilir miyim?",
          answer:
            "Evet. Hesaplama sonuçlarının altındaki 'CSV İndir' butonuna tıklayarak tüm taksitlerin anapara, faiz, vergi ve kalan bakiye tablosunu Excel veya Google Sheets'te açabilirsiniz.",
        },
        {
          question: "Ara ödeme veya ekstra taksit faizi azaltır mı?",
          answer:
            "Evet. Kredinin erken aylarında anaparadan düşülen her ekstra tutar, kalan tüm vadeler boyunca o kısım için faiz işlemesini durdurur ve yüksek faiz tasarrufu sağlar.",
        },
      ],
    },
  },
  {
    id: "compound",
    category: "investing",
    icon: "trending-up",
    rpmTier: "very-high",
    relatedIds: ["fire", "deposit", "inflation-vat"],
    en: {
      slug: "compound-interest-calculator",
      name: "Compound Interest & Investment Calculator",
      shortName: "Compound Interest",
      seoTitle: "Compound Interest Calculator (Inflation) | FinValio",
      seoDescription:
        "Project investment growth with monthly contributions, compounding frequency, and inflation-adjusted real purchasing power curves.",
      tagline: "Visualize nominal vs. inflation-adjusted real wealth growth over 1–60 years.",
      badge: "Inflation-Adjusted",
      intro:
        "See the true long-term power of compounding — not just in headline nominal dollars, but in inflation-adjusted real purchasing power. Model index funds, retirement accounts, or recurring monthly savings plans with crystal-clear yearly charts.",
      formulaTitle: "Compound Growth & Inflation-Adjusted Real Value",
      formulaExpression: "A = P(1 + r/n)^(nt) + PMT × [((1 + r/n)^(nt) − 1) / (r/n)]   |   Real = A / (1 + i)^t",
      methodologyPoints: [
        "Compounding frequency (monthly, quarterly, semiannual, or annual) determines how often accrued gains join the principal base.",
        "Consistent monthly contributions dramatically accelerate compounding during market cycles compared to a lump sum alone.",
        "Inflation adjustment divides nominal future balances by (1 + inflation)^years so you see what your future portfolio actually buys in today's money.",
      ],
      workedExampleTitle: "Example: $10,000 Start + $500/Month at 8% Annual Return for 20 Years (2.5% Inflation)",
      workedExampleSteps: [
        "Total cash contributed out of pocket over 20 years: $10,000 + ($500 × 240) = $130,000.",
        "With monthly compounding at 8% nominal annual return, ending nominal balance reaches $343,780.",
        "Total investment gains earned from compounding: $213,780 (more than 62% of the final portfolio).",
        "Adjusting for 2.5% average annual inflation, the real purchasing power in today's dollars is ~$209,800.",
      ],
      workedExampleSummary:
        "Time in the market dominates contributions: in year 20 alone, annual compounding interest exceeds four times your yearly deposits.",
      faqs: [
        {
          question: "Why does inflation adjustment matter in a compound interest calculator?",
          answer:
            "A $1,000,000 balance 25 years from now will not buy what $1,000,000 buys today. Showing both nominal and inflation-adjusted real value keeps your retirement and savings goals grounded in reality.",
        },
        {
          question: "Does compounding frequency make a large difference?",
          answer:
            "At 8% APR, monthly compounding produces an effective yield of 8.30% vs. 8.00% for annual compounding. Over 20–30 years, that 0.30% difference compounds into meaningful extra wealth.",
        },
        {
          question: "What historical return rate is realistic for long-term index investing?",
          answer:
            "Broad US equities (such as the S&P 500) have historically averaged ~9–10% nominal (~6.5–7% after inflation) over multi-decade windows, though annual returns fluctuate widely and are never guaranteed.",
        },
      ],
    },
    tr: {
      slug: "bilesik-getiri-ve-yatirim-hesaplama",
      name: "Bileşik Getiri ve Yatırım Büyüme Hesaplama",
      shortName: "Bileşik Getiri",
      seoTitle: "Bileşik Getiri Hesaplama 2026 (Reel) | FinValio",
      seoDescription:
        "Başlangıç sermayesi, aylık düzenli ekleme ve enflasyon etkisine göre yatırımınızın 1-60 yıllık nominal ve reel büyümesini grafikle hesaplayın.",
      tagline: "Düzenli aylık birikimin nominal ve enflasyondan arındırılmış reel büyüme projeksiyonu.",
      badge: "Reel Getiri Analizi",
      intro:
        "Küçük ama düzenli aylık yatırımların zaman içinde bileşik getiriyle nasıl kartopu etkisine dönüştüğünü keşfedin. Enflasyon düzeltmesi sayesinde 10 veya 20 yıl sonraki birikiminizin bugünün parasıyla gerçek alım gücünü görün.",
      formulaTitle: "Bileşik Getiri ve Reel Alım Gücü Formülü",
      formulaExpression:
        "Nominal Değer = P(1 + r/n)^(nt) + Aylık Katkı Bileşiği   |   Reel Değer = Nominal / (1 + Enflasyon)^t",
      methodologyPoints: [
        "Bileşik getiride her dönem elde edilen kazanç anaparaya eklenir ve sonraki dönemlerde 'getirinin getirisi' oluşur.",
        "Enflasyon oranı yüksek ekonomilerde sadece nominal rakama bakmak yanıltıcıdır; reel getiri grafiği gerçek servet artışını gösterir.",
        "Dolar/Euro bazlı küresel ETF veya eurobond yatırımları için para birimini USD/EUR seçerek düşük enflasyon senaryolarını da test edebilirsiniz.",
      ],
      workedExampleTitle: "Örnek: 100.000 TL Başlangıç + Aylık 10.000 TL Yatırım (%35 Yıllık Getiri, %25 Enflasyon, 10 Yıl)",
      workedExampleSteps: [
        "10 yıl boyunca cebinizden çıkan toplam anapara: 100.000 + (10.000 × 120) = 1.300.000 TL.",
        "Aylık bileşik %35 getiriyle 10. yıl sonunda nominal portföy yaklaşık 13,5 milyon TL'ye ulaşır.",
        "Yıllık %25 ortalama enflasyon etkisinden arındırıldığında, birikimin bugünkü gerçek alım gücü ~1,45 milyon TL'nin üzerinde reel değer taşır.",
      ],
      workedExampleSummary:
        "Gerçek servet inşası, enflasyonun üzerinde pozitif reel getiri sağlayan varlıklarda sabırla düzenli birikim yapmaktan geçer.",
      faqs: [
        {
          question: "Nominal getiri ile reel getiri arasındaki fark nedir?",
          answer:
            "Nominal getiri ekranda gördüğünüz toplam para artışıdır. Reel getiri ise enflasyon arındırıldıktan sonra gerçekte ne kadar fazla mal/hizmet alabildiğinizi gösterir.",
        },
        {
          question: "Düzenli aylık yatırım mı, tek seferlik toplu para mı daha etkilidir?",
          answer:
            "Başlangıç sermayesi ilk yıllarda güçlü fark yaratır ancak 10 yıl ve üzeri vadelerde her ay disiplinle eklenen tutarlar ve bunların bileşik getirisi toplam servetin ana motoru haline gelir.",
        },
        {
          question: "Dolar bazlı bileşik getiri hesaplayabilir miyim?",
          answer:
            "Evet, hesaplayıcının üst kısmındaki para birimi seçicisinden USD veya EUR seçip yıllık %7-%10 getiri ve %2,5-%3 enflasyon girerek döviz bazlı uzun vadeli projeksiyon oluşturabilirsiniz.",
        },
      ],
    },
  },
  {
    id: "deposit",
    category: "investing",
    icon: "piggy-bank",
    rpmTier: "very-high",
    relatedIds: ["compound", "inflation-vat", "loan"],
    en: {
      slug: "deposit-hysa-yield-calculator",
      name: "Deposit, CD & High-Yield Savings Calculator",
      shortName: "Deposit & HYSA",
      seoTitle: "Deposit, CD & HYSA Yield Calculator | FinValio",
      seoDescription:
        "Calculate net after-tax interest on term deposits, CDs, and High-Yield Savings Accounts with withholding tax and multi-cycle rollover compounding.",
      tagline: "Exact term-day net interest after withholding tax plus automatic rollover compounding.",
      badge: "After-Tax Net Yield",
      intro:
        "Banks advertise gross annual interest rates, but what matters is your net after-tax yield. Calculate exact earnings for 32-day, 92-day, 181-day, or 1-year term deposits and CDs, including withholding tax and automatic maturity rollovers.",
      formulaTitle: "Term Deposit & Rollover Compounding Formula",
      formulaExpression:
        "Gross Interest = Principal × Rate × (Days / 365)   |   Net Interest = Gross × (1 − Tax Rate)",
      methodologyPoints: [
        "Uses the standard ACT/365 day-count convention used by retail banks for term deposits and CDs.",
        "Automatically deducts withholding or marginal income tax at maturity before rolling net proceeds into the next cycle.",
        "Displays the True Effective Annual Net Yield (APY after tax) so you can compare 32-day rollovers against 181-day or 365-day lockups fairly.",
      ],
      workedExampleTitle: "Example: $50,000 in a 90-Day Term CD at 4.75% Gross (22% Tax, 4 Rollovers)",
      workedExampleSteps: [
        "First 90-day gross interest: $50,000 × 4.75% × (90 / 365) = $585.62.",
        "Estimated tax at 22%: $128.84 → Net first-term interest: $456.78.",
        "Rolling over principal + net interest for 4 full cycles (360 days) yields $1,852.34 total net interest.",
        "Ending balance reaches $51,852.34, representing an effective annualized net yield of 3.76%.",
      ],
      workedExampleSummary:
        "Short-term rollovers compound faster, but locking a slightly higher rate or lower tax tier on longer maturities can outperform — test both in seconds.",
      faqs: [
        {
          question: "Why is my effective annual net yield higher when rolling over every 32 days?",
          answer:
            "Because each month's net interest is added to your principal and starts earning interest in the next cycle (compounding). However, if interest rates drop mid-year, renewal rates will change.",
        },
        {
          question: "What withholding tax rate should I use?",
          answer:
            "In the US, interest is taxed at your federal (and applicable state) marginal income tax rate. In Turkey, TL deposit withholding tax (stopaj) varies by maturity bucket — enter your bank's current rate directly.",
        },
        {
          question: "Does the calculator use 365 days per year?",
          answer:
            "Yes, standard 365-day retail banking convention is applied, which matches Turkish TL deposit calculations and most global CD schedules.",
        },
      ],
    },
    tr: {
      slug: "mevduat-faizi-ve-stopaj-hesaplama",
      name: "Mevduat Faizi ve Stopaj Hesaplama (Vade Yenilemeli)",
      shortName: "Mevduat & Stopaj",
      seoTitle: "Mevduat Faizi Hesaplama 2026 (Stopajlı) | FinValio",
      seoDescription:
        "32 gün, 92 gün, 181 gün ve 1 yıl vadeli mevduat net faiz kazancı, güncel stopaj kesintisi ve bileşik vade yenileme tablosunu anında hesaplayın.",
      tagline: "Vade gününe göre net faiz, stopaj kesintisi ve çok dönemli bileşik yenileme simülasyonu.",
      badge: "32 / 92 / 181 Gün",
      intro:
        "Bankaların sunduğu brüt mevduat faizinden stopaj kesintisi sonrası elinize geçecek net kazancı hesaplayın. Vade sonunda faizi anaparaya ekleyerek 6 ay veya 1 yıl boyunca vade yenilediğinizde bileşik net getirinin kaç TL'ye ulaştığını görün.",
      formulaTitle: "Vadeli Mevduat Brüt/Net Getiri ve Stopaj Formülü",
      formulaExpression:
        "Brüt Faiz = Anapara × (Faiz / 100) × (Gün / 365)   |   Net Faiz = Brüt Faiz × (1 − Stopaj Oranı)",
      methodologyPoints: [
        "Bankacılık standartlarına uygun olarak 365 gün esası üzerinden brüt faiz hesaplanır.",
        "Stopaj oranı vadeye göre değişebildiği için 6 aya kadar, 1 yıla kadar ve 1 yıldan uzun vadeler için tek tıkla oran seçebilir veya özel stopaj girebilirsiniz.",
        "Vade Yenileme (Bileşik Dönem) kaydırıcısı ile faizin her vade sonunda anaparaya eklendiği gerçek yıllık efektif net getiriyi görürsünüz.",
      ],
      workedExampleTitle: "Örnek: 500.000 TL Mevduat, 32 Gün Vade, %42 Brüt Faiz, %15 Stopaj",
      workedExampleSteps: [
        "32 günlük brüt faiz: 500.000 × 0,42 × (32 / 365) = 18.410,96 TL.",
        "%15 stopaj kesintisi: 2.761,64 TL vergi olarak kesilir.",
        "İlk 32 gün sonunda ele geçen net faiz: 15.649,32 TL (Toplam bakiye: 515.649,32 TL).",
        "Aynı oranla 11 kez vade yenilendiğinde (352 gün) bileşik etkiyle yıllık efektif net getiri %41,9 bandına yaklaşır.",
      ],
      workedExampleSummary:
        "Aylık (32 günlük) mevduatta faizin anaparaya eklenerek yenilenmesi, basit yıllık faize kıyasla önemli bir bileşik getiri avantajı sağlar.",
      faqs: [
        {
          question: "Mevduat stopaj oranı neden vadelere göre değişir?",
          answer:
            "Türkiye'de TL mevduatlarda uzun vadeli tasarrufu teşvik etmek amacıyla 6 aya kadar, 6 ay-1 yıl arası ve 1 yıl üzeri vadelerde farklı stopaj oranları uygulanabilir. Güncel banka oranınızı doğrudan seçerek net kazancınızı görebilirsiniz.",
        },
        {
          question: "32 günlük mevduat mı 92 günlük mevduat mı daha kazançlıdır?",
          answer:
            "Faizlerin sabit kaldığı bir ortamda 32 günlük vade her ay bileşik etki yarattığı için efektif getiriyi yükseltir. Faizlerin düşeceği beklentisi varsa daha uzun vadede yüksek oranı sabitlemek avantajlı olabilir.",
        },
        {
          question: "Hesaplanan net getiri enflasyonun üzerinde mi kalıyor?",
          answer:
            "Net efektif yıllık getirinizi beklenen yıllık enflasyonla karşılaştırarak reel kazancınızı ölçebilirsiniz. Enflasyon hesaplayıcımızla alım gücü etkisini de test edebilirsiniz.",
        },
      ],
    },
  },
  {
    id: "severance",
    category: "income",
    icon: "briefcase",
    rpmTier: "high",
    relatedIds: ["salary", "deposit", "fire"],
    en: {
      slug: "severance-notice-pay-calculator",
      name: "Severance & Notice Pay Calculator (2026)",
      shortName: "Severance Pay (2026)",
      seoTitle: "Severance Pay Calculator 2026 (Global/TR) | FinValio",
      seoDescription:
        "Estimate your net severance package, unused PTO payout, and taxes — includes official 2026 Turkey Kıdem Tazminatı cap (73,729.87 TL) and notice weeks.",
      tagline: "Global severance + PTO package estimator and official 2026 Turkey Kıdem/İhbar engine.",
      badge: "2026 Cap Updated",
      intro:
        "Planning a career transition or reviewing a layoff package? Estimate your net severance payout, unused PTO compensation, and withholding taxes globally, or switch to the Turkey 2026 Labor Law engine with the official 73,729.87 TL H2 2026 severance cap.",
      formulaTitle: "Severance Package & Notice Pay Methodology",
      formulaExpression:
        "Global Net = (Weekly Salary × Years × Weeks/Yr + Unused PTO) × (1 − Tax %)  |  TR Kıdem = min(Dressed Gross, Cap) × (Days / 365) × (1 − 0.00759)",
      methodologyPoints: [
        "Global corporate severance formulas typically grant 1 to 2 weeks of base salary per completed year of service, plus payout of accrued unused PTO where required.",
        "Severance pay is generally taxed as supplemental income (e.g., 22% federal supplemental withholding in the US plus FICA and applicable state tax).",
        "In Turkey mode, statutory severance (Kıdem Tazminatı) requires at least 1 full year of tenure, is capped at 73,729.87 TL/year for H2 2026 (64,948.77 TL for H1 2026), and is subject only to 0.759% stamp tax.",
      ],
      workedExampleTitle: "Example: $110,000 Annual Salary, 6 Years Tenure (2 Weeks/Year + 10 PTO Days)",
      workedExampleSteps: [
        "Weekly base pay: $110,000 ÷ 52 = $2,115.38; daily pay (260 workdays): $423.08.",
        "Severance portion (6 years × 2 weeks = 12 weeks): $25,384.62.",
        "Unused PTO payout (10 days): $4,230.77 → Total Gross Package = $29,615.38.",
        "At 28% combined estimated tax withholding: ~$8,292.31 withheld → Net Payout ≈ $21,323.08.",
      ],
      workedExampleSummary:
        "Always check whether unused PTO, prorated bonuses, and health insurance (COBRA) subsidies are included before signing a separation agreement.",
      faqs: [
        {
          question: "How is severance pay taxed in the United States?",
          answer:
            "The IRS treats severance pay as supplemental wages subject to federal income tax withholding (commonly a 22% flat supplemental rate), Social Security, Medicare, and state income tax.",
        },
        {
          question: "What is the 2026 Turkey severance pay ceiling (Kıdem Tazminatı Tavanı)?",
          answer:
            "For January 1 – June 30, 2026 the cap is 64,948.77 TL, and for July 1 – December 31, 2026 the cap is 73,729.87 TL per year of service. Only 0.759% stamp tax is deducted from severance pay.",
        },
        {
          question: "How many weeks is statutory notice pay (İhbar Tazminatı) in Turkey?",
          answer:
            "Under Turkish Labor Law Article 17: 2 weeks (<6 months), 4 weeks (6–18 months), 6 weeks (18–36 months), and 8 weeks (>3 years). Both income tax and stamp tax apply to notice pay.",
        },
      ],
    },
    tr: {
      slug: "kidem-ve-ihbar-tazminati-hesaplama",
      name: "2026 Kıdem ve İhbar Tazminatı Hesaplama",
      shortName: "Kıdem & İhbar (2026)",
      seoTitle: "Kıdem Tazminatı Hesaplama 2026 (73.729₺) | FinValio",
      seoDescription:
        "2026 Temmuz-Aralık güncel 73.729,87 TL kıdem tazminatı tavanı, giydirilmiş brüt ücret, damga vergisi ve 2-8 haftalık ihbar tazminatını anında hesaplayın.",
      tagline: "2026 güncel 73.729,87 TL tavanı, giydirilmiş brüt maaş ve ihbar haftalarıyla kesin net hesap.",
      badge: "2026 2. Yarı Tavanı",
      intro:
        "İşten ayrılma veya işveren feshi durumunda hak edeceğiniz net kıdem ve ihbar tazminatını 2026 resmi tavan rakamlarıyla saniyeler içinde hesaplayın. Yol, yemek ve düzenli ikramiyeleri dahil ederek gerçek 'giydirilmiş brüt ücret' üzerinden net ödeme tutarını görün.",
      formulaTitle: "2026 Kıdem ve İhbar Tazminatı Yasal Hesaplama Formülü",
      formulaExpression:
        "Net Kıdem = min(Giydirilmiş Brüt, Tavan) × (Toplam Gün / 365) × (1 − 0,00759)   |   İhbar = (Brüt / 30) × İhbar Günü − (GV + DV)",
      methodologyPoints: [
        "2026 Kıdem Tazminatı Tavanı: 1 Ocak – 30 Haziran 2026 dönemi için 64.948,77 TL; 1 Temmuz – 31 Aralık 2026 dönemi için 73.729,87 TL'dir.",
        "Kıdem tazminatına hak kazanmak için aynı işverene bağlı en az 1 tam yıl (365 gün) çalışmış olmak gerekir ve yalnızca binde 7,59 (%0,759) damga vergisi kesilir; gelir vergisi kesilmez.",
        "İhbar Süreleri (4857 Sayılı İş Kanunu Md. 17): 6 aydan az → 2 hafta (14 gün), 6–18 ay → 4 hafta (28 gün), 18–36 ay → 6 hafta (42 gün), 3 yıldan fazla → 8 hafta (56 gün).",
        "İhbar tazminatında tavan sınırı yoktur; ancak çalışanın bulunduğu gelir vergisi dilimi (%15–%40) ve binde 7,59 damga vergisi kesilir.",
      ],
      workedExampleTitle: "Örnek: 5 Yıl 4 Ay Çalışma, 65.000 TL Brüt Maaş + 5.000 TL Yan Hak (2026 2. Yarı)",
      workedExampleSteps: [
        "Giydirilmiş Brüt Ücret: 65.000 + 5.000 = 70.000 TL (2026 2. yarı tavanı 73.729,87 TL altında kaldığı için tamamı esas alınır).",
        "Toplam çalışma süresi: (5 × 365) + (4 × 30) = 1.945 gün (5,3288 yıl).",
        "Brüt Kıdem Tazminatı: 70.000 × (1.945 / 365) = 373.013,70 TL; Damga Vergisi (%0,759) = 2.831,17 TL → Net Kıdem: 370.182,53 TL.",
        "İhbar Tazminatı (3 yıldan fazla → 8 hafta = 56 gün): Brüt 130.666,67 TL; %20 vergi dilimi ve damga vergisi sonrası Net İhbar: 103.541,57 TL.",
      ],
      workedExampleSummary:
        "Toplam Net Kıdem + İhbar Ödemesi: 473.724,10 TL. Kıdem tazminatı hesabına yemek kartı, servis/yol ve düzenli ikramiyelerin aylık ortalamasını eklemeyi unutmayın.",
      faqs: [
        {
          question: "Giydirilmiş brüt ücrete hangi yan haklar dahildir?",
          answer:
            "Çalışana süreklilik arz eden şekilde ödenen yol parası/servis, yemek yardımı/kartı, düzenli ikramiye, yakacak veya gıda yardımlarının aylık brüt karşılıkları giydirilmiş brüt ücrete eklenir. Fazla mesai ve tek seferlik primler dahil edilmez.",
        },
        {
          question: "Kendi isteğimle istifa edersem kıdem tazminatı alabilir miyim?",
          answer:
            "Genel kural olarak haklı neden olmadan istifada kıdem tazminatı doğmaz. Ancak emeklilik, askerlik, kadın çalışanın evlilik tarihinden itibaren 1 yıl içinde ayrılması veya İş Kanunu Md. 24 kapsamındaki haklı fesih hallerinde kıdem tazminatı alınabilir.",
        },
        {
          question: "Kıdem tazminatından gelir vergisi kesilir mi?",
          answer:
            "Hayır. Yasal tavan dahilinde ödenen kıdem tazminatı gelir vergisinden muaftır; yalnızca binde 7,59 (%0,759) oranında damga vergisi kesilir.",
        },
        {
          question: "İhbar tazminatında tavan sınırı var mı?",
          answer:
            "Hayır. Kıdem tazminatının aksine ihbar tazminatında herhangi bir üst tavan sınırı yoktur; gerçek giydirilmiş brüt ücret üzerinden hesaplanır.",
        },
      ],
    },
  },
  {
    id: "fire",
    category: "investing",
    icon: "flame",
    rpmTier: "very-high",
    relatedIds: ["compound", "salary", "rent-buy"],
    en: {
      slug: "fire-retirement-calculator",
      name: "FIRE & Early Retirement Calculator",
      shortName: "FIRE & Retirement",
      seoTitle: "FIRE & Early Retirement Calculator (4%) | FinValio",
      seoDescription:
        "Calculate your exact FIRE number, Coast FIRE milestone, years to financial independence, and inflation-adjusted retirement portfolio projection.",
      tagline: "4% safe withdrawal rule, Coast FIRE target, and real-dollar independence timeline.",
      badge: "High-Precision FIRE",
      intro:
        "Map out the exact age when your investment portfolio can permanently cover your living expenses. Test different savings rates, expected real returns, and Safe Withdrawal Rates (3.5% to 4.5%) to find both your full FIRE number and your Coast FIRE milestone.",
      formulaTitle: "The 4% Rule, Real Return & Coast FIRE Formula",
      formulaExpression:
        "FIRE Target = Annual Expenses ÷ SWR   |   Real Return = (1 + r) / (1 + i) − 1   |   Coast FIRE = Target ÷ (1 + Real)^(65 − Age)",
      methodologyPoints: [
        "At a 4% Safe Withdrawal Rate (Trinity Study baseline), you need 25× your annual retirement spending invested in a diversified portfolio.",
        "For ultra-early retirements lasting 40–50 years, many planners test a more conservative 3.5% SWR (~28.6× annual expenses).",
        "Coast FIRE shows the lump sum you need invested today so that even if you stop contributing a single dollar, compounding alone carries you to full retirement by age 65.",
      ],
      workedExampleTitle: "Example: Age 32, $80,000 Invested, $2,000/Mo Saved, $52,000/Yr Retirement Spending",
      workedExampleSteps: [
        "At a 4% Safe Withdrawal Rate, your FIRE Number in today's dollars is $52,000 ÷ 0.04 = $1,300,000.",
        "Assuming 8% nominal return and 2.5% inflation, your real annualized return is 5.37%.",
        "With $80,000 starting capital and $2,000/month inflation-adjusted savings, your portfolio crosses $1.3M real value in ~20 years (Age 52).",
        "Your Coast FIRE milestone for traditional age-65 retirement is ~$231,400 today.",
      ],
      workedExampleSummary:
        "Increasing savings rate has a double benefit: it accelerates investment contributions while simultaneously lowering the annual spending target you need to fund.",
      faqs: [
        {
          question: "What is the 4% Rule in FIRE planning?",
          answer:
            "Derived from the Trinity Study, the 4% Rule suggests withdrawing 4% of your portfolio in year one of retirement and adjusting that dollar amount for inflation each subsequent year has historically sustained a balanced stock/bond portfolio for at least 30 years.",
        },
        {
          question: "What is Coast FIRE?",
          answer:
            "Coast FIRE is the point where your existing investments will grow to your full retirement target by age 65 without any further contributions — allowing you to switch to lower-stress or part-time work that only covers current bills.",
        },
        {
          question: "Why does the chart track real (today's) dollars against the FIRE target?",
          answer:
            "Because both your portfolio and your future living expenses inflate over time, comparing inflation-adjusted real portfolio value against today's FIRE number gives an apples-to-apples retirement date.",
        },
      ],
    },
    tr: {
      slug: "emeklilik-ve-finansal-ozgurluk-fire-hesaplama",
      name: "Emeklilik ve Finansal Özgürlük (FIRE) Hesaplama",
      shortName: "FIRE & Emeklilik",
      seoTitle: "FIRE & Erken Emeklilik Hesaplama (%4) | FinValio",
      seoDescription:
        "%4 güvenli çekim kuralı, Coast FIRE hedefi ve enflasyondan arındırılmış reel getiriyle finansal özgürlüğe ulaşacağınız yaşı hemen hesaplayın.",
      tagline: "%4 güvenli çekim kuralı, hedef portföy ve erken emeklilik yaşı projeksiyonu.",
      badge: "%4 Kuralı Analizi",
      intro:
        "Çalışma zorunluluğu olmadan yaşam giderlerinizi yatırım gelirlerinizle karşılayabileceğiniz 'Finansal Özgürlük (FIRE)' sayınızı ve hedef yaşınızı hesaplayın. Enflasyon düzeltmeli reel getiri projeksiyonu ile erken emeklilik yol haritanızı çıkarın.",
      formulaTitle: "%4 Kuralı, Reel Getiri ve Finansal Özgürlük Formülü",
      formulaExpression:
        "FIRE Hedefi = Yıllık Gider ÷ Güvenli Çekim Oranı   |   Reel Getiri = (1 + Nominal) / (1 + Enflasyon) − 1",
      methodologyPoints: [
        "%4 Kuralı (Trinity Çalışması): Yıllık yaşam giderinizin 25 katına ulaşan çeşitlendirilmiş bir portföyden her yıl reel olarak %4 çekildiğinde portföy uzun vadede tükenmeden sürdürülebilir.",
        "Daha temkinli erken emeklilik (40+ yıl) için güvenli çekim oranını %3,5 (giderin 28,6 katı) olarak test edebilirsiniz.",
        "Coast FIRE, bugünden itibaren ek birikim yapmasanız bile mevcut portföyünüzün 65 yaşında hedef emeklilik rakamına kendi kendine ulaşması için gereken eşik tutardır.",
      ],
      workedExampleTitle: "Örnek (USD Bazlı): 30 Yaş, $25.000 Birikim, Aylık $1.000 Yatırım, Yıllık $24.000 Gider",
      workedExampleSteps: [
        "Yıllık $24.000 ($2.000/ay) yaşam gideri için %4 kuralına göre FIRE Hedefi: $24.000 ÷ 0,04 = $600.000.",
        "Yıllık %8,5 nominal döviz getirisi ve %2,5 ABD enflasyonu ile yıllık reel getiri %5,85 olur.",
        "Aylık $1.000 düzenli yatırım ile yaklaşık 21 yılda (51 yaşında) $600.000 reel portföye ulaşılır.",
        "Hedefe ulaşıldığında portföy her ay bugünün alım gücüyle $2.000 pasif gelir üretebilir.",
      ],
      workedExampleSummary:
        "Türkiye'den FIRE planlarken hesaplamayı USD/EUR cinsinden yapmak, uzun vadeli kur ve enflasyon dalgalanmalarına karşı çok daha net bir yol haritası sunar.",
      faqs: [
        {
          question: "Finansal özgürlük (FIRE) hesaplamasını TL mi yoksa USD bazlı mı yapmalıyım?",
          answer:
            "10-30 yıllık uzun vadelerde kur ve enflasyon öngörülebilirliği daha yüksek olduğu için birçok yatırımcı FIRE hesabını USD veya EUR bazlı (örneğin %7-9 getiri, %2,5-3 enflasyon) yapmayı tercih eder.",
        },
        {
          question: "Tasarruf oranını artırmak neden emeklilik yaşını çok hızlı öne çeker?",
          answer:
            "Daha az harcayıp daha çok biriktirdiğinizde iki yönlü etki oluşur: Hem portföyünüz hızla büyür hem de 25 katını biriktirmeniz gereken yıllık gider hedefiniz küçülür.",
        },
        {
          question: "Coast FIRE ne anlama gelir?",
          answer:
            "Mevcut yatırımlarınızın artık tek kuruş ekleme yapmadan bileşik getiriyle 65 yaşında emeklilik hedefinize ulaşacağı kritik eşiktir. Bu eşiği geçenler sadece güncel yaşam masraflarını karşılayacak daha esnek işlere geçebilir.",
        },
      ],
    },
  },
  {
    id: "rent-buy",
    category: "housing",
    icon: "home",
    rpmTier: "very-high",
    relatedIds: ["loan", "compound", "inflation-vat"],
    en: {
      slug: "rent-vs-buy-calculator",
      name: "Rent vs. Buy & Rent Increase Calculator",
      shortName: "Rent vs. Buy",
      seoTitle: "Rent vs. Buy & Rent Increase Calculator | FinValio",
      seoDescription:
        "Compare buying a home vs. renting and investing the difference over 5-30 years, plus instant CPI rent increase calculations.",
      tagline: "True 5–30 year buyer vs. renter net worth comparison plus annual rent increase math.",
      badge: "Net Worth Comparison",
      intro:
        "Buying isn't always cheaper than renting — and renting isn't always 'throwing money away.' Model the exact opportunity cost of your down payment, mortgage interest, home appreciation, maintenance costs, and annual rent hikes to see which builds more wealth over your timeframe.",
      formulaTitle: "Opportunity Cost & Multi-Year Net Worth Framework",
      formulaExpression:
        "Buyer Net Worth = Home Value × (1 − 4% Selling Cost) − Remaining Mortgage   vs.   Renter Portfolio = Invested Down Payment + Monthly Savings",
      methodologyPoints: [
        "Tracks buyer equity net of a realistic 4% eventual selling/closing cost so short holding horizons aren't overstated.",
        "Credits the renter with investing both the unspent down payment and any monthly cash-flow difference (mortgage + ownership costs − rent) at your expected market return.",
        "Includes a quick Annual Rent Increase calculator tab for CPI / TÜFE lease renewal checks.",
      ],
      workedExampleTitle: "Example: $420,000 Home (20% Down, 6.5% Rate) vs. $2,200/Mo Rent Over 10 Years",
      workedExampleSteps: [
        "Buyer puts $84,000 down and pays ~$2,124/mo mortgage plus ~1.5%/yr property tax & maintenance (~$525/mo initially).",
        "Renter invests the $84,000 down payment plus the initial ~$449/mo cash savings into a portfolio earning 7.5% annually.",
        "With 3.5% annual home appreciation and 3.5% annual rent inflation, the renter often stays ahead in years 1–6 due to closing costs and high initial interest.",
        "By year 9–12, fixed mortgage payments plus leveraged home equity begin pulling ahead depending on local price-to-rent ratios.",
      ],
      workedExampleSummary:
        "Time horizon is king: if you plan to move within 4–5 years, transaction costs usually favor renting; over 10+ years, home equity and fixed housing costs often win.",
      faqs: [
        {
          question: "What is a healthy price-to-rent ratio?",
          answer:
            "Divide home price by annual rent. Ratios under 15 strongly favor buying, 16–20 are balanced depending on mortgage rates, and ratios above 21–25 often favor renting and investing the savings.",
        },
        {
          question: "Why does the calculator include 4% selling friction?",
          answer:
            "Real estate isn't liquid like stocks. Agent commissions, title fees, and closing taxes typically consume 3%–6% of the sale price when you sell.",
        },
        {
          question: "Can I calculate Turkish TÜFE legal rent increase here?",
          answer:
            "Yes! Switch to the 'Rent Increase (CPI / TÜFE)' tab at the top of the tool to compute exact monthly and annual lease renewal increases in one click.",
        },
      ],
    },
    tr: {
      slug: "kira-artis-orani-ve-ev-alma-hesaplama",
      name: "Kira Artış Oranı (TÜFE) ve Ev Almak mı Kiralamak mı?",
      shortName: "Kira Artışı & Konut",
      seoTitle: "Kira Artış Oranı (TÜFE) & Ev Alma 2026 | FinValio",
      seoDescription:
        "12 aylık TÜFE ortalamasına göre yasal kira zammı hesaplama ve peşinatı yatırımda değerlendirme vs. konut kredisi ile ev alma net servet kıyaslaması.",
      tagline: "Yasal TÜFE kira zammı hesabı ve 5-30 yıllık Ev Almak mı Kiralamak mı servet simülasyonu.",
      badge: "TÜFE & Konut Analizi",
      intro:
        "Kira yenileme dönemindeki yasal TÜFE artış tutarını saniyeler içinde hesaplayın; ardından 'Ev Almak mı Kiralamak mı?' simülatörüyle peşinatı yatırımda tutmak ile kredi çekip ev sahibi olmanın 10 yıllık net servet farkını veriye dayalı kıyaslayın.",
      formulaTitle: "Yasal Kira Artışı ve Servet Karşılaştırma Metodolojisi",
      formulaExpression:
        "Yeni Kira = Mevcut Kira × (1 + TÜFE %)   |   Ev Sahibi Net Serveti vs. Kiracı Yatırım Portföyü",
      methodologyPoints: [
        "Kira Artış Hesabı: Türk Borçlar Kanunu Md. 344 gereği konut ve işyeri kira yenilemelerinde yasal üst sınır TÜİK 12 aylık TÜFE ortalamasıdır.",
        "Ev Almak mı Kiralamak mı Analizi: Ev alıcısının peşinatı, aylık kredi taksiti ve bakım/vergi giderlerine karşılık kiracının peşinatını ve aylık nakit farkını yatırımda bileşik büyütmesini karşılaştırır.",
        "Ev değer artışı, yıllık kira artış oranı ve alternatif yatırım getirisi kaydırıcılarıyla kendi piyasa beklentinizi anında test edebilirsiniz.",
      ],
      workedExampleTitle: "Örnek: 25.000 TL Mevcut Kira (%45 TÜFE Artışı) & 4.500.000 TL Konut Kıyaslaması",
      workedExampleSteps: [
        "Mevcut kira 25.000 TL ve yasal TÜFE oranı %45 ise aylık artış 11.250 TL olur.",
        "Yeni aylık kira bedeli 36.250 TL'ye, yıllık toplam kira gideri ise 435.000 TL'ye çıkar.",
        "Ev fiyatının yıllık kiraya oranı (Amortisman süresi) 15 yılın altındaysa konut almak uzun vadede güçlü bir servet kaldıraç etkisi yaratır.",
      ],
      workedExampleSummary:
        "Kira çarpanı (Ev Fiyatı ÷ Aylık Kira) 180 ayın altındaysa satın alma; 250 ayın üzerindeyse ve kredi faizleri yüksekse kirada kalıp sermayeyi reel getiride büyütmek öne çıkabilir.",
      faqs: [
        {
          question: "Konutlarda yasal kira artış oranı neye göre belirlenir?",
          answer:
            "Konut kira sözleşmelerinde yenileme dönemi yasal artış tavanı, TÜİK tarafından her ay açıklanan 12 aylık ortalamalara göre TÜFE değişim oranıdır.",
        },
        {
          question: "Ev fiyatının kira çarpanı (amortisman) kaç yıl olmalıdır?",
          answer:
            "Türkiye'de genel kabul gören dengeli kira çarpanı 180-216 ay (15-18 yıl) bandıdır. 15 yılın altı satın alma lehine, 22 yılın üzeri ise yatırım getirisi yüksek dönemlerde kiralama lehine sinyal verir.",
        },
        {
          question: "Simülasyon evi satarken oluşan masrafları hesaba katıyor mu?",
          answer:
            "Evet. Ev sahibinin net serveti hesaplanırken tapu harcı ve emlak komisyonu gibi gerçekçi satış sürtünme maliyetleri (%4) düşülerek adil bir karşılaştırma yapılır.",
        },
      ],
    },
  },
  {
    id: "inflation-vat",
    category: "business",
    icon: "percent",
    rpmTier: "high",
    relatedIds: ["compound", "salary", "deposit"],
    en: {
      slug: "inflation-vat-freelance-calculator",
      name: "Inflation, VAT & Freelance Rate Calculator",
      shortName: "Inflation, VAT & Rate",
      seoTitle: "Inflation, VAT & Freelance Rate Calc | FinValio",
      seoDescription:
        "Measure cash purchasing power loss from inflation, compute VAT inclusive/exclusive invoices with withholding, and price your freelance hourly rate.",
      tagline: "Three essential tools: purchasing power decay, VAT/withholding invoice math & freelance pricing.",
      badge: "3-in-1 Business Suite",
      intro:
        "Protect your margins and purchasing power. Track how inflation erodes idle cash over time, calculate exact VAT/Sales Tax invoices (including Turkey Tevkifat ratios), and reverse-engineer the hourly rate you must charge as a freelancer to hit your net income goal.",
      formulaTitle: "Purchasing Power, VAT & Freelance Billing Formulas",
      formulaExpression:
        "Real Cash Value = Amount ÷ (1 + i)^n   |   VAT Base = Gross ÷ (1 + VAT)   |   Hourly Rate = [Net ÷ (1 − Tax) + Expenses] ÷ Billable Hours",
      methodologyPoints: [
        "Inflation Decay shows both what today's basket will cost in N years and what cash sitting idle in a 0% account will really be worth.",
        "VAT Calculator supports both tax-exclusive and tax-inclusive totals plus partial VAT withholding (Tevkifat 2/10 through 9/10).",
        "Freelance Hourly Rate accounts for non-billable weeks (vacation, admin, sales), overhead expenses, and self-employment/income taxes so you never underprice your time.",
      ],
      workedExampleTitle: "Example: Freelancer Targeting $90,000 Net Income ($8,000 Expenses, 28% Tax, 46 Weeks × 30 Billable Hrs)",
      workedExampleSteps: [
        "Pre-tax profit needed to net $90,000 after 28% effective tax: $90,000 ÷ 0.72 = $125,000.",
        "Add $8,000 annual software, equipment, and insurance overhead → Required Annual Revenue: $133,000.",
        "Total realistic billable hours per year (46 weeks × 30 billable hrs/wk): 1,380 hours.",
        "Minimum target billing rate: $133,000 ÷ 1,380 = $96.38/hour ($771/day).",
      ],
      workedExampleSummary:
        "Most new freelancers divide desired salary by 2,080 hours and drastically undercharge — accounting for taxes, overhead, and non-billable time prevents burnout.",
      faqs: [
        {
          question: "How fast does 5% annual inflation cut purchasing power in half?",
          answer:
            "By the Rule of 72 (72 ÷ 5), 5% annual inflation cuts the real purchasing power of uninvested cash in half in roughly 14.4 years.",
        },
        {
          question: "How do I extract VAT from a VAT-inclusive price?",
          answer:
            "Divide the total gross price by (1 + VAT rate). For example, at 20% VAT, a $120 gross invoice has a net base of $120 ÷ 1.20 = $100 and $20 VAT — not 20% of $120.",
        },
        {
          question: "How many billable hours per week is realistic for freelancers?",
          answer:
            "Even working 40–45 hours per week, independent consultants typically bill 25 to 32 hours after accounting for client acquisition, invoicing, admin, and learning.",
        },
      ],
    },
    tr: {
      slug: "enflasyon-kdv-ve-freelance-ucret-hesaplama",
      name: "Enflasyon, KDV/Tevkifat ve Freelance Ücret Hesaplama",
      shortName: "Enflasyon, KDV & Freelance",
      seoTitle: "Enflasyon, KDV Tevkifat & Freelance Calc | FinValio",
      seoDescription:
        "Enflasyon karşısında alım gücü kaybını, %1-%10-%20 KDV dahil/hariç ve tevkifatlı faturayı ve hedef net gelire göre freelance saatlik ücreti hesaplayın.",
      tagline: "Enflasyon alım gücü grafiği, KDV & Tevkifat fatura hesabı ve freelance fiyatlandırma aracı.",
      badge: "3'ü 1 Arada İş Paketi",
      intro:
        "Nakit paranızın enflasyon karşısında ne kadar eridiğini görün, %1 / %10 / %20 KDV dahil-hariç ve tevkifatlı fatura tutarlarını hatasız çıkarın ve serbest çalışan (freelancer) olarak hedeflediğiniz net gelir için saatlik kaç TL/USD fatura kesmeniz gerektiğini hesaplayın.",
      formulaTitle: "Alım Gücü, KDV/Tevkifat ve Freelance Fiyatlama Formülleri",
      formulaExpression:
        "Reel Değer = Tutar ÷ (1 + Enflasyon)^Yıl   |   KDV Hariç = Toplam ÷ (1 + KDV)   |   Saatlik Ücret = [Net ÷ (1 − Vergi) + Gider] ÷ Faturalanabilir Saat",
      methodologyPoints: [
        "Enflasyon Modülü: Bugünkü bir tutarın yıllar içinde alım gücünün ne kadar eridiğini ve aynı alım gücünü korumak için kaç TL'ye ihtiyaç duyulduğunu gösterir.",
        "KDV & Tevkifat Modülü: KDV dahil/hariç hesaplamaya ek olarak 2/10, 3/10, 4/10, 5/10, 7/10 ve 9/10 tevkifat oranlarında alıcı ve satıcı KDV dağılımını otomatik çıkarır.",
        "Freelance Modülü: Yıllık net kazanç hedefiniz, işletme giderleriniz (muhasebe, Bağ-Kur, yazılım) ve vergi oranınıza göre faturalamanız gereken saatlik ve günlük ücreti hesaplar.",
      ],
      workedExampleTitle: "Örnek: 100.000 TL + %20 KDV'li ve 5/10 Tevkifatlı Hizmet Faturası",
      workedExampleSteps: [
        "KDV Hariç Matrah: 100.000,00 TL; Hesaplanan Toplam KDV (%20): 20.000,00 TL.",
        "5/10 Tevkifat uygulandığında alıcının devlete doğrudan ödeyeceği (tevkif edilen) KDV: 10.000,00 TL.",
        "Satıcıya ödenecek KDV tutarı: 10.000,00 TL.",
        "Fatura Ödenecek Toplam Tutar: 100.000 + 10.000 = 110.000,00 TL olur.",
      ],
      workedExampleSummary:
        "KDV dahil tutardan matrah bulurken yüzdeyi doğrudan çıkarmak yaygın bir hatadır; her zaman (1 + KDV oranı) ile bölme yapılmalıdır.",
      faqs: [
        {
          question: "KDV dahil fiyattan KDV hariç tutar nasıl bulunur?",
          answer:
            "KDV dahil toplam tutar (1 + KDV oranı) sayısına bölünür. Örneğin %20 KDV dahil 1.200 TL'nin KDV hariç matrahı 1.200 ÷ 1,20 = 1.000 TL, KDV'si ise 200 TL'dir.",
        },
        {
          question: "KDV tevkifatı nedir, faturayı nasıl etkiler?",
          answer:
            "Tevkifat, KDV'nin tamamının satıcıya ödenmesi yerine belirli bir oranının (örneğin 5/10 veya 9/10) alıcı tarafından doğrudan vergi dairesine yatırılmasıdır. Satıcının tahsil edeceği fatura tutarı tevkif edilen KDV kadar azalır.",
        },
        {
          question: "Freelance çalışırken haftada kaç saat faturalanabilir kabul edilmeli?",
          answer:
            "Müşteri görüşmeleri, teklif hazırlama, muhasebe ve izin günleri düşünüldüğünde tam zamanlı çalışan bir freelancer için haftada ortalama 25-30 faturalanabilir saat (yılda ~46 hafta) gerçekçi bir bazdır.",
        },
      ],
    },
  },
  {
    id: "debt",
    category: "credit",
    icon: "credit-card",
    rpmTier: "very-high",
    relatedIds: ["loan", "salary", "compound"],
    en: {
      slug: "debt-payoff-calculator",
      name: "Credit Card & Debt Payoff Calculator (Snowball vs. Avalanche)",
      shortName: "Debt Payoff",
      seoTitle: "Debt Payoff Calculator: Snowball/Avalanche | FinValio",
      seoDescription:
        "Compare Debt Avalanche vs. Debt Snowball payoff timelines, calculate credit card minimum payment traps, and see how much interest extra payments save.",
      tagline: "Compare Avalanche vs. Snowball payoff methods across all your credit cards and loans.",
      badge: "Snowball vs. Avalanche",
      intro:
        "Escape high-interest credit card debt with a clear mathematical roadmap. Enter your balances, APRs, and minimum payments to compare the Debt Avalanche (highest APR first) against Debt Snowball (smallest balance first) and the minimum-payment trap.",
      formulaTitle: "Avalanche vs. Snowball Payoff Mechanics",
      formulaExpression:
        "Monthly Pool = Sum(Minimums) + Extra Budget   |   Rollover freed minimums into next priority balance",
      methodologyPoints: [
        "Debt Avalanche directs every extra dollar toward the debt with the highest interest rate (APR), mathematically minimizing total lifetime interest.",
        "Debt Snowball targets the smallest balance first for rapid psychological wins while rolling freed minimum payments forward.",
        "Paying only minimums keeps compounding interest working against you for years — even modest extra monthly payments collapse payoff timelines dramatically.",
      ],
      workedExampleTitle: "Example: $18,200 Total Credit Card & Loan Debt + $350/Month Extra Budget",
      workedExampleSteps: [
        "Three debts: $8,500 at 24.99%, $3,200 at 19.99%, and $6,500 at 11.50% (total minimums: $505/month).",
        "Paying only minimums takes over 55 months and costs over $8,000 in interest.",
        "Adding $350/month with the Debt Avalanche clears all three debts in ~26 months and saves thousands in interest.",
      ],
      workedExampleSummary:
        "Always pay at least the minimum on every account on time, then concentrate 100% of extra cash on your single priority debt.",
      faqs: [
        {
          question: "Which saves more money: Debt Avalanche or Debt Snowball?",
          answer:
            "Debt Avalanche always saves equal or more money because it eliminates your highest-APR balances first. Debt Snowball can still be effective if early quick wins help you stick to your plan.",
        },
        {
          question: "Why is paying only the credit card minimum so expensive?",
          answer:
            "With credit card APRs commonly between 20% and 30%, most of a minimum payment goes strictly to monthly interest rather than reducing principal.",
        },
        {
          question: "Should I pay off high-APR credit cards before investing?",
          answer:
            "Yes. Paying off a 24% APR credit card guarantees an immediate, tax-free, risk-free 24% return — far higher than typical stock market returns.",
        },
      ],
    },
    tr: {
      slug: "kredi-karti-ve-borc-kapatma-hesaplama",
      name: "Kredi Kartı ve Borç Kapatma Planlayıcı (Çığ vs. Kartopu)",
      shortName: "Borç & Kart Kapatma",
      seoTitle: "Kredi Kartı & Borç Kapatma Hesaplama | FinValio",
      seoDescription:
        "Birden fazla kredi kartı, KMH ve kredi borcunu en az faizle nasıl kapatacağınızı Çığ (Avalanche) ve Kartopu (Snowball) yöntemleriyle karşılaştırın.",
      tagline: "Kredi kartı asgari ödeme tuzağından çıkış ve en düşük faizli borç kapatma simülasyonu.",
      badge: "Çığ vs. Kartopu",
      intro:
        "Birden fazla kredi kartı, KMH (ek hesap) veya tüketici krediniz varsa borçları hangi sırayla kapatmanız gerektiğini matematikle görün. Çığ (en yüksek faizli önce) ve Kartopu (en küçük bakiye önce) stratejilerinin size kaç ay ve kaç TL faiz kazandıracağını kıyaslayın.",
      formulaTitle: "Borç Kapatma Stratejisi (Çığ vs. Kartopu) Mantığı",
      formulaExpression:
        "Aylık Ödeme Havuzu = Tüm Asgariler + Ekstra Bütçe   |   Kapanan borcun taksiti sıradaki borca aktarılır",
      methodologyPoints: [
        "Çığ Yöntemi (Avalanche): Tüm borçların asgarisi ödendikten sonra kalan ekstra bütçe en yüksek faizli borca (genellikle KMH veya kredi kartı) aktarılır; matematiksel olarak en az toplam faizi ödetir.",
        "Kartopu Yöntemi (Snowball): En küçük bakiyeli borcu hızla sıfırlayarak motivasyon sağlar ve serbest kalan asgari ödemeyi bir sonraki borca ekler.",
        "Yalnızca asgari ödeme yapmak kredi kartı akdi faizinin her ay anaparayı büyütmesine yol açar; bütçeye eklenen her küçük tutar kapanış süresini dramatik biçimde kısaltır.",
      ],
      workedExampleTitle: "Örnek: 160.000 TL Kart + KMH Borcu ve Aylık 10.000 TL Ekstra Bütçe",
      workedExampleSteps: [
        "İki kredi kartı (85.000 TL %54, 45.000 TL %48) ve bir KMH (30.000 TL %60) borcunun toplam asgarisi 31.000 TL'dir.",
        "Sadece asgari ödeme yapıldığında borçların bitmesi yıllar sürer ve yüksek faiz yükü oluşur.",
        "Çığ yöntemiyle her ay 10.000 TL ekstra ödenerek önce %60 faizli KMH kapatıldığında tüm borçlar çok daha kısa sürede ve ciddi faiz tasarrufuyla sıfırlanır.",
      ],
      workedExampleSummary:
        "En pahalı borcu (KMH / kredi kartı) önce kapatmak, bulabileceğiniz en yüksek garantili ve risksiz finansal getiridir.",
      faqs: [
        {
          question: "Çığ (Avalanche) yöntemi mi Kartopu (Snowball) yöntemi mi daha az faiz ödetir?",
          answer:
            "Çığ yöntemi her zaman en yüksek faiz oranlı borcu önce hedeflediği için matematiksel olarak en düşük toplam faizi ödetir.",
        },
        {
          question: "Kredi kartı asgari ödeme tuzağı nedir?",
          answer:
            "Her ay yalnızca asgari tutarı ödediğinizde kalan dönem borcuna yüksek akdi faiz, KKDF ve BSMV işler; borç anaparası neredeyse erimez.",
        },
        {
          question: "Yüksek faizli kart borcu varken yatırım yapmak mantıklı mı?",
          answer:
            "Genellikle hayır. Yıllık %50-60 maliyetli kart/KMH borcunu kapatmak, garantili ve vergisiz %50-60 net getiri elde etmekle eşdeğerdir.",
        },
      ],
    },
  },
  {
    id: "ecommerce",
    category: "business",
    icon: "shopping-bag",
    rpmTier: "very-high",
    relatedIds: ["inflation-vat", "salary", "compound"],
    en: {
      slug: "ecommerce-profit-calculator",
      name: "E-Commerce Profit, Margin & Commission Calculator",
      shortName: "E-Commerce Profit",
      seoTitle: "E-Commerce Profit Calc: FBA, Etsy, Shopify | FinValio",
      seoDescription:
        "Calculate exact net profit, margin, ROI, VAT, shipping, ad spend, and breakeven ROAS for Amazon FBA, Etsy, Shopify, Trendyol, and Hepsiburada.",
      tagline: "One-click presets for Amazon FBA, Etsy, Shopify, Trendyol & Hepsiburada net profit & ROAS.",
      badge: "FBA / Etsy / Trendyol",
      intro:
        "Know your real unit economics before scaling ads. Model marketplace referral fees, payment processing, shipping/FBA fulfillment, VAT, ad spend per order, and return friction to see your true net profit, ROI, and breakeven ROAS.",
      formulaTitle: "Unit Economics & Breakeven ROAS Formula",
      formulaExpression:
        "Net Profit = Sale Price − (COGS + Commission + Shipping + Ads + Net VAT + Return Cost)   |   BE ROAS = Price ÷ Profit Before Ads",
      methodologyPoints: [
        "Includes presets for Amazon FBA, Etsy, Shopify, Trendyol, and Hepsiburada with customizable fees.",
        "Accounts for return-rate shipping friction — one of the most commonly overlooked profit killers in apparel and consumer e-commerce.",
        "Calculates Breakeven ROAS so you know the exact minimum ad efficiency needed before every additional ad dollar loses money.",
      ],
      workedExampleTitle: "Example: $49.99 Amazon FBA Product ($12.50 COGS, 15% Fee, $5.85 FBA, $6.50 PPC)",
      workedExampleSteps: [
        "Amazon 15% referral fee: $7.50 + FBA fulfillment: $5.85 = $13.35 marketplace fees.",
        "Product cost ($12.50) + PPC ad spend ($6.50) + 4% return friction (~$0.35) = $19.35.",
        "Total unit costs: $32.70 → Net Profit per order: $17.29 (34.6% net margin, 138% ROI on COGS).",
        "Breakeven ROAS is ~2.10x: any ad campaign delivering above 2.10x ROAS is net profitable.",
      ],
      workedExampleSummary:
        "Healthy e-commerce brands aim for at least 20%–30% net margin after ads and returns to survive seasonal CPC spikes.",
      faqs: [
        {
          question: "What is Breakeven ROAS and why does it matter?",
          answer:
            "Breakeven ROAS (Return on Ad Spend) is the minimum revenue multiple your ads must generate per dollar spent just to break even on product, shipping, and marketplace fees.",
        },
        {
          question: "How is VAT handled in VAT-inclusive marketplaces like Turkey or Europe?",
          answer:
            "When retail prices include VAT, sellers collect output VAT from the buyer and deduct input VAT paid on product purchases, shipping, and marketplace commissions; only the net difference is remitted to the tax office.",
        },
        {
          question: "What profit margin is considered good for Amazon FBA or Shopify?",
          answer:
            "After COGS, fulfillment, referral fees, returns, and advertising, a net profit margin of 15%–25% is solid and 25%+ is considered strong.",
        },
      ],
    },
    tr: {
      slug: "e-ticaret-kar-ve-komisyon-hesaplama",
      name: "E-Ticaret Kâr, Komisyon ve ROAS Hesaplama (Trendyol / HB / Amazon)",
      shortName: "E-Ticaret Kâr & Komisyon",
      seoTitle: "Trendyol, HB & Amazon Kâr Hesaplama 2026 | FinValio",
      seoDescription:
        "Trendyol, Hepsiburada, Amazon FBA, Etsy ve Shopify için komisyon, kargo, KDV, reklam, iade maliyeti, net kâr marjı ve başabaş ROAS hesaplayıcı.",
      tagline: "Trendyol, Hepsiburada, Amazon FBA, Etsy ve Shopify için net kâr, KDV ve başabaş ROAS.",
      badge: "Trendyol / HB / FBA",
      intro:
        "Pazaryerlerinde satış yaparken ciroya aldanmayın — sipariş başına gerçekten kaç TL net kâr ettiğinizi anında hesaplayın. Komisyon, kargo, hizmet bedeli, ödenecek net KDV, reklam maliyeti ve iade yükünü tek ekranda görün.",
      formulaTitle: "Pazaryeri Net Kâr, Ödenecek KDV ve Başabaş ROAS Formülü",
      formulaExpression:
        "Net Kâr = Satış Fiyatı − (Alış + Komisyon + Kargo + Hizmet + Reklam + Net KDV + İade Yükü)",
      methodologyPoints: [
        "Trendyol, Hepsiburada, Amazon FBA, Etsy ve Shopify için tek tıkla hazır maliyet şablonları içerir.",
        "Türkiye pazaryerlerinde satış fiyatına dahil KDV'den, ürün alış + kargo + komisyon faturalarındaki indirilecek KDV düşülerek gerçek ödenecek net KDV hesaplanır.",
        "İade oranı kaydırıcısı sayesinde gidiş-dönüş kargo kaybının birim kârınıza gizli etkisini anında görürsünüz.",
      ],
      workedExampleTitle: "Örnek: 650 TL Trendyol Ürünü (210 TL Alış, %21 Komisyon, 78 TL Kargo, 45 TL Reklam)",
      workedExampleSteps: [
        "Trendyol %21 komisyon (136,50 TL) + 10,99 TL hizmet bedeli + 78 TL kargo = 225,49 TL pazaryeri & lojistik maliyeti.",
        "210 TL alış + 45 TL reklam + indirilecek KDV sonrası net ödenecek KDV (~28,25 TL) + %6 iade kargo yükü (~7,68 TL) düşülür.",
        "Sipariş başına net kâr: ~133,58 TL (%20,6 net kâr marjı, %63,6 ürün sermayesi ROI).",
        "Başabaş ROAS ~3,64x: Reklam kampanyalarınız 3,64x ROAS üzerinde kaldıkça kârlı büyürsünüz.",
      ],
      workedExampleSummary:
        "Kargo ve iade oranları düşük fiyatlı ürünlerde kâr marjını hızla eritir; fiyatlandırmayı her zaman net KDV ve iade yükü dahil yapın.",
      faqs: [
        {
          question: "Trendyol ve Hepsiburada komisyonu KDV dahil fiyattan mı kesilir?",
          answer:
            "Evet. Türkiye pazaryerlerinde kategori komisyon oranı müşterinin ödediği KDV dahil satış fiyatı üzerinden hesaplanır ve size komisyon faturası (KDV dahil) olarak kesilir.",
        },
        {
          question: "Başabaş ROAS ne demektir?",
          answer:
            "Harcadığınız her 1 TL reklam karşılığında zarar etmemek için üretmeniz gereken minimum satış tutarıdır. Örneğin başabaş ROAS 4x ise, 4x altındaki reklamlar sipariş başına zarar ettirir.",
        },
        {
          question: "İade oranı kârı neden bu kadar düşürür?",
          answer:
            "İade edilen bir siparişte ürün elinize dönse bile gidiş-dönüş kargo ücretleri ve paketleme maliyetleri satıcıya yansır; özellikle tekstil gibi yüksek iadeli kategorilerde mutlaka hesaba katılmalıdır.",
        },
      ],
    },
  },
  {
    id: "retirement-match",
    category: "investing",
    icon: "shield-check",
    rpmTier: "very-high",
    relatedIds: ["fire", "compound", "salary"],
    en: {
      slug: "401k-retirement-match-calculator",
      name: "401(k) Employer Match & Turkey BES 30% State Match Calculator",
      shortName: "401(k) & BES Match",
      seoTitle: "401(k) Match & BES 30% Calculator 2026 | FinValio",
      seoDescription:
        "Project your 401(k) balance with free employer matching, or simulate Turkey's 2027 BES 30% state match (154,677 TRY annual cap) and vesting tiers.",
      tagline: "Maximize free employer 401(k) match ($) or Turkey's 2026 BES 30% state match (₺).",
      badge: "Free Match Optimizer",
      intro:
        "Never leave free retirement money on the table. Project how employer 401(k) matching compounds over decades in the US, or switch to Turkey's 2026 BES engine featuring the official 30% state match and 118,908 TL annual cap.",
      formulaTitle: "Employer / State Match Compounding Rules",
      formulaExpression:
        "US 401(k) Match = Salary × min(Emp %, Match Cap %) × Match Rate   |   TR BES 2026 State Match = min(Contrib × 30%, 118,908 TL/yr)",
      methodologyPoints: [
        "In a US 401(k), contributing at least up to your employer's match cap delivers an instant 50%–100% risk-free return before market compounding even starts.",
        "In Turkey's 2026 BES system, the government adds 30% on top of your contributions up to 30% of annual gross minimum wage (396,360 TL × 30% = 118,908 TL max free state match in 2026).",
        "BES state match vesting scales with tenure: 15% after 3 years, 35% after 6 years, 60% after 10 years, and 100% at age 56 + 10 years.",
      ],
      workedExampleTitle: "Example: $95,000 Salary, 10% 401(k) Contribution + 100% Match up to 4% (8% Return, 25 Yrs)",
      workedExampleSteps: [
        "Year 1 employee contribution: $9,500/year; free employer match (4% of salary): $3,800/year.",
        "With 3% annual salary growth and 8% compounded return over 25 years, total employer match alone adds over $138,000 in principal plus compounding.",
        "Combined ending 401(k) balance surpasses $1.55 million.",
      ],
      workedExampleSummary:
        "Capturing the full employer 401(k) match or Turkey's 30% BES state match is one of the highest-return moves in personal finance.",
      faqs: [
        {
          question: "How much should I contribute to my 401(k) at minimum?",
          answer:
            "At the bare minimum, contribute enough to capture 100% of your employer's match — skipping matched dollars is equivalent to declining a guaranteed pay raise.",
        },
        {
          question: "What is the maximum Turkey BES 30% state match in 2026?",
          answer:
            "Because the 2026 monthly gross minimum wage is 33,030 TL (396,360 TL annually), the maximum 30% BES state match for 2026 is 118,908 TL per participant.",
        },
        {
          question: "When do I vest 100% of the BES state contribution?",
          answer:
            "You vest 15% after 3 years, 35% after 6 years, 60% after 10 years, and 100% upon retiring after at least 10 years in the system and reaching age 56.",
        },
      ],
    },
    tr: {
      slug: "bes-devlet-katkisi-ve-emeklilik-hesaplama",
      name: "2026 BES %30 Devlet Katkısı ve 401(k) Emeklilik Hesaplama",
      shortName: "BES %30 & 401(k)",
      seoTitle: "BES %30 Devlet Katkısı Hesaplama 2026 | FinValio",
      seoDescription:
        "2026 yılı 118.908 TL yıllık üst limitli BES %30 devlet katkısı, 3-6-10 yıl ve 56 yaş hak ediş oranları ile bileşik fon birikiminizi hemen hesaplayın.",
      tagline: "2026 güncel 118.908 TL devlet katkısı tavanı, hak ediş oranları ve fon büyüme grafiği.",
      badge: "2026 Tavan: 118.908₺",
      intro:
        "Bireysel Emeklilik Sistemi'nde (BES) devletin yatırdığınız tutara eklediği %30 katkıyı ve fon getirilerinin 10–25 yılda oluşturacağı bileşik birikimi 2026 güncel tavanıyla hesaplayın. Hak ediş kademelerinin (3, 6, 10 yıl ve 56 yaş) elinize geçecek net paraya etkisini görün.",
      formulaTitle: "2026 BES %30 Devlet Katkısı ve Hak Ediş Kuralları",
      formulaExpression:
        "Yıllık Maks. Devlet Katkısı (2026) = 33.030 TL × 12 × %30 = 118.908 TL   |   Hak Ediş: 3y %15 • 6y %35 • 10y %60 • 56 Yaş %100",
      methodologyPoints: [
        "2026 Yıllık Brüt Asgari Ücret 396.360 TL olduğu için bir katılımcı 2026 yılında en fazla 118.908 TL (%30) devlet katkısı alabilir (aylık ortalama 33.030 TL katkı payı ile tavan dolar).",
        "Sistemden 3 yıldan önce çıkarsanız devlet katkısı hakkı %0'dır; 3-6 yıl arası %15, 6-10 yıl arası %35, 10 yıl sonrası %60, 10 yıl + 56 yaş emeklilikte %100'ü hak edilir.",
        "Fon dağılımınızı enflasyon üstü getiri sunan hisse/altın/eurobond ağırlıklı fonlarla yönetmek uzun vadeli BES performansını katlar.",
      ],
      workedExampleTitle: "Örnek: 2026'da Aylık 6.000 TL BES Katkısı + 50.000 TL Başlangıç (%36 Fon Getirisi, 10 Yıl)",
      workedExampleSteps: [
        "Aylık 6.000 TL katkınıza devlet her ay 1.800 TL (%30) ekler (yıllık 21.600 TL devlet katkısı).",
        "10 yıl boyunca cebinizden çıkan toplam tutar: 50.000 + 720.000 = 770.000 TL.",
        "Devlet katkısı + bileşik fon getirisiyle 10 yıl sonunda sistemdeki toplam birikim 6,5 milyon TL bandını aşar.",
        "56 yaş ve 10 yıl şartı sağlandığında devlet katkısı ve getirilerinin %100'ü hak edilir.",
      ],
      workedExampleSummary:
        "BES'te yıl sonunda devlet katkısı tavanına yaklaşmak için tek seferlik toplu ek katkı payı yatırmak da %30 avantajından yararlanmanızı sağlar.",
      faqs: [
        {
          question: "2026 yılında BES'ten maksimum ne kadar devlet katkısı alınabilir?",
          answer:
            "2026 yılında yıllık brüt asgari ücret 396.360 TL olduğundan, bunun %30'u olan 118.908 TL bir yıl içinde alınabilecek maksimum devlet katkısıdır.",
        },
        {
          question: "BES devlet katkısı hak ediş süreleri nelerdir?",
          answer:
            "Sistemde en az 3 yıl kalındığında %15, 6 yılda %35, 10 yılda %60 ve 10 yıl kalıp 56 yaşını doldurarak emekli olunduğunda %100'ü hak edilir.",
        },
        {
          question: "18 yaş altı çocuklar için de ayrı BES tavanı var mı?",
          answer:
            "Evet. Devlet katkısı üst limiti her bir T.C. kimlik numarası (katılımcı) için ayrı ayrı uygulanır; aile bireyleri adına ayrı sözleşme açılarak toplam katkı limiti artırılabilir.",
        },
      ],
    },
  },
  {
    id: "raises-2027",
    category: "income",
    icon: "calendar-clock",
    rpmTier: "very-high",
    relatedIds: ["salary", "severance", "retirement-match"],
    en: {
      slug: "2027-pay-raise-cola-calculator",
      name: "2027 IRS Tax Savings, 3.6% SSA COLA & Turkey 2027 Raise Hub",
      shortName: "2027 Raises & COLA",
      seoTitle: "2027 IRS Tax & 3.6% SSA COLA Calculator | FinValio",
      seoDescription:
        "Calculate your 2027 Social Security +3.6% COLA increase, compare 2026 vs. 2027 official IRS tax brackets ($16,600 / $33,200 std. deduction), and Turkey 2027 raises.",
      tagline: "Official 2027 IRS brackets ($16.6K/$33.2K), +3.6% SSA COLA & Turkey Jan 2027 raises + 27.83% fees.",
      badge: "NEW 2027 Official Data",
      intro:
        "Prepare your budget for January 2027 with newly released official figures. Compare your exact federal income tax under 2026 vs. 2027 IRS inflation-adjusted brackets, calculate your +3.6% 2027 Social Security COLA boost, or switch to Turkey's January 2027 wage, pension, and 27.83% fee calculator.",
      formulaTitle: "2027 Official Inflation Adjustments (IRS, SSA & Turkey Resmî Gazete)",
      formulaExpression:
        "US 2027 COLA = Monthly Benefit × 1.036   |   2027 Std. Deduction: $16,600 Single / $33,200 Married   |   TR 2027 YDO: +27.83%",
      methodologyPoints: [
        "US 2027 IRS Standard Deduction rises to $16,600 (Single), $33,200 (Married Filing Jointly), and $24,925 (Head of Household), with all seven brackets widened for inflation.",
        "US 2027 Social Security COLA is officially +3.6% effective January 2027, and the Social Security taxable wage base increases from $184,500 to $192,300.",
        "Turkey's 2027 Statutory Revaluation Rate (Yeniden Değerleme Oranı) is officially 27.83% per Resmî Gazete, pushing IMEI fees to ~69,358 TL and 10-year passports to ~17,142 TL.",
        "Turkey January 2027 civil servant raises combine the 5% H1 2027 collective agreement with 6-month CPI inflation differences (5-month cumulative raise already stands at 7.45%).",
      ],
      workedExampleTitle: "Example: $100,000 Single Earner (2026 vs. 2027 IRS) & $2,095 Social Security Benefit",
      workedExampleSteps: [
        "Under 2026 IRS rules, a Single filer making $100,000 pays ~$13,560 federal tax ($16,100 std. deduction).",
        "Under 2027 IRS rules ($16,600 std. deduction + higher 10%/12% thresholds), federal tax drops by roughly $310 automatically without changing income.",
        "A retiree receiving $2,095/month in 2026 receives a +3.6% COLA boost of +$75.42/month (+$905/year) starting January 2027.",
      ],
      workedExampleSummary:
        "FinValio tracks official IRS, SSA, TÜİK, and Resmî Gazete releases in our centralized rates calendar so your 2027 calculations stay current automatically.",
      faqs: [
        {
          question: "What is the official 2027 Social Security COLA percentage?",
          answer:
            "The Social Security Administration announced a 3.6% Cost-of-Living Adjustment (COLA) for 2027, increasing monthly benefits starting January 2027.",
        },
        {
          question: "How much did the IRS standard deduction increase for 2027?",
          answer:
            "For tax year 2027, the standard deduction rises by $500 to $16,600 for Single filers, by $1,000 to $33,200 for Married Filing Jointly, and to $24,925 for Heads of Household.",
        },
        {
          question: "What is the 2027 Social Security taxable wage base?",
          answer:
            "Earnings up to $192,300 are subject to the 6.2% Social Security payroll tax in 2027 (up from $184,500 in 2026).",
        },
      ],
    },
    tr: {
      slug: "2027-memur-emekli-asgari-ucret-zam-hesaplama",
      name: "Ocak 2027 Memur, Emekli Zammı, Kıdem Tavanı & %27,83 YDO (MTV/Pasaport/IMEI)",
      shortName: "2027 Zam & %27,83 Harçlar",
      seoTitle: "Ocak 2027 Memur, Emekli Zammı & %27,83 YDO | FinValio",
      seoDescription:
        "Ocak 2027 memur (%5 + enflasyon farkı), SSK/Bağ-Kur emekli zammı, 2027 kıdem tazminatı tavanı ve Resmî Gazete %27,83 MTV, pasaport, ehliyet, IMEI harç hesaplama.",
      tagline: "2027 Resmî Gazete %27,83 YDO harçları, 5 aylık kesinleşen %7,45 memur zammı, SSK/Bağ-Kur emekli ve kıdem tavanı.",
      badge: "YENİ • Ocak 2027 Özel",
      intro:
        "2027 yılına girerken kesinleşen ve 4 Ocak 2027'de netleşecek tüm resmi zam rakamları tek ekranda! Resmî Gazete'de kesinleşen %27,83 Yeniden Değerleme Oranı (IMEI, Pasaport, Ehliyet, MTV), 5 aylık verisi kesinleşen Ocak 2027 memur/emekli maaş zamları ve yeni kıdem tazminatı tavanını anında hesaplayın. (Not: 2027 net asgari ücreti 22 Aralık 2026'da resmen 36.521 TL olarak açıklanmıştır.)",
      formulaTitle: "Ocak 2027 Memur, Emekli Zammı ve %27,83 Yeniden Değerleme Formülleri",
      formulaExpression:
        "Memur Zammı = [(1 + Enflasyon Farkı) × 1,05 − 1]   |   SSK/Bağ-Kur = 6 Aylık TÜFE   |   2027 Harç = 2026 Harç × 1,2783",
      methodologyPoints: [
        "Resmî Gazete 2027 Yeniden Değerleme Oranı %27,83 olarak kesinleşti: IMEI kayıt harcı ~69.358 TL, 10 yıllık pasaport ~17.142 TL, B sınıfı ehliyet ~8.634 TL, yurt dışı çıkış harcı ~1.598 TL.",
        "Memur ve memur emeklileri 2027 ilk 6 ayı için %5 toplu sözleşme zammı + 6 aylık enflasyon farkı alır; Temmuz–Kasım 5 aylık verilere göre %2,33 fark ile şimdiden %7,45 artış kesinleşti.",
        "Kıdem tazminatı tavanı doğrudan memur maaş katsayısına bağlıdır; 2026 2. yarı tavanı (73.729,87 TL) Ocak 2027 memur zam oranı kadar otomatik yükselecektir.",
        "2027 yılı net asgari ücreti 22 Aralık 2026 ÇSGB açıklamasıyla %30,08 artışla 36.521 TL (aylık 2.270 TL işveren desteği) olarak kesinleşmiş olup detaylı rehberi FinValio Rehberler bölümünde yer almaktadır.",
      ],
      workedExampleTitle: "Örnek: %13,5 6 Aylık Enflasyonda Ocak 2027 Memur, Emekli Zammı ve Kıdem Tavanı",
      workedExampleSteps: [
        "6 aylık TÜFE %13,5 gerçekleşirse SSK ve Bağ-Kur emeklileri doğrudan %13,5 zam alır (22.500 TL → 25.537,50 TL).",
        "Aynı %13,5 enflasyon senaryosunda memur enflasyon farkı %6,07 + %5 toplu sözleşme = %11,38 toplam zam oluşur (64.500 TL → 71.838,83 TL).",
        "2026 2. yarıda 73.729,87 TL olan kıdem tazminatı tavanı %11,38 artışla 2027 ilk yarısında ~82.119 TL seviyesine yükselir.",
      ],
      workedExampleSummary:
        "TÜİK Kasım verisi (3 Aralık 2026: 5 aylık %9,49 TÜFE) işlendi; 4 Ocak 2027'de açıklanacak Aralık enflasyonuyla kesin Ocak 2027 memur/emekli zamları ve 2027 kıdem tavanı FinValio motoruna anında yansıtılır.",
      faqs: [
        {
          question: "2027 Yeniden Değerleme Oranı yüzde kaç olarak kesinleşti?",
          answer:
            "TÜİK Ekim Yİ-ÜFE 12 aylık ortalamasına göre 2027 yılı Yeniden Değerleme Oranı %27,83 olarak kesinleşmiş ve Resmî Gazete'de yayımlanmıştır.",
        },
        {
          question: "2027 IMEI kayıt ücreti ve 10 yıllık pasaport harcı ne kadar oldu?",
          answer:
            "%27,83 yeniden değerleme oranıyla 2026'da 54.258 TL olan IMEI kayıt ücreti ~69.358 TL'ye, 10 yıllık pasaport harcı ise ~17.142 TL seviyesine yükselmektedir (Cumhurbaşkanı yetkisiyle değişiklik yapılmazsa).",
        },
        {
          question: "Ocak 2027 memur ve emekli maaş zammı ne zaman kesinleşecek?",
          answer:
            "3 Aralık 2026'da 5 aylık (Kasım) verisi kesinleşti; 4 Ocak 2027'de açıklanacak Aralık 2026 TÜİK enflasyon verisiyle kesin memur/emekli zam oranları ve 2027 1. yarı kıdem tazminatı tavanı netleşecektir.",
        },
        {
          question: "2027 net asgari ücreti ne kadar oldu?",
          answer:
            "22 Aralık 2026 resmî ÇSGB açıklamasına göre 1 Ocak 2027'den itibaren geçerli net asgari ücret %30,08 artışla 36.521 TL, aylık işveren desteği ise 2.270 TL olarak kesinleşmiştir.",
        },
      ],
    },
  },
  {
    id: "title-deed-mtv",
    category: "housing",
    icon: "home",
    rpmTier: "very-high",
    relatedIds: ["loan", "rent-buy", "raises-2027"],
    en: {
      slug: "closing-costs-title-deed-vehicle-tax-calculator",
      name: "Home Closing Costs, Title Deed & Vehicle Tax Calculator",
      shortName: "Closing Costs & MTV",
      seoTitle: "Home Closing Costs & Vehicle Tax 2026 | FinValio",
      seoDescription:
        "Estimate US buyer cash-to-close, seller net proceeds, property tax, plus Turkey 4% title deed fee (Tapu Harcı) and 2026–2027 MTV vehicle tax.",
      tagline: "US home closing costs & seller net proceeds + Turkey 4% Tapu Harcı and 2026–2027 MTV.",
      badge: "2026–2027 Updated",
      intro:
        "Buying or selling a home involves major transaction fees beyond the sticker price. Estimate exact US buyer cash-to-close, seller agent commissions, and monthly property tax escrow — or switch to Turkey mode for 4% Title Deed (Tapu Harcı), agent VAT, and 2026–2027 MTV vehicle tax.",
      formulaTitle: "Real Estate Closing Cost & Statutory Fee Formula",
      formulaExpression:
        "Buyer Cash to Close = Down Payment + Closing Fees (2.5%–4%)   |   TR Tapu = 2% Buyer + 2% Seller + Döner Sermaye",
      methodologyPoints: [
        "US buyer closing costs typically range from 2.5% to 4% of the home purchase price (loan origination, title insurance, appraisal, and prepaid escrow).",
        "US seller net proceeds subtract real estate agent commission (commonly 5%–6%) plus transfer taxes and title settlement fees.",
        "In Turkey mode, statutory Title Deed Fee (Tapu Harcı) is 2% for the buyer and 2% for the seller (4% total) on the declared sale value, plus Land Registry revolving fund fees.",
        "Turkey 2027 MTV projections automatically apply the official 27.83% Revaluation Rate (YDO), with a 75% discount (25% rate) for 100% electric vehicles.",
      ],
      workedExampleTitle: "Example: $450,000 US Home Purchase (20% Down, 3.2% Closing Costs)",
      workedExampleSteps: [
        "20% Down Payment: $90,000 (leaving a $360,000 mortgage principal).",
        "Estimated Buyer Closing Costs (3.2%): $14,400 → Total Cash to Close = $104,400.",
        "Seller Side (5.5% commission + 1.2% transfer/title = 6.7%): $30,150 total costs → Seller Net Proceeds = $419,850.",
      ],
      workedExampleSummary:
        "Budgeting an extra 3%–4% on top of your down payment prevents last-minute liquidity surprises at the closing table.",
      faqs: [
        {
          question: "How much are average US home buyer closing costs in 2026?",
          answer:
            "US home buyers typically pay between 2.5% and 4% of the purchase price in closing costs, covering lender origination fees, appraisal, title insurance, recording fees, and initial property tax/insurance escrow.",
        },
        {
          question: "How is Turkey Title Deed Fee (Tapu Harcı) split between buyer and seller?",
          answer:
            "By law, Turkey's 4% Title Deed Fee is split equally: 2% paid by the buyer and 2% paid by the seller on the declared sale price, plus the Land Registry revolving fund fee (Döner Sermaye).",
        },
        {
          question: "Do electric vehicles pay lower MTV vehicle tax in Turkey?",
          answer:
            "Yes. 100% battery electric vehicles (EVs) in Turkey pay 25% of the standard internal-combustion MTV tariff for their motor power/age bracket.",
        },
      ],
    },
    tr: {
      slug: "tapu-harci-ve-mtv-hesaplama",
      name: "2026 Tapu Harcı, Emlak Masrafı & 2026–2027 MTV Hesaplama",
      shortName: "Tapu Harcı & MTV",
      seoTitle: "Tapu Harcı & 2026–2027 MTV Hesaplama | FinValio",
      seoDescription:
        "2026 %4 tapu harcı (alıcı %2 + satıcı %2), döner sermaye, emlakçı komisyonu (%2+KDV) ve %27,83 YDO'lu 2026–2027 MTV motorlu taşıtlar vergisi hesaplama.",
      tagline: "Alıcı/satıcı %4 tapu harcı, emlakçı komisyonu, döner sermaye ve 2026–2027 MTV tablosu.",
      badge: "Tapu + 2027 MTV",
      intro:
        "Ev veya arsa alım-satımında tapu harcı, döner sermaye ve emlakçı komisyonu dahil alıcının cebinden çıkacak toplam nakdi ve satıcının eline geçecek net tutarı kuruşu kuruşuna hesaplayın. Ayrıca motor hacmi ve araç yaşına göre 2026 ve %27,83 YDO'lu 2027 MTV taksitlerini anında görün.",
      formulaTitle: "Tapu Harcı, Emlak Komisyonu ve 2027 MTV Formülü",
      formulaExpression:
        "Tapu Harcı = Satış Bedeli × %4 (%2 Alıcı + %2 Satıcı)  |  Emlakçı = %2 × 1,20 KDV (%2,40)  |  2027 MTV = 2026 MTV × 1,2783",
      methodologyPoints: [
        "Yasal tapu harcı satış bedelinin %4'üdür; %2 alıcı ve %2 satıcı tarafından ödenir (taraflar aralarında farklı paylaşım kararlaştırabilir).",
        "Tapu döner sermaye bedeli taşınmazın bulunduğu il/ilçenin yöresel katsayısına göre değişir; hesaplayıcıda kendi il katsayınıza göre düzenleyebilirsiniz.",
        "Taşınmaz Ticareti Yönetmeliği'ne göre emlakçı hizmet bedeli alıcıdan en fazla %2 + KDV (%2,40) ve satıcıdan en fazla %2 + KDV (%2,40) olarak alınabilir.",
        "2027 MTV hesaplamasında Resmî Gazete %27,83 Yeniden Değerleme Oranı uygulanır; %100 elektrikli araçlar (EV) tarifenin %25'i oranında MTV öder.",
      ],
      workedExampleTitle: "Örnek: 4.500.000 TL Konut Satışında 2026 Tapu Harcı & Toplam Alım Maliyeti",
      workedExampleSteps: [
        "Alıcı Tapu Harcı (%2): 90.000 TL • Satıcı Tapu Harcı (%2): 90.000 TL (Toplam Tapu Harcı: 180.000 TL).",
        "2026 Tapu Döner Sermaye Bedeli: ~11.838 TL (alıcı öder).",
        "Emlakçı Komisyonu (%2 + %20 KDV = %2,40): Alıcı için 108.000 TL, Satıcı için 108.000 TL.",
        "Ekspertiz ve DASK (~18.500 TL) dahil Alıcının Toplam Ek Masrafı 228.338 TL; Toplam Nakit İhtiyacı 4.728.338 TL olur.",
      ],
      workedExampleSummary:
        "Konut alırken satış bedelinin üzerine ortalama %4,5–%5 oranında tapu, komisyon ve döner sermaye bütçesi ayırmak sürpriz nakit açığını önler.",
      faqs: [
        {
          question: "2026 yılında tapu harcı oranı yüzde kaçtır?",
          answer:
            "2026 yılında tapu harcı oranı satış bedelinin toplam %4'üdür. Yasal olarak %2 alıcı, %2 satıcı tarafından ödenir.",
        },
        {
          question: "Tapuda satış bedeli düşük gösterilirse ne olur?",
          answer:
            "Gerçek satış bedelinin altında beyan yapılması halinde Gelir İdaresi Başkanlığı (GİB) banka transferleri ve ekspertiz değerleri üzerinden inceleme yaparak eksik tapu harcını vergi ziyaı cezası ve gecikme faiziyle birlikte tahsil eder.",
        },
        {
          question: "2027 MTV ne zaman ve kaç taksitte ödenir?",
          answer:
            "Motorlu Taşıtlar Vergisi (MTV) her yıl Ocak ve Temmuz aylarında iki eşit taksitte GİB İnteraktif Vergi Dairesi veya anlaşmalı bankalar üzerinden ödenir.",
        },
      ],
    },
  },
  {
    id: "overtime-leave",
    category: "income",
    icon: "calendar-clock",
    rpmTier: "high",
    relatedIds: ["salary", "severance", "raises-2027"],
    en: {
      slug: "overtime-holiday-pto-pay-calculator",
      name: "Overtime Pay, Holiday & Unused PTO Calculator",
      shortName: "Overtime & PTO",
      seoTitle: "Overtime & Unused PTO Pay Calculator | FinValio",
      seoDescription:
        "Calculate 1.5x FLSA overtime, 2x double-time holiday pay, unused PTO payout, plus Turkey Labor Law 4857 overtime and annual leave pay.",
      tagline: "1.5×/2× FLSA overtime & PTO payout + Turkey Labor Law 4857 overtime and annual leave.",
      badge: "FLSA & TR 4857",
      intro:
        "Check your exact extra-hours earnings before payday. Calculate US FLSA 1.5× overtime, 2× holiday double-time, and unused PTO cash-out after estimated tax withholding — or switch to Turkey Labor Law No. 4857 (225-hour divisor) for weekday/holiday overtime and unused annual leave payout.",
      formulaTitle: "Overtime & Statutory Leave Payout Formula",
      formulaExpression:
        "US Overtime = Hourly Rate × 1.5 × OT Hours   |   TR Overtime = (Monthly Gross ÷ 225) × 1.5 (Weekday) or 2.0 (Holiday)",
      methodologyPoints: [
        "Under the US Fair Labor Standards Act (FLSA), non-exempt employees earn at least 1.5× their regular hourly rate for hours worked beyond 40 in a workweek.",
        "Many employers and state laws (such as California) grant 2.0× double-time pay for holiday shifts or extended daily hours.",
        "In Turkey (Labor Law No. 4857), base hourly wage equals Monthly Gross ÷ 225. Weekday overtime pays 1.5×; public holiday work pays an extra full day's wage (2.0× total).",
        "Unused annual leave in Turkey is paid out upon termination based on the last gross salary (Daily = Gross ÷ 30), subject to 15% SGK/unemployment, income tax, and 0.759% stamp tax.",
      ],
      workedExampleTitle: "Example: $38/hr Base Wage, 40 Regular Hours + 8 Overtime Hours (24% Tax)",
      workedExampleSteps: [
        "Regular 40 hours: $38 × 40 = $1,520.00 gross.",
        "1.5× Overtime rate: $38 × 1.5 = $57.00/hr → 8 OT hours = $456.00 gross.",
        "Combined Weekly Gross = $1,976.00; Estimated 24% tax withholding = $474.24 → Net Pay = $1,501.76.",
      ],
      workedExampleSummary:
        "Overtime hours are taxed at the same annual rate as regular wages — even if supplemental withholding looks slightly higher on a single paycheck, any excess is refunded when you file.",
      faqs: [
        {
          question: "Are overtime wages taxed at a higher rate than regular pay?",
          answer:
            "No. Overtime is added to your total annual taxable income and taxed under the exact same IRS progressive brackets. Higher per-paycheck withholding simply reflects annualized payroll software estimates.",
        },
        {
          question: "How is hourly overtime calculated in Turkey?",
          answer:
            "Under Turkish Labor Law No. 4857, divide your monthly gross salary by 225 to get your hourly base rate, then multiply by 1.5 for standard overtime hours or 2.0 for public holiday work.",
        },
        {
          question: "How many statutory annual leave days do workers earn in Turkey?",
          answer:
            "1–5 years of service earns 14 workdays, >5 to <15 years earns 20 workdays, and 15+ years earns 26 workdays (workers aged 18 and under or 50 and over receive at least 20 days).",
        },
      ],
    },
    tr: {
      slug: "fazla-mesai-ve-yillik-izin-ucreti-hesaplama",
      name: "2026 Fazla Mesai, Bayram Çalışması & Yıllık İzin Ücreti Hesaplama",
      shortName: "Fazla Mesai & İzin",
      seoTitle: "Fazla Mesai & Yıllık İzin Hesaplama 2026 | FinValio",
      seoDescription:
        "4857 Sayılı İş Kanunu'na göre 225 saat üzerinden %50 zamlı hafta içi fazla mesai, 2 kat bayram çalışması ve kullanılmamış yıllık izin ücreti net hesaplama.",
      tagline: "225 saat kuralıyla %50 zamlı fazla mesai, 2× bayram ücreti ve net yıllık izin parası.",
      badge: "4857 İş Kanunu",
      intro:
        "Haftalık 45 saati aşan çalışmalarınızın, resmi tatil/bayram mesailerinizin ve işten ayrılırken kullanmadığınız yıllık izin günlerinin brüt ve net tutarını 4857 Sayılı İş Kanunu formülleriyle anında hesaplayın.",
      formulaTitle: "4857 Sayılı İş Kanunu Fazla Mesai ve Yıllık İzin Formülü",
      formulaExpression:
        "Saatlik Ücret = Brüt Maaş ÷ 225  |  Fazla Mesai = Saatlik × 1,5  |  Bayram = Saatlik × 2,0  |  İzin = (Brüt ÷ 30) × Gün",
      methodologyPoints: [
        "Yargıtay ve 4857 Sayılı İş Kanunu uygulamasına göre aylık brüt ücret 225 saate bölünerek saatlik normal brüt ücret bulunur.",
        "Haftalık 45 saati aşan her 1 saatlik fazla çalışma %50 zamlı (1,5 kat) ödenir; ulusal bayram ve genel tatil (UBGT) günlerinde çalışma karşılığında ayrıca 1 günlük ücret (toplam 2 kat) ödenir.",
        "Yıllık izin hakkı kıdeme göre 1–5 yıl arası 14 iş günü, 5–15 yıl arası 20 iş günü, 15 yıl ve üzeri 26 iş günüdür (18 yaş altı ve 50 yaş üstü çalışanlarda en az 20 iş günü).",
        "Fazla mesai ve kullanılmayan yıllık izin ücretlerinden SGK işçi (%14), işsizlik (%1), çalışanın gelir vergisi dilimi (%15–%40) ve damga vergisi (%0,759) kesilir.",
      ],
      workedExampleTitle: "Örnek: 65.000 TL Brüt Maaş, 12 Saat Hafta İçi + 8 Saat Bayram Mesaisi (%20 Dilim)",
      workedExampleSteps: [
        "Saatlik normal brüt ücret: 65.000 ÷ 225 = 288,89 TL.",
        "Hafta içi %50 zamlı saatlik ücret: 433,33 TL → 12 saat = 5.200,00 TL brüt.",
        "Bayram çalışması (2 kat): 577,78 TL/saat → 8 saat = 4.622,22 TL brüt (Toplam Brüt: 9.822,22 TL).",
        "SGK (%15), %20 gelir vergisi ve binde 7,59 damga vergisi sonrası ele geçen net fazla mesai: ~6.604,56 TL.",
      ],
      workedExampleSummary:
        "İşten ayrılırken kullanmadığınız yıllık izinlerin ücreti, istifa etmiş olsanız dahi son brüt ücretiniz üzerinden net olarak ödenmek zorundadır.",
      faqs: [
        {
          question: "Fazla mesai saatlik ücreti neden 225'e bölünerek hesaplanır?",
          answer:
            "4857 Sayılı İş Kanunu'nda haftalık çalışma süresi 45 saat (günlük 7,5 saat) olup 30 günlük aylık dönem 30 × 7,5 = 225 saat olarak kabul edilir.",
        },
        {
          question: "İstifa eden işçi kullanmadığı yıllık izin parasını alabilir mi?",
          answer:
            "Evet. Kıdem tazminatından farklı olarak, iş sözleşmesi hangi sebeple (istifa dahil) sona ererse ersin kullanılmamış yıllık izinlerin ücreti son brüt maaş üzerinden ödenir.",
        },
        {
          question: "Yıllık fazla mesai sınırı kaç saattir?",
          answer:
            "İş Kanunu Madde 41'e göre bir işçinin yılda yapabileceği toplam fazla çalışma süresi 270 saati geçemez.",
        },
      ],
    },
  },
  {
    id: "debt-restructuring",
    category: "credit",
    icon: "credit-card",
    rpmTier: "very-high",
    relatedIds: ["debt", "loan", "raises-2027"],
    en: {
      slug: "debt-restructuring-calculator",
      name: "2026–2027 Debt Restructuring Calculator (BDDK 48-Mo & GİB 18%)",
      shortName: "Debt Restructuring",
      seoTitle: "Turkey Debt Restructuring Calculator (48-Mo) | FinValio",
      seoDescription:
        "Calculate monthly installments for Turkey's Dec 2026 BDDK 48-month credit card/loan restructuring (2.94% cap) and GİB 18% tax deferral (up to 72 months).",
      tagline: "BDDK 48-month credit card/loan restructuring (2.94% cap) & GİB 18% tax deferral up to 72 months.",
      badge: "Dec 2026 Official",
      intro:
        "Simulate both major December 2026 Turkish debt relief programs in one place: BDDK's 48-month individual credit card, overdue personal loan & KMH restructuring (2.94% monthly TCMB cap, deadline March 17, 2027) and GİB's Seri: B Sıra No: 21 tax & public debt deferral at 18% annual interest up to 72 months (deadline February 5, 2027).",
      formulaTitle: "BDDK Annuity + KKDF/BSMV & 6183 Simple Deferral Interest Formulas",
      formulaExpression:
        "BDDK Effective Rate = Monthly Rate × 1.30 (15% KKDF + 15% BSMV)  |  GİB 6183 Total Interest = Principal × 18% × (Months + 1) / 24",
      methodologyPoints: [
        "BDDK Dec 17, 2026 Decision: Eligible credit card balances and personal loans/KMH overdue by >30 days can be restructured up to 48 months at a maximum 2.94% monthly nominal rate (TCMB Dec 2026 reference rate).",
        "Turkish retail credit card & personal loan interest carries 15% KKDF and 15% BSMV (30% combined surcharge on interest), raising 2.94% nominal to 3.822% effective monthly rate.",
        "Credit card limit increases remain frozen until at least 50% of the restructured debt total is paid.",
        "GİB Dec 3, 2026 Official Gazette (Seri: B Sıra No: 21): Eligible tax & public debts due on or before Nov 30, 2026 qualify for 18% annual simple deferral interest — up to 36 months for VAT (KDV) and 48/60/72 months for other taxes based on liquidity ratio. Debts up to 10,000,000 TRY require no collateral.",
      ],
      workedExampleTitle: "Example: 100,000 TRY Credit Card Debt Restructured Over 48 Months at 2.94% (+KKDF/BSMV)",
      workedExampleSteps: [
        "Effective monthly rate with 15% KKDF + 15% BSMV: 2.94% × 1.30 = 3.822%.",
        "48-month equal monthly installment: ~4,578.55 TRY/month (total repayment: ~219,770 TRY).",
        "50% limit-unlock threshold (~109,885 TRY cumulative paid) is reached at Month 24.",
        "Compared to a 4.25% revolving/overdue rate (~5,977 TRY/month), restructuring lowers monthly burden by ~1,399 TRY/month and saves over 67,100 TRY in total interest and tax.",
      ],
      workedExampleSummary:
        "For tax debts of 500,000 TRY over 48 months at GİB's 18% simple deferral rate, total interest is 183,750 TRY (~14,245 TRY/month average) with zero collateral required.",
      faqs: [
        {
          question: "What is the deadline for BDDK 48-month credit card restructuring?",
          answer:
            "Applications must be submitted to your bank within 3 months of the December 17, 2026 decision — by March 17, 2027. Restructuring is not automatic; cardholders must request it.",
        },
        {
          question: "When can my credit card limit be increased after restructuring?",
          answer:
            "Under the BDDK rule, banks cannot increase your credit card limit until at least 50% of the restructured debt balance has been paid off.",
        },
        {
          question: "Which taxes are excluded from GİB's 18% / 72-month deferral (Seri: B Sıra No: 21)?",
          answer:
            "Special Consumption Tax (ÖTV), Banking & Insurance Transaction Tax (BSMV), and 2026 provisional income/corporate taxes (geçici vergi) are excluded. The application deadline is February 5, 2027.",
        },
      ],
    },
    tr: {
      slug: "borc-yapilandirma-hesaplama",
      name: "2026–2027 Borç Yapılandırma Hesaplama (BDDK 48 Ay & GİB %18)",
      shortName: "Borç Yapılandırma",
      seoTitle: "Borç Yapılandırma Hesaplama: 48 Ay Kart & Vergi | FinValio",
      seoDescription:
        "17 Aralık 2026 BDDK 48 ay kredi kartı/ihtiyaç kredisi yapılandırma (%2,94 tavan + KKDF/BSMV) ve GİB %18 tecil faizli 36-72 ay vergi borcu taksit hesaplama.",
      tagline: "BDDK 48 ay kredi kartı/kredi (%2,94 tavan) ve GİB %18 faizli 72 ay vergi taksitlendirme hesabı.",
      badge: "Aralık 2026 Resmî",
      intro:
        "Aralık 2026'da yürürlüğe giren iki dev yapılandırma paketini tek ekranda hesaplayın: 17 Aralık 2026 BDDK kararıyla bireysel kredi kartı, 30 günden fazla gecikmiş ihtiyaç kredisi ve KMH borçlarında 48 aya kadar yapılandırma (TCMB %2,94 faiz tavanı) ile 3 Aralık 2026 Resmî Gazete Seri: B Sıra No: 21 kapsamındaki yıllık %18 tecil faizli 36–72 ay vergi/SGK borcu taksitlendirmesi.",
      formulaTitle: "BDDK Anüite (KKDF+BSMV Dahil) ve GİB 6183 Basit Tecil Faizi Formülü",
      formulaExpression:
        "BDDK Efektif Oran = Aylık Faiz × 1,30 (%15 KKDF + %15 BSMV)  |  GİB 6183 Tecil Faizi = Anapara × %18 × (Taksit + 1) / 24",
      methodologyPoints: [
        "BDDK 17 Aralık 2026 Kararı: Dönem borcu ödenmemiş bireysel kredi kartları ile 30 günden fazla gecikmiş ihtiyaç kredileri ve KMH borçları 48 aya kadar yapılandırılabilir. TCMB Aralık 2026 azami referans faizi aylık %2,94'tür.",
        "KKDF (%15) ve BSMV (%15) vergileri dahil edildiğinde %2,94 nominal faizin efektif aylık maliyeti %3,822'ye ulaşır.",
        "BDDK kuralı gereği yapılandırılan kredi kartı borcunun en az %50'si ödenene kadar kart limiti artırılamaz; aracımız limitin hangi taksitte açılacağını işaretler.",
        "GİB 3 Aralık 2026 Resmî Gazete (Seri: B Sıra No: 21): 30 Kasım 2026 ve öncesi vadesi geçmiş vergi/MTV/trafik cezası/KYK borçlarına yıllık %18 basit tecil faizi uygulanır. KDV borçları 36 ay, diğer borçlar likidite oranına göre 48/60/72 ay taksitlendirilir. 10 milyon TL'ye kadar teminat aranmaz.",
      ],
      workedExampleTitle: "Örnek: 100.000 TL Kredi Kartı Borcu (48 Ay, %2,94 Faiz + %30 KKDF/BSMV)",
      workedExampleSteps: [
        "KKDF (%15) + BSMV (%15) dahil efektif aylık faiz oranı: %2,94 × 1,30 = %3,822.",
        "48 ay vadede aylık eşit taksit: ~4.578,55 TL (Toplam geri ödeme: ~219.770 TL).",
        "Toplam borcun %50'sinin ödendiği ve kart limit artış yasağının kalktığı ay: 24. taksit sonu (~109.885 TL).",
        "Aylık %4,25 akdi/gecikme faiziyle karşılaştırıldığında aylık taksitte ~1.399 TL rahatlama ve toplamda 67.141 TL faiz/vergi tasarrufu oluşur.",
      ],
      workedExampleSummary:
        "500.000 TL vergi borcunun GİB %18 tecil faiziyle 48 ay taksitlendirilmesinde toplam tecil faizi 183.750 TL, ortalama aylık taksit ~14.245 TL olur ve 10 milyon TL altında olduğu için teminat istenmez.",
      faqs: [
        {
          question: "BDDK 48 ay kredi kartı yapılandırması son başvuru tarihi ne zaman?",
          answer:
            "17 Aralık 2026 karar tarihinden itibaren 3 ay içinde, yani en geç 17 Mart 2027 tarihine kadar borcun bulunduğu bankaya başvuru yapılması gerekir. İşlem otomatik yapılmaz, müşteri talebi şarttır.",
        },
        {
          question: "Kredi kartı yapılandırma faizi yüzde kaç olarak uygulanıyor?",
          answer:
            "TCMB tarafından belirlenen Aralık 2026 referans oranı olan aylık %2,94 azami akdi faiz tavanı olarak uygulanır. Bu orana yasal %15 KKDF ve %15 BSMV vergileri eklendiğinde efektif aylık maliyet %3,822 olur.",
        },
        {
          question: "GİB %18 faizli 72 ay vergi yapılandırmasında hangi borçlar kapsam dışı?",
          answer:
            "ÖTV, BSMV ve 2026 yılı gelir/kurumlar vergisine mahsup edilecek geçici vergiler kapsam dışıdır. KDV borçları en fazla 36 ay, diğer vergi/MTV/trafik cezası borçları likidite oranına göre 48, 60 veya 72 ay taksitlendirilebilir. Son başvuru 5 Şubat 2027'dir.",
        },
        {
          question: "Vergi borcumu yapılandırırsam araç muayenesi yaptırabilir miyim?",
          answer:
            "Evet. MTV ve trafik cezası borçları Seri: B Sıra No: 21 kapsamında taksitlendirildiğinde, taksitler aksatılmadığı sürece araç fenni muayenesi yaptırılabilir (satış için borcun tamamının kapanması gerekir).",
        },
      ],
    },
  },
  {
    id: "unemployment-sgk",
    category: "income",
    icon: "shield-check",
    rpmTier: "very-high",
    relatedIds: ["salary", "severance", "raises-2027"],
    en: {
      slug: "unemployment-benefit-and-social-security-calculator",
      name: "2027 Unemployment Benefit, SGK Borrowing & GSS Calculator",
      shortName: "Unemployment & SGK",
      seoTitle: "2027 Unemployment & SGK Borrowing Calculator | FinValio",
      seoDescription:
        "Calculate 2027 Turkey İŞKUR unemployment pay (17,056–34,112 TRY), maternity/military borrowing (458.30 / 644.49 TRY/day), GSS (2,578 TRY), and US UI.",
      tagline: "2027 İŞKUR unemployment pay, SGK birth/military borrowing, GSS premium & US State UI.",
      badge: "2027 Official SGK",
      intro:
        "Calculate all official 2027 social security parameters finalized after Turkey's 42,966 TRY gross (36,521.10 TRY net) minimum wage announcement: İŞKUR unemployment benefit floor and cap, maternity (32%) and military/abroad (45%) service borrowing vs 2026 rates, GSS health insurance threshold, plus a US State Unemployment Insurance (UI) estimator.",
      formulaTitle: "İŞKUR Unemployment, SGK Service Borrowing & US UI Formulas",
      formulaExpression:
        "İŞKUR Net = Clamp(40% Avg Gross, 40%–80% Min Wage) × 0.99241  |  SGK Daily = (Min Wage ÷ 30) × Multiplier × (32% or 45%)",
      methodologyPoints: [
        "Turkey 2027 İŞKUR Unemployment Benefit: Pays 40% of your last 4-month average gross wage, floored at 40% (17,055.96 TRY net) and capped at 80% (34,111.91 TRY net) of the 42,966 TRY gross minimum wage after 0.759% stamp tax.",
        "Duration depends on insured days in the last 3 years: 600 days = 6 months (180 days), 900 days = 8 months (240 days), 1,080+ days = 10 months (300 days).",
        "2027 SGK Service Borrowing: Maternity borrowing (32%) starts at 458.30 TRY/day; military & abroad borrowing (45%) starts at 644.49 TRY/day. Applying before Dec 31, 2026 saves 30.08%.",
        "2027 GSS Health Premium: 6% of gross minimum wage (2,577.96 TRY/month), waived when household per-capita income is at or below 14,322 TRY/month. Manufacturing 5-point SGK employer discount extended to Dec 31, 2027.",
      ],
      workedExampleTitle: "Example: 60,000 TRY Average Gross Wage, 1,080+ Premium Days (2027)",
      workedExampleSteps: [
        "40% of 60,000 TRY = 24,000 TRY gross monthly benefit (above the 17,186.40 TRY floor and below the 34,372.80 TRY cap).",
        "Deduct 0.759% stamp tax (182.16 TRY) → 23,817.84 TRY monthly net İŞKUR payout.",
        "With 1,080+ days in the last 3 years, payout runs for 10 months (300 days) = 238,178.40 TRY total net.",
        "Filing 720-day maternity borrowing in 2027 costs 329,978.88 TRY (458.30 TRY/day) vs 253,670.40 TRY in 2026.",
      ],
      workedExampleSummary:
        "Switching from 2026 to 2027 raises monthly İŞKUR caps to 34,112 TRY/month while raising SGK borrowing and GSS premiums by 30.08% starting January 1, 2027.",
      faqs: [
        {
          question: "What are Turkey's 2027 minimum and maximum İŞKUR unemployment payouts?",
          answer:
            "Based on the 42,966 TRY gross minimum wage effective Jan 1, 2027, net monthly unemployment pay ranges from 17,055.96 TRY (floor) to 34,111.91 TRY (cap) after 0.759% stamp tax.",
        },
        {
          question: "How much does 2027 GSS health insurance cost?",
          answer:
            "For 2027, Turkey's monthly GSS premium is 6% of gross minimum wage = 2,577.96 TRY/month. Households with per-capita income at or below 14,322 TRY/month qualify for free GSS.",
        },
        {
          question: "How does US Unemployment Insurance (UI) calculate weekly checks?",
          answer:
            "Most US states replace roughly 50% of your average weekly wage from your highest-earning base-period quarter, subject to a state-specific weekly cap (such as $450 in CA or $591 in TX). UI benefits are federally taxable; you can voluntarily withhold 10% via IRS Form W-4V.",
        },
      ],
    },
    tr: {
      slug: "issizlik-maasi-ve-sgk-borclanma-hesaplama",
      name: "2027 İşsizlik Maaşı, Doğum/Askerlik Borçlanma & GSS Hesaplama",
      shortName: "İşsizlik & Borçlanma",
      seoTitle: "2027 İşsizlik Maaşı, Borçlanma & GSS Hesaplama | FinValio",
      seoDescription:
        "2027 brüt 42.966 TL asgari ücrete göre İŞKUR işsizlik maaşı (17.056–34.112 TL), doğum/askerlik borçlanması (458,30 / 644,49 TL/gün) ve 2.578 TL GSS hesaplama.",
      tagline: "2027 İŞKUR işsizlik maaşı, doğum/askerlik borçlanması ve GSS primi hesaplama.",
      badge: "2027 Resmî SGK",
      intro:
        "23–24 Aralık 2026 ÇSGB ve Resmî Gazete kararlarıyla kesinleşen 42.966 TL brüt (36.521,10 TL net) asgari ücrete göre 2027 yılı tüm İŞKUR ve SGK kalemlerini tek ekranda hesaplayın: İşsizlik maaşı alt/üst sınırları, doğum (%32) ve askerlik/yurt dışı (%45) borçlanma maliyetleri, 2026'ya göre zam farkı ve 2.577,96 TL GSS primi gelir testi kontrolü.",
      formulaTitle: "4447 Sayılı Kanun İşsizlik Maaşı ve 5510 SGK Borçlanma Formülleri",
      formulaExpression:
        "İşsizlik Maaşı = Ort. Brüt × %40 (Taban %40 – Tavan %80 Asgari Ücret) × (1 − %0,759)  |  Borçlanma = (Brüt ÷ 30) × Katsayı × (%32 veya %45)",
      methodologyPoints: [
        "2027 İŞKUR İşsizlik Maaşı: Son 4 aylık prime esas brüt ortalamanın %40'ı olarak hesaplanır; 42.966 TL brüt asgari ücretin %80'ini aşamaz ve sadece binde 7,59 damga vergisi kesilir. 2027 net aralığı 17.055,96 TL – 34.111,91 TL'dir.",
        "Ödeme Süresi: Son 3 yılda 600–899 gün primi olanlar 6 ay (180 gün), 900–1079 gün olanlar 8 ay (240 gün), 1080+ gün olanlar 10 ay (300 gün) işsizlik maaşı alır.",
        "2027 Doğum & Askerlik Borçlanması: Günlük en düşük brüt kazanç 1.432,20 TL'dir. Doğum borçlanması (%32) günlük 458,30 TL, askerlik ve yurt dışı borçlanması (%45) günlük 644,49 TL'dir.",
        "2027 GSS Primi ve İmalat Desteği: Aylık GSS primi brüt asgari ücretin %6'sı olarak 2.577,96 TL'dir (kişi başı gelir ≤ 14.322 TL ise ücretsiz). 24 Aralık 2026 Resmî Gazete 12145 sayılı kararla imalatta 5 puanlık SGK primi indirimi 31.12.2027'ye uzatılmıştır.",
      ],
      workedExampleTitle: "Örnek Hesaplama: Son 4 Ay Ort. 60.000 TL Brüt Maaş & 1.080 Gün Prim (2027)",
      workedExampleSteps: [
        "Brüt işsizlik maaşı (%40): 60.000 × 0,40 = 24.000,00 TL (2027 tabanı 17.186 TL'nin üstünde, tavanı 34.372 TL'nin altında).",
        "Damga vergisi (%0,759): 182,16 TL düşülür → Aylık net İŞKUR maaşı = 23.817,84 TL.",
        "1.080+ prim günüyle 10 ay (300 gün) boyunca toplam net ödeme: 238.178,40 TL.",
        "Doğum borçlanmasında 1 çocuk (720 gün) 2027'de 329.978,88 TL tutarken 31 Aralık 2026 öncesi başvuruda 253.670,40 TL'de kalır (+76.308 TL fark).",
      ],
      workedExampleSummary:
        "2027'de işsizlik maaşı tavanı 34.112 TL'ye yükselirken, doğum/askerlik borçlanması ve GSS primi de 1 Ocak 2027 itibarıyla %30,08 artmaktadır.",
      faqs: [
        {
          question: "2027 yılı en düşük ve en yüksek işsizlik maaşı ne kadar oldu?",
          answer:
            "23 Aralık 2026 ÇSGB tablosundaki 42.966 TL brüt asgari ücrete göre 2027'de en düşük net işsizlik maaşı 17.055,96 TL, en yüksek net işsizlik maaşı ise 34.111,91 TL oldu.",
        },
        {
          question: "Doğum ve askerlik borçlanmasını 2026 bitmeden yapmak neden önemli?",
          answer:
            "SGK hizmet borçlanması tutarları başvuru tarihindeki brüt asgari ücrete göre belirlenir. 31 Aralık 2026 dahil başvuru yapanlar 33.030 TL tabanından öderken, 1 Ocak 2027 sonrası %30,08 artışla 42.966 TL tabanından ödeme yapılır.",
        },
        {
          question: "2027 GSS primi kaç TL ve kimler ücretsiz yararlanır?",
          answer:
            "2027 yılı aylık Genel Sağlık Sigortası (GSS) primi brüt asgari ücretin %6'sı olan 2.577,96 TL'dir. Gelir testinde hane içi kişi başı geliri asgari ücretin 3'te 1'i olan 14.322 TL'nin altında çıkanlar GSS primini devlet desteğiyle ücretsiz alır.",
        },
        {
          question: "İstifa eden işçi işsizlik maaşı alabilir mi?",
          answer:
            "Kendi isteğiyle (haklı neden olmaksızın) istifa eden çalışanlar işsizlik maaşı alamaz. İşveren tarafından haklı neden dışında işten çıkarılma, sağlık/ahlak gibi haklı fesih veya belirli süreli sözleşme bitimi şarttır; ayrıca işten ayrılış tarihinden itibaren 30 gün içinde İŞKUR'a başvurulmalıdır.",
        },
      ],
    },
  },
  {
    id: "vehicle-tax",
    category: "housing",
    icon: "landmark",
    rpmTier: "high",
    relatedIds: ["title-deed-mtv", "loan", "raises-2027"],
    en: {
      slug: "turkey-vehicle-otv-vat-calculator",
      name: "Turkey Vehicle OTV & VAT Calculator (2027)",
      shortName: "Vehicle OTV & VAT",
      seoTitle: "Turkey Vehicle OTV & VAT Calculator 2027 | FinValio",
      seoDescription:
        "Calculate Turkey car OTV (10% EV to 220% ICE) and 20% VAT tax-on-tax showroom price, or reverse-calculate the tax-free vehicle matrah.",
      tagline: "EV (10%-40%) & ICE (80%-220%) OTV + 20% VAT showroom breakdown",
      badge: "2027 Auto Tax",
      intro:
        "Compute the exact Turkish Special Consumption Tax (OTV) and 20% VAT on electric and internal combustion cars, or reverse-calculate the tax-free factory matrah from any showroom sticker price.",
      formulaTitle: "Turkey Vehicle Tax-on-Tax Formula",
      formulaExpression: "Showroom Price = Base Matrah × (1 + OTV%) × (1 + 20% VAT)",
      methodologyPoints: [
        "Electric vehicles (EV) qualify for 10% OTV when the base matrah and motor power stay within official thresholds, stepping up to 40%-60% above.",
        "Standard 1600 cc or smaller combustion vehicles typically face 80% OTV plus 20% VAT on top of the OTV-inclusive subtotal (116% combined tax multiplier).",
        "Reverse mode lets you enter any dealer sticker price to uncover the exact tax-free base value and tax-on-tax VAT component.",
      ],
      workedExampleTitle: "Worked Example: 1,250,000 TRY Base Matrah EV (10% OTV)",
      workedExampleSteps: [
        "OTV (10%): 1,250,000 × 0.10 = 125,000 TRY.",
        "VAT (20% on 1,375,000 TRY): 275,000 TRY (includes 25,000 TRY VAT charged on OTV).",
        "Showroom Price: 1,650,000 TRY (24.2% of the total price is taxes).",
      ],
      workedExampleSummary:
        "An EV at the 10% OTV tier carries 400,000 TRY in total taxes on a 1.25M TRY base, versus 1,450,000 TRY in taxes for an 80% OTV combustion car.",
      faqs: [
        {
          question: "Why is Turkish car VAT higher than 20% of the base price?",
          answer:
            "Because Turkey calculates 20% VAT on the sum of Base Matrah + OTV, meaning buyers also pay 20% VAT on the OTV itself.",
        },
        {
          question: "What changed for used-car sales in Official Gazette 33471?",
          answer:
            "As of Dec 25, 2026 (Gazette 33471), the 6,000 km resale restriction was repealed and the holding period dropped from 6 months to 4 months.",
        },
      ],
    },
    tr: {
      slug: "otv-ve-arac-vergi-hesaplama",
      name: "Araç ÖTV, KDV & Vergisiz Matrah Hesaplama (2027)",
      shortName: "Araç ÖTV & KDV",
      seoTitle: "2027 Araç ÖTV ve KDV Hesaplama (Elektrikli) | FinValio",
      seoDescription:
        "Elektrikli (%10-%40) ve içten yanmalı (%80-%220) araçlarda ÖTV, %20 KDV ve vergisiz matrah hesaplama. Anahtar teslimden geri hesaplama dahil.",
      tagline: "Elektrikli (%10-40) ve benzinli (%80-220) ÖTV + %20 KDV analizi",
      badge: "2027 Araç Vergisi",
      intro:
        "Sıfır elektrikli ve içten yanmalı araçlarda vergisiz matrahtan anahtar teslim fiyata veya satış fiyatından vergisiz matraha anında ÖTV ve %20 KDV hesaplayın.",
      formulaTitle: "Araç ÖTV + KDV (Verginin Vergisi) Formülü",
      formulaExpression: "Anahtar Teslim = Vergisiz Matrah × (1 + ÖTV Oranı) × 1,20",
      methodologyPoints: [
        "Elektrikli araçlarda motor gücü ve matrah sınırına göre %10, %40, %50 veya %60 ÖTV uygulanır.",
        "1600 cc altı içten yanmalı otomobillerin çoğunda %80 ÖTV + %20 KDV ile toplam vergi çarpanı %116'ya ulaşır.",
        "Ters hesaplama modu ile bayideki anahtar teslim fiyattan aracın gerçek vergisiz matrahını ve ÖTV'nin KDV'sini görebilirsiniz.",
      ],
      workedExampleTitle: "Örnek Hesap: 1.250.000 TL Matrahlı Elektrikli Araç (%10 ÖTV)",
      workedExampleSteps: [
        "ÖTV (%10): 1.250.000 × 0,10 = 125.000 TL.",
        "KDV (%20, 1.375.000 TL üzerinden): 275.000 TL (25.000 TL'si ÖTV'nin KDV'si).",
        "Anahtar Teslim Fiyat: 1.650.000 TL (fiyatın %24,2'si vergi).",
      ],
      workedExampleSummary:
        "Aynı 1.250.000 TL matrah %80 ÖTV diliminde olsaydı anahtar teslim fiyat 2.700.000 TL'ye çıkardı.",
      faqs: [
        {
          question: "Araçta KDV neden ÖTV eklendikten sonra hesaplanır?",
          answer:
            "KDV Kanunu gereği ÖTV tutarı KDV matrahına dahil edilir; dolayısıyla %20 KDV hem araç matrahından hem de ÖTV tutarından alınır.",
        },
        {
          question: "2. el araçta 6 ay 6 bin km kuralı 2027'de değişti mi?",
          answer:
            "Evet. 25 Aralık 2026 Resmî Gazete (33471) kararıyla 6 bin km şartı kaldırıldı ve bekleme süresi 6 aydan 4 aya indirildi.",
        },
      ],
    },
  },
  {
    id: "card-minimum-interest",
    category: "credit",
    icon: "credit-card",
    rpmTier: "high",
    relatedIds: ["debt-restructuring", "debt", "loan"],
    en: {
      slug: "credit-card-minimum-payment-interest-calculator",
      name: "Credit Card Minimum Payment & Interest Calculator",
      shortName: "Card Minimum & Interest",
      seoTitle: "Credit Card Minimum Payment & Interest 2027 | FinValio",
      seoDescription:
        "Calculate Turkey credit card 20%/30%/40% minimum payment, contractual & default interest, 15% KKDF + 15% BSMV taxes, and 3-month snowball cost.",
      tagline: "20%/30%/40% minimum payment, KKDF/BSMV tax burden & 3-month snowball",
      badge: "2027 BDDK & CBRT",
      intro:
        "See how much paying only the minimum on your credit card statement truly costs once Turkey's 15% KKDF and 15% BSMV taxes are added to monthly contractual and default interest.",
      formulaTitle: "Effective Monthly Card Interest Formula",
      formulaExpression: "Total Cost = Remaining Balance × Monthly Rate × (1 + 15% KKDF + 15% BSMV)",
      methodologyPoints: [
        "Under official BDDK 3-tier rules, cards up to 100,000 TRY limit have a 20% minimum payment, 100,001–200,000 TRY have 30%, and over 200,000 TRY require 40%.",
        "Effective Jan 1, 2027, CBRT statement-balance caps are 3.08% (≤40,000 TRY), 3.58% (40,001–200,000 TRY), and 4.08% (>200,000 TRY), plus +0.30% on unpaid minimum shortfalls.",
        "Adding 15% KKDF and 15% BSMV raises a 3.58% monthly contractual rate to an effective 4.654% monthly cost.",
      ],
      workedExampleTitle: "Worked Example: 60,000 TRY Statement (150,000 TRY Limit)",
      workedExampleSteps: [
        "Minimum payment (30% for 100K–200K limit): 18,000 TRY. Remaining balance: 42,000 TRY.",
        "Base monthly interest at Jan 2027 40K–200K CBRT tier (3.58%): 1,503.60 TRY.",
        "15% KKDF (225.54 TRY) + 15% BSMV (225.54 TRY) → Total next-month cost: 1,954.68 TRY.",
      ],
      workedExampleSummary:
        "Paying only the 30% minimum on 60,000 TRY adds 1,954.68 TRY in pure interest and tax in a single month.",
      faqs: [
        {
          question: "What is the minimum payment ratio in Turkey in 2027?",
          answer:
            "Under BDDK 3-tier rules: limits up to 100,000 TRY require 20%, 100,001–200,000 TRY require 30%, and limits over 200,000 TRY require 40%.",
        },
        {
          question: "How much tax is added to Turkish credit card interest?",
          answer:
            "15% KKDF and 15% BSMV (30% combined) are charged on top of the base interest amount.",
        },
      ],
    },
    tr: {
      slug: "kredi-karti-asgari-odeme-ve-faiz-hesaplama",
      name: "Kredi Kartı Asgari Ödeme & Gecikme Faizi Hesaplama",
      shortName: "Kart Asgari & Faiz",
      seoTitle: "Kredi Kartı Asgari Ödeme & Faiz Hesaplama | FinValio",
      seoDescription:
        "2027 BDDK %20/%30/%40 asgari ödeme tutarı, akdi ve gecikme faizi, %15 KKDF + %15 BSMV vergi yükü ve 3 aylık asgari ödeme faiz maliyetini hesaplayın.",
      tagline: "%20/%30/%40 asgari ödeme, KKDF/BSMV vergisi ve 3 aylık faiz tuzağı",
      badge: "2027 BDDK & TCMB",
      intro:
        "Kredi kartı ekstrenizin yalnızca asgarisini ödediğinizde gelecek ay yansıyacak akdi faiz, gecikme faizi, %15 KKDF ve %15 BSMV toplam maliyetini saniyeler içinde hesaplayın.",
      formulaTitle: "Efektif Kart Faizi & Vergi Formülü",
      formulaExpression: "Aylık Maliyet = Kalan Borç × Aylık Faiz × (1 + %15 KKDF + %15 BSMV)",
      methodologyPoints: [
        "BDDK'nın 3 kademeli kuralına göre limiti 100.000 TL ve altı kartlarda asgari ödeme %20, 100.001–200.000 TL arasında %30, 200.000 TL üstü kartlarda %40'tır.",
        "1 Ocak 2027 itibarıyla TCMB ekstre borcu dilimlerinde azami akdi faiz 40.000 TL altında %3,08, 40.001–200.000 TL arasında %3,58, 200.000 TL üzerinde %4,08'dir.",
        "Faiz tutarına ek %15 KKDF ve %15 BSMV eklendiği için %3,58 akdi faizin efektif aylık maliyeti %4,654 olur.",
      ],
      workedExampleTitle: "Örnek Hesap: 60.000 TL Ekstre (150.000 TL Kart Limiti)",
      workedExampleSteps: [
        "Asgari ödeme (100–200 bin TL limit kademesi, %30): 18.000 TL ödenir, 42.000 TL gelecek aya devreder.",
        "2027 TCMB 40–200 bin TL ekstre dilimi (%3,58 akdi faiz): 1.503,60 TL.",
        "%15 KKDF (225,54 TL) + %15 BSMV (225,54 TL) ile 1 aylık toplam faiz+vergi: 1.954,68 TL.",
      ],
      workedExampleSummary:
        "60.000 TL ekstrenin sadece %30 asgarisini ödemek tek ayda 1.954,68 TL ek maliyet yaratır.",
      faqs: [
        {
          question: "Kredi kartı asgari ödeme oranı kaçtır?",
          answer:
            "BDDK'nın 3 kademeli düzenlemesine göre kart limiti 100.000 TL ve altındaysa %20, 100.001–200.000 TL arasındaysa %30, 200.000 TL üzerindeyse %40 asgari ödeme uygulanır.",
        },
        {
          question: "Kredi kartı faizinden ne kadar vergi kesilir?",
          answer:
            "Hesaplanan faiz tutarının üzerine %15 KKDF ve %15 BSMV olmak üzere toplam %30 oranında yasal vergi eklenir.",
        },
      ],
    },
  },
  {
    id: "retirement-age",
    category: "investing",
    icon: "calendar-clock",
    rpmTier: "high",
    relatedIds: ["unemployment-sgk", "retirement-match", "severance"],
    en: {
      slug: "turkey-retirement-age-eyt-calculator",
      name: "Turkey Retirement Age & EYT Days Calculator (2027)",
      shortName: "Retirement Age & EYT",
      seoTitle: "Turkey Retirement Age & EYT Calculator 2027 | FinValio",
      seoDescription:
        "Calculate your SGK 4A retirement age, EYT eligibility, remaining paid days, and 2027 military/maternity borrowing cost in seconds.",
      tagline: "EYT (pre-1999), 1999-2008 & post-2008 SGK days + 2027 borrowing cost",
      badge: "2027 SGK & EYT",
      intro:
        "Estimate your Turkish SGK retirement year, EYT age-waiver status, remaining premium days, and 2027 minimum borrowing cost for maternity or military service.",
      formulaTitle: "SGK 4A Retirement & 2027 Borrowing Rules",
      formulaExpression: "Wait Years = max(ceil(Missing Days ÷ Annual Days), Required Age − Current Age)",
      methodologyPoints: [
        "Pre-Sep 8, 1999 entries (EYT) have no minimum age requirement once statutory premium days are completed.",
        "Sep 9, 1999 – Apr 30, 2008 entries require 7,000 paid days and age 58 (female) / 60 (male); post-May 2008 entries require 7,200 days.",
        "2027 minimum daily borrowing costs are 458.30 TRY (maternity) and 644.49 TRY (military) based on the 42,966 TRY gross minimum wage.",
      ],
      workedExampleTitle: "Worked Example: Born 1988, Post-2008 Entry, 3,800 Paid Days",
      workedExampleSteps: [
        "Required paid days: 7,200 → Missing days: 3,400 (~9.5 years at 360 days/yr).",
        "Current age (2027): 39; minimum age requirement for male: 60 (21 years remaining).",
        "Estimated retirement year: 2048 at age 60.",
      ],
      workedExampleSummary:
        "Both minimum age and required premium days must be satisfied for post-1999 SGK entries.",
      faqs: [
        {
          question: "Who qualifies for EYT (no age requirement) in Turkey?",
          answer:
            "Workers whose first long-term SGK insurance entry occurred on or before September 8, 1999 qualify for EYT without an age barrier.",
        },
        {
          question: "How much does buying missing SGK days cost in 2027?",
          answer:
            "In 2027, minimum daily maternity borrowing is 458.30 TRY/day and military borrowing is 644.49 TRY/day.",
        },
      ],
    },
    tr: {
      slug: "emeklilik-yasi-ve-prim-gunu-hesaplama",
      name: "Emeklilik Yaşı, EYT & Prim Günü Hesaplama (2027)",
      shortName: "Emeklilik Yaşı & EYT",
      seoTitle: "2027 Emeklilik Yaşı, EYT & Prim Günü Hesaplama | FinValio",
      seoDescription:
        "İlk SGK giriş tarihinize göre EYT durumu, emeklilik yaşı, eksik prim günü ve 2027 doğum/askerlik borçlanma maliyetini hesaplayın.",
      tagline: "EYT (1999 öncesi), 7.000/7.200 prim günü ve 2027 borçlanma maliyeti",
      badge: "2027 SGK & EYT",
      intro:
        "Doğum yılınız, cinsiyetiniz, ilk SGK giriş döneminiz ve mevcut prim gününüze göre tahmini emeklilik yılınızı, eksik prim gününüzü ve 2027 borçlanma tutarınızı hesaplayın.",
      formulaTitle: "SGK 4A Emeklilik & 2027 Borçlanma Formülü",
      formulaExpression: "Kalan Yıl = max(Eksik Gün ÷ Yıllık Prim Günü, Yaş Şartı − Mevcut Yaş)",
      methodologyPoints: [
        "08.09.1999 ve öncesi ilk sigorta girişi olanlar EYT kapsamında yaş şartına takılmadan prim gününü doldurunca emekli olur.",
        "09.09.1999 – 30.04.2008 arası girişlerde 7.000 gün (kadın 58, erkek 60 yaş); 01.05.2008 sonrasında 7.200 gün şartı aranır.",
        "2027 brüt 42.966 TL asgari ücrete göre en düşük günlük doğum borçlanması 458,30 TL, askerlik borçlanması 644,49 TL'dir.",
      ],
      workedExampleTitle: "Örnek Hesap: 1988 Doğumlu, 2008 Sonrası Giriş, 3.800 Prim Günü",
      workedExampleSteps: [
        "Gerekli prim günü: 7.200 gün → Eksik prim: 3.400 gün (yılda 360 günle ~9,5 yıl).",
        "2027 itibarıyla yaş: 39; erkeklerde 60 yaş şartına kalan süre: 21 yıl.",
        "Tahmini emeklilik yılı: 2048 (60 yaşında).",
      ],
      workedExampleSummary:
        "1999 sonrası SGK girişlerinde hem prim gününün hem de yaş şartının birlikte tamamlanması gerekir.",
      faqs: [
        {
          question: "EYT (yaş şartı olmadan emeklilik) kimleri kapsar?",
          answer:
            "İlk uzun vadeli SGK (4A/4B/4C) girişi 8 Eylül 1999 ve öncesinde olan sigortalılar yaş şartı aranmadan yalnızca prim günü ve sigortalılık süresini tamamlayarak emekli olabilir.",
        },
        {
          question: "2027'de eksik prim için askerlik/doğum borçlanması ne kadar?",
          answer:
            "2027 yılında en düşük günlük doğum borçlanması 458,30 TL (720 gün = 329.978 TL), askerlik borçlanması ise 644,49 TL'dir.",
        },
      ],
    },
  },
];

export function getCalculatorById(id: CalculatorId): CalculatorDefinition {
  const found = CALCULATORS.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown calculator id: ${id}`);
  return found;
}

export function getCalculatorBySlug(locale: Locale, slug: string): CalculatorDefinition | undefined {
  return CALCULATORS.find((c) => c[locale].slug === slug);
}

export function getCalculatorUrl(calc: CalculatorDefinition, locale: Locale): string {
  const base = locale === "tr" ? "/tr/hesaplayicilar" : "/en/calculators";
  return `${base}/${calc[locale].slug}`;
}
