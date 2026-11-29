import rates from "@/engine/data/rates.json";

export interface TrTitleDeedInput {
  salePrice: number;
  buyerFeePct: number; // default 2%
  sellerFeePct: number; // default 2%
  revolvingFundFee: number; // 2026 Döner Sermaye ~11,838 TL
  agentCommissionPct: number; // default 2% (+20% VAT = 2.4%)
  includeAgent: boolean;
  appraisalAndDask: number; // optional buyer extra costs
}

export interface TrTitleDeedResult {
  salePrice: number;
  buyerDeedFee: number;
  sellerDeedFee: number;
  totalDeedFee: number;
  revolvingFundFee: number;
  buyerAgentWithVat: number;
  sellerAgentWithVat: number;
  buyerTotalCost: number;
  buyerTotalCashNeeded: number;
  sellerTotalCost: number;
  sellerNetProceeds: number;
}

export function calculateTrTitleDeed(input: TrTitleDeedInput): TrTitleDeedResult {
  const price = Math.max(0, input.salePrice);
  const buyerDeedFee = price * (Math.max(0, input.buyerFeePct) / 100);
  const sellerDeedFee = price * (Math.max(0, input.sellerFeePct) / 100);
  const totalDeedFee = buyerDeedFee + sellerDeedFee;
  const revolvingFundFee = Math.max(0, input.revolvingFundFee);
  const agentWithVat = input.includeAgent
    ? price * (Math.max(0, input.agentCommissionPct) / 100) * 1.2
    : 0;
  const extras = Math.max(0, input.appraisalAndDask);

  const buyerTotalCost = buyerDeedFee + revolvingFundFee + agentWithVat + extras;
  const sellerTotalCost = sellerDeedFee + agentWithVat;

  return {
    salePrice: price,
    buyerDeedFee,
    sellerDeedFee,
    totalDeedFee,
    revolvingFundFee,
    buyerAgentWithVat: agentWithVat,
    sellerAgentWithVat: agentWithVat,
    buyerTotalCost,
    buyerTotalCashNeeded: price + buyerTotalCost,
    sellerTotalCost,
    sellerNetProceeds: Math.max(0, price - sellerTotalCost),
  };
}

export type MtvEngineBracket =
  | "0-1300"
  | "1301-1600"
  | "1601-1800"
  | "1801-2000"
  | "2001-2500"
  | "2501-3000"
  | "3001+";

export type MtvAgeBracket = "1-3" | "4-6" | "7-11" | "12-15" | "16+";

/**
 * 2026 Turkey Passenger Car MTV Base Schedule (TRY/year, mid value tier for post-2018 registration).
 * 2027 projected amounts apply the official Resmî Gazete 27.83% Revaluation Rate (YDO).
 */
const MTV_2026_BASE_TABLE: Record<MtvEngineBracket, Record<MtvAgeBracket, number>> = {
  "0-1300": { "1-3": 6890, "4-6": 4807, "7-11": 2684, "12-15": 2027, "16+": 714 },
  "1301-1600": { "1-3": 12004, "4-6": 8998, "7-11": 5212, "12-15": 3684, "16+": 1412 },
  "1601-1800": { "1-3": 21210, "4-6": 16590, "7-11": 9770, "12-15": 5940, "16+": 2305 },
  "1801-2000": { "1-3": 33410, "4-6": 25740, "7-11": 15115, "12-15": 9010, "16+": 3550 },
  "2001-2500": { "1-3": 50120, "4-6": 36380, "7-11": 22745, "12-15": 13590, "16+": 5370 },
  "2501-3000": { "1-3": 69880, "4-6": 60790, "7-11": 37995, "12-15": 20460, "16+": 7510 },
  "3001+": { "1-3": 106450, "4-6": 95800, "7-11": 57620, "12-15": 28760, "16+": 10540 },
};

export interface TrMtvInput {
  engineBracket: MtvEngineBracket;
  ageBracket: MtvAgeBracket;
  isElectric?: boolean; // EVs pay 25% of equivalent combustion MTV
  ydo2027Pct?: number;
}

export interface TrMtvResult {
  annual2026: number;
  installment2026: number;
  annual2027: number;
  installment2027: number;
  increase2027: number;
  ydoPct: number;
}

export function calculateTrMtv(input: TrMtvInput): TrMtvResult {
  const base2026 = MTV_2026_BASE_TABLE[input.engineBracket][input.ageBracket];
  const annual2026 = input.isElectric ? Math.round(base2026 * 0.25) : base2026;
  const ydoPct = input.ydo2027Pct ?? rates.tr.ydo2027OfficialPct;
  const annual2027 = Math.round(annual2026 * (1 + ydoPct / 100));

  return {
    annual2026,
    installment2026: annual2026 / 2,
    annual2027,
    installment2027: annual2027 / 2,
    increase2027: annual2027 - annual2026,
    ydoPct,
  };
}

export interface UsClosingCostsInput {
  homePrice: number;
  downPaymentPct: number;
  buyerClosingPct: number; // typical 2.5% - 4%
  sellerAgentPct: number; // typical 5% - 6%
  sellerTransferAndTitlePct: number; // typical 1% - 1.5%
  annualPropertyTaxPct: number; // typical 0.6% - 2.2%
}

export interface UsClosingCostsResult {
  homePrice: number;
  downPayment: number;
  loanAmount: number;
  buyerClosingCosts: number;
  totalCashToClose: number;
  sellerAgentCommission: number;
  sellerOtherCosts: number;
  sellerTotalCosts: number;
  sellerNetProceeds: number;
  estimatedAnnualPropertyTax: number;
  estimatedMonthlyPropertyTax: number;
}

export function calculateUsClosingCosts(input: UsClosingCostsInput): UsClosingCostsResult {
  const price = Math.max(0, input.homePrice);
  const downPayment = price * (Math.max(0, Math.min(100, input.downPaymentPct)) / 100);
  const loanAmount = Math.max(0, price - downPayment);
  const buyerClosingCosts = price * (Math.max(0, input.buyerClosingPct) / 100);
  const totalCashToClose = downPayment + buyerClosingCosts;

  const sellerAgentCommission = price * (Math.max(0, input.sellerAgentPct) / 100);
  const sellerOtherCosts = price * (Math.max(0, input.sellerTransferAndTitlePct) / 100);
  const sellerTotalCosts = sellerAgentCommission + sellerOtherCosts;
  const sellerNetProceeds = Math.max(0, price - sellerTotalCosts);

  const estimatedAnnualPropertyTax = price * (Math.max(0, input.annualPropertyTaxPct) / 100);

  return {
    homePrice: price,
    downPayment,
    loanAmount,
    buyerClosingCosts,
    totalCashToClose,
    sellerAgentCommission,
    sellerOtherCosts,
    sellerTotalCosts,
    sellerNetProceeds,
    estimatedAnnualPropertyTax,
    estimatedMonthlyPropertyTax: estimatedAnnualPropertyTax / 12,
  };
}
