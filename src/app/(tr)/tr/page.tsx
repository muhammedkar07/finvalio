import { HomePageView } from "@/components/pages/HomePageView";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  locale: "tr",
  title: "FinValio — 2026–2027 Maaş, Kredi & Finans Hesaplama",
  description:
    "2026–2027 brüt-net maaş, Ocak 2027 zam & %27,83 YDO, kıdem tazminatı, KKDF/BSMV kredi, mevduat, BES %30 ve e-ticaret kâr hesaplama merkezi.",
  enPath: "/en",
  trPath: "/tr",
});

export default function TrHomePage() {
  return <HomePageView locale="tr" />;
}
