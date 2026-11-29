"use client";

import { useMemo, useState } from "react";
import {
  CalcActionBar,
  CurrencySelector,
  NumberField,
  StatCard,
} from "@/components/calculators/CalcPrimitives";
import { DonutChart } from "@/components/charts/DonutChart";
import { calculateEcommerceProfit } from "@/lib/calculators";
import {
  CURRENCY_META,
  formatCurrency,
  formatPercent,
  type CurrencyCode,
  type Locale,
} from "@/lib/i18n";

export function EcommerceProfitCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [currency, setCurrency] = useState<CurrencyCode>(isTr ? "TRY" : "USD");
  const [salePrice, setSalePrice] = useState<number>(isTr ? 650 : 49.99);
  const [productCost, setProductCost] = useState<number>(isTr ? 210 : 12.5);
  const [commissionPct, setCommissionPct] = useState<number>(isTr ? 21 : 15);
  const [paymentFeePct, setPaymentFeePct] = useState<number>(isTr ? 0 : 0);
  const [fixedOrderFee, setFixedOrderFee] = useState<number>(isTr ? 10.99 : 0.3);
  const [shippingCost, setShippingCost] = useState<number>(isTr ? 78 : 5.85);
  const [adCost, setAdCost] = useState<number>(isTr ? 45 : 6.0);
  const [vatRate, setVatRate] = useState<number>(isTr ? 20 : 0);
  const [vatIncluded, setVatIncluded] = useState<boolean>(isTr);
  const [returnRate, setReturnRate] = useState<number>(isTr ? 6 : 4);

  const result = useMemo(
    () =>
      calculateEcommerceProfit({
        salePrice,
        productCost,
        commissionPct,
        paymentFeePct,
        fixedOrderFee,
        shippingCost,
        adCostPerOrder: adCost,
        vatRatePct: vatRate,
        vatIncludedInPrice: vatIncluded,
        returnRatePct: returnRate,
      }),
    [
      salePrice,
      productCost,
      commissionPct,
      paymentFeePct,
      fixedOrderFee,
      shippingCost,
      adCost,
      vatRate,
      vatIncluded,
      returnRate,
    ]
  );

  const sym = CURRENCY_META[currency].symbol;

  const applyPreset = (p: "trendyol" | "hepsiburada" | "amazon-fba" | "etsy" | "shopify") => {
    if (p === "trendyol") {
      setCurrency("TRY");
      setSalePrice(650);
      setProductCost(210);
      setCommissionPct(21);
      setPaymentFeePct(0);
      setFixedOrderFee(10.99);
      setShippingCost(78);
      setAdCost(45);
      setVatRate(20);
      setVatIncluded(true);
      setReturnRate(6);
    } else if (p === "hepsiburada") {
      setCurrency("TRY");
      setSalePrice(650);
      setProductCost(210);
      setCommissionPct(18);
      setPaymentFeePct(0);
      setFixedOrderFee(12);
      setShippingCost(82);
      setAdCost(35);
      setVatRate(20);
      setVatIncluded(true);
      setReturnRate(5);
    } else if (p === "amazon-fba") {
      setCurrency("USD");
      setSalePrice(49.99);
      setProductCost(12.5);
      setCommissionPct(15);
      setPaymentFeePct(0);
      setFixedOrderFee(0);
      setShippingCost(5.85);
      setAdCost(6.5);
      setVatRate(0);
      setVatIncluded(false);
      setReturnRate(4);
    } else if (p === "etsy") {
      setCurrency("USD");
      setSalePrice(38);
      setProductCost(9);
      setCommissionPct(6.5);
      setPaymentFeePct(3.0);
      setFixedOrderFee(0.45);
      setShippingCost(5.5);
      setAdCost(4.0);
      setVatRate(0);
      setVatIncluded(false);
      setReturnRate(2);
    } else {
      setCurrency("USD");
      setSalePrice(55);
      setProductCost(14);
      setCommissionPct(0);
      setPaymentFeePct(2.9);
      setFixedOrderFee(0.3);
      setShippingCost(6.0);
      setAdCost(11.0);
      setVatRate(0);
      setVatIncluded(false);
      setReturnRate(3);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <CurrencySelector value={currency} onChange={setCurrency} locale={locale} />
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "trendyol" as const, label: "Trendyol" },
              { id: "hepsiburada" as const, label: "Hepsiburada" },
              { id: "amazon-fba" as const, label: "Amazon FBA" },
              { id: "etsy" as const, label: "Etsy" },
              { id: "shopify" as const, label: "Shopify" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => applyPreset(m.id)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <CalcActionBar
          locale={locale}
          onReset={() => applyPreset(isTr ? "trendyol" : "amazon-fba")}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-2 gap-3">
            <NumberField
              label={isTr ? "Satış Fiyatı (KDV Dahil)" : "Selling Price"}
              value={salePrice}
              onChange={setSalePrice}
              min={1}
              prefix={sym}
            />
            <NumberField
              label={isTr ? "Ürün Alış Maliyeti" : "Product COGS"}
              value={productCost}
              onChange={setProductCost}
              min={0}
              prefix={sym}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              label={isTr ? "Pazaryeri Komisyonu (%)" : "Referral / Comm. (%)"}
              value={commissionPct}
              onChange={setCommissionPct}
              min={0}
              max={60}
              step={0.5}
              suffix="%"
            />
            <NumberField
              label={isTr ? "Kargo / FBA Maliyeti" : "Shipping / FBA Fee"}
              value={shippingCost}
              onChange={setShippingCost}
              min={0}
              prefix={sym}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberField
              label={isTr ? "Sipariş Başı Reklam" : "Ad Spend / Order"}
              value={adCost}
              onChange={setAdCost}
              min={0}
              prefix={sym}
            />
            <NumberField
              label={isTr ? "Hizmet Bedeli / Sabit" : "Fixed Order Fee"}
              value={fixedOrderFee}
              onChange={setFixedOrderFee}
              min={0}
              step={0.1}
              prefix={sym}
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <NumberField
              label={isTr ? "KDV (%)" : "VAT (%)"}
              value={vatRate}
              onChange={setVatRate}
              min={0}
              max={30}
              suffix="%"
            />
            <NumberField
              label={isTr ? "Ödeme %" : "Pay Fee %"}
              value={paymentFeePct}
              onChange={setPaymentFeePct}
              min={0}
              max={15}
              step={0.1}
              suffix="%"
            />
            <NumberField
              label={isTr ? "İade %" : "Return %"}
              value={returnRate}
              onChange={setReturnRate}
              min={0}
              max={40}
              suffix="%"
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {isTr ? "KDV satış fiyatına dahil (TR pazaryeri)" : "VAT included in retail price"}
            </span>
            <input
              type="checkbox"
              checked={vatIncluded}
              onChange={(e) => setVatIncluded(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>
        </div>

        <div className="space-y-5 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard
              highlight
              label={isTr ? "Sipariş Başı Net Kâr" : "Net Profit per Order"}
              value={formatCurrency(result.netProfit, currency)}
              sublabel={`${isTr ? "Net Kâr Marjı" : "Net Margin"}: ${formatPercent(result.profitMarginPct, locale, 1)}`}
            />
            <StatCard
              label={isTr ? "Yatırım Getirisi (ROI)" : "Return on Inventory (ROI)"}
              value={formatPercent(result.roiPct, locale, 1)}
              sublabel={`${isTr ? "Başabaş ROAS" : "Breakeven ROAS"}: ${result.breakevenRoas > 0 ? result.breakevenRoas.toFixed(2) + "x" : "—"}`}
            />
            <StatCard
              label={isTr ? "Pazaryeri Komisyon + Kargo" : "Marketplace + Shipping"}
              value={formatCurrency(
                result.commissionAmount + result.paymentFeeAmount + fixedOrderFee + shippingCost,
                currency
              )}
              sublabel={`${isTr ? "Komisyon" : "Comm."}: ${formatCurrency(result.commissionAmount, currency)}`}
            />
            <StatCard
              label={isTr ? "Ödenecek KDV & Başabaş Fiyat" : "Payable VAT & Breakeven"}
              value={formatCurrency(result.breakevenSalePrice, currency)}
              sublabel={`${isTr ? "Öd. KDV" : "Net VAT"}: ${formatCurrency(result.payableVat, currency)} • ${isTr ? "İade Yükü" : "Return Cost"}: ${formatCurrency(result.returnFrictionCost, currency)}`}
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <DonutChart
              centerLabel={isTr ? "Satış Fiyatı" : "Sale Price"}
              centerValue={formatCurrency(salePrice, currency)}
              slices={[
                {
                  label: isTr ? "Net Kâr" : "Net Profit",
                  value: Math.max(0, result.netProfit),
                  color: "#059669",
                  formattedValue: formatCurrency(Math.max(0, result.netProfit), currency),
                },
                {
                  label: isTr ? "Ürün Maliyeti" : "Product COGS",
                  value: productCost,
                  color: "#0b1f3a",
                  formattedValue: formatCurrency(productCost, currency),
                },
                {
                  label: isTr ? "Komisyon + Kargo + Sabit" : "Fees + Shipping",
                  value:
                    result.commissionAmount + result.paymentFeeAmount + fixedOrderFee + shippingCost,
                  color: "#f59e0b",
                  formattedValue: formatCurrency(
                    result.commissionAmount +
                      result.paymentFeeAmount +
                      fixedOrderFee +
                      shippingCost,
                    currency
                  ),
                },
                {
                  label: isTr ? "Reklam + KDV + İade" : "Ads + VAT + Returns",
                  value: adCost + result.payableVat + result.returnFrictionCost,
                  color: "#ef4444",
                  formattedValue: formatCurrency(
                    adCost + result.payableVat + result.returnFrictionCost,
                    currency
                  ),
                },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
