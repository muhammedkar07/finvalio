import assert from "node:assert/strict";
import {
  calculateTrSalary,
  calculateUsSalary,
  calculateLoan,
  calculateCompound,
  calculateDeposit,
  calculateTrSeverance,
  calculateGlobalSeverance,
  calculateFire,
  calculateRentIncrease,
  calculateRentVsBuy,
  calculateInflation,
  calculateVat,
  calculateFreelanceRate,
  calculateDebtPayoff,
  calculateEcommerceProfit,
  calculateTrBes,
  calculateUs401k,
  calculateTrMinWage2027,
  calculateTrMemur2027,
  calculateTrYdo2027,
  calculateUsCola2027,
  calculateTrTitleDeed,
  calculateTrMtv,
  calculateUsClosingCosts,
  calculateTrOvertime,
  calculateTrAnnualLeave,
  calculateUsOvertime,
  calculateBddkRestructuring,
  calculateGibTaxRestructuring,
  calculateTrUnemployment,
  calculateTrSgkBorrowingAndGss,
  calculateUsUnemployment,
  calculateVehicleTax,
  calculateCardMinimumInterest,
  calculateRetirementAge,
} from "../src/lib/calculators";
import { US_STATES, calculateUsStatePaycheck, getUsStateBySlug } from "../src/lib/us-states";
import rates from "../src/data/rates.json";

