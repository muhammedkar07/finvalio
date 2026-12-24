import { TR_2026_CONSTANTS, TR_2027_SGK_CONSTANTS } from "@/engine/config/site";

export interface TrUnemploymentInput {
  year?: 2027 | 2026;
  avgMonthlyGross4m: number;
  last3YearsPremiumDays: number;
}

export interface TrUnemploymentResult {
  year: 2027 | 2026;
  eligible: boolean;
  durationDays: number;
  durationMonths: number;
  rawMonthlyGross: number;
  monthlyGross: number;
  stampTax: number;
  monthlyNet: number;
  totalNetPayout: number;
  minMonthlyNetFloor: number;
  maxMonthlyNetCap: number;
  isFloorApplied: boolean;
  isCapApplied: boolean;
  compareOtherYearMonthlyNet: number;
  monthlyDiffVsOtherYear: number;
}

export type TrBorrowingType = "maternity" | "military" | "abroad";

export interface TrSgkBorrowingInput {
  year?: 2027 | 2026;
  borrowingType: TrBorrowingType;
  borrowingDays: number;
  baseMultiplier?: number; // 1.0 (taban) to 7.5 (SGK tavan)
  householdPerCapitaIncome: number;
  gssMonths?: number;
}

export interface TrSgkBorrowingResult {
  year: 2027 | 2026;
  borrowingType: TrBorrowingType;
  ratePct: number;
  dailyGrossBase: number;
  dailyCost: number;
  monthly30dCost: number;
  totalBorrowingCost: number;
  cost2026AtSameDays: number;
  cost2027AtSameDays: number;
  costDiff2027Vs2026: number;
  gssMonthlyPremium: number;
  gssFreeThreshold: number;
  isFreeGssEligible: boolean;
  annualGssCost: number;
  sgkMonthlyFloor: number;
  sgkMonthlyCeiling: number;
}

export interface UsUnemploymentInput {
  quarterlyHighGross: number;
  replacementRatePct: number;
  stateWeeklyMax: number;
  durationWeeks: number;
  federalTaxWithholdingPct: number;
}

