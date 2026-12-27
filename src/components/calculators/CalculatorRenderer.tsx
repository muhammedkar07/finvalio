"use client";

import { CardMinimumInterestCalculator } from "@/components/calculators/CardMinimumInterestCalculator";
import { CompoundCalculator } from "@/components/calculators/CompoundCalculator";
import { DebtPayoffCalculator } from "@/components/calculators/DebtPayoffCalculator";
import { DebtRestructuringCalculator } from "@/components/calculators/DebtRestructuringCalculator";
import { DepositCalculator } from "@/components/calculators/DepositCalculator";
import { EcommerceProfitCalculator } from "@/components/calculators/EcommerceProfitCalculator";
import { FireCalculator } from "@/components/calculators/FireCalculator";
import { InflationVatCalculator } from "@/components/calculators/InflationVatCalculator";
import { LoanCalculator } from "@/components/calculators/LoanCalculator";
import { OvertimeLeaveCalculator } from "@/components/calculators/OvertimeLeaveCalculator";
import { Raises2027Calculator } from "@/components/calculators/Raises2027Calculator";
import { RentBuyCalculator } from "@/components/calculators/RentBuyCalculator";
import { RetirementAgeCalculator } from "@/components/calculators/RetirementAgeCalculator";
import { RetirementMatchCalculator } from "@/components/calculators/RetirementMatchCalculator";
import { SalaryCalculator } from "@/components/calculators/SalaryCalculator";
import { SeveranceCalculator } from "@/components/calculators/SeveranceCalculator";
import { TitleDeedMtvCalculator } from "@/components/calculators/TitleDeedMtvCalculator";
import { UnemploymentSgkCalculator } from "@/components/calculators/UnemploymentSgkCalculator";
import { VehicleTaxCalculator } from "@/components/calculators/VehicleTaxCalculator";
import type { CalculatorId } from "@/lib/calculators/registry";
import type { Locale } from "@/lib/i18n";

export function CalculatorRenderer({ id, locale }: { id: CalculatorId; locale: Locale }) {
  switch (id) {
    case "salary":
      return <SalaryCalculator locale={locale} />;
    case "loan":
      return <LoanCalculator locale={locale} />;
    case "compound":
      return <CompoundCalculator locale={locale} />;
    case "deposit":
      return <DepositCalculator locale={locale} />;
    case "severance":
      return <SeveranceCalculator locale={locale} />;
    case "fire":
      return <FireCalculator locale={locale} />;
    case "rent-buy":
      return <RentBuyCalculator locale={locale} />;
    case "inflation-vat":
      return <InflationVatCalculator locale={locale} />;
    case "debt":
      return <DebtPayoffCalculator locale={locale} />;
    case "ecommerce":
      return <EcommerceProfitCalculator locale={locale} />;
    case "retirement-match":
      return <RetirementMatchCalculator locale={locale} />;
    case "raises-2027":
      return <Raises2027Calculator locale={locale} />;
    case "title-deed-mtv":
      return <TitleDeedMtvCalculator locale={locale} />;
    case "overtime-leave":
      return <OvertimeLeaveCalculator locale={locale} />;
    case "debt-restructuring":
      return <DebtRestructuringCalculator locale={locale} />;
    case "unemployment-sgk":
      return <UnemploymentSgkCalculator locale={locale} />;
    case "vehicle-tax":
      return <VehicleTaxCalculator locale={locale} />;
    case "card-minimum-interest":
      return <CardMinimumInterestCalculator locale={locale} />;
    case "retirement-age":
      return <RetirementAgeCalculator locale={locale} />;
  }
}
