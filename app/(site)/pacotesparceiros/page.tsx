import type { Metadata } from "next";

import { PacotesParceirosPage } from "@/site/components/parceiros/PacotesParceirosPage";

export const metadata: Metadata = {
  title: "Estruturas e Funis Digitais para Parceiros | Gobime",
  description:
    "Estruturas de conversão e funis digitais da Gobime para parceiros.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function PacotesParceirosRoutePage() {
  return <PacotesParceirosPage />;
}
