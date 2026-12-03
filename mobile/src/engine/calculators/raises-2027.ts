import rates from "@/engine/data/rates.json";
import { TR_2026_CONSTANTS } from "@/engine/config/site";

export interface TrMinWageScenarioResult {
  raisePct: number;
  newGross: number;
  newNet: number;
  netIncrease: number;
  sgkEmployee: number;
  unemploymentEmployee: number;
  employerCostIncentive: number;
  employerCostStandard: number;
  newBesAnnualMatchCap: number;
}

export function calculateTrMinWage2027(raisePct: number): TrMinWageScenarioResult {
  const safeRaise = Math.max(0, Math.min(200, raisePct)) / 100;
  const newGross = rates.tr.minWage2026Gross * (1 + safeRaise);
  const sgkEmployee = newGross * TR_2026_CONSTANTS.sgkEmployeeRate;
  const unemploymentEmployee = newGross * TR_2026_CONSTANTS.unemploymentEmployeeRate;
  const newNet = newGross - sgkEmployee - unemploymentEmployee;
  const netIncrease = newNet - rates.tr.minWage2026Net;
  const employerCostIncentive =
    newGross * (1 + TR_2026_CONSTANTS.sgkEmployerIncentiveRate + TR_2026_CONSTANTS.unemploymentEmployerRate);
  const employerCostStandard =
    newGross * (1 + TR_2026_CONSTANTS.sgkEmployerRate + TR_2026_CONSTANTS.unemploymentEmployerRate);
  const newBesAnnualMatchCap = newGross * 12 * 0.3;

  return {
    raisePct,
    newGross,
    newNet,
    netIncrease,
    sgkEmployee,
    unemploymentEmployee,
    employerCostIncentive,
    employerCostStandard,
    newBesAnnualMatchCap,
  };
}

export interface TrMemurRaiseInput {
  currentMonthlyNet: number;
  sixMonthInflationPct: number; // e.g., 13.5% expected 6-month CPI
  previousCollectivePct?: number; // H2 2026 collective threshold (official 8th term: 7% -> 5m diff 2.33%)
  collective2027H1Pct?: number; // Official 2027 H1 collective raise: 5%
  welfareBonusPct?: number; // Optional refah payı
}

export interface TrMemurRaiseResult {
  inflationDiffPct: number;
  totalRaisePct: number;
  newMonthlyNet: number;
  monthlyIncrease: number;
  annualIncrease: number;
  estimated2027SeveranceCap: number;
}

export function calculateTrMemur2027(input: TrMemurRaiseInput): TrMemurRaiseResult {
  const current = Math.max(0, input.currentMonthlyNet);
  const cpi6m = Math.max(0, input.sixMonthInflationPct) / 100;
  const prevThreshold = Math.max(0, input.previousCollectivePct ?? 7.0) / 100;
  const collective2027 = Math.max(0, input.collective2027H1Pct ?? rates.tr.jan2027MemurCollectivePct) / 100;
  const welfare = Math.max(0, input.welfareBonusPct ?? 0) / 100;

  const inflationDiffRatio = Math.max(0, (1 + cpi6m) / (1 + prevThreshold) - 1);
  const combinedRatio = (1 + inflationDiffRatio) * (1 + collective2027) - 1 + welfare;

  const newMonthlyNet = current * (1 + combinedRatio);
  const monthlyIncrease = newMonthlyNet - current;
  const estimated2027SeveranceCap = rates.tr.severanceCap2026H2 * (1 + combinedRatio);

  return {
    inflationDiffPct: inflationDiffRatio * 100,
    totalRaisePct: combinedRatio * 100,
    newMonthlyNet,
    monthlyIncrease,
    annualIncrease: monthlyIncrease * 12,
    estimated2027SeveranceCap,
  };
}

export interface TrRetireeRaiseResult {
  totalRaisePct: number;
  newMonthlyNet: number;
  monthlyIncrease: number;
  annualIncrease: number;
}

export function calculateTrRetiree2027(
  currentMonthlyNet: number,
  sixMonthCpiPct: number,
  welfareBonusPct = 0
): TrRetireeRaiseResult {
  const current = Math.max(0, currentMonthlyNet);
  const totalPct = Math.max(0, sixMonthCpiPct) + Math.max(0, welfareBonusPct);
  const newMonthlyNet = current * (1 + totalPct / 100);
  const monthlyIncrease = newMonthlyNet - current;
  return {
    totalRaisePct: totalPct,
    newMonthlyNet,
    monthlyIncrease,
    annualIncrease: monthlyIncrease * 12,
  };
}

export interface TrYdoFeeRow {
  id: string;
  labelTr: string;
  labelEn: string;
  fee2026: number;
  fee2027: number;
  increase: number;
}

export function calculateTrYdo2027(ydoPct = rates.tr.ydo2027OfficialPct, customMtv2026 = 5800): {
  ydoPct: number;
  customMtv2027: number;
  customMtvIncrease: number;
  rows: TrYdoFeeRow[];
} {
  const mult = 1 + Math.max(0, ydoPct) / 100;
  const f = rates.tr.fees2026;
  const baseRows = [
    { id: "imei", labelTr: "IMEI Telefon Kayıt Harcı", labelEn: "IMEI Phone Registration Fee", fee2026: f.imeiRegistration },
    { id: "p10", labelTr: "10 Yıllık (3+ Yıl) Pasaport Harcı", labelEn: "10-Year Passport Fee", fee2026: f.passport10y },
    { id: "p3", labelTr: "3 Yıllık Pasaport Harcı", labelEn: "3-Year Passport Fee", fee2026: f.passport3y },
    { id: "p1", labelTr: "1 Yıllık Pasaport Harcı", labelEn: "1-Year Passport Fee", fee2026: f.passport1y },
    { id: "p6m", labelTr: "6 Aylık Pasaport Harcı", labelEn: "6-Month Passport Fee", fee2026: f.passport6m },
    { id: "licB", labelTr: "B Sınıfı Ehliyet Harcı", labelEn: "Class B Driver's License Fee", fee2026: f.licenseB },
    { id: "licA", labelTr: "A Sınıfı Ehliyet Harcı", labelEn: "Class A Motorcycle License Fee", fee2026: f.licenseA },
    { id: "exit", labelTr: "Yurt Dışı Çıkış Harcı", labelEn: "International Departure Fee", fee2026: f.exitFee },
  ];

  const rows: TrYdoFeeRow[] = baseRows.map((r) => {
    const fee2027 = r.fee2026 * mult;
    return { ...r, fee2027, increase: fee2027 - r.fee2026 };
  });

  const customMtv2027 = Math.max(0, customMtv2026) * mult;
  return {
    ydoPct,
    customMtv2027,
    customMtvIncrease: customMtv2027 - Math.max(0, customMtv2026),
    rows,
  };
}

export function calculateUsCola2027(currentMonthlyBenefit: number, colaPct = rates.us.cola2027OfficialPct) {
  const cur = Math.max(0, currentMonthlyBenefit);
  const mult = Math.max(0, colaPct) / 100;
  const monthlyIncrease = cur * mult;
  const newMonthlyBenefit = cur + monthlyIncrease;
  return {
    colaPct,
    newMonthlyBenefit,
    monthlyIncrease,
    annualIncrease: monthlyIncrease * 12,
  };
}
