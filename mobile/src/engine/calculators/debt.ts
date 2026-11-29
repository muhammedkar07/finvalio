export interface DebtItem {
  id: string;
  name: string;
  balance: number;
  annualRatePct: number;
  minPayment: number;
}

export interface DebtStrategyResult {
  monthsToPayoff: number;
  totalInterest: number;
  totalPaid: number;
  monthlyBalances: number[];
}

export interface DebtComparisonResult {
  totalStartingDebt: number;
  totalMinPayment: number;
  avalanche: DebtStrategyResult;
  snowball: DebtStrategyResult;
  minimumOnly: DebtStrategyResult;
  interestSavedVsMin: number;
  monthsSavedVsMin: number;
  avalancheAdvantageOverSnowball: number;
}

function simulateStrategy(
  debts: DebtItem[],
  extraMonthly: number,
  order: "avalanche" | "snowball" | "minimum"
): DebtStrategyResult {
  const active = debts
    .filter((d) => d.balance > 0)
    .map((d) => ({
      balance: Math.max(0, d.balance),
      monthlyRate: Math.max(0, d.annualRatePct) / 100 / 12,
      minPayment: Math.max(1, d.minPayment),
    }));

  const maxMonths = 480;
  let totalInterest = 0;
  let totalPaid = 0;
  const monthlyBalances: number[] = [active.reduce((s, d) => s + d.balance, 0)];
  let months = 0;

  while (months < maxMonths && active.some((d) => d.balance > 0.01)) {
    months += 1;

    // 1. Accrue monthly interest
    for (const d of active) {
      if (d.balance <= 0.01) continue;
      const interest = d.balance * d.monthlyRate;
      d.balance += interest;
      totalInterest += interest;
    }

    // 2. Pay minimum payments first; any freed minimum from paid-off debts rolls into pool for avalanche/snowball
    let extraPool = order === "minimum" ? 0 : Math.max(0, extraMonthly);
    for (const d of active) {
      if (d.balance <= 0.01) {
        if (order !== "minimum") extraPool += d.minPayment;
        continue;
      }
      const pay = Math.min(d.balance, d.minPayment);
      d.balance -= pay;
      totalPaid += pay;
      if (order !== "minimum" && pay < d.minPayment) {
        extraPool += d.minPayment - pay;
      }
    }

    // 3. Apply extra pool by strategy priority
    if (extraPool > 0.01) {
      const remaining = active.filter((d) => d.balance > 0.01);
      if (order === "avalanche") {
        remaining.sort((a, b) => b.monthlyRate - a.monthlyRate);
      } else if (order === "snowball") {
        remaining.sort((a, b) => a.balance - b.balance);
      }
      for (const d of remaining) {
        if (extraPool <= 0.01) break;
        const pay = Math.min(d.balance, extraPool);
        d.balance -= pay;
        totalPaid += pay;
        extraPool -= pay;
      }
    }

    const totalRemaining = active.reduce((s, d) => s + Math.max(0, d.balance), 0);
    monthlyBalances.push(totalRemaining);
  }

  return {
    monthsToPayoff: months,
    totalInterest,
    totalPaid,
    monthlyBalances,
  };
}

export function calculateDebtPayoff(
  debts: DebtItem[],
  extraMonthlyPayment: number
): DebtComparisonResult {
  const totalStartingDebt = debts.reduce((s, d) => s + Math.max(0, d.balance), 0);
  const totalMinPayment = debts.reduce((s, d) => s + Math.max(0, d.minPayment), 0);

  const avalanche = simulateStrategy(debts, extraMonthlyPayment, "avalanche");
  const snowball = simulateStrategy(debts, extraMonthlyPayment, "snowball");
  const minimumOnly = simulateStrategy(debts, 0, "minimum");

  return {
    totalStartingDebt,
    totalMinPayment,
    avalanche,
    snowball,
    minimumOnly,
    interestSavedVsMin: Math.max(0, minimumOnly.totalInterest - avalanche.totalInterest),
    monthsSavedVsMin: Math.max(0, minimumOnly.monthsToPayoff - avalanche.monthsToPayoff),
    avalancheAdvantageOverSnowball: Math.max(0, snowball.totalInterest - avalanche.totalInterest),
  };
}
