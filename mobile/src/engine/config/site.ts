export const SITE_CONFIG = {
  name: "FinValio",
  domain: "finvalio.com",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://finvalio.com").replace(/\/$/, ""),
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  contactEmail: "contact@finvalio.com",
  social: {
    handle: "@finvalio",
    instagram: "https://www.instagram.com/finvalio/",
    x: "https://x.com/finvalio",
    youtube: "https://www.youtube.com/@finvalio",
    youtubeChannelId: "UCY0u6xATa2ClxBfEHXxyu7g",
  },
  apps: {
    amazonAppstore: "https://www.amazon.com/dp/B0HLX379HN",
    directApk: "https://github.com/muhammedkar07/finvalio/releases/latest",
  },
  foundedYear: 2026,
  dataYear: 2026,
  adsense: {
    clientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "ca-pub-9884500911447849",
    slots: {
      top: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP || "",
      inContent: process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_CONTENT || "",
      sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || "",
      bottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BOTTOM || "",
    },
  },
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
    "9iPW2WlQt9FOyRwRHhax6Pgzah71B_aKe5v6C6-FBHE",
  gaId: process.env.NEXT_PUBLIC_GA_ID || "G-DEQJPQK1QD",
  clarityId: process.env.NEXT_PUBLIC_CLARITY_ID || "zl6a430dn4",
} as const;

export const TR_2026_CONSTANTS = {
  year: 2026,
  minWageGross: 33030, // 2026 Aylık Brüt Asgari Ücret (TL)
  minWageNet: 28075.5, // 2026 Aylık Net Asgari Ücret (TL)
  sgkEmployeeRate: 0.14,
  unemploymentEmployeeRate: 0.01,
  sgkEmployerRate: 0.2075, // %20.75 (5 puan hazine teşviksiz ~%20.75, 5 puan indirimle %15.75)
  sgkEmployerIncentiveRate: 0.1575,
  unemploymentEmployerRate: 0.02,
  stampTaxRate: 0.00759, // Binde 7.59
  sgkUpperCapMonthly: 33030 * 7.5, // Brüt asgari ücretin 7.5 katı (247.725 TL)
  // 2026 Ücret Gelirleri Gelir Vergisi Dilimleri (GVK Madde 103)
  incomeTaxBrackets: [
    { limit: 190000, rate: 0.15 },
    { limit: 400000, rate: 0.2 },
    { limit: 1500000, rate: 0.27 },
    { limit: 5300000, rate: 0.35 },
    { limit: Infinity, rate: 0.4 },
  ],
  severanceCapH1: 64948.77, // 1 Ocak - 30 Haziran 2026
  severanceCapH2: 73729.87, // 1 Temmuz - 31 Aralık 2026
  defaultSeveranceCap: 73729.87,
} as const;

export const TR_2027_CONSTANTS = {
  year: 2027,
  minWageGross: 42966, // 2027 Aylık Brüt Asgari Ücret (TL)
  minWageNet: 36521.1, // 2027 Aylık Net Asgari Ücret (TL)
  sgkEmployeeRate: 0.14,
  unemploymentEmployeeRate: 0.01,
  sgkEmployerRate: 0.2175, // Teşviksiz %21,75 (imalat 5 puan indirimli %16,75, diğer sektör 2 puan indirimli %19,75)
  sgkEmployerIncentiveRate: 0.1675,
  sgkEmployer2PtRate: 0.1975,
  unemploymentEmployerRate: 0.02,
  stampTaxRate: 0.00759,
  sgkUpperCapMonthly: 42966 * 7.5, // 322.245 TL
  // 2027 Ücret Gelirleri Gelir Vergisi Dilimleri (337 Seri No.lu GVK Genel Tebliği)
  incomeTaxBrackets: [
    { limit: 240000, rate: 0.15 },
    { limit: 500000, rate: 0.2 },
    { limit: 1900000, rate: 0.27 },
    { limit: 6700000, rate: 0.35 },
    { limit: Infinity, rate: 0.4 },
  ],
  nonWageIncomeTaxBrackets: [
    { limit: 240000, rate: 0.15 },
    { limit: 500000, rate: 0.2 },
    { limit: 1270000, rate: 0.27 },
    { limit: 6700000, rate: 0.35 },
    { limit: Infinity, rate: 0.4 },
  ],
  dailyMealExemptionExclVat: 380,
  dailyMealExemptionInclVat: 418,
  dailyCommuteExemption: 200,
  rentIncomeExemption: 74000,
  disabilityDeductions: { degree1: 15000, degree2: 8900, degree3: 3800 },
} as const;