export interface UsUnemploymentResult {
  avgWeeklyWage: number;
  rawWeeklyBenefit: number;
  weeklyGrossBenefit: number;
  isCapped: boolean;
  weeklyTaxWithheld: number;
  weeklyNetBenefit: number;
  monthlyGrossEstimate: number;
  totalGrossBenefit: number;
  totalNetBenefit: number;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function getMinWageGross(year: 2027 | 2026): number {
  return year === 2027 ? TR_2027_SGK_CONSTANTS.minWageGross : TR_2026_CONSTANTS.minWageGross;
}

function calcUnemploymentForYear(
  year: 2027 | 2026,
  avgMonthlyGross4m: number,
  last3YearsPremiumDays: number
) {
  const grossMin = getMinWageGross(year);
  const floorGross = grossMin * TR_2027_SGK_CONSTANTS.unemploymentFloorRatio;
  const capGross = grossMin * TR_2027_SGK_CONSTANTS.unemploymentCapRatio;
  const rawMonthlyGross = Math.max(0, avgMonthlyGross4m) * 0.4;

  const isFloorApplied = rawMonthlyGross < floorGross;
  const isCapApplied = rawMonthlyGross > capGross;
  const monthlyGross = Math.min(capGross, Math.max(floorGross, rawMonthlyGross));
  const stampTax = monthlyGross * TR_2027_SGK_CONSTANTS.stampTaxRate;
  const monthlyNet = monthlyGross - stampTax;

  const days = Math.max(0, Math.round(last3YearsPremiumDays));
  const durationDays = days >= 1080 ? 300 : days >= 900 ? 240 : days >= 600 ? 180 : 0;
  const durationMonths = durationDays / 30;
  const eligible = durationDays > 0;

  return {
    eligible,
    durationDays,
    durationMonths,
    rawMonthlyGross: round2(rawMonthlyGross),
    monthlyGross: round2(monthlyGross),
    stampTax: round2(stampTax),
    monthlyNet: round2(monthlyNet),
    totalNetPayout: round2(eligible ? monthlyNet * durationMonths : 0),
    minMonthlyNetFloor: round2(floorGross * (1 - TR_2027_SGK_CONSTANTS.stampTaxRate)),
    maxMonthlyNetCap: round2(capGross * (1 - TR_2027_SGK_CONSTANTS.stampTaxRate)),
    isFloorApplied,
    isCapApplied,
  };
}

/**
 * Turkey Law No. 4447 Unemployment Benefit (İŞKUR İşsizlik Maaşı)
 * - 40% of last 4-month average gross salary, capped at 80% of gross minimum wage
 * - Only 0.759% (binde 7.59) stamp tax is deducted
 * - 2027 official gross min wage: 42,966 TL -> net range 17,055.96 TL to 34,111.91 TL/mo
 */
export function calculateTrUnemployment(input: TrUnemploymentInput): TrUnemploymentResult {
  const year: 2027 | 2026 = input.year === 2026 ? 2026 : 2027;
  const otherYear: 2027 | 2026 = year === 2027 ? 2026 : 2027;

  const main = calcUnemploymentForYear(year, input.avgMonthlyGross4m, input.last3YearsPremiumDays);
  const other = calcUnemploymentForYear(otherYear, input.avgMonthlyGross4m, input.last3YearsPremiumDays);

  return {
    year,
    ...main,
    compareOtherYearMonthlyNet: other.monthlyNet,
    monthlyDiffVsOtherYear: round2(main.monthlyNet - other.monthlyNet),
  };
}

/**
 * Turkey 2027 & 2026 SGK Service Borrowing (Doğum %32 / Askerlik & Yurt Dışı %45)
 * and Universal Health Insurance (GSS = 6% of gross min wage; free if household per-capita <= 1/3 min wage)
 */
export function calculateTrSgkBorrowingAndGss(
  input: TrSgkBorrowingInput
): TrSgkBorrowingResult {
  const year: 2027 | 2026 = input.year === 2026 ? 2026 : 2027;
  const grossMin = getMinWageGross(year);
  const days = Math.max(0, Math.round(input.borrowingDays));
  const multiplier = Math.max(1, Math.min(7.5, input.baseMultiplier ?? 1));
  const rate =
    input.borrowingType === "maternity"
      ? TR_2027_SGK_CONSTANTS.maternityBorrowingRate
      : TR_2027_SGK_CONSTANTS.militaryBorrowingRate;

  const dailyGrossBase = (grossMin / 30) * multiplier;
  const dailyCost = dailyGrossBase * rate;
  const totalBorrowingCost = dailyCost * days;

  const cost2026AtSameDays = (TR_2026_CONSTANTS.minWageGross / 30) * multiplier * rate * days;
  const cost2027AtSameDays = (TR_2027_SGK_CONSTANTS.minWageGross / 30) * multiplier * rate * days;

  const gssMonthlyPremium = grossMin * TR_2027_SGK_CONSTANTS.gssRate;
  const gssFreeThreshold = grossMin / TR_2027_SGK_CONSTANTS.gssIncomeTestDivisor;
  const isFreeGssEligible = Math.max(0, input.householdPerCapitaIncome) <= gssFreeThreshold;
  const gssMonths = Math.max(0, Math.min(36, Math.round(input.gssMonths ?? 12)));

  return {
    year,
    borrowingType: input.borrowingType,
    ratePct: round2(rate * 100),
    dailyGrossBase: round2(dailyGrossBase),
    dailyCost: round2(dailyCost),
    monthly30dCost: round2(dailyCost * 30),
    totalBorrowingCost: round2(totalBorrowingCost),
    cost2026AtSameDays: round2(cost2026AtSameDays),
    cost2027AtSameDays: round2(cost2027AtSameDays),
    costDiff2027Vs2026: round2(cost2027AtSameDays - cost2026AtSameDays),
    gssMonthlyPremium: round2(gssMonthlyPremium),
    gssFreeThreshold: round2(gssFreeThreshold),
    isFreeGssEligible,
    annualGssCost: round2(isFreeGssEligible ? 0 : gssMonthlyPremium * gssMonths),
    sgkMonthlyFloor: grossMin,
    sgkMonthlyCeiling: round2(grossMin * 7.5),
  };
}

/**
 * US State Unemployment Insurance (UI) Benefit Estimator
 * - Uses high-quarter average weekly wage × replacement rate, capped at state weekly max
 * - Optional voluntary 10% IRS Form W-4V federal withholding
 */
export function calculateUsUnemployment(input: UsUnemploymentInput): UsUnemploymentResult {
  const highQ = Math.max(0, input.quarterlyHighGross);
  const avgWeeklyWage = highQ / 13;
  const replacement = Math.max(0, Math.min(100, input.replacementRatePct)) / 100;
  const stateMax = Math.max(0, input.stateWeeklyMax);
  const rawWeeklyBenefit = avgWeeklyWage * replacement;
  const weeklyGrossBenefit = Math.min(stateMax, rawWeeklyBenefit);
  const isCapped = rawWeeklyBenefit > stateMax;
  const taxRate = Math.max(0, Math.min(50, input.federalTaxWithholdingPct)) / 100;
  const weeklyTaxWithheld = weeklyGrossBenefit * taxRate;
  const weeklyNetBenefit = weeklyGrossBenefit - weeklyTaxWithheld;
  const weeks = Math.max(1, Math.min(52, Math.round(input.durationWeeks)));

  return {
    avgWeeklyWage: round2(avgWeeklyWage),
    rawWeeklyBenefit: round2(rawWeeklyBenefit),
    weeklyGrossBenefit: round2(weeklyGrossBenefit),
    isCapped,
    weeklyTaxWithheld: round2(weeklyTaxWithheld),
    weeklyNetBenefit: round2(weeklyNetBenefit),
    monthlyGrossEstimate: round2((weeklyGrossBenefit * 52) / 12),
    totalGrossBenefit: round2(weeklyGrossBenefit * weeks),
    totalNetBenefit: round2(weeklyNetBenefit * weeks),
  };
}
