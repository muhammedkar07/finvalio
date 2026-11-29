import { HomePageView } from "@/components/pages/HomePageView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  locale: "en",
  title: "FinValio — Free 2026–2027 Salary, Tax & Loan Calculators",
  description:
    "Free 2026–2027 financial calculators for US IRS & Turkey salary, mortgage payoff, compound growth, 401(k), FIRE, e-commerce profit, and 3.6% COLA.",
  enPath: "/en",
  trPath: "/tr",
});

export default function EnHomePage() {
  return <HomePageView locale="en" />;
}
