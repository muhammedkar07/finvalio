export interface BddkRestructuringInput {
  debtAmount: number;
  termMonths: number; // 3 - 48 months (BDDK Dec 17, 2026 cap: 48 months)
  monthlyRatePct: number; // TCMB Dec 2026 reference cap: 2.94%
  includeKkdfBsmv?: boolean; // 15% KKDF + 15% BSMV = 1.30x effective rate on credit cards/personal loans
  currentRevolvingRatePct?: number; // e.g., 4.25% monthly credit card revolving/overdue benchmark
}

export interface BddkRestructuringRow {
  month: number;
  payment: number;
  principal: number;
  interestAndTax: number;
  remainingBalance: number;
  cumulativePaidPct: number;
}

export interface BddkRestructuringResult {
  debtAmount: number;
  termMonths: number;
  nominalMonthlyRatePct: number;
  effectiveMonthlyRatePct: number;
  monthlyInstallment: number;
  totalPayment: number;
  totalInterestAndTax: number;
  totalInterestOnly: number;
  totalTaxKkdfBsmv: number;
  fiftyPercentThresholdAmount: number;
  limitUnlockMonth: number; // Month when >= 50% of restructured total is paid (BDDK rule)
  comparisonAtRevolvingMonthly: number;
  estimatedInterestSavingsVsRevolving: number;
  schedule: BddkRestructuringRow[];
}

export interface GibTaxRestructuringInput {
  debtAmount: number;
  debtType: "kdv" | "vergi-48" | "vergi-60" | "vergi-72";
  termMonths: number; // up to 36 (KDV) or 48/60/72 (other taxes per liquidity ratio)
  annualTecilRatePct?: number; // Official Seri: B Sira No: 21 rate: 18%
}

export interface GibTaxRestructuringRow {
  month: number;
  principal: number;
  tecilInterest: number;
  installment: number;
  remainingPrincipal: number;
}

export interface GibTaxRestructuringResult {
  debtAmount: number;
  termMonths: number;
  maxAllowedMonths: number;
  annualTecilRatePct: number;
  monthlyEqualInstallment: number;
  totalTecilInterest: number;
  totalPayment: number;
  collateralExemptLimit: number; // 10,000,000 TL under Seri: B Sira No: 21
  requiredCollateral: number; // 50% of amount exceeding 10,000,000 TL
  noDebtCertificateThreshold: number; // 10% payment rule for "Borcu Yoktur"
  noDebtCertificateMonth: number;
  schedule: GibTaxRestructuringRow[];
}

