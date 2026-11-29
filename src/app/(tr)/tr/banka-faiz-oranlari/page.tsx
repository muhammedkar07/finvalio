import { BankRatesHubView } from "@/components/pages/BankRatesHubView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  locale: "tr",
  title: "Banka Mevduat & Kredi Faiz Oranları 2026 | FinValio",
  description:
    "2026 bankaların güncel 32 günlük mevduat faiz oranları (%45'e kadar), konut (%2,85) ve ihtiyaç kredisi (%2,84) oranlarını tutarınıza göre anında karşılaştırın.",
  enPath: "/en/bank-rates",
  trPath: "/tr/banka-faiz-oranlari",
});

export default function TrBankRatesPage() {
  return <BankRatesHubView locale="tr" />;
}
