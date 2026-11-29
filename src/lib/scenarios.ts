export const TR_SALARY_AMOUNTS = [
  40000, 50000, 60000, 75000, 100000, 125000, 150000, 200000,
] as const;

export const TR_DEPOSIT_AMOUNTS = [
  100000, 250000, 500000, 1000000, 2000000, 5000000,
] as const;

export const US_SALARY_AMOUNTS = [
  50000, 60000, 75000, 85000, 100000, 120000, 150000, 200000,
] as const;

export function getTrSalarySlug(amount: number): string {
  return `${amount}-tl-brut-net-2026`;
}

export function parseTrSalarySlug(slug: string): number | null {
  const match = slug.match(/^(\d+)-tl-brut-net-2026$/);
  if (!match) return null;
  const val = Number(match[1]);
  return (TR_SALARY_AMOUNTS as readonly number[]).includes(val) ? val : null;
}

export function getTrDepositSlug(amount: number): string {
  return `${amount}-tl-32-gunluk-mevduat-faizi`;
}

export function parseTrDepositSlug(slug: string): number | null {
  const match = slug.match(/^(\d+)-tl-32-gunluk-mevduat-faizi$/);
  if (!match) return null;
  const val = Number(match[1]);
  return (TR_DEPOSIT_AMOUNTS as readonly number[]).includes(val) ? val : null;
}

export function getUsSalarySlug(amount: number): string {
  return `${amount}-a-year-after-tax-2026`;
}

export function parseUsSalarySlug(slug: string): number | null {
  const match = slug.match(/^(\d+)-a-year-after-tax-2026$/);
  if (!match) return null;
  const val = Number(match[1]);
  return (US_SALARY_AMOUNTS as readonly number[]).includes(val) ? val : null;
}
