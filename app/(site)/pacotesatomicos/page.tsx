import type { Metadata } from "next";

import { PacotesAtomicosPage } from "@/site/components/cliente-final/PacotesAtomicosPage";

export const metadata: Metadata = {
  title: "Pacotes Atômicos | Gobime",
  description:
    "Estruturas e funis digitais da Gobime para clientes finais, com foco em conversao e monetizacao.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function PacotesAtomicosRoutePage() {
  return <PacotesAtomicosPage />;
}
