import type { Metadata } from "next";

import { ParceirosCommercialPage } from "@/site/components/parceiros/ParceirosCommercialPage";

export const metadata: Metadata = {
  title: "Tabela Comercial para Parceiros | Gobime",
  description:
    "Valores e políticas comerciais da Gobime para agências parceiras.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function ParceirosPage() {
  return <ParceirosCommercialPage />;
}