export const TR_2027_SGK_CONSTANTS = {
  year: 2027,
  minWageGross: 42966, // 23 Aralık 2026 ÇSGB Resmî Brüt Asgari Ücret
  minWageNet: 36521.1, // 23 Aralık 2026 ÇSGB Resmî Net Asgari Ücret
  dailyMinWageGross: 1432.2, // 42.966 / 30
  sgkUpperCapMonthly: 42966 * 7.5, // 322.245 TL
  employerSupportMonthly: 2270, // 2027 Aylık Asgari Ücret İşveren Desteği
  manufacturing5PtIncentiveCost: 51022.13, // 24 Aralık 2026 RG Karar 12145 ile 31.12.2027'ye uzatılan 5 puan indirimli imalat maliyeti
  otherSector2PtCost: 52311.11, // Diğer sektörler 2 puan indirimli işveren maliyeti
  noIncentiveCost: 53170.43, // Teşviksiz işveren maliyeti
  stampTaxRate: 0.00759,
  unemploymentFloorRatio: 0.4, // En düşük işsizlik maaşı: brüt asgari ücretin %40'ı
  unemploymentCapRatio: 0.8, // En yüksek işsizlik maaşı: brüt asgari ücretin %80'i
  gssRate: 0.06, // GSS primi: brüt asgari ücretin %6'sı (2.577,96 TL)
  gssIncomeTestDivisor: 3, // Ücretsiz GSS hane içi kişi başı gelir sınırı: brüt asgari ücret / 3 (14.322 TL)
  maternityBorrowingRate: 0.32, // Doğum borçlanması en düşük %32 (458,30 TL/gün)
  militaryBorrowingRate: 0.45, // Askerlik & yurt dışı borçlanması en düşük %45 (644,49 TL/gün)
  consumerArbitrationLimit: 237000, // 25 Aralık 2026 RG 33471: 2027 Tüketici Hakem Heyeti parasal sınırı
  usedCarHoldingMonths: 4, // 25 Aralık 2026 RG 33471: 6 aydan 4 aya indirildi, 6 bin km şartı kaldırıldı
  bddkCardLimitTransitionCap: 400000, // BDDK Karar 11628: 1 Temmuz 2027'ye kadar banka bazında 400.000 TL geçiş sınırı
  bddkCardIncomeVerifyDeadline: "2027-07-01",
  bddkUnusedLimitCutRepealed: true, // Kullanılmayan kart limitlerinin düşürülmesi kararı kaldırıldı (Basel III 1 Nisan 2027)
  govBondZeroStopajUntil: "2027-12-31", // 31 Aralık 2026 RG 33477 Karar 12187: DİBS ve kira sertifikası %0 stopaj
  govBondStopajPct: 0,
  depositStopaj6mPct: 17.5,
  fuelAutoOtvFreezeH12027: true, // 31 Aralık 2026 RG 33477: 2027 ilk 6 ay akaryakıt/tütün otomatik ÖTV zammı yok
} as const;

export const US_2026_CONSTANTS = {
  year: 2026,
  standardDeduction: {
    single: 16100,
    married: 32200,
    hoh: 24150,
  },
  brackets: {
    single: [
      { limit: 12400, rate: 0.1 },
      { limit: 50400, rate: 0.12 },
      { limit: 105700, rate: 0.22 },
      { limit: 201775, rate: 0.24 },
      { limit: 256225, rate: 0.32 },
      { limit: 640600, rate: 0.35 },
      { limit: Infinity, rate: 0.37 },
    ],
    married: [
      { limit: 24800, rate: 0.1 },
      { limit: 100800, rate: 0.12 },
      { limit: 211400, rate: 0.22 },
      { limit: 403550, rate: 0.24 },
      { limit: 512450, rate: 0.32 },
      { limit: 768700, rate: 0.35 },
      { limit: Infinity, rate: 0.37 },
    ],
    hoh: [
      { limit: 17700, rate: 0.1 },
      { limit: 67450, rate: 0.12 },
      { limit: 105700, rate: 0.22 },
      { limit: 201750, rate: 0.24 },
      { limit: 256200, rate: 0.32 },
      { limit: 640600, rate: 0.35 },
      { limit: Infinity, rate: 0.37 },
    ],
  },
  socialSecurityRate: 0.062,
  socialSecurityWageBase: 184500,
  medicareRate: 0.0145,
  additionalMedicareThreshold: {
    single: 200000,
    married: 250000,
    hoh: 200000,
  },
  additionalMedicareRate: 0.009,
} as const;

export const US_2027_IRS_CONSTANTS = {
  year: 2027,
  mileageBusinessCents: 76.5, // IRS IR-2026-155 (Dec 28/29, 2026)
  mileageMedicalCents: 22.5,
  mileageMovingCents: 22.5,
  mileageCharityCents: 14,
  section6434ChildSeedUsd: 1000, // Treasury Decision 10062 (Federal Register Dec 30, 2026)
  section6434ElectionForm: "Form 4547",
} as const;

export const TR_2027_TCMB_CONSTANTS = {
  year: 2027,
  commercialDefaultAnnualPct: 41, // Resmi Gazete No: 33478 (2 Ocak 2027), onceki %43
  commercialMinCollectionFeeTry: 2190, // TTK md. 1530/7, onceki 2.020 TL
  cardTiers: {
    lowMaxBalanceTry: 40_000,
    lowContractualPct: 3.08,
    lowDefaultPct: 3.38,
    midMaxBalanceTry: 200_000,
    midContractualPct: 3.58,
    midDefaultPct: 3.88,
    highContractualPct: 4.08,
    highDefaultPct: 4.38,
  },
  eftFastMobileMaxFeesTry: {
    tier1MaxTry: 10_100,
    tier1FeeTry: 9.64,
    tier2MaxTry: 482_800,
    tier2FeeTry: 19.31,
    tier3FeeTry: 241.29,
  },
} as const;
