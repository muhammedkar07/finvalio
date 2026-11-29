import { CalculatorsHubView } from "@/components/pages/CalculatorsHubView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  locale: "en",
  title: "Free Financial Calculators 2026–2027 | FinValio",
  description:
    "Browse 12 free 2026–2027 calculators for salary, IRS taxes, mortgage payoff, compound interest, 401(k), FIRE, e-commerce profit, and COLA.",
  enPath: "/en/calculators",
  trPath: "/tr/hesaplayicilar",
});

export default function EnCalculatorsHubPage() {
  return <CalculatorsHubView locale="en" />;
}
