import React from "react";
import {
  CompoundMobileCalc,
  DepositMobileCalc,
  FireMobileCalc,
  LoanMobileCalc,
  Raises2027MobileCalc,
  SalaryMobileCalc,
  SeveranceMobileCalc,
} from "@/components/calculators/CoreCalculators";
import {
  DebtMobileCalc,
  EcommerceMobileCalc,
  InflationVatMobileCalc,
  OvertimeLeaveMobileCalc,
  RentBuyMobileCalc,
  RetirementMatchMobileCalc,
  TitleDeedMtvMobileCalc,
} from "@/components/calculators/AdvancedCalculators";
import type { CalculatorId } from "@/engine/calculators/registry";
import type { Locale } from "@/engine/i18n";

export function MobileCalculatorRenderer({
  id,
  locale,
}: {
  id: CalculatorId;
  locale: Locale;
}) {
  switch (id) {
    case "raises-2027":
      return <Raises2027MobileCalc locale={locale} />;
    case "salary":
      return <SalaryMobileCalc locale={locale} />;
    case "loan":
      return <LoanMobileCalc locale={locale} />;
    case "deposit":
      return <DepositMobileCalc locale={locale} />;
    case "compound":
      return <CompoundMobileCalc locale={locale} />;
    case "severance":
      return <SeveranceMobileCalc locale={locale} />;
    case "fire":
      return <FireMobileCalc locale={locale} />;
    case "rent-buy":
      return <RentBuyMobileCalc locale={locale} />;
    case "inflation-vat":
      return <InflationVatMobileCalc locale={locale} />;
    case "debt":
      return <DebtMobileCalc locale={locale} />;
    case "ecommerce":
      return <EcommerceMobileCalc locale={locale} />;
    case "retirement-match":
      return <RetirementMatchMobileCalc locale={locale} />;
    case "title-deed-mtv":
      return <TitleDeedMtvMobileCalc locale={locale} />;
    case "overtime-leave":
      return <OvertimeLeaveMobileCalc locale={locale} />;
  }
}
