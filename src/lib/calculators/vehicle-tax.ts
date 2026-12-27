export type VehicleFuelType = "ev" | "ice_1600" | "ice_2000" | "ice_over2000";

export interface VehicleTaxInput {
  mode: "forward" | "reverse"; // forward: base matrah -> showroom price; reverse: showroom price -> base matrah
  amount: number; // TRY
  fuelType: VehicleFuelType;
  otvRatePct?: number; // optional custom override; otherwise derived from fuelType + matrah
  vatRatePct?: number; // default 20%
}

export interface VehicleTaxResult {
  baseMatrah: number;
  otvRatePct: number;
  otvAmount: number;
  vatRatePct: number;
  vatAmount: number;
  totalTaxes: number;
  taxBurdenPct: number; // totalTaxes / showroomPrice * 100
  showroomPrice: number;
  taxOnTaxAmount: number; // VAT charged on top of ÖTV
}

export function resolveDefaultOtvRate(fuelType: VehicleFuelType, baseMatrah: number): number {
  if (fuelType === "ev") {
    return baseMatrah <= 1450000 ? 10 : 40;
  }
  if (fuelType === "ice_1600") {
    return 80;
  }
  if (fuelType === "ice_2000") {
    return 150;
  }
  return 220;
}

export function calculateVehicleTax(input: VehicleTaxInput): VehicleTaxResult {
  const safeAmount = Math.max(0, input.amount);
  const vatRatePct = Math.max(0, Math.min(40, input.vatRatePct ?? 20));
  const vatRate = vatRatePct / 100;

  let otvRatePct: number;
  let baseMatrah: number;
  let showroomPrice: number;

  if (input.mode === "forward") {
    baseMatrah = safeAmount;
    otvRatePct = Math.max(0, Math.min(300, input.otvRatePct ?? resolveDefaultOtvRate(input.fuelType, baseMatrah)));
    const otvRate = otvRatePct / 100;
    showroomPrice = baseMatrah * (1 + otvRate) * (1 + vatRate);
  } else {
    showroomPrice = safeAmount;
    // Estimate matrah for EV tier if no explicit override
    const prelimOtv =
      input.otvRatePct ??
      (input.fuelType === "ev"
        ? showroomPrice / (1.1 * (1 + vatRate)) <= 1450000
          ? 10
          : 40
        : resolveDefaultOtvRate(input.fuelType, showroomPrice));
    otvRatePct = Math.max(0, Math.min(300, prelimOtv));
    const otvRate = otvRatePct / 100;
    baseMatrah = showroomPrice / ((1 + otvRate) * (1 + vatRate));
  }

  const otvAmount = baseMatrah * (otvRatePct / 100);
  const vatAmount = (baseMatrah + otvAmount) * vatRate;
  const taxOnTaxAmount = otvAmount * vatRate;
  const totalTaxes = otvAmount + vatAmount;
  const taxBurdenPct = showroomPrice > 0 ? (totalTaxes / showroomPrice) * 100 : 0;

  return {
    baseMatrah: Math.round(baseMatrah * 100) / 100,
    otvRatePct,
    otvAmount: Math.round(otvAmount * 100) / 100,
    vatRatePct,
    vatAmount: Math.round(vatAmount * 100) / 100,
    totalTaxes: Math.round(totalTaxes * 100) / 100,
    taxBurdenPct: Math.round(taxBurdenPct * 100) / 100,
    showroomPrice: Math.round(showroomPrice * 100) / 100,
    taxOnTaxAmount: Math.round(taxOnTaxAmount * 100) / 100,
  };
}
