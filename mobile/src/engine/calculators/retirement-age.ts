import { TR_2027_SGK_CONSTANTS } from "@/engine/config/site";

export type SgkEntryTier = "eyt_pre1999" | "mid_1999_2008" | "post_2008";
export type Gender = "female" | "male";

export interface RetirementAgeInput {
  birthYear: number;
  gender: Gender;
  entryTier: SgkEntryTier;
  currentPaidDays: number;
  annualWorkingDays?: number; // default 360
  currentYear?: number; // default 2027
}

export interface RetirementAgeResult {
  isEytEligible: boolean;
  requiredAge: number | null; // null for EYT (no age limit)
  requiredDays: number;
  remainingDays: number;
  yearsToCompleteDays: number;
  currentAge: number;
  yearsToReachAge: number;
  estimatedRetirementYear: number;
  estimatedRetirementAge: number;
  maternityBorrowCost2027: number; // cost to buy remaining days (up to 720d)
  militaryBorrowCost2027: number; // cost to buy remaining days (up to 540d)
}

export function calculateRetirementAge(input: RetirementAgeInput): RetirementAgeResult {
  const currentYear = input.currentYear ?? 2027;
  const birthYear = Math.max(1950, Math.min(2010, Math.round(input.birthYear)));
  const currentAge = Math.max(15, currentYear - birthYear);
  const paidDays = Math.max(0, Math.round(input.currentPaidDays));
  const annualDays = Math.max(30, Math.min(360, Math.round(input.annualWorkingDays ?? 360)));

  let isEytEligible = false;
  let requiredAge: number | null = 60;
  let requiredDays = 7200;

  if (input.entryTier === "eyt_pre1999") {
    isEytEligible = true;
    requiredAge = null;
    requiredDays = input.gender === "female" ? 5400 : 5675; // typical 4A EYT midpoint
  } else if (input.entryTier === "mid_1999_2008") {
    requiredAge = input.gender === "female" ? 58 : 60;
    requiredDays = 7000;
  } else {
    // Post 01.05.2008 (5510 sayılı kanun)
    requiredAge = input.gender === "female" ? 58 : 60;
    requiredDays = 7200;
  }

  const remainingDays = Math.max(0, requiredDays - paidDays);
  const yearsToCompleteDays = Math.ceil((remainingDays / annualDays) * 10) / 10;
  const yearsToReachAge = requiredAge === null ? 0 : Math.max(0, requiredAge - currentAge);

  const waitYears = Math.max(Math.ceil(remainingDays / annualDays), yearsToReachAge);
  const estimatedRetirementYear = currentYear + waitYears;
  const estimatedRetirementAge = currentAge + waitYears;

  const dailyMat = TR_2027_SGK_CONSTANTS.dailyMinWageGross * TR_2027_SGK_CONSTANTS.maternityBorrowingRate;
  const dailyMil = TR_2027_SGK_CONSTANTS.dailyMinWageGross * TR_2027_SGK_CONSTANTS.militaryBorrowingRate;
  const maternityBorrowCost2027 = Math.round(Math.min(remainingDays, 720) * dailyMat * 100) / 100;
  const militaryBorrowCost2027 = Math.round(Math.min(remainingDays, 540) * dailyMil * 100) / 100;

  return {
    isEytEligible,
    requiredAge,
    requiredDays,
    remainingDays,
    yearsToCompleteDays,
    currentAge,
    yearsToReachAge,
    estimatedRetirementYear,
    estimatedRetirementAge,
    maternityBorrowCost2027,
    militaryBorrowCost2027,
  };
}
