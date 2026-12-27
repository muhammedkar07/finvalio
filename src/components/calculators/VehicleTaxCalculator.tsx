"use client";

import { useMemo, useState } from "react";
import { CalcActionBar, NumberField, StatCard } from "@/components/calculators/CalcPrimitives";
import { calculateVehicleTax, type VehicleFuelType } from "@/lib/calculators";
import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";

export function VehicleTaxCalculator({ locale }: { locale: Locale }) {
  const isTr = locale === "tr";
  const [mode, setMode] = useState<"forward" | "reverse">("forward");
  const [fuelType, setFuelType] = useState<VehicleFuelType>("ev");
  const [amount, setAmount] = useState<number>(1250000);
  const [customOtv, setCustomOtv] = useState<number>(10);
  const [useCustomOtv, setUseCustomOtv] = useState<boolean>(false);

  const res = useMemo(
    () =>
      calculateVehicleTax({
        mode,
        amount,
        fuelType,
        otvRatePct: useCustomOtv ? customOtv : undefined,
        vatRatePct: 20,
      }),
    [mode, amount, fuelType, useCustomOtv, customOtv]
  );

  const handleFuelChange = (next: VehicleFuelType) => {
    setFuelType(next);
    setUseCustomOtv(false);
    if (next === "ev") setCustomOtv(10);
    else if (next === "ice_1600") setCustomOtv(80);
    else if (next === "ice_2000") setCustomOtv(150);
    else setCustomOtv(220);
  };

  const handleReset = () => {
    setMode("forward");
    setFuelType("ev");
    setAmount(1250000);
    setCustomOtv(10);
    setUseCustomOtv(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-700 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setMode("forward")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              mode === "forward"
                ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {isTr ? "Vergisiz Matrah → Anahtar Teslim" : "Base Matrah → Showroom Price"}
          </button>
          <button
            type="button"
            onClick={() => setMode("reverse")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              mode === "reverse"
                ? "bg-[#0B1F3A] text-white dark:bg-emerald-600"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {isTr ? "Anahtar Teslim → Vergisiz Fiyat" : "Showroom Price → Tax-Free Base"}
          </button>
        </div>
        <CalcActionBar locale={locale} onReset={handleReset} />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {isTr ? "Araç Motor & Yakıt Tipi" : "Vehicle Engine & Fuel Type"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["ev", isTr ? "Elektrikli (%10–40)" : "Electric EV (10–40%)"],
                  ["ice_1600", isTr ? "≤ 1600 cc (%80)" : "≤ 1600 cc (80%)"],
                  ["ice_2000", isTr ? "1601–2000 cc (%150)" : "1601–2000 cc (150%)"],
                  ["ice_over2000", isTr ? "> 2000 cc (%220)" : "> 2000 cc (220%)"],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleFuelChange(k)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    fuelType === k
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <NumberField
            label={
              mode === "forward"
                ? isTr
                  ? "Vergisiz Araç Matrahı (TL)"
                  : "Tax-Free Vehicle Matrah (TRY)"
                : isTr
                  ? "Anahtar Teslim Satış Fiyatı (TL)"
                  : "Showroom Sale Price (TRY)"
            }
            value={amount}
            onChange={setAmount}
            min={200000}
            max={15000000}
            step={50000}
            prefix="₺"
            slider
            locale={locale}
          />

          <NumberField
            label={isTr ? "ÖTV Oranı (%)" : "Vehicle OTV Tax Rate (%)"}
            value={useCustomOtv ? customOtv : res.otvRatePct}
            onChange={(v) => {
              setUseCustomOtv(true);
              setCustomOtv(v);
            }}
            min={0}
            max={220}
            step={5}
            suffix="%"
            hint={isTr ? "Elektrikli: %10 / %40 / %50 / %60" : "EV tiers: 10% / 40% / 50% / 60%"}
            locale={locale}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard
              label={isTr ? "Anahtar Teslim Fiyat (ÖTV + KDV)" : "Showroom Price (OTV + VAT)"}
              value={formatCurrency(res.showroomPrice, "TRY")}
              sublabel={
                isTr
                  ? `Vergisiz Matrah: ${formatCurrency(res.baseMatrah, "TRY")}`
                  : `Base Matrah: ${formatCurrency(res.baseMatrah, "TRY")}`
              }
              highlight
            />
            <StatCard
              label={isTr ? "Toplam Ödenen Vergi (ÖTV + KDV)" : "Total Vehicle Taxes (OTV + VAT)"}
              value={formatCurrency(res.totalTaxes, "TRY")}
              sublabel={
                isTr
                  ? `Fiyatın ${formatPercent(res.taxBurdenPct, locale, 1)}'i vergi`
                  : `${formatPercent(res.taxBurdenPct, locale, 1)} of total price is tax`
              }
            />
            <StatCard
              label={isTr ? `ÖTV Tutarı (%${res.otvRatePct})` : `OTV Amount (${res.otvRatePct}%)`}
              value={formatCurrency(res.otvAmount, "TRY")}
              sublabel={isTr ? "Matrah üzerinden hesaplanır" : "Applied to tax-free base"}
            />
            <StatCard
              label={isTr ? "KDV Tutarı (%20)" : "VAT Amount (20%)"}
              value={formatCurrency(res.vatAmount, "TRY")}
              sublabel={
                isTr
                  ? `ÖTV'nin KDV'si: ${formatCurrency(res.taxOnTaxAmount, "TRY")}`
                  : `Tax-on-tax VAT on OTV: ${formatCurrency(res.taxOnTaxAmount, "TRY")}`
              }
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
            {isTr ? (
              <p>
                <strong>2027 Resmî Not:</strong> Türkiye&apos;de sıfır araçta %20 KDV, <em>vergisiz matrah + ÖTV</em> toplamı
                üzerinden alındığı için verginin vergisi oluşur. Ayrıca 25 Aralık 2026 Resmî Gazete (33471) ile ikinci el araç
                satışında 6 bin km şartı kaldırıldı ve 6 ay bekleme süresi <strong>4 aya</strong> indirildi.
              </p>
            ) : (
              <p>
                <strong>2027 Official Note:</strong> In Turkey, 20% VAT is charged on top of <em>Base Matrah + OTV</em>{" "}
                (tax-on-tax). Under Official Gazette No. 33471 (Dec 25, 2026), the 6,000 km used-car resale restriction was
                repealed and the holding period was reduced to <strong>4 months</strong>.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
