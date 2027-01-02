export interface TcmbCardRateTier {
  tierLabelTr: string;
  tierLabelEn: string;
  contractualRatePct: number;
  defaultRatePct: number;
}

/** Return official Jan 1, 2027 TCMB maximum contractual & default monthly card rates by statement balance. */
export function getTcmb2027CardRates(statementBalance: number): TcmbCardRateTier {
  if (statementBalance <= 40000) {
    return {
      tierLabelTr: "≤ 40.000 TL Dönem Borcu",
      tierLabelEn: "≤ 40,000 TRY Statement",
      contractualRatePct: 3.08,
      defaultRatePct: 3.38,
    };
  }
  if (statementBalance <= 200000) {
    return {
      tierLabelTr: "40.001 – 200.000 TL Dönem Borcu",
      tierLabelEn: "40,001 – 200,000 TRY Statement",
      contractualRatePct: 3.58,
      defaultRatePct: 3.88,
    };
  }
  return {
    tierLabelTr: "> 200.000 TL Dönem Borcu",
    tierLabelEn: "> 200,000 TRY Statement",
    contractualRatePct: 4.08,
    defaultRatePct: 4.38,
  };
}

export interface CardMinimumInterestInput {
  statementBalance: number; // Dönem borcu (TL)
  cardLimit: number; // Kart limiti (TL) — <= 100.000 TL %20, 100.001-200.000 TL %30, > 200.000 TL %40
  amountPaid: number; // Ödenen tutar (TL)
  contractualRatePct?: number; // Aylık akdi faiz (%) — 2027 TCMB kademeli (3.08% / 3.58% / 4.08%)
  defaultRatePct?: number; // Aylık gecikme faizi (%) — 2027 TCMB kademeli (3.38% / 3.88% / 4.38%)
  kkdfPct?: number; // default 15%
  bsmvPct?: number; // default 15%
}

export interface CardMinimumInterestResult {
  minPaymentRatioPct: number;
  minPaymentAmount: number;
  remainingBalance: number;
  unpaidMinShortfall: number;
  baseInterest: number;
  kkdfAmount: number;
  bsmvAmount: number;
  totalInterestAndTax: number;
  effectiveMonthlyRatePct: number;
  nextStatementWithoutNewSpend: number;
  threeMonthMinOnlyInterest: number;
}

export function calculateCardMinimumInterest(
  input: CardMinimumInterestInput
): CardMinimumInterestResult {
  const balance = Math.max(0, input.statementBalance);
  const limit = Math.max(0, input.cardLimit);
  const paid = Math.max(0, Math.min(balance, input.amountPaid));

  // Official BDDK 3-tier rule: <= 100,000 TL -> 20%, 100,001-200,000 TL -> 30%, > 200,000 TL -> 40%
  const minPaymentRatioPct = limit <= 100000 ? 20 : limit <= 200000 ? 30 : 40;
  const minPaymentAmount = balance * (minPaymentRatioPct / 100);

  const tcmbTier = getTcmb2027CardRates(balance);
  const contractualRate = Math.max(0, input.contractualRatePct ?? tcmbTier.contractualRatePct) / 100;
  const defaultRate = Math.max(contractualRate, (input.defaultRatePct ?? tcmbTier.defaultRatePct) / 100);
  const kkdfRate = Math.max(0, input.kkdfPct ?? 15) / 100;
  const bsmvRate = Math.max(0, input.bsmvPct ?? 15) / 100;
  const taxMult = 1 + kkdfRate + bsmvRate;

  const remainingBalance = Math.max(0, balance - paid);
  const unpaidMinShortfall = Math.max(0, minPaymentAmount - paid);
  const regularCarryBalance = Math.max(0, remainingBalance - unpaidMinShortfall);

  const baseInterest = regularCarryBalance * contractualRate + unpaidMinShortfall * defaultRate;
  const kkdfAmount = baseInterest * kkdfRate;
  const bsmvAmount = baseInterest * bsmvRate;
  const totalInterestAndTax = baseInterest + kkdfAmount + bsmvAmount;
  const effectiveMonthlyRatePct = Math.round(contractualRate * taxMult * 100 * 1000) / 1000;
  const nextStatementWithoutNewSpend = remainingBalance + totalInterestAndTax;

  // Simulate 3 months paying ONLY minimum payment each month with no new spending
  let simBal = balance;
  let simTotalInterest = 0;
  for (let m = 0; m < 3; m++) {
    const minP = simBal * (minPaymentRatioPct / 100);
    const rem = Math.max(0, simBal - minP);
    const cost = rem * contractualRate * taxMult;
    simTotalInterest += cost;
    simBal = rem + cost;
  }

  return {
    minPaymentRatioPct,
    minPaymentAmount: Math.round(minPaymentAmount * 100) / 100,
    remainingBalance: Math.round(remainingBalance * 100) / 100,
    unpaidMinShortfall: Math.round(unpaidMinShortfall * 100) / 100,
    baseInterest: Math.round(baseInterest * 100) / 100,
    kkdfAmount: Math.round(kkdfAmount * 100) / 100,
    bsmvAmount: Math.round(bsmvAmount * 100) / 100,
    totalInterestAndTax: Math.round(totalInterestAndTax * 100) / 100,
    effectiveMonthlyRatePct,
    nextStatementWithoutNewSpend: Math.round(nextStatementWithoutNewSpend * 100) / 100,
    threeMonthMinOnlyInterest: Math.round(simTotalInterest * 100) / 100,
  };
}