function approx(actual: number, expected: number, tol = 0.05, label = "") {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label}: expected ~${expected}, got ${actual} (diff ${Math.abs(actual - expected)})`
  );
}

// 1. TR 2026 Minimum Wage exact match across all 12 months
const trMinWage = calculateTrSalary({ mode: "gross-to-net", monthlyAmount: 33030 });
for (const row of trMinWage.months) {
  approx(row.net, 28075.5, 0.02, `TR 2026 Min Wage Month ${row.month}`);
  approx(row.payableIncomeTax, 0, 0.01, `TR 2026 Min Wage Tax Month ${row.month}`);
  approx(row.payableStampTax, 0, 0.01, `TR 2026 Min Wage Stamp Month ${row.month}`);
}

// 2. TR Net-to-Gross solver exact round-trip accuracy
const trNetTarget = calculateTrSalary({ mode: "net-to-gross", monthlyAmount: 65000 });
for (const row of trNetTarget.months) {
  approx(row.net, 65000, 0.05, `TR Net-to-Gross Month ${row.month}`);
}

// 3. US 2026 Federal Salary + FICA check
const us = calculateUsSalary({
  annualGross: 95000,
  filingStatus: "single",
  retirement401kPct: 6,
  healthInsuranceAnnual: 0,
  stateTaxRatePct: 5,
});
approx(us.federalTaxableIncome, 73200, 0.01, "US 2026 Taxable Income");
approx(us.federalTax, 10816, 0.05, "US 2026 Federal Tax");
approx(us.socialSecurityTax, 5890, 0.05, "US 2026 SS Tax");
approx(us.medicareTax, 1377.5, 0.05, "US 2026 Medicare Tax");

// 4. US 2026 SS Cap check ($250k gross -> SS capped at $184,500 * 6.2% = $11,439)
const usHigh = calculateUsSalary({
  annualGross: 250000,
  filingStatus: "single",
  retirement401kPct: 0,
  healthInsuranceAnnual: 0,
  stateTaxRatePct: 0,
});
approx(usHigh.socialSecurityTax, 11439, 0.01, "US 2026 SS Cap");

// 5. Loan amortization & extra payment savings
const loan = calculateLoan({
  principal: 350000,
  ratePct: 6.5,
  ratePeriod: "annual",
  termMonths: 360,
  extraMonthlyPayment: 250,
});
approx(loan.monthlyPrincipalInterest, 2212.24, 0.1, "30yr Mortgage P&I");
assert.ok(loan.monthsSaved >= 80 && loan.interestSaved > 120000, "Extra payment savings");

// 6. TR Consumer Loan with 15% KKDF + 15% BSMV
const trLoan = calculateLoan({
  principal: 250000,
  ratePct: 3.49,
  ratePeriod: "monthly",
  termMonths: 24,
  kkdfPct: 15,
  bsmvPct: 15,
});
approx(trLoan.effectiveMonthlyRatePct, 4.537, 0.001, "TR Effective Monthly Rate");
assert.ok(trLoan.totalTaxOnInterest > 35000, "TR KKDF+BSMV Tax");

// 7. Compound Interest & Real Value
const comp = calculateCompound({
  initialPrincipal: 10000,
  monthlyContribution: 500,
  annualRatePct: 8,
  years: 20,
  frequency: "monthly",
  annualInflationPct: 2.5,
});
assert.ok(comp.finalNominalBalance > 340000 && comp.finalRealBalance < comp.finalNominalBalance);

// 8. TR Deposit 32-day net interest
const dep = calculateDeposit({
  principal: 500000,
  annualRatePct: 42,
  termDays: 32,
  withholdingTaxPct: 15,
  renewalCycles: 1,
});
approx(dep.firstTermGrossInterest, 18410.96, 0.05, "TR 32d Gross Deposit");
approx(dep.firstTermNetInterest, 15649.32, 0.05, "TR 32d Net Deposit");

// 9. TR 2026 Severance Cap check
const sev = calculateTrSeverance({
  years: 5,
  months: 0,
  days: 0,
  monthlyGrossSalary: 120000, // exceeds H2 2026 cap 73,729.87
  monthlyExtras: 0,
  noticeTaxBracketPct: 27,
});
assert.equal(sev.isCapApplied, true);
approx(sev.grossSeverance, 73729.87 * 5, 0.05, "TR 2026 Severance Cap");
assert.equal(sev.noticeWeeks, 8);

// 10. Global Severance + FIRE + Rent/Buy + Inflation/VAT/Freelance
const gSev = calculateGlobalSeverance({
  annualSalary: 110000,
  yearsOfService: 6,
  weeksPerYear: 2,
  unusedPtoDays: 10,
  taxWithholdingPct: 28,
});
assert.ok(gSev.totalNetPackage > 20000);

const fire = calculateFire({
  currentAge: 32,
  currentSavings: 80000,
  monthlyContribution: 2000,
  annualRetirementExpenses: 52000,
  expectedReturnPct: 8,
  inflationPct: 2.5,
  safeWithdrawalRatePct: 4,
});
approx(fire.fireNumberToday, 1300000, 1, "FIRE Number");
assert.ok(fire.fireAge !== null && fire.fireAge < 60);

const rentInc = calculateRentIncrease({ currentMonthlyRent: 25000, increaseRatePct: 45 });
approx(rentInc.newMonthlyRent, 36250, 0.01, "Rent Increase");

const rvb = calculateRentVsBuy({
  homePrice: 420000,
  downPaymentPct: 20,
  mortgageAnnualRatePct: 6.5,
  loanYears: 30,
  monthlyRent: 2200,
  annualRentGrowthPct: 3.5,
  homeAppreciationPct: 3.5,
  investmentReturnPct: 7.5,
  annualOwnershipCostPct: 1.5,
  horizonYears: 10,
});
assert.equal(rvb.points.length, 10);

const inf = calculateInflation({ amount: 100000, annualInflationPct: 25, years: 5 });
assert.ok(inf.purchasingPowerOfCash < 35000);

const vat = calculateVat({ amount: 100000, vatRatePct: 20, mode: "exclusive", tevkifatRatio: 0.5 });
approx(vat.invoicePayableTotal, 110000, 0.01, "VAT 5/10 Tevkifat");

const fl = calculateFreelanceRate({
  targetAnnualNet: 90000,
  annualExpenses: 8000,
  effectiveTaxRatePct: 28,
  billableWeeksPerYear: 46,
  billableHoursPerWeek: 30,
});
approx(fl.hourlyRate, 96.38, 0.05, "Freelance Hourly Rate");

// 11. Debt Payoff Avalanche vs Snowball
const debt = calculateDebtPayoff(
  [
    { id: "1", name: "Card A", balance: 8500, annualRatePct: 24.99, minPayment: 220 },
    { id: "2", name: "Card B", balance: 3200, annualRatePct: 19.99, minPayment: 95 },
  ],
  300
);
assert.ok(debt.avalanche.totalInterest <= debt.snowball.totalInterest, "Avalanche <= Snowball");
assert.ok(debt.interestSavedVsMin > 1000, "Extra payment saves debt interest");

// 12. E-Commerce Profit
const ecom = calculateEcommerceProfit({
  salePrice: 650,
  productCost: 210,
  commissionPct: 21,
  paymentFeePct: 0,
  fixedOrderFee: 10.99,
  shippingCost: 78,
  adCostPerOrder: 45,
  vatRatePct: 20,
  vatIncludedInPrice: true,
  returnRatePct: 6,
});
assert.ok(ecom.netProfit > 100 && ecom.breakevenRoas > 2, "Trendyol profit positive");

// 13. 2027 & 2026 TR BES 30% Cap (154,677.60 TL / 118,908 TL) & US 401(k)
const bes2027 = calculateTrBes({
  monthlyContribution: 50000, // above 42,966 cap -> capped at 154,677.60 TL/yr
  initialBalance: 0,
  annualFundReturnPct: 30,
  years: 10,
  reachesAge56: true,
});
approx(bes2027.annualStateMatchCap, 154677.6, 1, "2027 BES State Match Cap");
approx(bes2027.effectiveAnnualStateMatch, 154677.6, 1, "2027 BES Cap Enforced");
assert.equal(bes2027.vestingRatePct, 100);

const bes2026 = calculateTrBes({
  monthlyContribution: 40000,
  initialBalance: 0,
  annualFundReturnPct: 30,
  years: 10,
  reachesAge56: true,
  year: 2026,
});
approx(bes2026.annualStateMatchCap, 118908, 1, "2026 BES State Match Cap");

const k401 = calculateUs401k({
  annualSalary: 95000,
  currentBalance: 35000,
  employeeContributionPct: 10,
  employerMatchPct: 100,
  employerMatchCapPct: 4,
  annualReturnPct: 8,
  years: 25,
  annualSalaryGrowthPct: 3,
});
approx(k401.firstYearEmployerMatch, 3800, 1, "401k Year 1 Match");
assert.ok(k401.endingBalance > 1000000, "401k 25yr compounding");

// 14. 2027 TR Min Wage, Memur, YDO 27.83% & US 2027 IRS / 3.6% COLA
const mw27 = calculateTrMinWage2027(25);
approx(mw27.newNet, 35094.375, 0.1, "2027 +25% Min Wage Net");

const memur27 = calculateTrMemur2027({ currentMonthlyNet: 64500, sixMonthInflationPct: 13.5 });
assert.ok(memur27.totalRaisePct > 11 && memur27.estimated2027SeveranceCap > 82000, "2027 Memur & Severance Cap");

// 14b. Verify Dec 2026 TÜİK Nov 2026 official updates (5-mo CPI 9.49% -> ~2.33% diff / ~7.44% raise; Rent cap 31.13%)
assert.equal(rates.tr.legalRentIncreaseCapPct, 31.13, "Dec 2026 Legal Rent Cap");
assert.equal(rates.tr.legalRentIncreaseMonth, "Aralık 2026", "Dec 2026 Rent Month");
assert.equal(rates.tr.jan2027Memur4MonthInflationDiffPct, 2.33, "5-Month Memur Inflation Diff");
assert.equal(rates.tr.jan2027Memur4MonthConfirmedTotalPct, 7.45, "5-Month Memur Total Raise");
const memur5m = calculateTrMemur2027({ currentMonthlyNet: 64500, sixMonthInflationPct: 9.49 });
approx(memur5m.inflationDiffPct, 2.33, 0.02, "5-Month Memur Diff Calc");
approx(memur5m.totalRaisePct, 7.44, 0.02, "5-Month Memur Total Calc");

const ydo27 = calculateTrYdo2027();
approx(ydo27.rows[0].fee2027, 69358, 2, "2027 IMEI 27.83%");

const us27 = calculateUsSalary({
  annualGross: 100000,
  filingStatus: "single",
  retirement401kPct: 0,
  healthInsuranceAnnual: 0,
  stateTaxRatePct: 0,
  taxYear: 2027,
});
assert.equal(us27.standardDeduction, 16600);
const cola27 = calculateUsCola2027(2095);
approx(cola27.monthlyIncrease, 75.42, 0.05, "2027 SSA 3.6% COLA");

// 15. Phase 2: US 50 States + DC, TR Tapu/MTV, TR Overtime/Leave & US Overtime
assert.equal(US_STATES.length, 51, "50 US states + DC");
const tx = getUsStateBySlug("texas")!;
const ca = getUsStateBySlug("california")!;
const txPay = calculateUsStatePaycheck(tx, 100000, "single");
const caPay = calculateUsStatePaycheck(ca, 100000, "single");
approx(txPay.stateTax, 0, 0.01, "Texas 0% State Tax");
assert.ok(caPay.stateTax > 5000 && txPay.annualNet > caPay.annualNet, "CA higher state tax than TX");

const tapu = calculateTrTitleDeed({
  salePrice: 4500000,
  buyerFeePct: 2,
  sellerFeePct: 2,
  revolvingFundFee: 11838,
  agentCommissionPct: 2,
  includeAgent: true,
  appraisalAndDask: 18500,
});
approx(tapu.totalDeedFee, 180000, 0.01, "TR 4% Tapu Harcı");
approx(tapu.buyerAgentWithVat, 108000, 0.01, "TR Agent 2.4%");

const mtvIce = calculateTrMtv({ engineBracket: "1301-1600", ageBracket: "1-3", isElectric: false });
const mtvEv = calculateTrMtv({ engineBracket: "1301-1600", ageBracket: "1-3", isElectric: true });
assert.ok(mtvIce.annual2027 > mtvIce.annual2026 && mtvEv.annual2026 < mtvIce.annual2026 * 0.3, "TR MTV & EV 25%");

const usClose = calculateUsClosingCosts({
  homePrice: 450000,
  downPaymentPct: 20,
  buyerClosingPct: 3.2,
  sellerAgentPct: 5.5,
  sellerTransferAndTitlePct: 1.2,
  annualPropertyTaxPct: 1.1,
});
approx(usClose.totalCashToClose, 104400, 1, "US Cash to Close");

const trOt = calculateTrOvertime({
  monthlyGrossSalary: 65000,
  weekdayOvertimeHours: 12,
  holidayOvertimeHours: 8,
  taxBracketPct: 20,
});
approx(trOt.totalOvertimeGross, 9822.22, 0.1, "TR Overtime Gross");
assert.ok(trOt.totalOvertimeNet > 6000, "TR Overtime Net");

const trLeave = calculateTrAnnualLeave({
  monthlyGrossSalary: 65000,
  yearsOfService: 6,
  age: 34,
  unusedLeaveDays: 18,
  taxBracketPct: 20,
});
assert.equal(trLeave.statutoryAnnualDays, 20, "TR 6yr Statutory Leave = 20 days");
assert.ok(trLeave.netLeavePayout > 25000, "TR Unused Leave Net");

const usOt = calculateUsOvertime({
  hourlyRate: 38,
  regularHours: 40,
  overtimeHours15x: 8,
  doubleTimeHours2x: 0,
  unusedPtoHours: 0,
  effectiveTaxPct: 24,
});
approx(usOt.overtimePay15x, 456, 0.01, "US 1.5x OT");

// 16. Dec 2026 Turkey Debt Restructuring (BDDK 48-mo @ 2.94% & GİB 18% Tecil)
const bddk = calculateBddkRestructuring({
  debtAmount: 100000,
  termMonths: 48,
  monthlyRatePct: 2.94,
  includeKkdfBsmv: true,
  currentRevolvingRatePct: 4.25,
});
approx(bddk.effectiveMonthlyRatePct, 3.822, 0.002, "BDDK Effective Rate");
approx(bddk.monthlyInstallment, 4578.63, 1.0, "BDDK 100k 48m Installment");
assert.equal(bddk.limitUnlockMonth, 24, "BDDK 50% Limit Unlock at Month 24");
assert.ok(bddk.estimatedInterestSavingsVsRevolving > 60000, "BDDK Savings vs 4.25%");

const gib = calculateGibTaxRestructuring({
  debtAmount: 500000,
  debtType: "vergi-48",
  termMonths: 48,
  annualTecilRatePct: 18,
});
approx(gib.totalTecilInterest, 183750, 1.0, "GİB 500k 48m 18% Tecil Interest");
approx(gib.monthlyEqualInstallment, 14244.79, 0.5, "GİB 500k 48m Equal Installment");
assert.equal(gib.requiredCollateral, 0, "GİB <=10M Collateral Free");

const gibHigh = calculateGibTaxRestructuring({
  debtAmount: 15000000,
  debtType: "vergi-72",
  termMonths: 72,
  annualTecilRatePct: 18,
});
approx(gibHigh.requiredCollateral, 2500000, 1.0, "GİB 15M Collateral = 50% of 5M excess");

// 17. Dec 23-24, 2026 Official 2027 SGK, İŞKUR Unemployment, Service Borrowing & GSS + US UI
const unempMin27 = calculateTrUnemployment({
  year: 2027,
  avgMonthlyGross4m: 42966,
  last3YearsPremiumDays: 1080,
});
approx(unempMin27.minMonthlyNetFloor, 17055.96, 0.05, "2027 TR Min Unemployment Net");
approx(unempMin27.maxMonthlyNetCap, 34111.91, 0.05, "2027 TR Max Unemployment Net");
approx(unempMin27.monthlyNet, 17055.96, 0.05, "2027 Min Wage Earner Unemployment Net");
assert.equal(unempMin27.durationMonths, 10, "1080 days = 10 months payout");

const unempHigh27 = calculateTrUnemployment({
  year: 2027,
  avgMonthlyGross4m: 120000,
  last3YearsPremiumDays: 600,
});
assert.equal(unempHigh27.isCapApplied, true, "120k gross hits 2027 80% cap");
approx(unempHigh27.monthlyNet, 34111.91, 0.05, "2027 TR Unemployment Cap");
assert.equal(unempHigh27.durationMonths, 6, "600 days = 6 months payout");

const borrowMat27 = calculateTrSgkBorrowingAndGss({
  year: 2027,
  borrowingType: "maternity",
  borrowingDays: 720,
  baseMultiplier: 1,
  householdPerCapitaIncome: 16000,
  gssMonths: 12,
});
approx(borrowMat27.dailyCost, 458.3, 0.05, "2027 Maternity Daily Min");
approx(borrowMat27.gssMonthlyPremium, 2577.96, 0.05, "2027 GSS Monthly Premium");
approx(borrowMat27.gssFreeThreshold, 14322, 0.5, "2027 GSS Free Threshold");
assert.equal(borrowMat27.isFreeGssEligible, false, "16,000 TRY > 14,322 TRY threshold");
assert.ok(borrowMat27.costDiff2027Vs2026 > 75000, "720d maternity borrowing jumps >75k in 2027");

const borrowMil27 = calculateTrSgkBorrowingAndGss({
  year: 2027,
  borrowingType: "military",
  borrowingDays: 360,
  baseMultiplier: 1,
  householdPerCapitaIncome: 12000,
});
approx(borrowMil27.dailyCost, 644.49, 0.05, "2027 Military Daily Min");
assert.equal(borrowMil27.isFreeGssEligible, true, "12,000 TRY <= 14,322 TRY free GSS");

const usUi = calculateUsUnemployment({
  quarterlyHighGross: 22000,
  replacementRatePct: 50,
  stateWeeklyMax: 591,
  durationWeeks: 26,
  federalTaxWithholdingPct: 10,
});
assert.equal(usUi.isCapped, true, "TX $591 cap reached");
approx(usUi.weeklyNetBenefit, 531.9, 0.05, "US UI Net After 10% W-4V");

// 18. Dec 25, 2026 Official Gazette No. 33471 Constants
assert.equal(rates.tr.minWage2027Gross, 42966, "RG 33471 Official 2027 Gross Min Wage");
assert.equal(rates.tr.minWage2027Net, 36521.1, "RG 33471 Official 2027 Net Min Wage");
assert.equal(rates.tr.consumerArbitrationLimit2027, 237000, "RG 33471 2027 Consumer Limit");
assert.equal(rates.tr.usedCarRuleMonths, 4, "RG 33471 Used Car 4-Month Rule");

// 19. Dec 25-26, 2026 BDDK Decision No. 11628 Credit Card Limit Rules
assert.equal(rates.tr.bddkCardLimitException2027, 400000, "BDDK 11628 400k TRY Per-Bank Transition Limit");
assert.equal(rates.tr.bddkUnusedLimitCutRepealed, true, "BDDK 11628 Unused Limit Cut Repealed");

// 20. New 2027 Calculators: Vehicle OTV/VAT, Card Minimum & Interest, Retirement Age & EYT
const evTax = calculateVehicleTax({ mode: "forward", amount: 1250000, fuelType: "ev" });
assert.equal(evTax.otvRatePct, 10, "EV 1.25M matrah = 10% OTV");
approx(evTax.showroomPrice, 1650000, 1, "EV 1.25M matrah -> 1.65M showroom");
const evRev = calculateVehicleTax({ mode: "reverse", amount: 1650000, fuelType: "ev" });
approx(evRev.baseMatrah, 1250000, 1, "EV reverse 1.65M -> 1.25M matrah");

const cardMin20 = calculateCardMinimumInterest({
  statementBalance: 40000,
  cardLimit: 100000,
  amountPaid: 8000,
  contractualRatePct: 4.25,
  defaultRatePct: 4.55,
});
assert.equal(cardMin20.minPaymentRatioPct, 20, "<=100k limit -> 20% minimum");

const cardMin30 = calculateCardMinimumInterest({
  statementBalance: 60000,
  cardLimit: 150000,
  amountPaid: 18000,
  contractualRatePct: 4.25,
  defaultRatePct: 4.55,
});
assert.equal(cardMin30.minPaymentRatioPct, 30, "100k-200k limit -> 30% minimum");
approx(cardMin30.minPaymentAmount, 18000, 0.1, "30% of 60k = 18k");
approx(cardMin30.totalInterestAndTax, 2320.5, 1, "42k * 4.25% * 1.30 = 2320.50 TRY");

const cardMin40 = calculateCardMinimumInterest({
  statementBalance: 60000,
  cardLimit: 250000,
  amountPaid: 24000,
  contractualRatePct: 4.25,
  defaultRatePct: 4.55,
});
assert.equal(cardMin40.minPaymentRatioPct, 40, ">200k limit -> 40% minimum");
approx(cardMin40.minPaymentAmount, 24000, 0.1, "40% of 60k = 24k");
approx(cardMin40.totalInterestAndTax, 1989, 1, "36k * 4.25% * 1.30 = 1989 TRY");

const retEyt = calculateRetirementAge({
  birthYear: 1978,
  gender: "male",
  entryTier: "eyt_pre1999",
  currentPaidDays: 6000,
  currentYear: 2027,
});
assert.equal(retEyt.isEytEligible, true, "Pre-1999 entry is EYT");
assert.equal(retEyt.estimatedRetirementYear, 2027, "EYT with 6000 days retires immediately");

// 21. Dec 29-30, 2026 US IRS 2027 Standard Mileage (IR-2026-155) & TD 10062 ($1,000 Child Seed)
assert.equal(rates.us.mileage2027CentsPerMile.business, 76.5, "IRS 2027 Business Mileage 76.5c");
assert.equal(rates.us.mileage2027CentsPerMile.medical, 22.5, "IRS 2027 Medical Mileage 22.5c");
assert.equal(rates.us.section6434ChildSeed.contributionUsd, 1000, "TD 10062 $1,000 Child Seed");

// 22. Dec 31, 2026 Official Gazette No. 33477 (Karar 12187: 0% Gov Bond Stopaj vs 17.5% Deposit)
assert.equal(rates.tr.govBondStopajPct, 0, "Karar 12187 0% Gov Bond Stopaj");
assert.equal(rates.tr.govBondAndSukukZeroStopajUntil, "2027-12-31", "0% Stopaj Extended to Dec 31, 2027");
const depTaxed1M = calculateDeposit({
  principal: 1000000,
  annualRatePct: 42,
  termDays: 32,
  withholdingTaxPct: 17.5,
  renewalCycles: 1,
});
const depZero1M = calculateDeposit({
  principal: 1000000,
  annualRatePct: 42,
  termDays: 32,
  withholdingTaxPct: 0,
  renewalCycles: 1,
});
approx(depTaxed1M.firstTermTax, 6443.84, 0.1, "1M TRY 32d @ 42% 17.5% Stopaj Tax");
approx(depZero1M.firstTermNetInterest - depTaxed1M.firstTermNetInterest, 6443.84, 0.1, "0% vs 17.5% Stopaj Savings");

// 23. Jan 1, 2027 Official GVK 337 Tax Brackets (240K/500K/1.9M/6.7M), 42,966 Min Wage & 2027 Fees
const trMinWage27 = calculateTrSalary({ mode: "gross-to-net", monthlyAmount: 42966, taxYear: 2027 });
for (const row of trMinWage27.months) {
  approx(row.net, 36521.1, 0.02, `TR 2027 Min Wage Month ${row.month}`);
  approx(row.payableIncomeTax, 0, 0.01, `TR 2027 Min Wage Tax Month ${row.month}`);
  approx(row.payableStampTax, 0, 0.01, `TR 2027 Min Wage Stamp Month ${row.month}`);
}
const tr80k26 = calculateTrSalary({ mode: "gross-to-net", monthlyAmount: 80000, taxYear: 2026 });
const tr80k27 = calculateTrSalary({ mode: "gross-to-net", monthlyAmount: 80000, taxYear: 2027 });
assert.ok(tr80k27.annualNet > tr80k26.annualNet + 15000, "2027 240K bracket + 42,966 exemption lowers tax on 80k gross");
assert.equal(rates.tr.tax2027.wageBrackets[0].limit, 240000, "2027 GVK 337 1st Bracket 240,000 TRY");
assert.equal(rates.tr.tax2027.dailyMealExemptionInclVat, 418, "2027 Daily Meal Exemption 418 TRY incl VAT");
assert.equal(rates.tr.tax2027.rentIncomeExemption, 74000, "2027 Rent Income Exemption 74,000 TRY");
assert.equal(rates.tr.fees2027.imeiRegistration, 69358, "2027 IMEI Fee 69,358 TRY");
assert.equal(rates.tr.fees2027.exitFee, 1590, "2027 Departure Fee 1,590 TRY");

// 24. Jan 1–2, 2027 Official Gazette 33478 & TCMB 2027 Card Tiers + Commercial Default + EFT Caps
const cardAutoLow = calculateCardMinimumInterest({
  statementBalance: 30000,
  cardLimit: 100000,
  amountPaid: 6000,
});
approx(cardAutoLow.totalInterestAndTax, 24000 * 0.0308 * 1.3, 0.05, "2027 <=40K card tier uses 3.08% contractual");

const cardAutoMid = calculateCardMinimumInterest({
  statementBalance: 60000,
  cardLimit: 150000,
  amountPaid: 18000,
});
approx(cardAutoMid.totalInterestAndTax, 1954.68, 0.05, "2027 40K-200K card tier uses 3.58% contractual -> 1954.68 TRY");

const cardAutoHigh = calculateCardMinimumInterest({
  statementBalance: 250000,
  cardLimit: 300000,
  amountPaid: 100000,
});
approx(cardAutoHigh.totalInterestAndTax, 150000 * 0.0408 * 1.3, 0.05, "2027 >200K card tier uses 4.08% contractual");

assert.equal(rates.tr.commercialDefault2027.annualRatePct, 41, "Jan 2, 2027 Official Gazette 33478 Commercial Default 41%");
assert.equal(rates.tr.commercialDefault2027.minCollectionFee, 2190, "Jan 2, 2027 Official Gazette 33478 Min Fee 2,190 TRY");
assert.equal(rates.tr.eftFastMobileMaxFees2027.tier3Fee, 241.29, "2027 EFT/FAST Top Tier Max Fee 241.29 TRY");

console.log("ALL 2026 FINANCIAL ENGINE ASSERTIONS PASSED!");
