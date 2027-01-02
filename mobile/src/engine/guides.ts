import type { CalculatorId } from "@/engine/calculators/registry";
import type { Locale } from "@/engine/i18n";

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface LocalizedGuide {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  readTimeMin: number;
  categoryLabel: string;
  sections: GuideSection[];
  faqs: GuideFaq[];
}

export interface GuideDefinition {
  id: string;
  publishedAt: string;
  updatedAt: string;
  relatedCalculatorId: CalculatorId;
  en: LocalizedGuide;
  tr: LocalizedGuide;
}

export const GUIDES: GuideDefinition[] = [
  {
    id: "tax-brackets-2026",
    publishedAt: "2026-01-15",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "salary",
    en: {
      slug: "2026-income-tax-brackets-guide",
      title: "2026 Income Tax Brackets & Paycheck Optimization Guide (US & Turkey)",
      seoTitle: "2026 Tax Brackets & Paycheck Guide (US/TR) | FinValio",
      seoDescription:
        "2026 IRS federal brackets, $16,100/$32,200 standard deductions, $184,500 FICA cap, and Turkey progressive payroll rules explained.",
      excerpt:
        "Learn how 2026 inflation-adjusted federal brackets, standard deductions, and pre-tax deductions change your real take-home pay.",
      readTimeMin: 7,
      categoryLabel: "Salary & Tax",
      sections: [
        {
          heading: "Why Marginal Rate Is Never Your Effective Tax Rate",
          paragraphs: [
            "One of the most persistent myths in personal finance is that earning a raise that pushes you into a higher tax bracket can reduce your take-home pay. Under progressive tax systems in both the United States and Turkey, higher percentages apply strictly to the slice of taxable income above each threshold — never to your entire income.",
            "In 2026, a single US filer receives a $16,100 standard deduction before the first dollar is taxed at 10%. Even someone earning $100,000 gross typically pays an effective federal income tax rate near 13%–14%, well below their 22% marginal bracket.",
          ],
        },
        {
          heading: "2026 Official IRS & Turkey Numbers Every Earner Should Know",
          paragraphs: [
            "IRS inflation indexing shifted every bracket upward for 2026, while Turkey updated its five progressive wage brackets and monthly minimum-wage exemption.",
          ],
          bullets: [
            "US Standard Deduction (2026): $16,100 Single | $32,200 Married Filing Jointly | $24,150 Head of Household.",
            "US Social Security Wage Cap (2026): $184,500 (maximum employee contribution $11,439 at 6.2%); Medicare (1.45%) has no cap.",
            "Turkey 2026 Minimum Wage Exemption: 33,030 TRY monthly gross (28,075.50 TRY net) exempts equivalent income and stamp tax for every salaried worker.",
            "Turkey 2026 Wage Brackets: 15% to 190,000 TRY, 20% to 400,000 TRY, 27% to 1,500,000 TRY, 35% to 5,300,000 TRY, and 40% above.",
          ],
        },
        {
          heading: "Four Legal Ways to Keep More of Your Paycheck",
          paragraphs: [
            "First, maximize employer-matched pre-tax 401(k) contributions — every pre-tax dollar comes off your top marginal bracket first. Second, use Section 125 employer health premiums or HSAs, which avoid both federal income tax and FICA payroll tax.",
            "Third, compare job offers on an annual net basis rather than monthly gross, especially in progressive systems like Turkey where mid-year bracket jumps lower Q3–Q4 paychecks. Fourth, review W-4 withholding whenever filing status or side income changes.",
          ],
        },
      ],
      faqs: [
        {
          question: "Can a pay raise ever lower my net take-home pay?",
          answer:
            "No. Progressive brackets only tax the dollars earned above the threshold at the higher rate, so a higher gross salary always produces higher net take-home pay.",
        },
        {
          question: "What is the difference between 2026 and 2027 IRS standard deductions?",
          answer:
            "Single standard deduction increases from $16,100 in 2026 to $16,600 in 2027, while Married Filing Jointly increases from $32,200 to $33,200.",
        },
        {
          question: "Does 401(k) reduce Social Security and Medicare taxes?",
          answer:
            "No. Traditional 401(k) deferrals reduce federal and most state income taxes, but FICA payroll taxes still apply to gross wages before 401(k).",
        },
      ],
    },
    tr: {
      slug: "2026-gelir-vergisi-dilimleri-ve-maas-rehberi",
      title: "2026 Gelir Vergisi Dilimleri ve Brüt-Net Maaş Rehberi",
      seoTitle: "2026 Gelir Vergisi Dilimleri & Maaş Rehberi | FinValio",
      seoDescription:
        "2026 ücret vergi dilimleri (190K–5.3M TL), 33.030 TL asgari ücret istisnası, SGK tavanı ve yıl içi maaş düşüşünü yönetme rehberi.",
      excerpt:
        "2026 resmi vergi dilimleriyle maaşınızın yıl içinde neden değiştiğini, asgari ücret istisnasının bordronuza etkisini ve net-brüt farkını öğrenin.",
      readTimeMin: 7,
      categoryLabel: "Maaş & Vergi",
      sections: [
        {
          heading: "2026 Ücret Gelirleri Vergi Dilimleri Nasıl İşler?",
          paragraphs: [
            "Türkiye'de maaşlı çalışanların gelir vergisi, yıllık kümülatif gelir vergisi matrahı üzerinden artan oranlı olarak hesaplanır. Her ay brüt maaşınızdan %14 SGK işçi payı ve %1 işsizlik sigortası kesildikten sonra kalan tutar, o ayın gelir vergisi matrahını oluşturur ve bir önceki ayların matrahına eklenir.",
            "2026 yılı için ilk dilim 190.000 TL (%15), ikinci dilim 400.000 TL (%20), üçüncü dilim 1.500.000 TL (%27), dördüncü dilim 5.300.000 TL (%35) ve üzeri %40 olarak belirlenmiştir. Üst dilime geçtiğinizde yalnızca sınırı aşan kısım yüksek orandan vergilendirilir.",
          ],
        },
        {
          heading: "Asgari Ücret Vergi İstisnası ve 2026 SGK Tavanı",
          paragraphs: [
            "2026 yılında tüm çalışanların maaşından, aylık 33.030 TL brüt asgari ücrete karşılık gelen gelir vergisi ve damga vergisi istisna olarak düşülür. Böylece maaşınız ne kadar yüksek olursa olsun bordronuzda her ay belirli bir vergi avantajı oluşur.",
          ],
          bullets: [
            "2026 Brüt Asgari Ücret: 33.030,00 TL | Net Asgari Ücret: 28.075,50 TL.",
            "2026 Aylık SGK Prime Esas Kazanç Tavanı: 247.725,00 TL (asgari ücretin 7,5 katı).",
            "Aylık Damga Vergisi Oranı: Binde 7,59 (%0,759) — 250,70 TL'lik kısmı istisnadır.",
            "İşveren SGK Payı: 5 puan hazine teşvikiyle %15,75 + %2 işsizlik = %17,75 (teşviksiz %22,75).",
          ],
        },
        {
          heading: "İş Teklifinde Brüt mü Net mi Anlaşmalısınız? Yaygın Hatalar",
          paragraphs: [
            "Brüt maaş teklifi değerlendirilirken yalnızca Ocak ayı net maaşına bakmak en yaygın hatadır. Örneğin 100.000 TL sabit brüt maaşta Ocak neti yüksek görünürken yılın ikinci yarısında %27 dilimi devreye girdiğinde aylık net belirgin biçimde düşer.",
            "Teklifleri mutlaka 12 aylık toplam net gelir, aylık ortalama net maaş, yol/yemek/özel sağlık sigortası yan hakları ve kıdem tazminatı tavanı etkisiyle birlikte kıyaslayın.",
          ],
        },
      ],
      faqs: [
        {
          question: "2026 yılında hangi maaşta kaçıncı ayda %20 ve %27 dilimine girilir?",
          answer:
            "Aylık 80.000 TL brüt maaşta aylık matrah 68.000 TL olduğu için 3. ayda (Mart) 190.000 TL aşılarak %20 dilimine, 6. ayda (Haziran) 400.000 TL aşılarak %27 dilimine geçilir.",
        },
        {
          question: "Yıl içinde iş değiştirirsem kümülatif vergi matrahım sıfırlanır mı?",
          answer:
            "Farklı bir işverene geçildiğinde yeni işveren bordroda matrahı sıfırdan başlatabilir; ancak aynı yıl birden fazla işverenden belirli sınırın üzerinde ücret geliri elde ederseniz ertesi yıl Mart ayında yıllık gelir vergisi beyannamesi vermeniz gerekebilir.",
        },
        {
          question: "SGK tavanı aşılınca net maaş neden biraz artar?",
          answer:
            "247.725 TL brüt üzerindeki kısım için %15 (SGK+işsizlik) kesilmediğinden prim yükü durur; sadece gelir ve damga vergisi uygulanır.",
        },
      ],
    },
  },
  {
    id: "mortgage-payoff-strategy",
    publishedAt: "2026-02-02",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "loan",
    en: {
      slug: "how-to-pay-off-mortgage-faster",
      title: "How Extra Principal Payments Cut Years Off Your Mortgage",
      seoTitle: "Pay Off Your Mortgage Faster: Extra Payment Math | FinValio",
      seoDescription:
        "Learn why early mortgage payments are mostly interest, when extra principal beats investing, and how small additions save $100K+.",
      excerpt:
        "Why early mortgage payments are mostly interest — and the exact math showing how modest extra payments save tens of thousands.",
      readTimeMin: 6,
      categoryLabel: "Loans & Credit",
      sections: [
        {
          heading: "The Amortization Front-Loading Reality",
          paragraphs: [
            "In year one of a 30-year mortgage at 6.5% APR, nearly 85% of every monthly payment goes strictly to interest, while only 15% reduces your loan balance. That ratio only flips in your favor past year 18.",
            "Because interest is recalculated monthly on your remaining principal, every extra $100 applied directly to principal in year one prevents 29+ years of compounding interest on that slice.",
          ],
        },
        {
          heading: "Pay Off Debt vs. Invest: The After-Tax Breakeven Test",
          paragraphs: [
            "Paying down a 6.5% mortgage delivers a guaranteed, risk-free 6.5% after-tax return (assuming you take the standard deduction). To beat that in a taxable brokerage account, an investment would need roughly 7.6%–8.2% pre-tax return while enduring stock market volatility.",
          ],
          bullets: [
            "Always confirm your lender applies extra payments directly to 'Principal Only' — never 'Paid Ahead.'",
            "Build a 3–6 month emergency fund before locking extra cash into illiquid home equity.",
            "Making 1 extra mortgage payment per year (or biweekly half-payments) typically cuts 4–5 years off a 30-year loan.",
          ],
        },
      ],
      faqs: [
        {
          question: "Is biweekly mortgage payment really better than monthly?",
          answer:
            "Yes — paying half your mortgage every two weeks results in 26 half-payments (13 full monthly payments) per year instead of 12, shaving 4–5 years off a standard 30-year loan.",
        },
        {
          question: "Should I refinance or just make extra principal payments?",
          answer:
            "Refinancing makes sense when rates drop at least 0.75%–1.0% and you plan to stay past the closing-cost breakeven point (usually 24–36 months). Otherwise, extra principal payments avoid closing fees.",
        },
      ],
    },
    tr: {
      slug: "kredi-maliyetini-dusurme-ve-erken-odeme-rehberi",
      title: "Kredi Maliyetini Düşürme: KKDF, BSMV ve Erken Ödeme Matematiği",
      seoTitle: "Kredi Maliyeti, KKDF/BSMV & Erken Ödeme | FinValio",
      seoDescription:
        "İhtiyaç ve konut kredisinde %15 KKDF + %15 BSMV etkisini, efektif yıllık maliyet oranını ve ara ödemeyle faiz tasarrufunu öğrenin.",
      excerpt:
        "Kredi taksitlerinin ilk aylarda neden ağırlıklı faize gittiğini, KKDF/BSMV farkını ve erken anapara ödemesinin gerçek kazancını inceleyin.",
      readTimeMin: 6,
      categoryLabel: "Kredi & Konut",
      sections: [
        {
          heading: "Tabela Faizi ile Gerçek Efektif Maliyet Farkı",
          paragraphs: [
            "Banka reklamlarında gördüğünüz aylık faiz oranı, ihtiyaç ve taşıt kredilerinde ödeyeceğiniz gerçek maliyet değildir. Her ay oluşan faiz tutarı üzerine %15 KKDF ve %15 BSMV eklenir. Yani %3,50 tabela faizi fiilen %4,55 aylık maliyete çıkar.",
            "Bireysel konut kredileri ise KKDF ve BSMV'den muaftır. Bu nedenle aynı faiz oranında bile konut kredisi ihtiyaç kredisinden çok daha düşük toplam geri ödemeye sahiptir.",
          ],
        },
        {
          heading: "Kredinin İlk Yarısında Yapılan Ara Ödemeler Neden Çok Değerlidir?",
          paragraphs: [
            "Eşit taksitli (anüite) ödeme planında ilk taksitlerin büyük bölümü faizden, küçük bölümü anaparadan oluşur. Kredinin son aylarına gelindiğinde faizin büyük kısmı zaten ödenmiş olur.",
            "Elinize toplu nakit geçtiğinde kredinin ilk %40'lık döneminde yapılacak kısmi erken kapama veya vade kısaltma işlemi, toplam faiz yükünde dramatik tasarruf sağlar.",
          ],
          bullets: [
            "Konut kredisinde erken kapama ücreti yasal olarak kalan vadesi 36 ayı aşmayanlarda %1, aşanlarda en fazla %2 ile sınırlıdır.",
            "İhtiyaç kredilerinde erken kapama cezası yoktur; erken kapattığınız gün işlememiş faiz, KKDF ve BSMV'nin tamamı silinir.",
            "Ara ödeme yaparken taksiti düşürmek yerine vadeyi kısaltmak her zaman daha fazla faiz tasarrufu sağlar.",
          ],
        },
      ],
      faqs: [
        {
          question: "İhtiyaç kredisini erken kapatırsam ceza öder miyim?",
          answer:
            "Hayır. Tüketici mevzuatına göre bireysel ihtiyaç kredilerinde erken kapama komisyonu alınmaz; yalnızca kalan anapara ve o güne kadar işlemiş günlük faiz ödenir.",
        },
        {
          question: "Kredi yapılandırma ne zaman mantıklıdır?",
          answer:
            "Piyasa faiz oranları mevcut kredi faizinizin belirgin şekilde altına düştüğünde ve kalan vadenin en az yarısı henüz ödenmemişken yapılandırma ciddi toplam tasarruf sağlar.",
        },
      ],
    },
  },
  {
    id: "compound-real-return",
    publishedAt: "2026-02-18",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "compound",
    en: {
      slug: "compound-interest-and-real-return",
      title: "Nominal vs. Real Compounding: Why Inflation Changes Everything",
      seoTitle: "Nominal vs. Real Compound Interest Guide | FinValio",
      seoDescription:
        "Why nominal returns mislead long-term investors, how the Fisher real-return equation works, and how monthly investing drives wealth.",
      excerpt:
        "A 10% nominal return in 8% inflation is barely treading water. Here is how to model real purchasing power accurately.",
      readTimeMin: 6,
      categoryLabel: "Investing",
      sections: [
        {
          heading: "The Illusion of Nominal Returns",
          paragraphs: [
            "Seeing an account balance double in nominal terms feels rewarding, yet if consumer prices also doubled over the same span, your real wealth did not move an inch. True wealth creation happens exclusively through positive real returns.",
            "Economists use the Fisher equation: Real Return = (1 + Nominal Rate) ÷ (1 + Inflation Rate) − 1. At 9% nominal return and 3% inflation, your real compounding rate is 5.83% — the exact rate at which your future lifestyle expands.",
          ],
        },
        {
          heading: "Consistency Beats Market Timing",
          paragraphs: [
            "Automated monthly contributions eliminate emotional market timing and harness dollar-cost averaging. Starting five years earlier with smaller monthly deposits routinely beats starting late with double the monthly contribution because the final decade produces over half of total lifetime gains.",
          ],
          bullets: [
            "Rule of 72: Divide 72 by your real return % to find how many years it takes to double your real purchasing power.",
            "Keep expense ratios low: a 1% annual fee can consume 20%–25% of a 30-year ending portfolio.",
            "Reinvest all dividends automatically to maintain uninterrupted compounding.",
          ],
        },
      ],
      faqs: [
        {
          question: "How is real return different from subtracting inflation?",
          answer:
            "Simple subtraction (Nominal − Inflation) is a rough approximation that breaks down at higher rates. The exact Fisher formula (1+r)/(1+i)−1 is accurate at any inflation level.",
        },
        {
          question: "What happens if I pause monthly contributions for 3 years?",
          answer:
            "Existing investments keep compounding even if contributions pause, which is why investing early carries far higher leverage than trying to catch up later.",
        },
      ],
    },
    tr: {
      slug: "bilesik-getiri-ve-enflasyon-ustu-reel-kazanc",
      title: "Bileşik Getiri ve Enflasyon Üstü Reel Kazanç Stratejisi",
      seoTitle: "Bileşik Getiri & Enflasyon Üstü Reel Kazanç | FinValio",
      seoDescription:
        "Yüksek enflasyon ortamında nominal getiri yanılsaması, Fisher reel getiri denklemi ve düzenli aylık yatırımla gerçek servet oluşturma.",
      excerpt:
        "Yüksek faiz veya yüksek getiri her zaman zenginleşmek demek değildir. Enflasyondan arındırılmış gerçek bileşik büyümeyi doğru okuyun.",
      readTimeMin: 6,
      categoryLabel: "Yatırım",
      sections: [
        {
          heading: "Nominal Getiri Yanılsamasına Dikkat",
          paragraphs: [
            "Yıllık %40 getiri sağlayan bir yatırım, yıllık enflasyon %45 iken size gerçekte para kaybettirir. Hesabınızdaki rakam büyümüş görünse de satın alabileceğiniz mal ve hizmet miktarı azalır.",
            "Gerçek servet artışını ölçmek için Fisher formülü kullanılır: Reel Getiri = (1 + Nominal Getiri) ÷ (1 + Enflasyon) − 1. Yatırım kararlarınızı her zaman bu reel oran üzerinden değerlendirmelisiniz.",
          ],
        },
        {
          heading: "Zaman Kaldıracı, 72 Kuralı ve Düzenli Birikim",
          paragraphs: [
            "Bileşik getirinin asıl sıçraması ilk 3 yılda değil, 8. ila 20. yıllar arasında gerçekleşir. Gelirinizin sabit bir yüzdesini her ay otomatik olarak reel getiri üreten çeşitlendirilmiş varlıklara (hisse fonu, eurobond, altın, küresel ETF) aktarmak uzun vadede en güvenilir servet inşası yöntemidir.",
          ],
          bullets: [
            "72 Kuralı: 72 sayısını yıllık reel getirinize böldüğünüzde reel alım gücünüzün kaç yılda 2 katına çıkacağını bulursunuz (örn. %6 reel getiri → 12 yıl).",
            "Yüksek yönetim ücretli fonlar uzun vadede bileşik getirinin önemli bir kısmını eritir; fon işletim gider oranlarını mutlaka kıyaslayın.",
          ],
        },
      ],
      faqs: [
        {
          question: "Enflasyon %30 iken %40 getiri yüzde kaç reel kazanç sağlar?",
          answer:
            "Fisher denklemine göre (1,40 / 1,30) − 1 = %7,69 reel getiri sağlar (basit çıkarma olan %10 değildir).",
        },
        {
          question: "Bileşik getiri için en iyi başlangıç tutarı nedir?",
          answer:
            "Önemli olan yüksek başlangıç tutarı değil erken başlamaktır; aylık küçük ama kesintisiz birikimler 15-20 yılda anaparayı katlayan bileşik etki üretir.",
        },
      ],
    },
  },
  {
    id: "severance-rights-2026",
    publishedAt: "2026-07-03",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "severance",
    en: {
      slug: "severance-and-notice-pay-rules-2026",
      title: "2026 Severance & Notice Pay Rules: What to Check Before Signing",
      seoTitle: "2026 Severance Pay & Turkey Cap Rules Guide | FinValio",
      seoDescription:
        "How severance packages are calculated and taxed globally and under Turkey's 73,729.87 TL cap, plus separation checklist.",
      excerpt:
        "Understand base salary vs. dressed gross pay, statutory caps, unused PTO, and tax withholding before accepting a separation package.",
      readTimeMin: 6,
      categoryLabel: "Career & Pay",
      sections: [
        {
          heading: "Key Components of a Fair Severance Package",
          paragraphs: [
            "While US federal law does not mandate severance pay unless covered by a contract or WARN Act notice period, corporate packages typically offer 1 to 2 weeks per year of service plus unused accrued PTO and temporary COBRA health coverage.",
            "In Turkey, statutory severance (Kıdem Tazminatı) is legally protected for qualifying terminations after 1 full year of employment, calculated at 30 days of dressed gross pay per year up to the H2 2026 cap of 73,729.87 TL.",
          ],
        },
        {
          heading: "Checklist Before Signing Any Separation Agreement",
          paragraphs: [
            "Never sign under same-day pressure. Verify the exact calculation of tenure days, recurring allowances, prorated annual bonuses, and supplemental tax withholding treatment.",
          ],
          bullets: [
            "Confirm whether severance is paid as a lump sum or salary continuation (which can affect benefits and tax year timing).",
            "Ask whether unused vacation/PTO days and vested equity are paid out separately.",
            "Remember US supplemental withholding (22% flat federal) is only withholding — your actual tax is settled on your annual return.",
          ],
        },
      ],
      faqs: [
        {
          question: "Can you negotiate a corporate severance package?",
          answer:
            "Yes. Many employers have room to negotiate COBRA subsidies, outplacement services, extended stock option exercise windows, or 1–2 extra weeks of severance.",
        },
        {
          question: "Does receiving severance stop unemployment benefits?",
          answer:
            "Rules vary by US state: lump-sum severance often allows immediate eligibility in many states, whereas salary continuation may delay eligibility until payments end.",
        },
      ],
    },
    tr: {
      slug: "2026-kidem-ve-ihbar-tazminati-haklari-rehberi",
      title: "2026 Kıdem ve İhbar Tazminatı Hakları: Tavan, Yan Haklar ve Kesintiler",
      seoTitle: "2026 Kıdem & İhbar Tazminatı Hakları Rehberi | FinValio",
      seoDescription:
        "2026 güncel 73.729,87 TL kıdem tazminatı tavanı, giydirilmiş brüt ücret, ihbar süreleri ve işten ayrılırken kontrol listesi.",
      excerpt:
        "Kıdem tazminatı hesabında sık unutulan yol, yemek ve ikramiye hakları ile 2026 yılı 73.729,87 TL tavanının bordroya etkisini öğrenin.",
      readTimeMin: 6,
      categoryLabel: "Çalışma Hayatı",
      sections: [
        {
          heading: "2026 Kıdem Tazminatı Tavanı ve Ocak 2027 Beklentisi",
          paragraphs: [
            "Memur maaş katsayısına endeksli olarak yılda iki kez güncellenen kıdem tazminatı tavanı, 2026 ilk yarısında 64.948,77 TL, 1 Temmuz – 31 Aralık 2026 döneminde ise 73.729,87 TL olarak uygulanmaktadır. Ocak 2027 memur zammıyla birlikte tavanın ~78.900–79.900 TL bandına yükselmesi beklenmektedir.",
            "Kıdem tazminatından yalnızca binde 7,59 (%0,759) oranında damga vergisi kesilir; gelir vergisi ve SGK primi kesilmez.",
          ],
        },
        {
          heading: "Giydirilmiş Brüt Ücret ve İbraname Kontrol Listesi",
          paragraphs: [
            "Pek çok çalışan tazminatını yalnızca çıplak brüt maaş üzerinden kontrol eder. Oysa işverenin düzenli sağladığı yemek kartı, yol/servis yardımı ve yılda 1–4 kez verilen düzenli ikramiyelerin aylık brüt ortalaması da tavan sınırına kadar hesaba katılır.",
          ],
          bullets: [
            "İhbar tazminatında tavan sınırı bulunmaz, ancak gelir vergisi ve damga vergisi kesilir.",
            "Kullanılmayan yıllık izin günleri işten ayrılışta son çıplak brüt ücret üzerinden nakit ödenir.",
            "İbraname imzalamadan önce kıdem, ihbar, fazla mesai ve yıllık izin kalemlerinin ayrı ayrı ve eksiksiz hesaplandığını kontrol edin.",
          ],
        },
      ],
      faqs: [
        {
          question: "Tavan artmadan önce Aralık'ta mı, Ocak 2027'de mi ayrılmak daha avantajlıdır?",
          answer:
            "Brüt maaşınız 73.729,87 TL tavanının üzerindeyse ve ayrılış tarihinizi seçme şansınız varsa, Ocak 2027'deki yeni tavan yürürlüğe girdikten sonra ayrılmak yıl başına ek tazminat kazandırır.",
        },
        {
          question: "Kıdem tazminatı taksitle ödenebilir mi?",
          answer:
            "Kural olarak işten ayrılış tarihinde tek seferde ve nakden ödenmesi gerekir; taksitlendirme yalnızca çalışanın açık rızasıyla mümkündür.",
        },
      ],
    },
  },
  {
    id: "fire-4-percent-guide",
    publishedAt: "2026-03-10",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "fire",
    en: {
      slug: "fire-4-percent-rule-explained",
      title: "The 4% Rule & FIRE Math: How Much Do You Actually Need to Retire?",
      seoTitle: "FIRE Movement & 4% Rule Explained (2026) | FinValio",
      seoDescription:
        "Break down Financial Independence (FIRE), 25x expenses, Coast FIRE, and how to manage sequence-of-returns risk.",
      excerpt:
        "Why your savings rate matters more than your salary — and how to stress-test the 4% safe withdrawal rule against inflation.",
      readTimeMin: 6,
      categoryLabel: "Retirement & FIRE",
      sections: [
        {
          heading: "Savings Rate Is the Master Lever",
          paragraphs: [
            "A household saving 10% of net income needs roughly 45+ years to reach financial independence. Raising that savings rate to 35% cuts the timeline roughly in half — regardless of whether your income is $60,000 or $260,000.",
            "Living comfortably on less simultaneously boosts monthly investments and shrinks the 25× portfolio target you must build.",
          ],
        },
        {
          heading: "Managing Sequence-of-Returns Risk & Coast FIRE",
          paragraphs: [
            "The biggest threat to early retirees isn't average return — it's a sharp bear market in the first 3–5 years of retirement while withdrawing living expenses. Keeping a 1–2 year cash/treasury buffer and using a flexible 3.5%–4% withdrawal rate dramatically improves 40-year portfolio survival.",
          ],
          bullets: [
            "Lean FIRE: Minimalist spending target (typically $35k–$45k/yr → $875k–$1.1M portfolio).",
            "Coast FIRE: Having enough invested early so compounding carries you to age-65 retirement with zero additional savings.",
            "Always model retirement numbers in inflation-adjusted real dollars.",
          ],
        },
      ],
      faqs: [
        {
          question: "Does the 4% rule still work for a 45-year early retirement?",
          answer:
            "The original Trinity Study modeled 30-year horizons. For 40–50 year retirements, many planners use a 3.5% withdrawal rate (~28.6× annual expenses) or flexible guardrails.",
        },
        {
          question: "Should I include Social Security in my FIRE plan?",
          answer:
            "Treating Social Security as a conservative safety margin later in life (age 62–70) reduces sequence risk and lets you lower your required portfolio slightly.",
        },
      ],
    },
    tr: {
      slug: "finansal-ozgurluk-fire-ve-4-yuzde-kurali",
      title: "Finansal Özgürlük (FIRE) ve %4 Kuralı: Erken Emeklilik Rehberi",
      seoTitle: "Finansal Özgürlük (FIRE) & %4 Kuralı Rehberi | FinValio",
      seoDescription:
        "FIRE hareketi nedir? %4 güvenli çekim kuralı, 25 katı hedefi, Coast FIRE eşiği ve Türkiye'den döviz bazlı erken emeklilik planı.",
      excerpt:
        "Tasarruf oranının neden maaş yüksekliğinden daha belirleyici olduğunu ve %4 kuralıyla pasif gelir hedefini adım adım inceleyin.",
      readTimeMin: 6,
      categoryLabel: "Emeklilik & FIRE",
      sections: [
        {
          heading: "Neden Yıllık Giderin 25 Katı?",
          paragraphs: [
            "Finansal özgürlüğün temel formülü şaşırtıcı derecede basittir: Yıllık yaşam giderinizi 0,04'e böldüğünüzde (25 ile çarptığınızda) ulaşmanız gereken ana portföy büyüklüğünü bulursunuz. Örneğin ayda $2.000 ($24.000/yıl) gideri olan bir kişi için hedef portföy $600.000'dır.",
            "Çeşitlendirilmiş hisse ve tahvil portföyünden ilk yıl %4 çekip sonraki yıllarda bu tutarı enflasyon kadar artırdığınızda, tarihsel veriler portföyün 30 yıl boyunca yüksek olasılıkla korunduğunu gösterir.",
          ],
        },
        {
          heading: "Getiri Sırası Riski ve Türkiye'den FIRE Stratejisi",
          paragraphs: [
            "Erken emekliliğin ilk 3–5 yılında yaşanacak sert bir piyasa düşüşü, hisse satarak geçinen portföyleri zorlayabilir. Bu riski azaltmak için 1–2 yıllık yaşam giderini likit nakit/para piyasası fonlarında tampon olarak tutmak ve hedef portföyü USD/EUR bazında takip etmek en sağlıklı yaklaşımdır.",
          ],
          bullets: [
            "Tasarruf oranını %15'ten %35'e çıkarmak emeklilik süresini neredeyse yarıya indirir.",
            "40+ yıllık çok erken emeklilik için %3,5 çekim oranı (yıllık giderin 28,6 katı) daha güvenlidir.",
          ],
        },
      ],
      faqs: [
        {
          question: "FIRE portföyünde hangi varlıklar bulunur?",
          answer:
            "Genellikle düşük maliyetli geniş hisse senedi endeks fonları (%70–%80) ile devlet tahvili / eurobond / nakit tamponu (%20–%30) dengelenir.",
        },
        {
          question: "Coast FIRE noktasına ulaşınca işi bırakabilir miyim?",
          answer:
            "Coast FIRE'da tam emeklilik değil, sadece mevcut yaşam giderlerinizi karşılayacak daha esnek/yarı zamanlı çalışmaya geçip birikiminizin kendi kendine büyümesini beklersiniz.",
        },
      ],
    },
  },
  {
    id: "rent-vs-buy-framework",
    publishedAt: "2026-04-05",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "rent-buy",
    en: {
      slug: "rent-vs-buy-financial-framework",
      title: "Rent vs. Buy in 2026: The 5% Rule and Hidden Ownership Costs",
      seoTitle: "Rent vs. Buy 2026: The 5% Rule Explained | FinValio",
      seoDescription:
        "Don't just compare rent to a mortgage payment. Learn the 5% rule, unrecoverable ownership costs, and 10-year net worth math.",
      excerpt:
        "Comparing monthly rent only to a mortgage payment ignores property tax, maintenance, closing fees, and down-payment opportunity cost.",
      readTimeMin: 6,
      categoryLabel: "Real Estate",
      sections: [
        {
          heading: "Unrecoverable Costs on Both Sides",
          paragraphs: [
            "Rent is an unrecoverable cost — you pay for shelter and build no equity. Yet homeownership carries its own unrecoverable costs: mortgage interest, property taxes, homeowners insurance, maintenance (~1% of home value/year), and the lost investment return on your down payment.",
            "The 5% Rule estimates unrecoverable annual ownership cost at ~5% of home value (1% property tax + 1% maintenance + 3% cost of capital). Multiply home price by 5% and divide by 12 to find the rough breakeven monthly rent.",
          ],
        },
        {
          heading: "When Buying Clearly Wins",
          paragraphs: [
            "Homeownership shines when you plan to stay at least 7–10 years, lock in a manageable fixed mortgage rate, buy in a market with a price-to-rent ratio under 18, and value capping your core housing payment against decades of rent inflation.",
          ],
          bullets: [
            "Always factor in 3%–6% selling & closing friction when evaluating short holding horizons.",
            "Renting only wins financially if you actually invest the down payment and monthly savings.",
          ],
        },
      ],
      faqs: [
        {
          question: "How long do I need to own a home to break even?",
          answer:
            "Due to upfront closing costs and eventual agent fees when selling, most buyers need 5 to 8 years for home equity to beat renting and investing.",
        },
        {
          question: "What is a good price-to-rent ratio for buyers?",
          answer:
            "A price-to-rent ratio (home price ÷ annual rent) of 15 or lower strongly favors buying; 21+ typically favors renting.",
        },
      ],
    },
    tr: {
      slug: "ev-almak-mi-kiralamak-mi-finansal-analiz",
      title: "2026'da Ev Almak mı Kiralamak mı? Kira Çarpanı ve TÜFE Analizi",
      seoTitle: "Ev Almak mı Kiralamak mı 2026? Kira Çarpanı | FinValio",
      seoDescription:
        "Aralık 2026 %31,13 TÜFE kira artışı, kira çarpanı, peşinatın fırsat maliyeti ve 10 yıllık net servet kıyaslaması.",
      excerpt:
        "Sadece aylık kira ile kredi taksitini kıyaslamak yanıltıcıdır. Peşinatın bileşik getirisi ve konut değer artışıyla gerçek hesabı yapın.",
      readTimeMin: 6,
      categoryLabel: "Konut & Kira",
      sections: [
        {
          heading: "Geri Dönmeyen Maliyetler, TÜFE Kira Sınırı ve Fırsat Maliyeti",
          paragraphs: [
            "Kirada otururken ödenen kira geri dönmeyen bir giderdir; ancak ev satın alırken de kredi faizi, %4 tapu harcı, bakım/aidat ve peşinat olarak bağlanan sermayenin alternatif yatırım getirisi (fırsat maliyeti) vardır. Aralık 2026 itibarıyla 12 aylık TÜFE yasal kira artış tavanı %31,13 olarak uygulanmaktadır.",
            "Gerçek kıyaslama aylık ödemeleri değil 10 yıl sonundaki toplam net serveti karşılaştırmaktır: Ev sahibinin (Ev Değeri − Kalan Kredi − Satış Masrafı) rakamı ile kiracının (Yatırımda Büyüyen Peşinat + Aylık Nakit Farkı) portföyü kıyaslanmalıdır.",
          ],
        },
        {
          heading: "Kira Çarpanı ve Vade Kriteri",
          paragraphs: [
            "Aynı evde en az 7–10 yıl oturmayı planlıyorsanız, kira çarpanı 180 ayın (15 yıl) altındaysa ve geliriniz kredi taksitini zorlanmadan karşılıyorsa konut sahipliği uzun vadede enflasyona karşı güçlü bir koruma sağlar.",
          ],
          bullets: [
            "150–180 ay altı kira çarpanı satın alma lehine güçlü sinyaldir.",
            "Yüksek mevduat faizi dönemlerinde peşinatın alternatif getirisi mutlaka hesaba katılmalıdır.",
          ],
        },
      ],
      faqs: [
        {
          question: "Aralık 2026 yasal kira artış oranı yüzde kaçtır?",
          answer:
            "TÜİK 12 aylık TÜFE ortalamasına göre Aralık 2026 konut ve işyeri kira artış tavanı %31,13'tür.",
        },
        {
          question: "Kira çarpanı nasıl hesaplanır?",
          answer:
            "Konutun satış fiyatını aylık kira bedeline bölerek ay cinsinden kira çarpanını (veya yıllık kiraya bölerek yıl cinsinden amortisman süresini) bulabilirsiniz.",
        },
      ],
    },
  },
  {
    id: "january-2027-updates",
    publishedAt: "2026-11-29",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "raises-2027",
    en: {
      slug: "2027-irs-tax-brackets-and-social-security-cola-guide",
      title: "2027 IRS Tax Brackets, Standard Deduction & +3.6% Social Security COLA",
      seoTitle: "2027 IRS Tax Brackets & 3.6% SSA COLA Guide | FinValio",
      seoDescription:
        "Official 2027 IRS federal brackets, $16,600/$33,200 standard deductions, $192,300 SS wage base, and +3.6% COLA starting Jan 2027.",
      excerpt:
        "Everything changing in January 2027 for US taxpayers and retirees — widened tax brackets, higher deductions, and the official +3.6% COLA raise.",
      readTimeMin: 6,
      categoryLabel: "2027 Tax Updates",
      sections: [
        {
          heading: "2027 IRS Inflation Adjustments Save Workers Money Automatically",
          paragraphs: [
            "For tax year 2027, the IRS raised the standard deduction to $16,600 for Single filers (+$500), $33,200 for Married Filing Jointly (+$1,000), and $24,925 for Heads of Household. Every marginal bracket threshold from 10% through 37% also shifted upward to prevent bracket creep.",
            "High earners should note that the Social Security payroll tax cap (6.2%) increases from $184,500 in 2026 to $192,300 in 2027.",
          ],
        },
        {
          heading: "Official +3.6% Social Security COLA Takes Effect January 2027",
          paragraphs: [
            "Roughly 72 million Americans will receive a 3.6% Cost-of-Living Adjustment (COLA) in 2027 — raising the average retired worker's monthly benefit by around $75/month to approximately $2,170/month.",
          ],
          bullets: [
            "2027 Single 12% bracket tops out at $52,025 (up from $50,400 in 2026).",
            "2027 Married Joint 22% bracket tops out at $218,250 (up from $211,400).",
            "Use our 2027 Pay Raise & COLA Calculator above to compare exact 2026 vs. 2027 net pay.",
          ],
        },
      ],
      faqs: [
        {
          question: "When does the 3.6% 2027 Social Security COLA begin?",
          answer:
            "The 3.6% increase applies to Social Security benefits payable in January 2027 (and December 31, 2026 for SSI recipients).",
        },
        {
          question: "How much extra Social Security tax will high earners pay in 2027?",
          answer:
            "Because the wage base rose by $7,800 (from $184,500 to $192,300), earners at or above $192,300 pay $483.60 more in employee Social Security tax in 2027.",
        },
      ],
    },
    tr: {
      slug: "2027-ocak-zamlari-yeniden-degerleme-ve-asgari-ucret-rehberi",
      title: "Ocak 2027 Rehberi: %27,83 YDO, Memur-Emekli Zammı ve 2027 Asgari Ücret",
      seoTitle: "Ocak 2027 Zam, Asgari Ücret & %27,83 YDO | FinValio",
      seoDescription:
        "Resmî Gazete %27,83 2027 YDO (IMEI 69.358 TL, pasaport 17.142 TL), 5 aylık %7,45 memur zammı ve 2027 asgari ücret takvimi.",
      excerpt:
        "1 Ocak 2027 itibarıyla değişecek tüm resmi rakamlar: %27,83 YDO harçları, 5 aylık kesinleşen memur/emekli farkı, yeni kıdem tavanı ve asgari ücret takvimi.",
      readTimeMin: 6,
      categoryLabel: "Ocak 2027 Özel",
      sections: [
        {
          heading: "Resmî Gazete ile Kesinleşti: 2027 Yeniden Değerleme Oranı %27,83",
          paragraphs: [
            "24 Kasım 2026 tarihli Resmî Gazete'de yayımlanan tebliğ ile 2027 yılı Yeniden Değerleme Oranı %27,83 olarak kesinleşti. Cumhurbaşkanı indirim veya artış yetkisini kullanmazsa 1 Ocak 2027'den itibaren tüm vergi ve harçlar bu oranda artacak.",
          ],
          bullets: [
            "IMEI Kayıt Ücreti: 54.258 TL → ~69.358 TL",
            "10 Yıllık Pasaport Harcı: ~17.142 TL (1 Yıllık: ~5.245 TL, 3 Yıllık: ~12.164 TL)",
            "B Sınıfı Ehliyet Harcı: ~8.634 TL | Yurt Dışı Çıkış Harcı: 1.250 TL → ~1.598 TL",
            "Kira Geliri İstisnası: ~74.141 TL | MTV: 2026 tutarı üzerine %27,83 baz artış.",
          ],
        },
        {
          heading: "Ocak 2027 Memur, Emekli Zammı ve Kıdem Tazminatı Tavanı Takvimi",
          paragraphs: [
            "Temmuz–Kasım 2026 dönemi 5 aylık TÜİK verileriyle (%9,49 kümülatif TÜFE) memur ve memur emeklileri için %2,33 enflasyon farkı + %5 toplu sözleşme zammıyla toplam %7,45 artış şimdiden kesinleşti. 4 Ocak 2027'de Aralık enflasyonu açıklandığında 6 aylık kesin zam oranı ve 2027 kıdem tazminatı tavanı netleşecek.",
            "Asgari Ücret Tespit Komisyonu ise 9 Aralık 2026'da başlayacak toplantılar sonucunda 2026'da 28.075,50 TL net (33.030 TL brüt) olan asgari ücretin 2027 tutarını 31 Aralık'a kadar duyuracak.",
          ],
        },
      ],
      faqs: [
        {
          question: "2027 pasaport veya IMEI harcını yılbaşından önce ödemek avantajlı mı?",
          answer:
            "Evet. Harç tutarı başvuru/ödeme yılının tarifesinden alındığı için 31 Aralık 2026'ya kadar yapılan işlemlerde 2026 tarifesi geçerli olur ve %27,83 artıştan etkilenmezsiniz.",
        },
        {
          question: "Aralık 2026 enflasyonu ne zaman açıklanacak?",
          answer:
            "TÜİK Kasım 2026 enflasyonu 3 Aralık 2026'da açıklandı (%1,11 aylık, %31,13 kira tavanı); kesin 6 aylık zamları belirleyecek Aralık 2026 verisi 4 Ocak 2027 saat 10:00'da açıklanacaktır.",
        },
      ],
    },
  },
  // --- 5 NEW GUIDES COVERING EVERY REMAINING CALCULATOR (12/12 COVERAGE!) ---
  {
    id: "deposit-stopaj-guide",
    publishedAt: "2026-11-29",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "deposit",
    en: {
      slug: "hysa-cd-and-term-deposit-tax-guide",
      title: "High-Yield Savings (HYSA), CDs & Term Deposit After-Tax Yield Guide",
      seoTitle: "HYSA, CD & Term Deposit After-Tax Yield Guide | FinValio",
      seoDescription:
        "How withholding taxes erode advertised CD and savings rates, CD laddering tactics, and ACT/365 rollover compounding explained.",
      excerpt:
        "Headline APY is only half the story. Learn how taxes, rollover frequency, and CD laddering determine your true after-tax cash yield.",
      readTimeMin: 6,
      categoryLabel: "Savings & Yield",
      sections: [
        {
          heading: "Gross Rate vs. Effective After-Tax APY",
          paragraphs: [
            "Whether you hold a US High-Yield Savings Account (HYSA), a 6-month CD, or a 32-day Turkish TL deposit, interest income is taxed at ordinary or withholding rates. A 5.0% gross CD taxed at a 24% marginal bracket delivers an actual net yield of just 3.80%.",
            "Comparing cash yields after tax against expected inflation tells you whether your emergency fund is preserving purchasing power or quietly losing value.",
          ],
        },
        {
          heading: "CD Laddering vs. Short-Term Rollovers",
          paragraphs: [
            "Short 32-day rollovers maximize compounding when interest rates stay flat or rise. When central banks are expected to cut rates over the next 6–12 months, splitting capital across 3-month, 6-month, and 12-month maturities (a CD ladder) locks in higher rates while keeping periodic liquidity.",
          ],
          bullets: [
            "Always verify day-count basis (ACT/365 vs. ACT/360) and early-withdrawal penalty clauses.",
            "In high-tax US states (CA/NY), Treasury Bills (T-Bills) are exempt from state and local income tax — often beating bank CDs after tax.",
          ],
        },
      ],
      faqs: [
        {
          question: "Are CD earnings taxed every year or only at maturity?",
          answer:
            "For CDs lasting longer than one year, IRS rules generally tax accrued interest annually on Form 1099-INT even if you don't withdraw it until maturity.",
        },
        {
          question: "How much cash should stay in high-yield deposits?",
          answer:
            "Most financial planners recommend keeping 3 to 6 months of essential living expenses in liquid HYSA or short-term deposits before investing excess cash for long-term growth.",
        },
      ],
    },
    tr: {
      slug: "2026-mevduat-faizi-stopaj-ve-vade-yenileme-rehberi",
      title: "2026 Mevduat Faizi, Stopaj Oranları ve Bileşik Vade Yenileme Rehberi",
      seoTitle: "2026 Mevduat Faizi, Stopaj & Vade Rehberi | FinValio",
      seoDescription:
        "32 gün, 92 gün ve 181 gün TL mevduatta stopaj kesintisi, bileşik vade yenileme avantajı ve faiz indirimi dönemlerinde vade seçimi.",
      excerpt:
        "Bankaların açıkladığı brüt faiz yerine elinize geçecek net kazancı nasıl hesaplarsınız? 32 gün vs. uzun vade ve stopaj stratejileri.",
      readTimeMin: 6,
      categoryLabel: "Mevduat & Birikim",
      sections: [
        {
          heading: "32 Günlük Bileşik Yenileme mi, 181 Gün Sabit Oran mı?",
          paragraphs: [
            "TL mevduatta faiz oranları sabit kalıyorsa 32 günlük vade her ay net faizi anaparaya eklediği için bileşik getiriyle yıllık efektif kazancı birkaç puan yukarı taşır. Ancak TCMB'nin faiz indirim döngüsünde olduğu dönemlerde 32 günlük yenileme oranları her ay düşebilir.",
            "Bu nedenle faiz indirimi bekleniyorsa 92 veya 181 günlük daha uzun vadelerle mevcut yüksek faizi sabitlemek — ya da parayı farklı vadelere bölmek (vade merdiveni) — çok daha güvenli sonuç verir.",
          ],
        },
        {
          heading: "Stopaj Kesintisi ve Para Piyasası Fonları (PPF) Kıyaslaması",
          paragraphs: [
            "Vadeli mevduatta brüt faiz üzerinden vadeye göre değişen oranlarda stopaj kesilir ve banka tarafından doğrudan vergi dairesine ödenir. Günlük nakit esnekliği arayan yatırımcılar ise Para Piyasası Fonları (PPF) ile vade bozma riski olmadan günlük bileşik getiri elde edebilir.",
          ],
          bullets: [
            "365 gün formülü: Brüt Faiz = Anapara × Faiz × (Gün / 365).",
            "Vade bitiş gününün hafta sonuna gelmemesi için 32 yerine 33–34 gün seçmek boşta gün kaybını önler.",
            "Mevduat net getirinizi her zaman yıllık enflasyonla karşılaştırıp reel kazancınızı ölçün.",
          ],
        },
      ],
      faqs: [
        {
          question: "Mevduat faizinde vade bozulursa ne olur?",
          answer:
            "Vade dolmadan parayı çekerseniz bankalar genellikle o dönem için vadesiz (sıfır veya çok düşük) faiz uygular ve beklenen faiz kazancı silinir.",
        },
        {
          question: "Mevduat gelirini ayrıca gelir vergisi beyannamesinde bildirmem gerekir mi?",
          answer:
            "Hayır. Türkiye'de banka mevduat faizleri kaynakta stopaj yoluyla nihai olarak vergilendirilir; bireysel yatırımcılar için ayrıca beyanname gerekmez.",
        },
      ],
    },
  },
  {
    id: "debt-payoff-guide",
    publishedAt: "2026-11-29",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "debt",
    en: {
      slug: "debt-avalanche-vs-snowball-payoff-guide",
      title: "Debt Avalanche vs. Snowball: Escaping the Credit Card Minimum Trap",
      seoTitle: "Debt Avalanche vs. Snowball Payoff Guide | FinValio",
      seoDescription:
        "How credit card minimum payments trap borrowers for years, and step-by-step math comparing Debt Avalanche vs. Debt Snowball.",
      excerpt:
        "Learn why paying off a 24% APR card is the highest guaranteed return you can earn — and pick the payoff order you will actually finish.",
      readTimeMin: 6,
      categoryLabel: "Loans & Credit",
      sections: [
        {
          heading: "Why Minimum Credit Card Payments Keep You in Debt for Decades",
          paragraphs: [
            "Credit card issuers typically set minimum monthly payments around 2%–3% of your statement balance. At a 24.99% APR, nearly 2.08% of your balance is consumed by new interest every single month — leaving almost nothing to shrink principal.",
            "Paying just $150–$350 above your minimums and rolling freed payments forward cuts payoff timelines by 50%–70% and eliminates thousands of dollars in compounding interest.",
          ],
        },
        {
          heading: "Avalanche vs. Snowball: Which Should You Choose?",
          paragraphs: [
            "Both methods pay minimums on every account on time, then throw 100% of extra cash at a single target debt. Avalanche targets the highest APR first (lowest total interest cost). Snowball targets the smallest balance first (quickest visible progress).",
          ],
          bullets: [
            "Choose Avalanche if your rates differ widely (e.g., 28% credit card vs. 9% personal loan).",
            "Choose Snowball if you have 4+ small debts and need quick wins to stay motivated.",
            "Consider a 0% APR balance transfer card only if you stop adding new balances and clear it before the promo expires.",
          ],
        },
      ],
      faqs: [
        {
          question: "Does paying off credit cards hurt or help my credit score?",
          answer:
            "Lowering credit utilization below 30% (and ideally under 10%) is one of the fastest ways to boost your credit score. Keep old zero-annual-fee cards open after paying them off.",
        },
        {
          question: "Should I build an emergency fund before paying off credit cards?",
          answer:
            "Keep a starter buffer ($1,000–$2,000) so unexpected repairs don't push you back onto cards, then aggressively attack all high-APR debt before building a full 6-month fund.",
        },
      ],
    },
    tr: {
      slug: "kredi-karti-asgari-odeme-tuzagi-ve-borc-kapatma-rehberi",
      title: "Kredi Kartı Asgari Ödeme Tuzağı ve Borç Kapatma Planı (Çığ vs. Kartopu)",
      seoTitle: "Kredi Kartı & Borç Kapatma Stratejisi 2026 | FinValio",
      seoDescription:
        "Kredi kartı ve KMH borçlarını en az faizle nasıl kapatırsınız? Çığ (Avalanche) ve Kartopu (Snowball) yöntemleri adım adım rehberi.",
      excerpt:
        "Sadece asgari ödeme yapmak borcu neden yıllarca bitirmez? KMH ve kart borçlarını en hızlı sıfırlama stratejilerini öğrenin.",
      readTimeMin: 6,
      categoryLabel: "Kredi & Borç",
      sections: [
        {
          heading: "Kredi Kartı ve KMH Borçları Neden Kartopu Gibi Büyür?",
          paragraphs: [
            "Kredi kartı dönem borcunun yalnızca asgaris (%20–%40) ödendiğinde kalan tutara aylık akdi faiz + %15 KKDF + %15 BSMV işler. KMH (ek hesap) kullanımında ise günlük faiz işlediği için yıllık efektif maliyet çok yüksek seviyelere ulaşır.",
            "Borç kapatma planında ilk kural, yeni taksitli harcamayı durdurmak ve mevcut tüm borçları faiz oranına göre tek bir tabloda listelemektir.",
          ],
        },
        {
          heading: "Çığ (Avalanche) ve Kartopu (Snowball) Yöntemini Uygulama",
          paragraphs: [
            "Çığ yönteminde tüm kartların asgarisi zamanında ödendikten sonra artan bütçenin tamamı en yüksek faizli borca (genellikle KMH veya yüksek faizli kart) yatırılır. O borç sıfırlandığında onun asgari tutarı da sıradaki borca eklenir.",
          ],
          bullets: [
            "Önce KMH (ek hesap) ve en yüksek faizli kredi kartını hedefleyin.",
            "Aylık bütçeniz yetmiyorsa kredi kartı taksitlendirme veya tek çatı altında düşük faizli borç kapatma kredisini toplam geri ödeme üzerinden kıyaslayın.",
          ],
        },
      ],
      faqs: [
        {
          question: "Kredi kartının asgarisini 3 ay üst üste ödemezsem ne olur?",
          answer:
            "Bir takvim yılında 3 kez asgari ödeme yapılmazsa kart nakit çekime, ardından kullanıma kapatılır ve 90 gün gecikme sonunda yasal takip süreci başlayabilir.",
        },
        {
          question: "Borç kapatma kredisi çekmek her zaman mantıklı mı?",
          answer:
            "Yalnızca yeni kredinin vergiler dahil (KKDF+BSMV) toplam faiz yükü mevcut kart faizlerinden düşükse ve kart limitlerini tekrar doldurmayacaksanız mantıklıdır.",
        },
      ],
    },
  },
  {
    id: "ecommerce-profit-guide",
    publishedAt: "2026-11-29",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "ecommerce",
    en: {
      slug: "ecommerce-unit-economics-fba-etsy-shopify-guide",
      title: "E-Commerce Unit Economics: Amazon FBA, Etsy & Shopify Profit Guide",
      seoTitle: "Amazon FBA, Etsy & Shopify Profit Guide | FinValio",
      seoDescription:
        "Calculate real e-commerce net margin after referral fees, FBA shipping, PPC ads, and return costs — plus breakeven ROAS math.",
      excerpt:
        "High sales revenue means nothing if shipping, returns, and PPC eat your margin. Master breakeven ROAS and marketplace unit economics.",
      readTimeMin: 6,
      categoryLabel: "E-Commerce",
      sections: [
        {
          heading: "The Hidden Margin Killers in Online Retail",
          paragraphs: [
            "Many sellers price products using a simple 3× COGS rule of thumb, forgetting marketplace referral fees (6.5%–15%), payment processing (2.9% + $0.30), fulfillment/dimensional weight shipping, PPC ads, and return friction.",
            "In apparel and footwear, a 15%–25% return rate can cut net margin in half once outbound + return labels and damaged unsellable inventory are counted.",
          ],
        },
        {
          heading: "Mastering Breakeven ROAS Before Scaling Ads",
          paragraphs: [
            "Breakeven ROAS equals Sale Price divided by Profit Before Ads. If a $50 product nets $20 before ad spend, your Breakeven ROAS is 2.50× — meaning any campaign generating under $2.50 in revenue per $1 of ad spend actively loses money on every order.",
          ],
          bullets: [
            "Target at least 20%–30% net profit margin after ads to absorb seasonal Q4 CPC spikes.",
            "Raise Average Order Value (AOV) via bundles to dilute fixed shipping and payment fees.",
          ],
        },
      ],
      faqs: [
        {
          question: "What is a healthy ROAS for Shopify or Amazon PPC?",
          answer:
            "It depends entirely on your profit margin before ads. A 50% pre-ad margin breaks even at 2.0× ROAS, while a 25% pre-ad margin requires 4.0× ROAS just to break even.",
        },
        {
          question: "Is Etsy or Shopify more profitable per order?",
          answer:
            "Etsy charges ~6.5% transaction + 3% payment + listing fees but brings built-in buyer traffic; Shopify has lower transaction fees (~2.9% + $0.30) but requires higher paid ad spend per acquisition.",
        },
      ],
    },
    tr: {
      slug: "trendyol-hepsiburada-e-ticaret-kar-marji-ve-roas-rehberi",
      title: "Trendyol & Hepsiburada E-Ticaret Kâr Marjı, KDV ve ROAS Rehberi",
      seoTitle: "Trendyol & Hepsiburada Kâr & ROAS Rehberi | FinValio",
      seoDescription:
        "Pazaryerlerinde komisyon, kargo baremi, net ödenecek KDV, iade maliyeti ve başabaş ROAS hesaplayarak zarar etmeden satış yapın.",
      excerpt:
        "Ciro yaparken zarar etmeyin: Trendyol, Hepsiburada ve Amazon TR'de gerçek birim kâr, net KDV ve reklam başabaş ROAS matematiği.",
      readTimeMin: 6,
      categoryLabel: "E-Ticaret",
      sections: [
        {
          heading: "Pazaryerinde Kârı Eriten 4 Gizli Kalem",
          paragraphs: [
            "E-ticarete yeni başlayan satıcıların en sık yaptığı hata yalnızca alış fiyatı + komisyon + kargo hesabı yapıp ödenecek net KDV, platform hizmet bedeli, reklam maliyeti ve iade kargo yükünü unutmasıdır.",
            "Özellikle 250–400 TL altı düşük sepet tutarlı ürünlerde sabit kargo baremleri ve iade oranları kâr marjını hızla eksiye düşürür. Çoklu paket (2'li/3'lü set) satışı kargo yükünü bölmenin en etkili yoludur.",
          ],
        },
        {
          heading: "Ödenecek Net KDV ve Başabaş ROAS Nasıl Hesaplanır?",
          paragraphs: [
            "Satış fiyatınız KDV dahil 650 TL ise devlete borçlandığınız çıkış KDV'sinden; ürün alış faturası, pazaryeri komisyon faturası ve kargo faturasındaki giriş KDV'leri düşülür. Kalan fark her ay ödeyeceğiniz net KDV'dir.",
          ],
          bullets: [
            "Komisyon oranı her zaman KDV dahil satış fiyatı üzerinden kesilir.",
            "Başabaş ROAS = Satış Fiyatı ÷ Reklam Öncesi Kâr. Reklamlarınız bu eşik altında kalıyorsa reklamı optimize etmeden bütçe artırmayın.",
          ],
        },
      ],
      faqs: [
        {
          question: "Trendyol'da ideal net kâr marjı yüzde kaç olmalıdır?",
          answer:
            "Tüm giderler, net KDV, reklam ve iade payı düşüldükten sonra %15–%25 net kâr marjı sağlıklı, %25 üzeri ise ölçeklenmeye çok uygun kabul edilir.",
        },
        {
          question: "İade gelen ürünün komisyonu iade edilir mi?",
          answer:
            "Evet, iptal/iade edilen siparişin pazaryeri komisyonu satıcıya iade edilir; ancak gidiş-dönüş kargo bedeli ve paketleme maliyeti satıcının üzerinde kalır.",
        },
      ],
    },
  },
  {
    id: "bes-401k-match-guide",
    publishedAt: "2026-11-29",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "retirement-match",
    en: {
      slug: "401k-employer-match-and-bes-30-percent-guide",
      title: "Maximizing 401(k) Employer Match & Turkey BES 30% State Match (2026)",
      seoTitle: "401(k) Match & Turkey BES 30% Guide 2026 | FinValio",
      seoDescription:
        "How 401(k) employer matching doubles retirement savings, Roth vs. Traditional 401(k), and Turkey's 118,908 TL 2026 BES state match cap.",
      excerpt:
        "Why capturing 100% of employer 401(k) match or Turkey's 30% BES state match is an unbeatable risk-free boost to retirement wealth.",
      readTimeMin: 6,
      categoryLabel: "Retirement",
      sections: [
        {
          heading: "Why Employer 401(k) Match Is Unbeatable Free Money",
          paragraphs: [
            "If your employer matches 100% of your contributions up to 4% of salary, putting in 4% yields an immediate 100% return on day one — before market compounding even begins. Over a 25-year career, that free match alone often compounds into $150,000–$300,000+ of extra retirement wealth.",
          ],
        },
        {
          heading: "Turkey's 2026 BES 30% State Match & Vesting Schedule",
          paragraphs: [
            "Under Turkey's Bireysel Emeklilik Sistemi (BES), the government matches 30% of personal contributions up to 30% of the annual gross minimum wage — equal to 118,908 TL in 2026 (at 33,030 TL monthly gross minimum wage).",
          ],
          bullets: [
            "BES Vesting: 0% (<3 yrs), 15% (3–6 yrs), 35% (6–10 yrs), 60% (10+ yrs), 100% (10+ yrs & age 56).",
            "Always review fund allocations annually rather than leaving contributions in default low-yield money-market funds.",
          ],
        },
      ],
      faqs: [
        {
          question: "Should I pick Traditional or Roth 401(k)?",
          answer:
            "If you expect to be in a higher tax bracket in retirement than today, Roth 401(k) locks in tax-free growth; if your current marginal tax bracket is high (24%+), pre-tax Traditional 401(k) saves more upfront.",
        },
        {
          question: "Does employer 401(k) match count toward my employee deferral cap?",
          answer:
            "No. Employer matching contributions sit on top of your individual IRS annual employee deferral limit.",
        },
      ],
    },
    tr: {
      slug: "2026-bes-devlet-katkisi-ve-fon-yonetimi-rehberi",
      title: "2026 BES %30 Devlet Katkısı (118.908 TL Tavan) ve Fon Yönetimi Rehberi",
      seoTitle: "2026 BES %30 Devlet Katkısı & Fon Rehberi | FinValio",
      seoDescription:
        "2026 yılı 118.908 TL BES devlet katkısı üst limiti, 3-6-10 yıl ve 56 yaş hak ediş kademeleri ve doğru BES fon dağılımı rehberi.",
      excerpt:
        "2026 BES devlet katkısı limitinden tam yararlanmanın, yıl sonu ek katkı stratejisinin ve fon dağılımıyla reel getiri yakalamanın yolları.",
      readTimeMin: 6,
      categoryLabel: "Emeklilik & BES",
      sections: [
        {
          heading: "2026 Yılında 118.908 TL Devlet Katkısından Tam Yararlanma",
          paragraphs: [
            "Bireysel Emeklilik Sistemi'nde (BES) devlet, yatırdığınız her 100 TL'ye ek 30 TL (%30) katkı sağlar. 2026 yılında brüt asgari ücret 33.030 TL (yıllık 396.360 TL) olduğu için bir katılımcının alabileceği yıllık maksimum devlet katkısı 118.908 TL'dir.",
            "Yıl içinde bu limite ulaşamadıysanız Aralık ayında tek seferlik ek katkı payı yatırarak o yılın %30 hakkını tam doldurabilirsiniz.",
          ],
        },
        {
          heading: "BES Fon Değişikliği Hakkı ve Hak Ediş Kuralları",
          paragraphs: [
            "BES'te yüksek getiri elde etmenin sırrı yalnızca %30 devlet katkısı değil, yılda 12 kez sunulan fon dağılım değişikliği hakkını aktif kullanarak enflasyon üstü getiri üreten hisse, altın ve döviz/eurobond fonlarını dengelemektir.",
          ],
          bullets: [
            "3 yıldan önce çıkış: %0 devlet katkısı | 3–6 yıl: %15 | 6–10 yıl: %35 | 10+ yıl: %60 | 10 yıl + 56 yaş: %100.",
            "Devlet katkısı tavanı kişi başınadır; eş ve 18 yaş altı çocuklar adına ayrı sözleşme açılarak aile toplam limiti büyütülebilir.",
          ],
        },
      ],
      faqs: [
        {
          question: "BES'ten çıkmadan acil nakit ihtiyacında kısmen para çekilebilir mi?",
          answer:
            "Evet, güncel BES yönetmeliği kapsamında evlilik, konut alımı, eğitim ve doğal afet gibi belirli hallerde sistemden çıkmadan kısmi çekim hakkı tanınmaktadır.",
        },
        {
          question: "2027'de asgari ücret artınca BES devlet katkısı tavanı da artacak mı?",
          answer:
            "Evet. Tavan doğrudan yıllık brüt asgari ücretin %30'una bağlı olduğu için 2027 asgari ücret zammı oranında otomatik yükselecektir.",
        },
      ],
    },
  },
  {
    id: "inflation-vat-freelance-guide",
    publishedAt: "2026-11-29",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "inflation-vat",
    en: {
      slug: "inflation-vat-and-freelance-pricing-guide",
      title: "Inflation Decay, VAT Math & How to Price Your Freelance Hourly Rate",
      seoTitle: "Inflation, VAT & Freelance Hourly Rate Guide | FinValio",
      seoDescription:
        "How inflation erodes idle cash, extracting VAT from gross invoices, and pricing freelance consulting rates without undercharging.",
      excerpt:
        "Stop dividing target salary by 2,080 hours. Learn the exact formula for taxes, non-billable time, overhead, and inflation protection.",
      readTimeMin: 6,
      categoryLabel: "Business & Tax",
      sections: [
        {
          heading: "Why Freelancers Underprice Their Time by 30%–40%",
          paragraphs: [
            "New consultants routinely take a $100,000 target salary and divide by 2,080 hours (~$48/hr). That formula misses three massive realities: self-employment taxes, non-billable hours (sales, admin, holidays leave ~1,300–1,450 real billable hours), and software/insurance overhead.",
            "Pricing properly with our Freelance Hourly Rate calculator ensures your actual take-home net income matches — or exceeds — a full-time corporate role.",
          ],
        },
        {
          heading: "VAT Inclusive vs. Exclusive & Cash Inflation Protection",
          paragraphs: [
            "When extracting 20% VAT from a tax-inclusive total, always divide by 1.20 (never subtract 20%). Similarly, raise your freelance retainer rates annually at least in line with inflation so your real hourly purchasing power never erodes.",
          ],
          bullets: [
            "Set aside 25%–35% of every client invoice into a dedicated tax savings account immediately.",
            "Build annual inflation clauses (3%–5% USD/EUR) into long-term consulting contracts.",
          ],
        },
      ],
      faqs: [
        {
          question: "How many billable hours per year should a solo consultant budget?",
          answer:
            "Plan conservatively for 1,250 to 1,450 billable hours per year (roughly 46 weeks × 28–31 billable hours) to cover unpaid vacations, sick days, and business development.",
        },
        {
          question: "How do I avoid losing purchasing power on business cash reserves?",
          answer:
            "Keep operating cash above 2 months of expenses in a high-yield business savings account or short-term Treasury bills instead of a 0% checking account.",
        },
      ],
    },
    tr: {
      slug: "enflasyon-kdv-tevkifat-ve-freelance-fiyatlama-rehberi",
      title: "Enflasyon, KDV Tevkifatı ve Freelance Saatlik Ücret Fiyatlama Rehberi",
      seoTitle: "KDV Tevkifat, Enflasyon & Freelance Rehberi | FinValio",
      seoDescription:
        "KDV dahil/hariç fatura, 5/10–9/10 KDV tevkifatı, şahıs şirketi giderleri ve freelance saatlik ücret belirleme rehberi.",
      excerpt:
        "Şahıs şirketi veya serbest çalışan olarak doğru fatura kesme, KDV tevkifatını hatasız hesaplama ve gerçek saatlik ücretinizi bulma.",
      readTimeMin: 6,
      categoryLabel: "İş & Vergi",
      sections: [
        {
          heading: "KDV Tevkifatı Faturanızı ve Nakit Akışınızı Nasıl Etkiler?",
          paragraphs: [
            "Belirli hizmet sektörlerinde (yazılım, danışmanlık, reklam, yapım işleri vb.) alıcı, hesaplanan KDV'nin tamamını satıcıya ödemek yerine belirli bir oranını (örneğin 5/10 veya 9/10) doğrudan vergi dairesine yatırır. Fatura toplamınız bu tutar kadar düşer ancak KDV yükümlülüğünüz de aynı oranda azalır.",
            "Yurt dışına yazılım, tasarım ve mühendislik hizmeti ihraç eden serbest çalışanlar ise hizmet ihracatı kapsamında %0 KDV ve %80 gelir vergisi istisnası avantajlarını mali müşavirleriyle değerlendirebilir.",
          ],
        },
        {
          heading: "Freelance Saatlik Ücrette Unutulan Maliyetler",
          paragraphs: [
            "Hedeflediğiniz aylık net geliri sadece çalışma saatine bölmek sizi zarara sokar. Aylık Bağ-Kur primi, mali müşavir ücreti, yazılım lisansları, ekipman amortismanı, gelir vergisi dilimleri ve faturalanamayan müşteri görüşmesi saatleri mutlaka saatlik fiyatınıza yansıtılmalıdır.",
          ],
          bullets: [
            "KDV dahil tutardan matrah bulurken her zaman (1 + KDV oranı) ile bölün (%20 KDV için ÷ 1,20).",
            "Uzun süreli sözleşmelerde enflasyon/kur güncelleme maddesi eklemek alım gücünüzü korur.",
          ],
        },
      ],
      faqs: [
        {
          question: "KDV tevkifatında alıcı tevkif ettiği KDV'yi ne zaman öder?",
          answer:
            "Alıcı, tevkif ettiği KDV tutarını KDV2 beyannamesi ile ertesi ay doğrudan vergi dairesine beyan edip öder.",
        },
        {
          question: "Genç girişimci istisnası freelance çalışanlar için geçerli mi?",
          answer:
            "29 yaş altı ve ilk kez kendi adına şahıs şirketi kuran serbest çalışanlar belirli yıllık kazanç sınırına kadar 3 yıl gelir vergisi istisnasından yararlanabilir; güncel tutarları mali müşavirinizle teyit ediniz.",
        },
      ],
    },
  },
  {
    id: "title-deed-mtv-guide",
    publishedAt: "2026-11-29",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "title-deed-mtv",
    en: {
      slug: "home-closing-costs-title-deed-property-tax-guide",
      title: "Home Closing Costs, Title Deed Fees & Property Tax Guide (2026)",
      seoTitle: "Home Closing Costs & Title Deed Guide 2026 | FinValio",
      seoDescription:
        "Break down US buyer cash-to-close, seller agent commissions, property tax escrow, plus Turkey 4% title deed fees and 2026–2027 MTV rules.",
      excerpt:
        "Don't get blindsided at the closing table: understand lender fees, title insurance, agent commissions, and statutory property transfer taxes.",
      readTimeMin: 6,
      categoryLabel: "Real Estate",
      sections: [
        {
          heading: "What Makes Up the 2.5%–4% US Buyer Closing Costs?",
          paragraphs: [
            "Beyond your down payment, US homebuyers pay lender origination/underwriting fees, appraisal, credit report, title search, owner's and lender's title insurance, county recording fees, and upfront escrow reserves for property taxes and homeowners insurance.",
            "Requesting a Loan Estimate (LE) from at least three lenders lets you compare Section A origination charges side by side and negotiate lender credits.",
          ],
        },
        {
          heading: "Seller Net Proceeds & Turkey 4% Title Deed (Tapu Harcı)",
          paragraphs: [
            "US sellers typically net 92%–94% of the gross sale price after agent commissions, transfer taxes, and prorated property taxes. In Turkey, statutory Title Deed Fee (Tapu Harcı) is 4% of the declared price (2% buyer + 2% seller) plus Land Registry revolving fund fees and up to 2% + 20% VAT agent fees per side.",
          ],
          bullets: [
            "Always verify the official municipality tax value and actual bank transfer amount before closing.",
            "In Turkey, 100% electric vehicles (EVs) enjoy a 75% discount on annual MTV vehicle tax (paying 25% of the standard rate).",
          ],
        },
      ],
      faqs: [
        {
          question: "Can buyers negotiate who pays closing costs?",
          answer:
            "Yes. In slower markets, buyers frequently request seller concessions (typically up to 3%–6% depending on loan type) to cover closing fees or buy down the mortgage interest rate.",
        },
        {
          question: "When are property transfer taxes paid?",
          answer:
            "Transfer taxes and title deed fees are paid directly at closing (in Turkey, via SMS tax payment code before signing at the Tapu Land Registry office).",
        },
      ],
    },
    tr: {
      slug: "tapu-harci-emlak-alim-satim-ve-mtv-rehberi-2026",
      title: "2026 Tapu Harcı, Emlak Alım-Satım Masrafları ve 2027 MTV Rehberi",
      seoTitle: "Tapu Harcı & 2027 MTV Vergi Rehberi 2026 | FinValio",
      seoDescription:
        "Ev alırken ödenen %4 tapu harcı, döner sermaye, emlakçı komisyonu (%2+KDV), rayiç bedel cezaları ve %27,83 YDO ile 2027 MTV taksit rehberi.",
      excerpt:
        "Tapu dairesinde sürpriz yaşamayın: alıcı ve satıcı harç paylaşımı, düşük beyan riskleri, emlakçı tavan komisyonu ve 2027 MTV tablosu.",
      readTimeMin: 6,
      categoryLabel: "Konut & Vergi",
      sections: [
        {
          heading: "Konut Alım-Satımında Alıcı ve Satıcı Ne Öder?",
          paragraphs: [
            "2026 yılında Türkiye'de tapu harcı satış bedelinin toplam %4'üdür (%2 alıcı, %2 satıcı). Buna ek olarak taşınmazın bulunduğu ilçenin yöresel katsayısına göre hesaplanan tapu döner sermaye bedeli, kredi kullanılıyorsa ekspertiz ve DASK poliçesi alıcı bütçesine eklenir.",
            "Taşınmaz Ticareti Hakkında Yönetmelik gereği yetkili emlak danışmanı hizmet bedeli alıcıdan en fazla %2 + KDV (%2,40) ve satıcıdan en fazla %2 + KDV (%2,40) olabilir.",
          ],
        },
        {
          heading: "Tapuda Düşük Bedel Beyanı Cezası ve 2027 MTV Artışı",
          paragraphs: [
            "Tapu harcından tasarruf etmek için satış bedelini belediye rayiç bedelinden göstermek ciddi vergi riski taşır. GİB, banka havale dekontları ve konut kredisi tutarları üzerinden tespit yaptığı durumlarda eksik harcı gecikme faizi ve vergi ziyaı cezasıyla tahsil eder.",
            "Araç sahiplerini ilgilendiren 2027 MTV tutarları ise Resmî Gazete'de kesinleşen %27,83 Yeniden Değerleme Oranı doğrultusunda Ocak ve Temmuz aylarında 2 eşit taksitte ödenecektir.",
          ],
          bullets: [
            "Ev satışından sonraki 5 yıl içinde elden çıkarılan konutlarda değer artış kazancı gelir vergisi doğabilir.",
            "%100 elektrikli araçlar (EV) içten yanmalı araç tarifesinin yalnızca %25'i kadar MTV öder.",
          ],
        },
      ],
      faqs: [
        {
          question: "Tapu harcını sadece alıcı mı öder?",
          answer:
            "Yasal olarak %2 alıcı ve %2 satıcı sorumludur. Piyasada taraflar aralarında harcın tamamını alıcının ödemesi yönünde anlaşsa da vergi dairesi nezdinde her iki taraf kendi %2'lik payından sorumludur.",
        },
        {
          question: "MTV hangi aylarda ödenir?",
          answer:
            "Motorlu Taşıtlar Vergisi (MTV) her yıl Ocak (1–31 Ocak) ve Temmuz (1–31 Temmuz) aylarında iki eşit taksitte ödenir.",
        },
      ],
    },
  },
  {
    id: "overtime-leave-guide",
    publishedAt: "2026-11-29",
    updatedAt: "2026-11-29",
    relatedCalculatorId: "overtime-leave",
    en: {
      slug: "overtime-pay-flsa-and-unused-pto-payout-guide",
      title: "Overtime Pay (1.5×/2×), Holiday Shifts & Unused PTO Payout Guide",
      seoTitle: "Overtime Pay & Unused PTO Payout Guide | FinValio",
      seoDescription:
        "Understand FLSA 1.5x overtime eligibility, double-time rules, PTO cash-out laws, and Turkey Labor Law 4857 overtime & annual leave pay.",
      excerpt:
        "Make sure every extra hour is paid accurately: federal FLSA rules, overtime tax myths, PTO cash-out policies, and Turkey's 225-hour rule.",
      readTimeMin: 5,
      categoryLabel: "Income & Work",
      sections: [
        {
          heading: "How FLSA Overtime & Double-Time Rules Work",
          paragraphs: [
            "Under federal US law (FLSA), non-exempt workers must receive at least 1.5× their regular rate of pay for all hours worked over 40 in a single workweek. States like California go further, requiring 1.5× after 8 hours in a day and 2.0× double-time after 12 hours in a single day.",
            "Remember that working overtime never pushes your entire paycheck into a higher tax bracket — only the top incremental dollars are taxed at your marginal federal rate.",
          ],
        },
        {
          heading: "Unused PTO Cash-Out & Turkey Labor Law No. 4857",
          paragraphs: [
            "In the US, whether unused PTO is paid out upon leaving a job depends on state law (mandatory in states like California, Colorado, and Illinois) and company policy. In Turkey, Labor Law No. 4857 guarantees full payout of all accrued unused annual leave upon any termination — including voluntary resignation.",
          ],
          bullets: [
            "Turkey hourly overtime divisor is strictly 225 hours/month (Monthly Gross ÷ 225 × 1.5).",
            "Annual overtime in Turkey is legally capped at 270 hours per calendar year.",
          ],
        },
      ],
      faqs: [
        {
          question: "Does working overtime actually reduce my net take-home pay due to taxes?",
          answer:
            "Never. Because US and Turkish income taxes are progressive, earning an extra dollar of overtime always increases your total annual take-home pay.",
        },
        {
          question: "How is unused annual leave taxed upon resignation?",
          answer:
            "Unused PTO or annual leave cash-outs are treated as taxable wage income subject to standard payroll and income tax withholding.",
        },
      ],
    },
    tr: {
      slug: "fazla-mesai-bayram-calismasi-ve-yillik-izin-ucreti-rehberi",
      title: "4857 İş Kanunu Fazla Mesai, Bayram Ücreti & Yıllık İzin Parası Rehberi",
      seoTitle: "Fazla Mesai & Yıllık İzin Ücreti Rehberi | FinValio",
      seoDescription:
        "225 saat kuralıyla %50 zamlı fazla mesai, 2 kat UBGT bayram çalışması, yıllık 270 saat sınırı ve istifada kullanılmayan yıllık izin ücreti rehberi.",
      excerpt:
        "Bordronuzu kontrol edin: fazla mesai saatlik ücreti nasıl bulunur, resmi tatil çalışması kaç kat ödenir ve yanmayan yıllık izin hakları nelerdir?",
      readTimeMin: 6,
      categoryLabel: "Maaş & İş Hukuku",
      sections: [
        {
          heading: "Fazla Mesai ve Resmi Tatil (UBGT) Ücreti Nasıl Hesaplanır?",
          paragraphs: [
            "4857 Sayılı İş Kanunu'na göre haftalık yasal çalışma süresi 45 saattir. Aylık brüt maaşın 225'e bölünmesiyle bulunan saatlik ücret, haftalık 45 saati aşan her saat için %50 zamlı (1,5 kat) olarak ödenir.",
            "Ulusal bayram ve genel tatil (UBGT) günlerinde (1 Ocak, 23 Nisan, 1 Mayıs, 19 Mayıs, 15 Temmuz, 30 Ağustos, 29 Ekim, Ramazan ve Kurban Bayramı) çalışmayan işçiye tam gün ücreti ödenir; tatil günü çalışırsa ayrıca bir günlük ücret daha (toplam 2 kat) ödenmek zorundadır.",
          ],
        },
        {
          heading: "Yıllık İzin Hakları Yanar mı? İstifada Ödenir mi?",
          paragraphs: [
            "İş Kanunu'na göre yıllık ücretli izin hakkından vazgeçilemez ve kullanılmayan izin günleri bir sonraki yıla devreder — yani 'izinlerin yılbaşında yanması' yasal olarak mümkün değildir.",
            "İş sözleşmesi işveren feshi veya çalışan istifası fark etmeksizin sona erdiğinde, birikmiş tüm kullanılmayan yıllık izin günlerinin ücreti işçinin son brüt maaşı üzerinden (Brüt ÷ 30 × Gün) nakden ödenir.",
          ],
          bullets: [
            "Kıdem 1–5 yıl: 14 iş günü • 5–15 yıl: 20 iş günü • 15 yıl ve üzeri: 26 iş günü yasal izin hakkı.",
            "18 yaşından küçük ve 50 yaşından büyük çalışanların yıllık izni kıdemden bağımsız en az 20 iş günüdür.",
          ],
        },
      ],
      faqs: [
        {
          question: "Sözleşmede 'yıllık 270 saat fazla mesai maaşa dahildir' maddesi geçerli mi?",
          answer:
            "Yargıtay kararlarına göre bu maddenin geçerli olabilmesi için çalışanın maaşının asgari ücretin belirgin biçimde üzerinde olması gerekir; asgari ücretli çalışanlarda bu şart geçersiz sayılır ve 270 saati aşan her mesai ayrıca ödenmelidir.",
        },
        {
          question: "Fazla mesai yerine serbest zaman (izin) kullanılabilir mi?",
          answer:
            "Evet, işçi isterse zamlı ücret yerine her 1 saatlik fazla çalışma için 1 saat 30 dakika (1,5 saat) serbest zaman kullanmayı 6 ay içinde talep edebilir.",
        },
      ],
    },
  },
  {
    id: "debt-restructuring-2026-2027",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    relatedCalculatorId: "debt-restructuring",
    en: {
      slug: "turkey-2026-2027-debt-restructuring-guide",
      title: "Turkey 2026–2027 Debt Restructuring Guide: BDDK 48-Month Credit Cards & GİB 18% Tax Deferral",
      seoTitle: "Turkey Debt Restructuring Guide (BDDK & GİB) | FinValio",
      seoDescription:
        "Official guide to Turkey's BDDK 48-month credit card/loan restructuring (2.94% cap, deadline Mar 17, 2027) and GİB 18% tax deferral up to 72 months.",
      excerpt:
        "Step-by-step breakdown of both official December 2026 Turkish restructuring packages: eligibility, interest caps, collateral exemptions, and application deadlines.",
      readTimeMin: 6,
      categoryLabel: "Credit & Tax Relief",
      sections: [
        {
          heading: "1. BDDK 48-Month Credit Card, Personal Loan & KMH Restructuring (Dec 17, 2026)",
          paragraphs: [
            "On December 17, 2026, Turkey's Banking Regulation and Supervision Agency (BDDK) introduced a sweeping individual debt restructuring framework covering unpaid credit card balances, personal loans overdue by more than 30 days, and overdraft accounts (KMH).",
            "Eligible borrowers can spread their balance over up to 48 monthly installments at a maximum nominal rate capped at TCMB's December 2026 reference rate of 2.94% per month (3.822% effective after 15% KKDF and 15% BSMV).",
          ],
          bullets: [
            "Application Deadline: March 17, 2027 (within 3 months of the Dec 17, 2026 decision) via your bank's branch, mobile app, or call center.",
            "50% Limit Freeze Rule: Credit card limits cannot be increased until at least 50% of the restructured debt has been repaid.",
            "Not Automatic: Cardholders and borrowers must actively submit a restructuring request to their bank.",
          ],
        },
        {
          heading: "2. GİB 18% Annual Interest Tax Deferral up to 72 Months (Official Gazette Dec 3, 2026)",
          paragraphs: [
            "Published in the Official Gazette (No. 33449) under Tahsilat Genel Tebliği (Seri: B, Sıra No: 21), the Ministry of Treasury and Finance reduced deferral interest (tecil faizi) to 18% per year for eligible tax and public debts due on or before November 30, 2026.",
            "Unlike a tax amnesty, past late charges remain included in the principal base, but the reduced 18% simple deferral interest and long maturities sharply cut monthly cash-flow pressure.",
          ],
          bullets: [
            "Installment Limits: Up to 36 months for VAT (KDV); 48 months (liquidity ≥ 0.50), 60 months (0.30–0.50), or 72 months (≤ 0.30 hardship / municipalities) for other taxes.",
            "10 Million TRY Collateral Exemption: Debts up to 10,000,000 TRY require zero collateral; above 10M TRY, only 50% of the excess requires collateral.",
            "Deadline & Channels: Apply by February 5, 2027 via Dijital Vergi Dairesi (dijital.gib.gov.tr), e-Devlet, or your local tax office. First installment is due February 2027.",
          ],
        },
      ],
      faqs: [
        {
          question: "Are ÖTV and BSMV included in GİB's 18% tax restructuring?",
          answer:
            "No. ÖTV, BSMV, and 2026 provisional income/corporate taxes are excluded from Seri: B Sıra No: 21.",
        },
        {
          question: "How much is the monthly payment on 100,000 TRY credit card debt over 48 months?",
          answer:
            "At the 2.94% TCMB cap plus 30% KKDF/BSMV tax (3.822% effective monthly rate), 100,000 TRY over 48 months equals roughly 4,579 TRY per month.",
        },
      ],
    },
    tr: {
      slug: "2026-2027-borc-yapilandirma-rehberi",
      title: "2026–2027 Dev Borç Yapılandırma Rehberi: BDDK 48 Ay Kredi Kartı & GİB %18 Vergi Taksitlendirme",
      seoTitle: "Borç Yapılandırma Rehberi: 48 Ay Kart & Vergi | FinValio",
      seoDescription:
        "BDDK 48 ay kredi kartı/ihtiyaç kredisi yapılandırması (%2,94 faiz tavanı) ve GİB %18 tecil faizli 72 ay vergi/SGK borcu başvuru rehberi.",
      excerpt:
        "Türkiye'de milyonlarca borçluyu ilgilendiren BDDK 48 ay kredi kartı/kredi yapılandırması ve GİB %18 faizli 72 ay vergi taksitlendirmesinin şartları, faiz oranları ve son başvuru tarihleri.",
      readTimeMin: 4,
      categoryLabel: "Borç & Yapılandırma",
      sections: [
        {
          heading: "1. BDDK 48 Ay Kredi Kartı, İhtiyaç Kredisi ve KMH Yapılandırması (17 Aralık 2026)",
          paragraphs: [
            "Bankacılık Düzenleme ve Denetleme Kurumu'nun (BDDK) 17 Aralık 2026 tarihli kararıyla bireysel borçlular için kapsamlı bir yeniden taksitlendirme kapısı açıldı. Karar tarihinde dönem borcu kısmen veya tamamen ödenmemiş bireysel kredi kartları ile ödemesi 30 günden fazla gecikmiş ihtiyaç kredileri ve kredili mevduat hesapları (KMH) 48 aya kadar yapılandırılabiliyor.",
            "TCMB tarafından belirlenen Aralık 2026 referans oranı doğrultusunda kredi kartı yapılandırmalarında uygulanabilecek azami akdi faiz tavanı aylık %2,94 olarak sabitlendi. Yasal %15 KKDF ve %15 BSMV vergileri eklendiğinde efektif aylık maliyet %3,822 oluyor; bu oran yüksek gecikme/akdi kart faizlerine kıyasla aylık taksitte ciddi nefes aldırıyor.",
          ],
          bullets: [
            "Son Başvuru Tarihi: 17 Mart 2027 (karar tarihinden itibaren 3 ay içinde bankanın mobil uygulaması, şubesi veya çağrı merkezinden talep edilmeli).",
            "Otomatik Yansımaz: Borçlunun bankasına bizzat yapılandırma talebi iletmesi zorunludur.",
            "%50 Limit Kuralı: Yapılandırılan kredi kartı borcunun en az yarısı (%50'si) ödenene kadar kart limitinde artış yapılamaz.",
          ],
        },
        {
          heading: "2. GİB %18 Tecil Faizli 36–72 Ay Vergi ve Kamu Borcu Yapılandırması (Seri: B Sıra No: 21)",
          paragraphs: [
            "3 Aralık 2026 tarihli ve 33449 sayılı Resmî Gazete'de yayımlanan Tahsilat Genel Tebliği (Seri: B, Sıra No: 21) ile Hazine ve Maliye Bakanlığı vergi dairelerine olan borçlarda cari tecil faizini yıllık %18 seviyesine çekti. 30 Kasım 2026 ve öncesinde vadesi geldiği hâlde ödenmemiş gelir/kurumlar vergisi, KDV, MTV, trafik cezası, OGS/HGS ve KYK öğrenim kredisi borçları bu kapsamda taksitlendirilebiliyor.",
            "Bu düzenleme bir vergi affı (anapara silinmesi) değildir; vadeden başvuru gününe kadar işleyen gecikme zammı ana borca eklenir ve toplam tutar yıllık %18 basit tecil faiziyle 36 ila 72 ay arasında taksitlendirilir.",
          ],
          bullets: [
            "Taksit Süreleri: KDV borçlarında en fazla 36 taksit; diğer vergi borçlarında likidite oranına göre 48 ay (≥0,50), 60 ay (0,30–0,50) veya 72 ay (≤0,30 çok zor durum ve belediyeler).",
            "10 Milyon TL Teminat Muafiyeti: 10.000.000 TL'ye kadar olan borçlarda teminat aranmaz; aşan kısmın yalnızca %50'si oranında teminat istenir.",
            "Kapsam Dışı Borçlar: ÖTV, BSMV ve 2026 yılı geçici vergileri bu tebliğ dışındadır.",
            "Son Başvuru & İlk Taksit: En geç 5 Şubat 2027'ye kadar Dijital Vergi Dairesi (dijital.gib.gov.tr), e-Devlet veya vergi dairesinden başvuru yapılmalı; ilk taksit Şubat 2027'de başlar.",
          ],
        },
        {
          heading: "3. Borcu Yoktur Belgesi, Araç Muayenesi ve SGK Prim Borçları",
          paragraphs: [
            "GİB düzenlemesine paralel olarak SGK prim borçları için de tecil ve taksitlendirme süreçleri yürütülüyor. Yapılandırılan vergi borçlarının en az %10'u ödendiğinde ihale ve resmi işlemler için 'Borcu Yoktur' yazısı alınabiliyor. MTV ve trafik cezası borçlarını taksitlendiren araç sahipleri ise taksitlerini aksatmadıkları sürece araçlarının fenni muayenesini sorunsuz yaptırabiliyor.",
            "Kendi borç tutarınıza göre aylık taksit, toplam faiz/vergi yükü, %50 limit açılış ayı ve 10 milyon TL teminat durumunu hemen görmek için yukarıdaki ücretsiz FinValio Borç Yapılandırma Hesaplayıcısı'nı kullanabilirsiniz.",
          ],
        },
      ],
      faqs: [
        {
          question: "100.000 TL kredi kartı borcu 48 ay yapılandırılırsa ayda kaç TL ödenir?",
          answer:
            "TCMB %2,94 azami faiz tavanı ve %30 KKDF+BSMV vergisiyle (efektif aylık %3,822) 100.000 TL borcun 48 ay eşit taksiti yaklaşık 4.579 TL, toplam geri ödemesi ise ~219.774 TL olur. 24. taksit sonunda %50 eşiği geçilerek limit artışı yasağı kalkar.",
        },
        {
          question: "500.000 TL vergi borcu %18 tecil faiziyle 48 ayda ayda ne kadar olur?",
          answer:
            "6183 sayılı Kanun basit tecil faizi hesabıyla 500.000 TL borç için 48 ayda toplam 183.750 TL tecil faizi oluşur; ortalama aylık eşit taksit yaklaşık 14.245 TL olur ve 10 milyon TL sınırının altında olduğu için teminat gerekmez.",
        },
        {
          question: "Daha önce yapılandırma yapanlar %18 faizli yeni GİB düzenlemesine geçebilir mi?",
          answer:
            "Evet. Önceki tecil düzenlemeleri devam eden veya başvurusu değerlendirme aşamasında olan mükellefler de şartları taşımaları hâlinde 5 Şubat 2027'ye kadar başvurarak %18 faizli yeni düzenlemeden yararlanabilir.",
        },
      ],
    },
  },
  {
    id: "asgari-ucret-2027-rehberi",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    relatedCalculatorId: "raises-2027",
    en: {
      slug: "turkey-2027-minimum-wage-36521-try-guide",
      title: "Turkey 2027 Minimum Wage Announced: 36,521 TRY Net (+30.08%), Employer Cost & BES Cap",
      seoTitle: "Turkey 2027 Minimum Wage: 36,521 TRY Net (+30.08%) | FinValio",
      seoDescription:
        "Official 2027 update: Turkey's net minimum wage rises 30.08% to 36,521 TRY/month with 2,270 TRY employer support. Full gross, SGK, and BES cap impact.",
      excerpt:
        "Complete breakdown of Turkey's official 2027 minimum wage (36,521 TRY net), employer support (2,270 TRY), estimated gross salary, and ripple effects on BES and SGK caps.",
      readTimeMin: 4,
      categoryLabel: "2027 Official Rates",
      sections: [
        {
          heading: "Official 2027 Minimum Wage Figures (Effective Jan 1, 2027)",
          paragraphs: [
            "Following the third meeting of the Minimum Wage Determination Commission on December 22, 2026, Labor and Social Security Minister Vedat Işıkhan officially announced Turkey's 2027 net minimum wage at 36,521 TRY per month — a 30.08% increase (+8,445.50 TRY) over 2026's 28,075.50 TRY net wage.",
            "Monthly employer minimum-wage support was simultaneously raised to 2,270 TRY per eligible employee. Because statutory minimum wage remains exempt from income and stamp taxes, employees keep 85% of gross after 14% SGK and 1% unemployment deductions (~42,966 TRY implied monthly gross).",
          ],
          bullets: [
            "2027 Net Minimum Wage: 36,521 TRY/month (up from 28,075.50 TRY in 2026).",
            "Annual Increase: +30.08% (+8,445.50 TRY/month net).",
            "2027 Employer Support: 2,270 TRY/month per eligible worker.",
            "2027 BES 30% State Match Cap: ~154,677 TRY/year (30% of 12× gross minimum wage).",
          ],
        },
      ],
      faqs: [
        {
          question: "When does Turkey's 36,521 TRY net minimum wage take effect?",
          answer:
            "It takes effect on January 1, 2027, applying to January 2027 payrolls paid in early February 2027.",
        },
      ],
    },
    tr: {
      slug: "2027-asgari-ucret-36521-tl-brut-isveren-maliyeti",
      title: "2027 Asgari Ücret Açıklandı: Net 36.521 TL (+%30,08), Brüt, İşveren Maliyeti ve BES Tavanı",
      seoTitle: "2027 Asgari Ücret 36.521 TL: Brüt & BES Tavanı | FinValio",
      seoDescription:
        "2027 net asgari ücret %30,08 artışla 36.521 TL, işveren desteği 2.270 TL oldu. Brüt hesap, SGK prim tavanı ve 154.677 TL BES devlet katkısı tavanı.",
      excerpt:
        "1 Ocak 2027'den itibaren geçerli 36.521 TL net asgari ücretin brüt karşılığı, 2.270 TL işveren desteği, SGK tavanı ve BES devlet katkısı üst limitine etkisi.",
      readTimeMin: 4,
      categoryLabel: "2027 Resmî Zamlar",
      sections: [
        {
          heading: "1. 2027 Resmî Asgari Ücret Rakamları (22 Aralık 2026 ÇSGB)",
          paragraphs: [
            "Asgari Ücret Tespit Komisyonu'nun 22 Aralık 2026 tarihli üçüncü toplantısının ardından Çalışma ve Sosyal Güvenlik Bakanı Vedat Işıkhan, 1 Ocak 2027 tarihinden itibaren geçerli olacak yeni asgari ücreti net 36.521 TL olarak açıkladı.",
            "2026 yılında 28.075,50 TL olarak uygulanan net asgari ücrette toplam 8.445,50 TL (+%30,08) artış gerçekleşti. İşverenlere verilen aylık asgari ücret desteği ise 2027 yılı için 2.270 TL'ye yükseltildi.",
          ],
          bullets: [
            "2027 Net Asgari Ücret: 36.521 TL (2026'ya göre +8.445,50 TL / +%30,08 artış).",
            "Hesaplanan Brüt Karşılık (%14 SGK + %1 İşsizlik, vergi istisnası dahil): ~42.966 TL (nihai kuruşlu brüt tablosu Resmî Gazete ile kesinleşir).",
            "2027 Aylık Asgari Ücret İşveren Desteği: 2.270 TL.",
            "Yürürlük Tarihi: 1 Ocak 2027.",
          ],
        },
        {
          heading: "2. 36.521 TL Asgari Ücretle Değişen 4 Kritik Finans Kalemi",
          paragraphs: [
            "Asgari ücret yalnızca asgari ücretlileri değil; Türkiye'deki tüm maaşlı çalışanların bordrosundaki vergi istisnasını, BES devlet katkısı tavanını, SGK prime esas kazanç üst sınırını ve işsizlik maaşı alt/üst limitlerini doğrudan yukarı taşır.",
            "Kendi maaşınızı, işveren maliyetinizi ve 2027 zam senaryolarınızı yukarıdaki ücretsiz FinValio 2027 Zam & Asgari Ücret Hesaplayıcısı üzerinden anında görebilirsiniz.",
          ],
          bullets: [
            "Tüm Çalışanlara Vergi İstisnası: 1 Ocak 2027 itibarıyla tüm ücretlilerin bordrosundan yeni asgari ücrete tekabül eden gelir ve damga vergisi otomatik düşülür.",
            "2027 BES %30 Devlet Katkısı Tavanı: Yıllık brüt asgari ücretin %30'u kadar (~154.677 TL) devlet katkısı hakkı doğar.",
            "SGK Prime Esas Kazanç Tavanı (7,5 Kat): ~322.244 TL seviyesine yükselir.",
            "İşsizlik Maaşı & GSS Primi: Brüt asgari ücrete endeksli tüm sosyal güvenlik kalemleri 1 Ocak 2027 itibarıyla güncellenir.",
          ],
        },
      ],
      faqs: [
        {
          question: "2027 net asgari ücret ne kadar oldu ve ne zaman geçerli?",
          answer:
            "22 Aralık 2026 resmî açıklamasına göre 2027 net asgari ücret %30,08 artışla 36.521 TL oldu ve 1 Ocak 2027 itibarıyla yürürlüğe girecek.",
        },
        {
          question: "2027 yılında asgari ücret işveren desteği kaç TL?",
          answer:
            "2027 yılı için işverenlere sağlanan aylık asgari ücret desteği 2.270 TL olarak açıklandı.",
        },
        {
          question: "Yeni asgari ücret yüksek maaş alanların bordrosunu etkiler mi?",
          answer:
            "Evet. Türkiye'de tüm çalışanların maaşından asgari ücrete karşılık gelen gelir vergisi ve damga vergisi istisna olarak düşüldüğü için, 2027 asgari ücret artışı tüm ücretlilerin net maaşına vergi avantajı olarak yansır.",
        },
      ],
    },
  },
  {
    id: "issizlik-sgk-borclanma-2027",
    publishedAt: "2026-12-24",
    updatedAt: "2026-12-24",
    relatedCalculatorId: "unemployment-sgk",
    en: {
      slug: "2027-turkey-sgk-unemployment-and-us-ui-guide",
      title: "2027 Turkey Unemployment Pay (17,056–34,112 TRY), Borrowing & GSS + US UI Guide",
      seoTitle: "2027 Turkey Unemployment & SGK Borrowing Guide | FinValio",
      seoDescription:
        "Official 2027 rates: 42,966 TRY gross minimum wage sets İŞKUR unemployment at 17,056–34,112 TRY, GSS at 2,578 TRY, and extends the 5-pt SGK discount.",
      excerpt:
        "Official 2027 SGK & İŞKUR numbers following Turkey's 42,966 TRY gross minimum wage and Dec 24 Official Gazette Decree No. 12145, plus US state unemployment rules.",
      readTimeMin: 5,
      categoryLabel: "2027 Official Rates",
      sections: [
        {
          heading: "Official Dec 23–24, 2026 SGK & İŞKUR Figures (42,966 TRY Gross Base)",
          paragraphs: [
            "Following the Ministry of Labor and Social Security (ÇSGB) table confirming Turkey's 2027 gross minimum wage at 42,966.00 TRY (36,521.10 TRY net) and Presidential Decree No. 12145 in the December 24, 2026 Official Gazette extending the 5-point manufacturing SGK employer discount through December 31, 2027, every social security benchmark resets on January 1, 2027.",
            "In addition, Presidential Decree No. 12143 (Dec 24, 2026) set the monthly birth aid for a second child at 1,880 TRY for December 2026 and 2,000 TRY starting January 2027.",
          ],
          bullets: [
            "2027 İŞKUR Unemployment Benefit: 17,055.96 TRY/month floor to 34,111.91 TRY/month cap (net after 0.759% stamp tax).",
            "2027 GSS Monthly Health Premium: 2,577.96 TRY/month (free if household per-capita income is ≤ 14,322 TRY/month).",
            "2027 Maternity Borrowing (32%): 458.30 TRY/day minimum; Military & Abroad Borrowing (45%): 644.49 TRY/day minimum.",
            "2027 SGK Monthly Ceiling (7.5×): 322,245.00 TRY; Manufacturing employer cost with 5-pt discount: 51,022.13 TRY.",
          ],
        },
        {
          heading: "Why Filing SGK Service Borrowing Before Dec 31, 2026 Saves 30.08%",
          paragraphs: [
            "SGK calculates maternity and military borrowing using the statutory gross minimum wage active on your application date. Filing 720 days of maternity borrowing before December 31, 2026 locks in 253,670.40 TRY instead of 329,978.88 TRY in 2027 — saving over 76,300 TRY.",
          ],
        },
      ],
      faqs: [
        {
          question: "What are the 2027 İŞKUR unemployment benefit limits in Turkey?",
          answer:
            "For 2027, net monthly İŞKUR unemployment benefits range from 17,055.96 TRY to 34,111.91 TRY based on the 42,966 TRY gross minimum wage.",
        },
        {
          question: "Did the Dec 24, 2026 Official Gazette extend the 5-point SGK employer discount?",
          answer:
            "Yes. Presidential Decree No. 12145 extended Law No. 5510 Provisional Article 108 (the 5-point SGK premium discount for qualifying manufacturing employers) through December 31, 2027.",
        },
      ],
    },
    tr: {
      slug: "2027-issizlik-maasi-gss-ve-borclanma-rehberi",
      title: "2027 İşsizlik Maaşı (17.056–34.112 TL), GSS Primi, Borçlanma ve 5 Puanlık İndirim Rehberi",
      seoTitle: "2027 İşsizlik Maaşı, GSS & Borçlanma Rehberi | FinValio",
      seoDescription:
        "42.966 TL brüt asgari ücrete göre 2027 işsizlik maaşı (17.056–34.112 TL), GSS (2.578 TL), borçlanma (458,30 / 644,49 TL) ve 5 puan imalat indirimi.",
      excerpt:
        "42.966 TL brüt (36.521,10 TL net) 2027 asgari ücreti ve 24 Aralık 2026 Resmî Gazete (12145 ve 12143 sayılı kararlar) sonrası değişen tüm SGK ve İŞKUR tutarları.",
      readTimeMin: 5,
      categoryLabel: "2027 Resmî SGK",
      sections: [
        {
          heading: "1. 23–24 Aralık 2026 Resmî Tablolarıyla Kesinleşen 2027 İŞKUR & SGK Rakamları",
          paragraphs: [
            "Çalışma ve Sosyal Güvenlik Bakanlığı'nın (ÇSGB) yayımladığı 2027 resmi tablosuna göre 1 Ocak 2027 itibarıyla brüt asgari ücret 42.966,00 TL, net asgari ücret 36.521,10 TL (+%30,08) olarak kesinleşti. Bununla birlikte 24 Aralık 2026 tarihli 33470 sayılı Resmî Gazete'deki 12145 sayılı Cumhurbaşkanı Kararı ile imalat sektöründeki 5 puanlık SGK işveren prim desteği 31 Aralık 2027'ye kadar uzatıldı.",
            "Aynı tarihli Resmî Gazete'deki 12143 sayılı Karar ile ikinci çocuk için aylık doğum yardımı tutarı da Aralık 2026 hak edişleri için 1.880 TL, Ocak 2027 ve sonrası için 2.000 TL olarak belirlendi.",
          ],
          bullets: [
            "2027 İŞKUR İşsizlik Maaşı (Net): En düşük 17.055,96 TL, en yüksek 34.111,91 TL (son 4 ay ortalama brüt maaşın %40'ı, tavan %80 asgari ücret).",
            "2027 Aylık GSS Primi: 2.577,96 TL (hane içi kişi başı gelir 14.322 TL'nin altındaysa ücretsiz).",
            "2027 Doğum Borçlanması (%32): En düşük günlük 458,30 TL (~13.749 TL/ay; 720 gün = 329.978,88 TL).",
            "2027 Askerlik & Yurt Dışı Borçlanması (%45): En düşük günlük 644,49 TL (~19.335 TL/ay; 360 gün = 232.016,40 TL).",
            "2027 SGK İşveren Maliyeti: İmalat 5 puan indirimli 51.022,13 TL, diğer sektörler 2 puan indirimli 52.311,11 TL, teşviksiz 53.170,43 TL (ayrıca işçi başı 2.270 TL asgari ücret desteği).",
          ],
        },
        {
          heading: "2. Doğum ve Askerlik Borçlanmasında 31 Aralık 2026 Kritik Fırsatı",
          paragraphs: [
            "SGK borçlanma tutarı başvurunun yapıldığı tarihteki brüt asgari ücrete göre hesaplanır. Başvurusunu 31 Aralık 2026 tarihine kadar e-Devlet veya SGK üzerinden verenler 2026 tabanından (33.030 TL brüt) ödeme hakkı kazanır. 1 Ocak 2027'ye kalan başvurular %30,08 daha yüksek maliyetle 42.966 TL tabanından hesaplanır.",
            "Örneğin 1 çocuk için 720 gün doğum borçlanması 2026'da 253.670 TL iken, 2027'de 329.979 TL'ye çıkmaktadır. Kendi borçlanma ve işsizlik maaşı hesabınızı yukarıdaki ücretsiz FinValio aracında saniyeler içinde görebilirsiniz.",
          ],
        },
      ],
      faqs: [
        {
          question: "2027 işsizlik maaşı en düşük ve en yüksek kaç TL oldu?",
          answer:
            "42.966 TL brüt asgari ücrete göre 2027 yılında binde 7,59 damga vergisi kesildikten sonra en düşük net işsizlik maaşı 17.055,96 TL, en yüksek net işsizlik maaşı ise 34.111,91 TL oldu.",
        },
        {
          question: "2027 GSS primi ne kadar ve gelir testi sınırı kaç TL?",
          answer:
            "2027 aylık GSS primi brüt asgari ücretin %6'sı olarak 2.577,96 TL'dir. Hane içi kişi başı aylık gelir 14.322 TL veya altındaysa GSS primi devlet tarafından karşılanır.",
        },
        {
          question: "24 Aralık 2026 Resmî Gazete'de SGK ile ilgili hangi karar çıktı?",
          answer:
            "33470 sayılı Resmî Gazete'deki 12145 sayılı Cumhurbaşkanı Kararı ile 5510 sayılı Kanun'un geçici 108. maddesi kapsamındaki imalat sektörü 5 puanlık SGK işveren prim desteğinin süresi 31 Aralık 2027'ye kadar uzatıldı.",
        },
      ],
    },
  },
  {
    id: "resmi-gazete-25-aralik-2026-2027-sinirlari",
    publishedAt: "2026-12-25",
    updatedAt: "2026-12-25",
    relatedCalculatorId: "raises-2027",
    en: {
      slug: "turkey-2027-official-gazette-33471-consumer-limit-auto-rule",
      title: "Dec 25, 2026 Official Gazette: 237,000 TRY Consumer Limit, 2027 Min Wage & 4-Month Auto Rule",
      seoTitle: "2027 Consumer Limit (237K TRY) & Gazette 33471 | FinValio",
      seoDescription:
        "Official Gazette No. 33471: Turkey's 2027 minimum wage (36,521 TRY net) is finalized, Consumer Arbitration limit hits 237,000 TRY, auto rule drops to 4 mos.",
      excerpt:
        "Summary of Turkey's December 25, 2026 Official Gazette (No. 33471) economic decisions plus TCMB's latest 143.26B USD reserve and 34.65T TRY deposit data.",
      readTimeMin: 4,
      categoryLabel: "2027 Official Rates",
      sections: [
        {
          heading: "Key Economic Decisions in the Dec 25, 2026 Official Gazette (No. 33471)",
          paragraphs: [
            "Turkey's Official Gazette No. 33471 published on December 25, 2026 formally enacted the 2027 minimum wage decision alongside two major consumer and automotive market rules effective for 2027.",
          ],
          bullets: [
            "2027 Minimum Wage Enacted: 42,966.00 TRY monthly gross (1,432.20 TRY daily gross), 36,521.10 TRY net, and 2,270 TRY monthly employer support (effective Jan 1, 2027).",
            "2027 Consumer Arbitration Limit (237,000 TRY): Indexed to the 27.83% statutory revaluation rate (YDO), disputes under 237,000 TRY (bank fees, e-commerce, defective goods) go directly to Consumer Arbitration Committees starting Jan 1, 2027.",
            "Used-Car Trade Rule Relaxed: Holding period cut from 6 months to 4 months and the 6,000 km minimum mileage rule removed; list-price cap extended through July 1, 2027.",
            "TCMB Weekly Banking & Reserves (Dec 24 release): Total reserves stood at $143.26B (gross FX $57.08B, gold $86.18B, net reserves $34.33B); total banking deposits reached 34.65 trillion TRY.",
          ],
        },
      ],
      faqs: [
        {
          question: "What is the 2027 Consumer Arbitration Committee monetary limit in Turkey?",
          answer:
            "Per the Ministry of Trade communiqué in Official Gazette No. 33471 (Dec 25, 2026), disputes below 237,000 TRY can be filed directly with provincial or district Consumer Arbitration Committees starting January 1, 2027.",
        },
        {
          question: "How did the 6-month / 6,000 km used-car rule change on Dec 25, 2026?",
          answer:
            "The minimum holding period for dealers was reduced from 6 months to 4 months and the 6,000 km threshold was completely repealed, while the restriction on advertising above manufacturer list price was extended to July 1, 2027.",
        },
      ],
    },
    tr: {
      slug: "25-aralik-2026-resmi-gazete-237000-tl-tuketici-siniri-ve-4-ay-kurali",
      title: "25 Aralık 2026 Resmî Gazete: 237.000 TL Tüketici Sınırı, 2027 Asgari Ücret & 2. El Araçta 4 Ay Kuralı",
      seoTitle: "Resmî Gazete 33471: 237.000 TL & 4 Ay Kuralı | FinValio",
      seoDescription:
        "Resmî Gazete 33471: 2027 Tüketici Hakem Heyeti sınırı 237.000 TL oldu, 36.521 TL asgari ücret kesinleşti, 2. el araçta 6 bin km şartı kalktı.",
      excerpt:
        "25 Aralık 2026 tarihli 33471 sayılı Resmî Gazete'de kesinleşen 2027 Tüketici Hakem Heyeti parasal sınırı, asgari ücret kararı, ikinci el araç kuralı ve TCMB'nin son rezerv verileri.",
      readTimeMin: 4,
      categoryLabel: "2027 Resmî Zamlar",
      sections: [
        {
          heading: "1. 25 Aralık 2026 Resmî Gazete (33471 Sayılı) Kritik Ekonomi Kararları",
          paragraphs: [
            "25 Aralık 2026 tarihli 33471 sayılı Resmî Gazete'de 1 Ocak 2027 itibarıyla yürürlüğe girecek üç önemli ekonomik düzenleme yayımlanarak kesinleşti: 2027 asgari ücret kararı, %27,83 Yeniden Değerleme Oranı (YDO) ile güncellenen 2027 Tüketici Hakem Heyeti parasal sınırı ve ikinci el araç ticaretindeki 6 ay / 6 bin kilometre yönetmeliği değişikliği.",
          ],
          bullets: [
            "2027 Tüketici Hakem Heyeti Sınırı 237.000 TL Oldu: 1 Ocak 2027'den itibaren değeri 237.000 TL'nin altındaki kredi kartı aidatı, banka masrafı, e-ticaret ve ayıplı mal uyuşmazlıklarında mahkemeye gitmeden ücretsiz Tüketici Hakem Heyeti'ne başvurulabilecek (237.000 TL üzeri için arabuluculuk şart).",
            "2027 Asgari Ücret Resmî Gazete'de Kesinleşti: Günlük brüt 1.432,20 TL, aylık brüt 42.966,00 TL, net 36.521,10 TL ve aylık işveren desteği 2.270 TL resmen yayımlandı.",
            "2. El Araçta 6 Ay / 6 Bin Km Kalktı: İlk tescilden itibaren satış kısıtlaması 6 aydan 4 aya indirildi, 6 bin kilometre şartı tamamen kaldırıldı; liste fiyatı üstü ilan kısıtlaması ise 1 Temmuz 2027'ye uzatıldı.",
          ],
        },
        {
          heading: "2. TCMB Rezervleri (143,26 Milyar $) ve Bankacılık Mevduat Verisi",
          paragraphs: [
            "TCMB'nin 24 Aralık 2026'da yayımladığı haftalık Para ve Banka İstatistikleri'ne göre 18 Aralık haftasında toplam rezervler 1 milyar 41 milyon dolarlık değişimle 143 milyar 260 milyon dolar oldu (brüt döviz 57 milyar 78 milyon $, altın 86 milyar 182 milyon $, net uluslararası rezervler 34,33 milyar $).",
            "Bankacılık sektöründeki toplam mevduat 196,6 milyar TL artışla 34 trilyon 650,9 milyar TL'ye yükselirken, parite etkisinden arındırılmış yurt içi yerleşik döviz mevduatı haftalık 1 milyar 675 milyon dolar arttı.",
          ],
        },
      ],
      faqs: [
        {
          question: "2027 Tüketici Hakem Heyeti başvuru sınırı kaç TL oldu?",
          answer:
            "25 Aralık 2026 tarihli 33471 sayılı Resmî Gazete tebliğine göre %27,83 yeniden değerleme oranı uygulanarak 1 Ocak 2027'den itibaren geçerli parasal sınır 237.000 TL oldu.",
        },
        {
          question: "İkinci el araçta 6 ay 6 bin km kuralı ne oldu?",
          answer:
            "Ticaret Bakanlığı'nın 25 Aralık 2026 Resmî Gazete yönetmelik değişikliğiyle 6 ay bekleme süresi 4 aya indirildi ve 6 bin kilometre şartı tamamen kaldırıldı. Liste fiyatı üzeri ilan kısıtlaması ise 1 Temmuz 2027'ye uzatıldı.",
        },
      ],
    },
  },
  {
    id: "bddk-11628-kredi-karti-limiti-2026-2027",
    publishedAt: "2026-12-26",
    updatedAt: "2026-12-26",
    relatedCalculatorId: "debt-restructuring",
    en: {
      slug: "turkey-bddk-11628-credit-card-limit-400k-rule",
      title: "BDDK Decision No. 11628: Unused Credit Card Limit Cuts Repealed & 400,000 TRY Transition Rule",
      seoTitle: "BDDK 11628 Credit Card Limits: 400K TRY Rule | FinValio",
      seoDescription:
        "BDDK Decision 11628 repeals mandatory cuts on unused credit card limits, sets a July 1, 2027 income check, and keeps rules up to 400,000 TRY per bank.",
      excerpt:
        "How BDDK Decision No. 11628 protects unused credit card limits ahead of April 2027 Basel III rules and defines the 400,000 TRY per-bank limit transition through July 1, 2027.",
      readTimeMin: 4,
      categoryLabel: "Banking & Credit",
      sections: [
        {
          heading: "What BDDK Decision No. 11628 Changes for Cardholders",
          paragraphs: [
            "Turkey's Banking Regulation and Supervision Agency (BDDK) published Board Decision No. 11628 (dated Dec 24, 2026; officially announced Dec 25–26, 2026), revising the January 29, 2026 credit card limit framework (Decision No. 11367).",
            "Citing international Basel III capital adequacy rules taking effect on April 1, 2027—which apply a 10% credit conversion factor to unused retail credit card limits—BDDK repealed the requirement to cut existing unused card limits.",
          ],
          bullets: [
            "Unused Limit Cuts Repealed: Existing unused credit card limits will no longer face forced automatic reductions.",
            "July 1, 2027 Income Verification Deadline: Banks have until July 1, 2027 to establish verified income data-sharing infrastructure.",
            "400,000 TRY Per-Bank Transition Limit: Until July 1, 2027, customer-initiated new card and limit-increase requests up to 400,000 TRY per bank continue under existing practices.",
            "48-Month Restructuring Note: Under BDDK's Dec 17, 2026 restructuring package (2.94% monthly cap), restructured cards still cannot receive limit increases until 50% of the restructured debt is paid.",
          ],
        },
      ],
      faqs: [
        {
          question: "Will my unused credit card limit be reduced automatically?",
          answer:
            "No. Under BDDK Decision No. 11628, the provisions of Decision No. 11367 requiring reductions of unused credit card limits were repealed ahead of April 1, 2027 Basel III implementation.",
        },
        {
          question: "Does the 400,000 TRY threshold apply across all banks combined?",
          answer:
            "No. BDDK clarified that the 400,000 TRY transition rule through July 1, 2027 applies on a per-bank basis for customer-requested allocations and limit increases, subject to each bank's underwriting.",
        },
      ],
    },
    tr: {
      slug: "bddk-11628-kredi-karti-limiti-400-bin-tl-ve-kullanilmayan-limit-karari",
      title: "BDDK 11628 Sayılı Kredi Kartı Limiti Kararı: Kullanılmayan Limit Düşüşü Kalktı, 400 Bin TL & 1 Temmuz 2027 Kuralı",
      seoTitle: "BDDK 11628 Kredi Kartı Limiti & 400 Bin TL | FinValio",
      seoDescription:
        "BDDK 11628 kararı: Kullanılmayan kart limitlerinin düşürülmesi iptal edildi, gelir teyidi için 1 Temmuz 2027'ye kadar banka bazında 400.000 TL sınırı geldi.",
      excerpt:
        "BDDK'nın 11628 sayılı kurul kararıyla kredi kartlarında kullanılmayan limitlerin düşürülmesinin iptali, banka bazında 400.000 TL geçiş kuralı ve 48 ay yapılandırmada %50 limit kuralı farkı.",
      readTimeMin: 4,
      categoryLabel: "Kredi & Bankacılık",
      sections: [
        {
          heading: "1. BDDK 11628 Sayılı Kararda Kesinleşen 3 Kritik Madde",
          paragraphs: [
            "Bankacılık Düzenleme ve Denetleme Kurumu (BDDK), 29 Ocak 2026 tarihli 11367 sayılı karar kapsamında getirilen kredi kartı limit kısıtlamalarını güncelleyen 11628 sayılı Kurul Kararını (24 Aralık 2026 tarihli, 25–26 Aralık'ta resmen duyurulan) yayımladı.",
            "1 Nisan 2027'de yürürlüğe girecek Basel III standartları çerçevesinde bireysel kredi kartlarının kullanılmayan limit kısımlarına %10 kredi dönüşüm oranı uygulanacağı dikkate alınarak, mevcut kartların kullanılmayan limitlerinin düşürülmesi hükmü yürürlükten kaldırıldı.",
          ],
          bullets: [
            "Kullanılmayan Limitler Düşürülmeyecek: Mevcut kredi kartlarındaki kullanılmayan yüksek limitlerin otomatik azaltılması zorunluluğu tamamen kaldırıldı.",
            "Gelir Teyidi İçin 1 Temmuz 2027 Süresi: Bankaların müşterilerin gelirlerini doğrulanabilir verilerle teyit edeceği teknik altyapıyı kurması için 1 Temmuz 2027'ye kadar süre tanındı.",
            "Banka Bazında 400.000 TL Geçiş Sınırı: 1 Temmuz 2027'ye kadar olan geçiş sürecinde, ilgili banka bazında 400.000 TL'ye kadar olan müşteri talepli yeni kart tahsisi ve limit artışı başvurularında mevcut uygulamalar sürecek (tüm bankalar toplamı değil, banka bazındadır).",
          ],
        },
        {
          heading: "2. 48 Ay Borç Yapılandırmada %50 Limit Kuralı Devam Ediyor mu?",
          paragraphs: [
            "Evet. 11628 sayılı karar normal kart limitlerini rahatlatsa da, 17 Aralık 2026 BDDK borç yapılandırma kararı kapsamında borcunu %2,94 azami faizle 48 aya kadar yapılandıran kartlarda, yapılandırılan borcun en az %50'si ödenene kadar limit artışı yapılamaması kuralı geçerliliğini koruyor.",
            "Kendi yapılandırma taksidinizi ve limitinizin kaçıncı ayda açılacağını yukarıdaki ücretsiz FinValio Borç Yapılandırma Hesaplayıcısı ile anında görebilirsiniz.",
          ],
        },
      ],
      faqs: [
        {
          question: "Kullanılmayan kredi kartı limitim otomatik olarak düşürülecek mi?",
          answer:
            "Hayır. BDDK'nın 11628 sayılı kararıyla, daha önce 11367 sayılı kararda yer alan mevcut kredi kartlarının kullanılmayan limitlerinin azaltılmasına ilişkin hükümler yürürlükten kaldırıldı.",
        },
        {
          question: "400.000 TL sınırı tüm kartların toplamı mı, yoksa banka başına mı?",
          answer:
            "BDDK duyurusuna göre 1 Temmuz 2027'ye kadar geçerli 400.000 TL geçiş sınırı tüm bankalardaki toplamı değil, ilgili banka bazındaki bireysel limiti ifade etmektedir ve müşterinin kendi limit/kart taleplerinde banka değerlendirmesine tabidir.",
        },
      ],
    },
  },
  {
    id: "irs-2027-mileage-and-1000-child-account-td-10062",
    publishedAt: "2026-12-30",
    updatedAt: "2026-12-30",
    relatedCalculatorId: "compound",
    en: {
      slug: "irs-2027-mileage-rates-and-1000-child-seed-td-10062-guide",
      title: "IRS TD 10062 ($1,000 Child Seed Rule) & 2027 Standard Mileage Rate (76.5¢/mi)",
      seoTitle: "IRS TD 10062 $1,000 Child Account & 2027 Mileage (76.5¢) | FinValio",
      seoDescription:
        "Dec 29–30, 2026 IRS updates: Final TD 10062 rules require Form 4547 election for the $1,000 IRC § 6434 child seed contribution, and 2027 business mileage rises to 76.5 cents/mile.",
      excerpt:
        "Everything finalized by Treasury & IRS on Dec 29–30, 2026: why the $1,000 Section 6434 child seed is NOT automatic, 18-year compounding math, and 2027 mileage rates.",
      readTimeMin: 4,
      categoryLabel: "US Tax & Investing",
      sections: [
        {
          heading: "Treasury Decision 10062: $1,000 Child Seed Contribution Requires Active Election",
          paragraphs: [
            "Published in the Federal Register on December 30, 2026 (following Treasury/IRS release on December 29), Treasury Decision 10062 finalizes 26 CFR § 301.6434-1 for the $1,000 federal pilot contribution ('Trump Accounts' under IRC Section 530A & 6434) covering eligible U.S. citizen children with valid SSNs born January 1, 2025 through December 31, 2028.",
            "Crucially, TD 10062 confirms that the $1,000 seed is NOT paid automatically: a parent or authorized individual must actively file Form 4547 (or use the designated IRS electronic election) before December 31 of the year the child turns 17. Late-election Section 9100 relief is explicitly unavailable.",
          ],
          bullets: [
            "18-Year Compounding Example: A single $1,000 seed growing at 8% annually reaches ~$3,996 at age 18 (or ~$42,300 with an added $100/month family contribution).",
            "2027 IRS Standard Mileage (IR-2026-155): Business rises to 76.5¢/mile (+0.5¢); Medical & qualified military moving drop to 22.5¢/mile (-1¢); Charity remains 14¢/mile.",
            "Turkey Dec 30 Official Gazette (No. 33476): 2027 CPA (SMMM/YMM) minimum fee tariffs and Climate/Energy administrative fines adjusted +27.83% (YDO); Marmaray, Başkentray & İZBAN free on Jan 1, 2027.",
          ],
        },
      ],
      faqs: [
        {
          question: "Is the $1,000 federal Section 6434 contribution deposited automatically?",
          answer:
            "No. Under Treasury Decision 10062 (Dec 30, 2026), an authorized parent or guardian must submit an active election (Form 4547 or IRS portal) by December 31 of the year the child turns 17.",
        },
        {
          question: "What is the 2027 IRS business mileage rate?",
          answer:
            "Effective January 1, 2027 under IRS IR-2026-155, the optional standard mileage rate is 76.5 cents per mile for business driving, 22.5 cents for medical or military moving, and 14 cents for charity.",
        },
      ],
    },
    tr: {
      slug: "abd-irs-2027-1000-dolar-cocuk-hesabi-ve-30-aralik-resmi-gazete",
      title: "ABD'den $1.000 Çocuk Hesabı Kuralı (TD 10062), 2027 IRS Mil İndirimi & 30 Aralık Resmî Gazete",
      seoTitle: "ABD $1.000 Çocuk Hesabı (TD 10062) & 30 Aralık Resmî Gazete | FinValio",
      seoDescription:
        "29–30 Aralık 2026 resmî kararları: ABD Hazine/IRS $1.000 çocuk hesabı için Form 4547 başvurusu şartı, 2027 mil gideri (76,5 sent) ve 30 Aralık Türkiye Resmî Gazete (%27,83 YDO cezalar).",
      excerpt:
        "30 Aralık 2026 itibarıyla ABD Hazine & IRS'in kesinleştirdiği $1.000 çocuk yatırım hesabı (TD 10062) başvuru şartı, 18 yıllık bileşik getiri hesabı ve 30 Aralık Resmî Gazete özetleri.",
      readTimeMin: 4,
      categoryLabel: "ABD Vergi & Yatırım",
      sections: [
        {
          heading: "1. ABD Hazine & IRS Final Kuralı (TD 10062): $1.000 Otomatik Yatmayacak!",
          paragraphs: [
            "ABD Hazine Bakanlığı ve IRS, 30 Aralık 2026 Federal Register sayısında yayımlanan TD 10062 kesin düzenlemesiyle IRC Madde 6434 kapsamındaki 1.000 dolarlık çocuk yatırım hesabı katkı kurallarını netleştirdi. 1 Ocak 2025 – 31 Aralık 2028 arasında doğan uygun ABD vatandaşı çocuklar için geçerli bu program yaklaşık 15 milyon çocuğu kapsıyor.",
            "En kritik nokta: Bu 1.000 dolarlık devlet katkısı otomatik olarak yatırılmıyor; ebeveyn veya yasal vasinin Form 4547 ile aktif başvuru/seçim yapması zorunlu. 18 yılda yıllık %8 getiriyle bu başlangıç katkısı ek ödeme olmadan yaklaşık 3.996 dolara ulaşıyor.",
          ],
          bullets: [
            "IRS 2027 Standart Mil Gider İndirimi (IR-2026-155): İş amaçlı sürüş 76,5 sent/mil (+0,5 sent), sağlık/askeri taşınma 22,5 sent/mil, bağış amaçlı sürüş 14 sent/mil.",
            "30 Aralık 2026 Resmî Gazete (33476 Sayılı): 2027 SMMM/YMM Asgari Ücret Tarifesi yayımlandı; İklim ve Enerji Verimliliği kanunlarındaki idari para cezaları %27,83 YDO ile artırıldı.",
            "1 Ocak 2027 Ücretsiz Ulaşım: Başkentray, Marmaray, İZBAN ve ilgili raylı hatlar 1 Ocak Cuma günü ücretsiz olacak.",
          ],
        },
      ],
      faqs: [
        {
          question: "ABD TD 10062 kapsamındaki $1.000 çocuk katkısı otomatik mi ödeniyor?",
          answer:
            "Hayır. 30 Aralık 2026 kesin kuralına göre otomatik ödeme yapılmaz; çocuğun 17 yaşını doldurduğu yılın 31 Aralık tarihine kadar Form 4547 üzerinden aktif başvuru yapılması gerekir.",
        },
        {
          question: "30 Aralık 2026 Resmî Gazete'de 2027 gelir vergisi dilimleri açıklandı mı?",
          answer:
            "Hayır. 30 Aralık 2026 tarihli 33476 sayılı sayıda SMMM/YMM asgari ücret tarifesi ve %27,83 YDO cezaları yer aldı; 2027 GİB Gelir Vergisi Dilimleri ve MTV tarifeleri yıl sonu mükerrer sayı için takip edilmektedir.",
        },
      ],
    },
  },
  {
    id: "resmi-gazete-31-aralik-2026-sifir-stopaj-ve-otv-freni",
    publishedAt: "2026-12-31",
    updatedAt: "2026-12-31",
    relatedCalculatorId: "deposit",
    en: {
      slug: "turkey-2027-gov-bond-zero-stopaj-and-fuel-otv-freeze-guide",
      title: "Dec 31, 2026 Official Gazette: 0% Gov Bond Stopaj Extended & Fuel/Tobacco ÖTV Freeze",
      seoTitle: "Turkey 2027 0% Bond Stopaj & Fuel Tax Freeze (Gazette 33477) | FinValio",
      seoDescription:
        "Dec 31, 2026 Official Gazette No. 33477: Decree 12187 extends 0% withholding tax on Turkish gov bonds & sukuk through Dec 31, 2027, and freezes H1 2027 automatic fuel/tobacco ÖTV hikes.",
      excerpt:
        "How Turkey's Dec 31 Official Gazette decisions save 6,444 TRY per 1M TRY over 32 days vs 17.5% deposit stopaj, plus the 6-month fuel ÖTV freeze and Fed Dec minutes.",
      readTimeMin: 4,
      categoryLabel: "Investing & Tax",
      sections: [
        {
          heading: "Decree No. 12187: 0% Withholding Tax on Government Bonds & Sukuk Through 2027",
          paragraphs: [
            "Published in Official Gazette No. 33477 on December 31, 2026, Presidential Decree No. 12187 extends the 0% withholding tax (stopaj) incentive on interest and gains from Turkish government bonds (Devlet Tahvili), Treasury bills (Hazine Bonosu), and lease certificates (Kira Sertifikası) acquired between January 1 and December 31, 2027.",
            "Compared with the standard 17.5% stopaj on ≤6-month TRY bank deposits, 0% stopaj leaves an extra 6,443.84 TRY in your pocket on every 1,000,000 TRY invested for 32 days at a 42% gross annual yield.",
          ],
          bullets: [
            "0% Gov Bond & Sukuk Stopaj: Extended through Dec 31, 2027 (Decree No. 12187).",
            "H1 2027 Fuel & Tobacco ÖTV Freeze: Automatic PPI-linked ÖTV hikes on gasoline, diesel, LPG, and tobacco are suspended for Jan–Jun 2027 (cigarette rate set at 40%, fixed tax 28.05 TRY, effective Jan 4, 2027).",
            "Decree No. 12188: Corporate equity participation gain exemption adjusted to 0% under KVK Art. 5/1-e.",
            "US Federal Reserve (Dec 30 FOMC Minutes): Unanimous 12–0 hike to 4.00%–4.25%; nearly all officials see further hikes likely if inflation persists.",
          ],
        },
      ],
      faqs: [
        {
          question: "How much tax does 0% bond stopaj save compared to a 17.5% TRY deposit?",
          answer:
            "On 1,000,000 TRY at 42% gross annual rate for 32 days, 17.5% deposit stopaj deducts 6,443.84 TRY in tax, whereas 0% stopaj on government bonds or sukuk keeps the full 36,821.92 TRY gross return.",
        },
        {
          question: "Will fuel prices face an automatic PPI tax hike in January 2027?",
          answer:
            "No. Official Gazette No. 33477 (Dec 31, 2026) suspended the automatic 6-month PPI-linked ÖTV adjustment for fuel and tobacco products during January–June 2027.",
        },
      ],
    },
    tr: {
      slug: "31-aralik-2026-resmi-gazete-tahvil-sifir-stopaj-ve-otv-freni",
      title: "31 Aralık 2026 Resmî Gazete: Tahvil & Kira Sertifikasında %0 Stopaj Uzadı, Akaryakıta 6 Ay ÖTV Freni!",
      seoTitle: "Tahvilde %0 Stopaj Uzadı & Akaryakıt ÖTV Freni (31 Aralık RG) | FinValio",
      seoDescription:
        "31 Aralık 2026 Resmî Gazete (33477): 12187 sayılı kararla tahvil/bono/kira sertifikasında %0 stopaj 31 Aralık 2027'ye uzadı; akaryakıt ve tütünde ilk 6 ay otomatik ÖTV zammı yok.",
      excerpt:
        "31 Aralık 2026 Resmî Gazete kararlarıyla 1 milyon TL'de 6.444 TL vergi avantajı sağlayan %0 stopaj uzatması, 6 aylık akaryakıt ÖTV freni ve Fed tutanakları özeti.",
      readTimeMin: 4,
      categoryLabel: "Yatırım & Vergi",
      sections: [
        {
          heading: "1. 12187 Sayılı Karar: Devlet Tahvili & Kira Sertifikasında %0 Stopaj 2027 Sonuna Uzadı",
          paragraphs: [
            "31 Aralık 2026 tarihli 33477 sayılı Resmî Gazete'de yayımlanan 12187 sayılı Cumhurbaşkanı Kararı ile 1 Ocak 2027'den itibaren iktisap edilen devlet tahvili, Hazine bonosu ve Hazine varlık kiralama şirketlerince ihraç edilen kira sertifikalarındaki %0 stopaj avantajı 31 Aralık 2027'ye kadar uzatıldı.",
            "6 aya kadar vadeli standart TL mevduatta %17,5 stopaj kesilirken; yıllık %42 brüt getiriyle 1.000.000 TL'de 32 günde mevduatta 6.443,84 TL vergi kesilirken %0 stopajlı devlet tahvilinde bu tutarın tamamı yatırımcının cebinde kalıyor.",
          ],
          bullets: [
            "Tahvil / Bono / Kira Sertifikası Stopajı: 31 Aralık 2027'ye kadar %0 (Karar 12187).",
            "Akaryakıt & Sigara ÖTV Freni: Benzin, motorin, LPG ve tütünde 2027 ilk 6 ayda (Ocak–Haziran) Yİ-ÜFE'ye bağlı otomatik maktu ÖTV artışı uygulanmayacak (sigarada oran %40, maktu vergi 28,05 TL — 4 Ocak 2027 yürürlük).",
            "Kurumlar Vergisi & Ar-Ge (Karar 12188–12189): İştirak hissesi satış istisnası %0 olarak belirlendi; Ar-Ge/Teknokent uzaktan çalışma stopaj teşviki düzenlendi.",
            "SGK Borçlanma Son Gün & Fed Tutanakları: Doğum/askerlik borçlanmasını 2026 tarifesinden yapmak için bugün (31 Aralık) son gün; dün akşamki Fed FOMC tutanaklarında ise %4,00–%4,25 sonrası ek faiz artışı mesajı öne çıktı.",
          ],
        },
      ],
      faqs: [
        {
          question: "Tahvil ve kira sertifikasında %0 stopaj mevduata göre ne kadar avantaj sağlar?",
          answer:
            "Yıllık %42 brüt getiri üzerinden 1.000.000 TL için 32 günde %17,5 mevduat stopajında 6.443,84 TL vergi kesilir; %0 stopajlı devlet tahvili ve kira sertifikasında 36.821,92 TL brüt getirinin tamamı net olarak ele geçer.",
        },
        {
          question: "Ocak 2027'de benzin ve motorine otomatik ÖTV zammı gelecek mi?",
          answer:
            "Hayır. 31 Aralık 2026 tarihli 33477 sayılı Resmî Gazete kararıyla akaryakıt ve tütün ürünlerinde 2027 yılının ilk 6 ayında (Ocak–Haziran) ÜFE kaynaklı otomatik maktu ÖTV artışının uygulanmamasına karar verildi.",
        },
      ],
    },
  },
  {
    id: "gib-2027-vergi-dilimleri-yemek-harclar-resmi-gazete",
    publishedAt: "2027-01-01",
    updatedAt: "2027-01-01",
    relatedCalculatorId: "salary",
    en: {
      slug: "turkey-2027-income-tax-brackets-meal-allowance-imei-fees-guide",
      title: "Jan 1, 2027 Official Turkey Tax Brackets (240K–6.7M), Meal 418 TRY, IMEI 69,358 TRY & MTV",
      seoTitle: "Turkey 2027 Tax Brackets (240K TRY), Meal & IMEI Fees | FinValio",
      seoDescription:
        "Official 337 Series GVK & MTV 59 Communiqués effective Jan 1, 2027: Turkey wage tax brackets (240K/500K/1.9M/6.7M), 418 TRY daily meal card, 74K rent exemption, 69,358 TRY IMEI & 1,590 TRY exit fee.",
      excerpt:
        "Complete Jan 1, 2027 official numbers from Official Gazette No. 33477 (5th Mükerrer): GVK 337 tax brackets, meal & commute exemptions, IMEI/passport/MTV fees, and TCMB card tiers.",
      readTimeMin: 5,
      categoryLabel: "Salary & Tax",
      sections: [
        {
          heading: "Official 2027 Turkey Income Tax Brackets (337 Series GVK Communiqué)",
          paragraphs: [
            "Published in the 5th Mükerrer issue of Official Gazette No. 33477 (Dec 31, 2026) and effective January 1, 2027, Turkey raised progressive wage income tax brackets by 27.83% (YDO) alongside the 42,966 TRY gross (36,521.10 TRY net) minimum wage exemption.",
          ],
          bullets: [
            "2027 Wage Brackets: 15% up to 240,000 TRY | 20% to 500,000 TRY | 27% to 1,900,000 TRY | 35% to 6,700,000 TRY | 40% above (non-wage 27% cap: 1,270,000 TRY).",
            "2027 Daily Meal & Commute Exemptions: 380 TRY/day excl. VAT (418 TRY/day incl. 10% VAT = 9,196 TRY/mo for 22 workdays); daily transit card exemption 200 TRY/day.",
            "2027 Housing Rent Income Exemption: 74,000 TRY/year (up from 58,000 TRY in 2026); disability monthly deductions: 15,000 / 8,900 / 3,800 TRY.",
            "2027 Statutory Fees & MTV (+27.83%): IMEI phone registration 69,358 TRY; departure fee 1,590 TRY; 3+ yr passport total 18,869.50 TRY (17,142.50 fee + 1,727 book); Class B license fee 8,634.40 TRY (+2,160 card); MTV min 758 TRY – max 350,784 TRY.",
            "TCMB Jan 1 Card Debt Rate Tiers: Low tier raised from 30K to 40,000 TRY; mid tier 40K–200K TRY; top tier >200K TRY. US Jan 1: 2027 401(k) limit $25,500, Saver's Match starts, and 3.6% SSA COLA active.",
          ],
        },
      ],
      faqs: [
        {
          question: "What is Turkey's first 2027 income tax bracket?",
          answer:
            "Under the 337 Series GVK Communiqué effective January 1, 2027, the 15% bracket covers up to 240,000 TRY of cumulative taxable income (up from 190,000 TRY in 2026).",
        },
        {
          question: "What are the 2027 IMEI registration and departure fees in Turkey?",
          answer:
            "Starting January 1, 2027, IMEI registration is 69,358 TRY and the international departure fee is 1,590 TRY (travelers who paid 1,250 TRY in 2026 have until Jan 10, 2027 without paying the difference).",
        },
      ],
    },
    tr: {
      slug: "1-ocak-2027-resmi-vergi-dilimleri-yemek-istisnasi-imei-pasaport-mtv",
      title: "1 Ocak 2027 Resmî Rakamları: Gelir Vergisi Dilimleri (240K–6,7M TL), Yemek 418 TL, IMEI 69.358 TL & MTV",
      seoTitle: "2027 Gelir Vergisi Dilimleri, Yemek İstisnası, IMEI & Harçlar | FinValio",
      seoDescription:
        "337 Seri No.lu GVK Tebliği ve 59 Seri No.lu MTV Tebliği (1 Ocak 2027 yürürlük): 240.000 TL vergi dilimi, 418 TL günlük yemek, 200 TL yol, 74.000 TL kira istisnası, 69.358 TL IMEI ve pasaport/ehliyet harçları.",
      excerpt:
        "1 Ocak 2027 itibarıyla yürürlüğe giren 337 Seri No.lu Gelir Vergisi Tebliği ve 59 Seri No.lu MTV Tebliği'ndeki tüm kesin vergi dilimleri, istisnalar ve harç tarifeleri.",
      readTimeMin: 5,
      categoryLabel: "Maaş & Vergi",
      sections: [
        {
          heading: "1. 2027 Ücret ve Ücret Dışı Gelir Vergisi Dilimleri (337 Seri No.lu Tebliğ)",
          paragraphs: [
            "31 Aralık 2026 tarihli 33477 sayılı 5. Mükerrer Resmî Gazete'de yayımlanan 337 Seri No.lu Gelir Vergisi Genel Tebliği ile 1 Ocak 2027'den itibaren tüm çalışanların bordrosunda uygulanacak yeni vergi dilimleri kesinleşti. Yeni 42.966 TL brüt asgari ücret vergi istisnası ve genişleyen 240.000 TL ilk dilim sayesinde 2027 yılında aynı brüt maaşı alanların net kazancı artıyor.",
          ],
          bullets: [
            "2027 Ücret Gelirleri Dilimleri: 240.000 TL'ye kadar %15 | 500.000 TL'ye kadar %20 | 1.900.000 TL'ye kadar %27 | 6.700.000 TL'ye kadar %35 | 6.700.000 TL üzeri %40.",
            "2027 Ücret Dışı Gelir Dilimleri: 240.000 TL (%15), 500.000 TL (%20), 1.270.000 TL (%27), 6.700.000 TL (%35), üzeri (%40).",
            "2027 Yemek & Yol İstisnası: Günlük yemek KDV hariç 380 TL / KDV dahil 418 TL (22 günde 9.196 TL); günlük yol kartı istisnası 200 TL (2026'da 158 TL idi).",
            "2027 Konut Kira İstisnası & Engellilik İndirimi: Konut kira gelir istisnası 74.000 TL (2026: 58.000 TL); engellilik indirimleri 1. derece 15.000 TL, 2. derece 8.900 TL, 3. derece 3.800 TL.",
          ],
        },
        {
          heading: "2. 2027 IMEI, Pasaport, Ehliyet, Çıkış Harcı, MTV ve TCMB Kart Sınırları",
          paragraphs: [
            "1 Ocak 2027 itibarıyla Harçlar Kanunu maktu tutarları ve 59 Seri No.lu MTV Tebliği kapsamında Motorlu Taşıtlar Vergisi %27,83 YDO oranıyla güncellendi. Ayrıca TCMB'nin 1 Ocak 2027 kredi kartı borç faiz dilimlerinde alt sınır 30.000 TL'den 40.000 TL'ye, orta dilim 40.000–200.000 TL aralığına yükseldi.",
          ],
          bullets: [
            "IMEI Kayıt Ücreti: 69.358 TL | Yurt Dışı Çıkış Harcı: 1.590 TL (2026'da ödeyenler 10 Ocak 2027'ye kadar fark ödemez).",
            "Pasaport Toplamları (1.727 TL defter dahil): 6 ay 5.314,50 TL | 1 yıl 6.971,80 TL | 2 yıl 10.289,60 TL | 3 yıl 13.891,30 TL | 3+ yıl (10 yıl) 18.869,50 TL.",
            "Ehliyet Harçları (2.160 TL değerli kâğıt hariç): B Sınıfı 8.634,40 TL | A/A1/A2 Sınıfı 2.863,20 TL.",
            "2027 MTV (Seri No: 59): En düşük 758 TL (16+ yaş ≤1300 cc) — en yüksek 350.784 TL.",
          ],
        },
      ],
      faqs: [
        {
          question: "2027 gelir vergisi ilk dilimi ve yemek istisnası kaç TL oldu?",
          answer:
            "337 Seri No.lu Tebliğ ile 1 Ocak 2027'den itibaren ücretlilerde %15 ilk vergi dilimi 240.000 TL'ye çıktı; günlük yemek istisnası KDV hariç 380 TL (yemek kartı KDV dahil 418 TL), yol istisnası 200 TL oldu.",
        },
        {
          question: "2027 pasaport, IMEI ve yurt dışı çıkış harcı ne kadar oldu?",
          answer:
            "1 Ocak 2027 itibarıyla IMEI kayıt ücreti 69.358 TL, yurt dışı çıkış harcı 1.590 TL, 3+ yıllık pasaport (harç + 1.727 TL defter dahil) 18.869,50 TL oldu.",
        },
      ],
    },
  },
  {
    id: "tcmb-2-ocak-2027-temerrut-faizi-kart-dilimleri-eft-tarifesi",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    relatedCalculatorId: "card-minimum-interest",
    en: {
      slug: "turkey-cbrt-2027-commercial-default-41-card-tiers-eft-fees",
      title: "Jan 2, 2027 Official Gazette 33478: 41% Late Default Rate, 2,190 TRY Fee & New Card Tiers",
      seoTitle: "Turkey 2027 CBRT 41% Default Rate, Card Interest Tiers & EFT Fees | FinValio",
      seoDescription:
        "Official Jan 2, 2027 Resmî Gazete No. 33478: CBRT lowers commercial late-payment default rate from 43% to 41% and raises minimum collection cost to 2,190 TRY, alongside Jan 1 credit card interest tiers (3.08%-4.08%) and EFT/FAST fees (9.64-241.29 TRY).",
      excerpt:
        "Official Gazette No. 33478 (Jan 2, 2027) sets Turkey's 2027 commercial late-payment default rate at 41% (min 2,190 TRY fee), while CBRT updates card debt tiers to 40K/200K TRY and EFT/FAST caps.",
      readTimeMin: 4,
      categoryLabel: "Loans & Cards",
      sections: [
        {
          heading: "Jan 2, 2027 Official Gazette 33478: 41% Default Interest & 2,190 TRY Collection Fee",
          paragraphs: [
            "Published in Official Gazette No. 33478 on January 2, 2027 (effective January 1, 2027) under Turkish Commercial Code Article 1530/7, the Central Bank of the Republic of Turkey (CBRT) reduced the statutory annual default interest rate for late commercial supply payments from 43% to 41%.",
          ],
          bullets: [
            "Annual Commercial Late-Payment Default Rate: 41% (down from 43% in 2026) when no contract clause applies.",
            "Minimum Debt Collection Expense Compensation: 2,190 TRY (up from 2,020 TRY in 2026) claimable from late payers.",
            "2027 Credit Card Statement Tiers (Effective Jan 1): ≤40,000 TRY at 3.08% contractual / 3.38% default; 40,001–200,000 TRY at 3.58% / 3.88%; >200,000 TRY at 4.08% / 4.38% (+15% KKDF & 15% BSMV).",
            "2027 Mobile/Internet EFT & FAST Fee Caps (+21%, excl. BSMV): 9.64 TRY up to 10,100 TRY; 19.31 TRY from 10,100.01 to 482,800 TRY; 241.29 TRY above 482,800 TRY.",
          ],
        },
      ],
      faqs: [
        {
          question: "What is Turkey's 2027 commercial late-payment default interest rate?",
          answer:
            "Per Official Gazette No. 33478 published January 2, 2027, the annual statutory commercial default rate under TCC Article 1530/7 is 41% (down from 43%), and the minimum collection expense fee is 2,190 TRY (up from 2,020 TRY).",
        },
        {
          question: "What are the 2027 Turkish credit card interest tiers?",
          answer:
            "Effective January 1, 2027, monthly contractual caps are 3.08% for statements ≤40,000 TRY, 3.58% for 40,001–200,000 TRY, and 4.08% above 200,000 TRY (default rates are +0.30 percentage points higher, before 15% KKDF and 15% BSMV).",
        },
      ],
    },
    tr: {
      slug: "2-ocak-2027-resmi-gazete-tcmb-temerrut-faizi-yuzde-41-kart-faiz-dilimleri-eft-ucretleri",
      title: "2 Ocak 2027 Resmî Gazete 33478: %41 Temerrüt Faizi, 2.190 TL Masraf & Yeni Kart/EFT Tarifesi",
      seoTitle: "2027 TCMB %41 Temerrüt Faizi, 40K-200K Kart Faizi & EFT Ücretleri | FinValio",
      seoDescription:
        "2 Ocak 2027 tarihli 33478 sayılı Resmî Gazete TCMB Tebliği: Ticari geç ödemelerde temerrüt faizi %41, asgari giderim tutarı 2.190 TL oldu. 1 Ocak 2027 kredi kartı %3,08–%4,08 faiz dilimleri ve 9,64–241,29 TL EFT/FAST tavanları.",
      excerpt:
        "33478 sayılı Resmî Gazete ile ticari geç ödeme temerrüt faizi %41'e inerken asgari tahsilat masrafı 2.190 TL'ye çıktı; TCMB kredi kartı dilimleri (40K/200K TL) ve EFT/FAST tavanları da yürürlüğe girdi.",
      readTimeMin: 4,
      categoryLabel: "Kredi & Kartlar",
      sections: [
        {
          heading: "1. 2 Ocak 2027 Resmî Gazete (33478): %41 Temerrüt Faizi ve 2.190 TL Asgari Giderim",
          paragraphs: [
            "2 Ocak 2027 tarihli ve 33478 sayılı Resmî Gazete'de yayımlanan TCMB Tebliği ile Türk Ticaret Kanunu'nun 1530. maddesi uyarınca mal ve hizmet tedarikinde geç ödemelere uygulanacak yıllık temerrüt faiz oranı 1 Ocak 2027'den geçerli olmak üzere %43'ten %41'e düşürüldü. Alacağın tahsili masrafları için borçludan talep edilebilecek asgari giderim tutarı ise 2.020 TL'den 2.190 TL'ye yükseltildi.",
          ],
          bullets: [
            "Ticari Geç Ödeme Temerrüt Faizi (TTK 1530/7): Sözleşmede aksi yoksa yıllık %41 (2026'da %43 idi).",
            "Alacak Tahsilatı Asgari Giderim Tutarı: 2.190 TL (2026'da 2.020 TL idi); şirket ve esnaf arası geç ödemelerde istenir.",
          ],
        },
        {
          heading: "2. 2027 Kredi Kartı Faiz Dilimleri (%3,08–%4,08) ve EFT/FAST Ücret Tavanları",
          paragraphs: [
            "1 Ocak 2027 itibarıyla bireysel kredi kartı dönem borcu sınırları 30 bin TL'den 40.000 TL'ye, üst sınır 180 bin TL'den 200.000 TL'ye yükseltildi. Aynı tarihte mobil ve internet bankacılığı EFT/FAST azami ücret tarifesi de %21 oranında güncellendi.",
          ],
          bullets: [
            "40.000 TL Altı Ekstre Borcu: Azami akdi faiz %3,08 | Azami gecikme faizi %3,38 (efektif vergilerle %4,004).",
            "40.000 – 200.000 TL Arası Ekstre Borcu: Azami akdi faiz %3,58 | Azami gecikme faizi %3,88 (efektif %4,654).",
            "200.000 TL Üzeri & KMH / Kurumsal Kartlar: Azami akdi faiz %4,08 | Azami gecikme faizi %4,38 (efektif %5,304); 48 ay borç yapılandırmada aylık %2,94 referans tavanı geçerlidir.",
            "2027 Mobil/İnternet EFT & FAST Tavanları (BSMV hariç): ≤10.100 TL için 9,64 TL | 10.100,01–482.800 TL için 19,31 TL | >482.800 TL için 241,29 TL (ATM: ≤10.100 TL 33,69 TL).",
          ],
        },
      ],
      faqs: [
        {
          question: "2 Ocak 2027 Resmî Gazete ile ticari temerrüt faizi ve giderim tutarı kaç oldu?",
          answer:
            "33478 sayılı Resmî Gazete'deki TCMB Tebliği ile 1 Ocak 2027'den geçerli yıllık ticari geç ödeme temerrüt faizi %41, alacak tahsili asgari giderim tutarı 2.190 TL oldu.",
        },
        {
          question: "2027 kredi kartı azami akdi faiz oranları ne kadar?",
          answer:
            "1 Ocak 2027 itibarıyla dönem borcu 40.000 TL altındaysa %3,08, 40.001–200.000 TL arasındaysa %3,58, 200.000 TL üzerindeyse %4,08 aylık akdi faiz uygulanır (üzerine %15 KKDF + %15 BSMV eklenir).",
        },
      ],
    },
  },
];

export function getGuideBySlug(locale: Locale, slug: string): GuideDefinition | undefined {
  return GUIDES.find((g) => g[locale].slug === slug);
}

export function getGuideUrl(guide: GuideDefinition, locale: Locale): string {
  const base = locale === "tr" ? "/tr/rehberler" : "/en/guides";
  return `${base}/${guide[locale].slug}`;
}
