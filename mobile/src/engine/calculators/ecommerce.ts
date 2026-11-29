export interface EcommerceInput {
  salePrice: number; // Tax-inclusive in TR or retail price in Global
  productCost: number; // COGS (tax-inclusive in TR or unit cost)
  commissionPct: number; // Marketplace referral/commission %
  paymentFeePct: number; // e.g., 2.9% Stripe/Shopify or 0% included in marketplace
  fixedOrderFee: number; // Service fee / per-order transaction fee
  shippingCost: number; // Seller-paid cargo / FBA fulfillment
  adCostPerOrder: number; // PPC / ROAS ad spend per order
  vatRatePct: number; // 20% TR KDV or 0% US sales tax (collected separately)
  vatIncludedInPrice: boolean;
  returnRatePct: number; // Estimated return loss friction %
}

export interface EcommerceResult {
  netRevenueExVat: number;
  commissionAmount: number;
  paymentFeeAmount: number;
  payableVat: number;
  returnFrictionCost: number;
  totalCosts: number;
  netProfit: number;
  profitMarginPct: number;
  roiPct: number;
  breakevenRoas: number;
  breakevenSalePrice: number;
}

export function calculateEcommerceProfit(input: EcommerceInput): EcommerceResult {
  const sale = Math.max(0, input.salePrice);
  const cogs = Math.max(0, input.productCost);
  const vatRate = Math.max(0, input.vatRatePct) / 100;
  const commRate = Math.max(0, input.commissionPct) / 100;
  const payRate = Math.max(0, input.paymentFeePct) / 100;
  const fixedFee = Math.max(0, input.fixedOrderFee);
  const shipping = Math.max(0, input.shippingCost);
  const adCost = Math.max(0, input.adCostPerOrder);
  const returnRate = Math.max(0, Math.min(50, input.returnRatePct)) / 100;

  const netRevenueExVat = input.vatIncludedInPrice ? sale / (1 + vatRate) : sale;
  const outputVat = input.vatIncludedInPrice ? sale - netRevenueExVat : 0;

  const commissionAmount = sale * commRate;
  const paymentFeeAmount = sale * payRate;

  // Deductible VAT on product cost, shipping, commission & platform fees in VAT-inclusive systems (TR)
  let payableVat = 0;
  if (input.vatIncludedInPrice && vatRate > 0) {
    const inputVatBase = cogs + shipping + commissionAmount + fixedFee + adCost;
    const inputVat = inputVatBase - inputVatBase / (1 + vatRate);
    payableVat = Math.max(0, outputVat - inputVat);
  }

  // Return friction: lost shipping + service fee on returned orders
  const returnFrictionCost = (shipping * 1.5 + fixedFee) * returnRate;

  const totalCosts =
    cogs +
    commissionAmount +
    paymentFeeAmount +
    fixedFee +
    shipping +
    adCost +
    payableVat +
    returnFrictionCost;

  const netProfit = sale - totalCosts;
  const profitMarginPct = sale > 0 ? (netProfit / sale) * 100 : 0;
  const roiPct = cogs > 0 ? (netProfit / cogs) * 100 : 0;

  const profitBeforeAds = netProfit + adCost;
  const breakevenRoas = profitBeforeAds > 0 ? sale / profitBeforeAds : 0;

  // Approximate breakeven price via simple fixed-point ratio
  const variableRate = commRate + payRate + (input.vatIncludedInPrice ? vatRate / (1 + vatRate) * 0.35 : 0);
  const fixedCosts = cogs + fixedFee + shipping + adCost + returnFrictionCost;
  const breakevenSalePrice = variableRate < 0.95 ? fixedCosts / (1 - variableRate) : fixedCosts;

  return {
    netRevenueExVat,
    commissionAmount,
    paymentFeeAmount,
    payableVat,
    returnFrictionCost,
    totalCosts,
    netProfit,
    profitMarginPct,
    roiPct,
    breakevenRoas,
    breakevenSalePrice,
  };
}
