import { TR_2026_CONSTANTS, TR_2027_SGK_CONSTANTS } from "@/engine/config/site";

export interface BesInput {
  monthlyContribution: number;
  initialBalance: number;
  annualFundReturnPct: number;
  years: number;
  reachesAge56: boolean;
  year?: 2026 | 2027;
}

export interface RetirementMatchPoint {
  year: number;
  employeeTotal: number;
  matchTotal: number;
  investmentGrowth: number;
  totalBalance: number;
}

export interface BesResult {
  annualStateMatchCap: number;
  effectiveAnnualStateMatch: number;
  vestingRatePct: number;
  totalEmployeePaid: number;
  totalStateMatchAdded: number;
  vestedStateMatchValue: number;
  totalEndingBalance: number;
  vestedEndingBalance: number;
  points: RetirementMatchPoint[];
}

export function calculateTrBes(input: BesInput): BesResult {
  const monthly = Math.max(0, input.monthlyContribution);
  const years = Math.max(1, Math.min(40, Math.round(input.years)));
  const rMonthly = Math.pow(1 + Math.max(0, input.annualFundReturnPct) / 100, 1 / 12) - 1;

  // 2027 BES %30 state match cap = 30% of annual gross minimum wage (42,966 * 12 = 515,592 TL -> 154,677.60 TL/yr)
  // 2026 reference cap: 33,030 * 12 * 0.30 = 118,908 TL/yr
  const grossMinWage =
    input.year === 2026 ? TR_2026_CONSTANTS.minWageGross : TR_2027_SGK_CONSTANTS.minWageGross;
  const annualStateMatchCap = grossMinWage * 12 * 0.3;
  const monthlyStateMatchCap = annualStateMatchCap / 12;
  const monthlyStateMatch = Math.min(monthly * 0.3, monthlyStateMatchCap);

  // Vesting schedule (hak ediş): <3 yr 0%, 3-6 yr 15%, 6-10 yr 35%, 10+ yr 60%, 10+ yr & age 56+ 100%
  let vestingRate = 0;
  if (years >= 10 && input.reachesAge56) vestingRate = 1.0;
  else if (years >= 10) vestingRate = 0.6;
  else if (years >= 6) vestingRate = 0.35;
  else if (years >= 3) vestingRate = 0.15;

  let empBalance = Math.max(0, input.initialBalance);
  let stateBalance = 0;
  let totalEmployeePaid = Math.max(0, input.initialBalance);
  let totalStateMatchAdded = 0;
  const points: RetirementMatchPoint[] = [];

  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      empBalance = (empBalance + monthly) * (1 + rMonthly);
      stateBalance = (stateBalance + monthlyStateMatch) * (1 + rMonthly);
      totalEmployeePaid += monthly;
      totalStateMatchAdded += monthlyStateMatch;
    }
    const totalBalance = empBalance + stateBalance;
    points.push({
      year: y,
      employeeTotal: totalEmployeePaid,
      matchTotal: totalStateMatchAdded,
      investmentGrowth: Math.max(0, totalBalance - totalEmployeePaid - totalStateMatchAdded),
      totalBalance,
    });
  }

  const vestedStateMatchValue = stateBalance * vestingRate;
  const totalEndingBalance = empBalance + stateBalance;
  const vestedEndingBalance = empBalance + vestedStateMatchValue;

  return {
    annualStateMatchCap,
    effectiveAnnualStateMatch: monthlyStateMatch * 12,
    vestingRatePct: vestingRate * 100,
    totalEmployeePaid,
    totalStateMatchAdded,
    vestedStateMatchValue,
    totalEndingBalance,
    vestedEndingBalance,
    points,
  };
}

export interface Us401kInput {
  annualSalary: number;
  currentBalance: number;
  employeeContributionPct: number;
  employerMatchPct: number; // e.g., 100% or 50% match
  employerMatchCapPct: number; // e.g., up to 4% or 6% of salary
  annualReturnPct: number;
  years: number;
  annualSalaryGrowthPct: number;
}

export interface Us401kResult {
  firstYearEmployee: number;
  firstYearEmployerMatch: number;
  totalEmployeePaid: number;
  totalEmployerMatch: number;
  totalInvestmentGrowth: number;
  endingBalance: number;
  points: RetirementMatchPoint[];
}

export function calculateUs401k(input: Us401kInput): Us401kResult {
  let salary = Math.max(0, input.annualSalary);
  let balance = Math.max(0, input.currentBalance);
  const empPct = Math.max(0, Math.min(50, input.employeeContributionPct)) / 100;
  const matchRate = Math.max(0, Math.min(200, input.employerMatchPct)) / 100;
  const matchCapPct = Math.max(0, Math.min(20, input.employerMatchCapPct)) / 100;
  const rMonthly = Math.pow(1 + Math.max(0, input.annualReturnPct) / 100, 1 / 12) - 1;
  const salaryGrowth = Math.max(0, Math.min(15, input.annualSalaryGrowthPct)) / 100;
  const years = Math.max(1, Math.min(45, Math.round(input.years)));

  const irsEmployeeCap = 24500; // 2026 IRS 401(k) employee deferral estimate
  let totalEmployeePaid = balance;
  let totalEmployerMatch = 0;
  let firstYearEmployee = 0;
  let firstYearEmployerMatch = 0;
  const points: RetirementMatchPoint[] = [];

  for (let y = 1; y <= years; y++) {
    const annualEmp = Math.min(salary * empPct, irsEmployeeCap);
    const matchedSalaryPct = Math.min(empPct, matchCapPct);
    const annualMatch = salary * matchedSalaryPct * matchRate;

    if (y === 1) {
      firstYearEmployee = annualEmp;
      firstYearEmployerMatch = annualMatch;
    }

    const monthlyEmp = annualEmp / 12;
    const monthlyMatch = annualMatch / 12;

    for (let m = 1; m <= 12; m++) {
      balance = (balance + monthlyEmp + monthlyMatch) * (1 + rMonthly);
      totalEmployeePaid += monthlyEmp;
      totalEmployerMatch += monthlyMatch;
    }

    points.push({
      year: y,
      employeeTotal: totalEmployeePaid,
      matchTotal: totalEmployerMatch,
      investmentGrowth: Math.max(0, balance - totalEmployeePaid - totalEmployerMatch),
      totalBalance: balance,
    });

    salary *= 1 + salaryGrowth;
  }

  return {
    firstYearEmployee,
    firstYearEmployerMatch,
    totalEmployeePaid,
    totalEmployerMatch,
    totalInvestmentGrowth: Math.max(0, balance - totalEmployeePaid - totalEmployerMatch),
    endingBalance: balance,
    points,
  };
}