const MAX_TERM_BY_DEBT_TYPE: Record<GibTaxRestructuringInput["debtType"], number> = {
  kdv: 36,
  "vergi-48": 48,
  "vergi-60": 60,
  "vergi-72": 72,
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function calcAnnuityPayment(principal: number, monthlyRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

/**
 * BDDK Dec 17, 2026 Individual Credit Card, Overdue Personal Loan & KMH Restructuring
 * - Up to 48 months
 * - TCMB Dec 2026 reference interest cap: 2.94%/month (+15% KKDF & +15% BSMV = 1.30x effective rate)
 * - Card limit cannot be increased until 50% of the restructured debt is paid
 */
export function calculateBddkRestructuring(
  input: BddkRestructuringInput
): BddkRestructuringResult {
  const debtAmount = Math.max(0, input.debtAmount);
  const termMonths = Math.max(1, Math.min(48, Math.round(input.termMonths)));
  const nominalMonthlyRatePct = Math.max(0, input.monthlyRatePct);
  const includeKkdfBsmv = input.includeKkdfBsmv ?? true;
  const taxMultiplier = includeKkdfBsmv ? 1.3 : 1.0;

  const effectiveMonthlyRatePct = nominalMonthlyRatePct * taxMultiplier;
  const r = effectiveMonthlyRatePct / 100;

  const monthlyInstallment = calcAnnuityPayment(debtAmount, r, termMonths);
  const totalPayment = monthlyInstallment * termMonths;
  const totalInterestAndTax = Math.max(0, totalPayment - debtAmount);
  const totalInterestOnly = includeKkdfBsmv ? totalInterestAndTax / 1.3 : totalInterestAndTax;
  const totalTaxKkdfBsmv = includeKkdfBsmv ? totalInterestAndTax - totalInterestOnly : 0;

  const schedule: BddkRestructuringRow[] = [];
  let balance = debtAmount;
  let cumulativePaid = 0;
  let limitUnlockMonth = Math.ceil(termMonths / 2);
  let foundUnlock = false;

  for (let m = 1; m <= termMonths; m++) {
    const interestAndTax = balance * r;
    let principal = monthlyInstallment - interestAndTax;
    let payment = monthlyInstallment;
    if (m === termMonths || principal > balance) {
      principal = balance;
      payment = principal + interestAndTax;
      balance = 0;
    } else {
      balance = Math.max(0, balance - principal);
    }
    cumulativePaid += payment;
    const cumulativePaidPct = totalPayment > 0 ? (cumulativePaid / totalPayment) * 100 : 100;
    if (!foundUnlock && cumulativePaidPct >= 49.995) {
      limitUnlockMonth = m;
      foundUnlock = true;
    }

    schedule.push({
      month: m,
      payment: round2(payment),
      principal: round2(principal),
      interestAndTax: round2(interestAndTax),
      remainingBalance: round2(balance),
      cumulativePaidPct: round2(Math.min(100, cumulativePaidPct)),
    });
  }

  // Compare against a standard revolving/overdue credit card rate over the same horizon
  const revolvingRatePct = Math.max(nominalMonthlyRatePct, input.currentRevolvingRatePct ?? 4.25);
  const revolvingEffRate = (revolvingRatePct * taxMultiplier) / 100;
  const comparisonAtRevolvingMonthly = calcAnnuityPayment(debtAmount, revolvingEffRate, termMonths);
  const revolvingTotalPayment = comparisonAtRevolvingMonthly * termMonths;
  const estimatedInterestSavingsVsRevolving = Math.max(0, revolvingTotalPayment - totalPayment);

  return {
    debtAmount: round2(debtAmount),
    termMonths,
    nominalMonthlyRatePct: round2(nominalMonthlyRatePct),
    effectiveMonthlyRatePct: Math.round((effectiveMonthlyRatePct + Number.EPSILON) * 1000) / 1000,
    monthlyInstallment: round2(monthlyInstallment),
    totalPayment: round2(totalPayment),
    totalInterestAndTax: round2(totalInterestAndTax),
    totalInterestOnly: round2(totalInterestOnly),
    totalTaxKkdfBsmv: round2(totalTaxKkdfBsmv),
    fiftyPercentThresholdAmount: round2(totalPayment * 0.5),
    limitUnlockMonth,
    comparisonAtRevolvingMonthly: round2(comparisonAtRevolvingMonthly),
    estimatedInterestSavingsVsRevolving: round2(estimatedInterestSavingsVsRevolving),
    schedule,
  };
}

/**
 * GİB Dec 3, 2026 Official Gazette (Tahsilat Genel Tebliği Seri: B Sıra No: 21)
 * Tax & Public Debt Deferral / Installment Calculator:
 * - Annual simple tecil interest: 18% (reduced from standard rate)
 * - Max installments: 36 (KDV), 48/60/72 (other taxes by liquidity ratio)
 * - Collateral-free up to 10,000,000 TL; 50% collateral required on excess
 * - "Borcu Yoktur" certificate unlocked after paying 10% of structured debt
 */
export function calculateGibTaxRestructuring(
  input: GibTaxRestructuringInput
): GibTaxRestructuringResult {
  const debtAmount = Math.max(0, input.debtAmount);
  const maxAllowedMonths = MAX_TERM_BY_DEBT_TYPE[input.debtType];
  const termMonths = Math.max(1, Math.min(maxAllowedMonths, Math.round(input.termMonths)));
  const annualTecilRatePct = Math.max(0, input.annualTecilRatePct ?? 18);

  // 6183 sayılı Kanun basit tecil faizi: her eşit anapara taksidi için (taksit ayı * 30 / 360) * yıllık oran
  // Toplam tecil faizi = P * (r / 100) * (n + 1) / 24
  const monthlyPrincipal = debtAmount / termMonths;
  const schedule: GibTaxRestructuringRow[] = [];
  let totalTecilInterest = 0;
  let remainingPrincipal = debtAmount;

  for (let m = 1; m <= termMonths; m++) {
    const tecilInterest = monthlyPrincipal * (annualTecilRatePct / 100) * (m / 12);
    totalTecilInterest += tecilInterest;
    remainingPrincipal = Math.max(0, remainingPrincipal - monthlyPrincipal);

    schedule.push({
      month: m,
      principal: round2(monthlyPrincipal),
      tecilInterest: round2(tecilInterest),
      installment: round2(monthlyPrincipal + tecilInterest),
      remainingPrincipal: round2(m === termMonths ? 0 : remainingPrincipal),
    });
  }

  const totalPayment = debtAmount + totalTecilInterest;
  const monthlyEqualInstallment = totalPayment / termMonths;

  const collateralExemptLimit = 10_000_000;
  const requiredCollateral =
    debtAmount > collateralExemptLimit ? (debtAmount - collateralExemptLimit) * 0.5 : 0;

  const noDebtCertificateThreshold = totalPayment * 0.1;
  const noDebtCertificateMonth = Math.max(1, Math.ceil(termMonths * 0.1));

  return {
    debtAmount: round2(debtAmount),
    termMonths,
    maxAllowedMonths,
    annualTecilRatePct: round2(annualTecilRatePct),
    monthlyEqualInstallment: round2(monthlyEqualInstallment),
    totalTecilInterest: round2(totalTecilInterest),
    totalPayment: round2(totalPayment),
    collateralExemptLimit,
    requiredCollateral: round2(requiredCollateral),
    noDebtCertificateThreshold: round2(noDebtCertificateThreshold),
    noDebtCertificateMonth,
    schedule,
  };
}
