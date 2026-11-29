import { CalculatorsHubView } from "@/components/pages/CalculatorsHubView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  locale: "tr",
  title: "Finans Hesaplayıcıları 2026–2027 (Ücretsiz) | FinValio",
  description:
    "2026–2027 brüt-net maaş, Ocak 2027 zam & %27,83 YDO, kıdem tazminatı, kredi, mevduat, BES %30 ve e-ticaret kâr hesaplama araçlarının tamamı.",
  enPath: "/en/calculators",
  trPath: "/tr/hesaplayicilar",
});

export default function TrCalculatorsHubPage() {
  return <CalculatorsHubView locale="tr" />;
}
