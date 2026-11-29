import { BankRatesHubView } from "@/components/pages/BankRatesHubView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  locale: "en",
  title: "2026 Best Bank Deposit, HYSA & Loan Rates | FinValio",
  description:
    "Compare live 2026 US High-Yield Savings (HYSA), 30-year mortgage benchmarks, and Turkey's top 13 deposit & 10 loan banks instantly by amount and term.",
  enPath: "/en/bank-rates",
  trPath: "/tr/banka-faiz-oranlari",
});

export default function EnBankRatesPage() {
  return <BankRatesHubView locale="en" />;
}
