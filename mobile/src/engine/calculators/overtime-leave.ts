import { TR_2026_CONSTANTS } from "@/engine/config/site";

export interface TrOvertimeInput {
  monthlyGrossSalary: number;
  weekdayOvertimeHours: number; // 1.5x hourly (4857 Labor Law Art. 41)
  holidayOvertimeHours: number; // 2.0x hourly (additional 100% for public holiday / weekend)
  taxBracketPct: number; // marginal income tax bracket (15, 20, 27, 35, 40)
}

export interface TrOvertimeResult {
  hourlyBaseGross: number;
  weekdayHourlyRate: number;
  holidayHourlyRate: number;
  weekdayOvertimeGross: number;
  holidayOvertimeGross: number;
  totalOvertimeGross: number;
  sgkAndUnemployment: number;
  incomeTax: number;
  stampTax: number;
  totalOvertimeNet: number;
}

/**
 * Turkey Labor Law No. 4857 Overtime Engine:
 * Hourly Base = Monthly Gross / 225 hours.
 * Weekday Overtime = 1.5x; Public Holiday / Weekend Overtime = 2.0x.
 */
export function calculateTrOvertime(input: TrOvertimeInput): TrOvertimeResult {
  const gross = Math.max(0, input.monthlyGrossSalary);
  const hourlyBaseGross = gross / 225;
  const weekdayHourlyRate = hourlyBaseGross * 1.5;
  const holidayHourlyRate = hourlyBaseGross * 2.0;

  const weekdayOvertimeGross = Math.max(0, input.weekdayOvertimeHours) * weekdayHourlyRate;
  const holidayOvertimeGross = Math.max(0, input.holidayOvertimeHours) * holidayHourlyRate;
  const totalOvertimeGross = weekdayOvertimeGross + holidayOvertimeGross;

  const sgkRate = TR_2026_CONSTANTS.sgkEmployeeRate + TR_2026_CONSTANTS.unemploymentEmployeeRate; // 15%
  const sgkAndUnemployment = totalOvertimeGross * sgkRate;
  const taxableBase = Math.max(0, totalOvertimeGross - sgkAndUnemployment);
  const incomeTax = taxableBase * (Math.max(0, Math.min(40, input.taxBracketPct)) / 100);
  const stampTax = totalOvertimeGross * TR_2026_CONSTANTS.stampTaxRate;
  const totalOvertimeNet = Math.max(0, totalOvertimeGross - sgkAndUnemployment - incomeTax - stampTax);

  return {
    hourlyBaseGross,
    weekdayHourlyRate,
    holidayHourlyRate,
    weekdayOvertimeGross,
    holidayOvertimeGross,
    totalOvertimeGross,
    sgkAndUnemployment,
    incomeTax,
    stampTax,
    totalOvertimeNet,
  };
}

export interface TrAnnualLeaveInput {
  monthlyGrossSalary: number;
  yearsOfService: number;
  age: number;
  unusedLeaveDays: number;
  taxBracketPct: number;
}

export interface TrAnnualLeaveResult {
  statutoryAnnualDays: number;
  dailyGross: number;
  grossLeavePayout: number;
  sgkAndUnemployment: number;
  incomeTax: number;
  stampTax: number;
  netLeavePayout: number;
}

/**
 * Turkey Labor Law Art. 53 Statutory Annual Paid Leave:
 * 1–5 years (inclusive): 14 days
 * >5 to <15 years: 20 days
 * >=15 years: 26 days
 * Workers aged <=18 or >=50 receive at least 20 days.
 */
export function calculateTrAnnualLeave(input: TrAnnualLeaveInput): TrAnnualLeaveResult {
  const years = Math.max(0, input.yearsOfService);
  let statutoryAnnualDays = 0;
  if (years >= 15) statutoryAnnualDays = 26;
  else if (years > 5) statutoryAnnualDays = 20;
  else if (years >= 1) statutoryAnnualDays = 14;

  if (years >= 1 && (input.age <= 18 || input.age >= 50)) {
    statutoryAnnualDays = Math.max(statutoryAnnualDays, 20);
  }

  const dailyGross = Math.max(0, input.monthlyGrossSalary) / 30;
  const grossLeavePayout = dailyGross * Math.max(0, input.unusedLeaveDays);

  const sgkRate = TR_2026_CONSTANTS.sgkEmployeeRate + TR_2026_CONSTANTS.unemploymentEmployeeRate;
  const sgkAndUnemployment = grossLeavePayout * sgkRate;
  const taxableBase = Math.max(0, grossLeavePayout - sgkAndUnemployment);
  const incomeTax = taxableBase * (Math.max(0, Math.min(40, input.taxBracketPct)) / 100);
  const stampTax = grossLeavePayout * TR_2026_CONSTANTS.stampTaxRate;
  const netLeavePayout = Math.max(0, grossLeavePayout - sgkAndUnemployment - incomeTax - stampTax);

  return {
    statutoryAnnualDays,
    dailyGross,
    grossLeavePayout,
    sgkAndUnemployment,
    incomeTax,
    stampTax,
    netLeavePayout,
  };
}

export interface UsOvertimeInput {
  hourlyRate: number;
  regularHours: number;
  overtimeHours15x: number;
  doubleTimeHours2x: number;
  unusedPtoHours: number;
  effectiveTaxPct: number;
}

export interface UsOvertimeResult {
  regularPay: number;
  overtimePay15x: number;
  doubleTimePay2x: number;
  ptoPayoutGross: number;
  totalGrossPay: number;
  estimatedTax: number;
  totalNetPay: number;
}

export function calculateUsOvertime(input: UsOvertimeInput): UsOvertimeResult {
  const rate = Math.max(0, input.hourlyRate);
  const regularPay = Math.max(0, input.regularHours) * rate;
  const overtimePay15x = Math.max(0, input.overtimeHours15x) * rate * 1.5;
  const doubleTimePay2x = Math.max(0, input.doubleTimeHours2x) * rate * 2.0;
  const ptoPayoutGross = Math.max(0, input.unusedPtoHours) * rate;

  const totalGrossPay = regularPay + overtimePay15x + doubleTimePay2x + ptoPayoutGross;
  const estimatedTax = totalGrossPay * (Math.max(0, Math.min(55, input.effectiveTaxPct)) / 100);
  const totalNetPay = Math.max(0, totalGrossPay - estimatedTax);

  return {
    regularPay,
    overtimePay15x,
    doubleTimePay2x,
    ptoPayoutGross,
    totalGrossPay,
    estimatedTax,
    totalNetPay,
  };
}
