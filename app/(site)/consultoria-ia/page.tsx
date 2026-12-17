import type { Metadata } from "next";
import { ConsultoriaIaPage } from "@/site/components/consultoria/ConsultoriaIaPage";

export const metadata: Metadata = {
  title: "Consultoria IA para negócios | Gobime",
  description:
    "IA na rotina da empresa: automatizar operação, mídia, RH e comercial. A consultoria da Gobime mostra o que implementar, o que otimizar e o que dá para economizar.",
};

export default function ConsultoriaIaRoutePage() {
  return <ConsultoriaIaPage />;
}
