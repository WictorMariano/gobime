import type { Metadata } from "next";

import { ApresentacaoComercialPage } from "@/site/components/apresentacao/ApresentacaoComercialPage";

export const metadata: Metadata = {
  title: "Estrutura digital para empresas | Apresentação Gobime",
  description:
    "Apresentação Gobime: problemas reais do digital nas empresas, solução em camadas, preparo para SEO e tráfego pago, e pacotes personalizados Start, Pro e Business.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function ApresentacaoRoutePage() {
  return <ApresentacaoComercialPage />;
}
