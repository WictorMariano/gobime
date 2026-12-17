import type { Metadata } from "next";

import { ClienteFinalCommercialPage } from "@/site/components/cliente-final/ClienteFinalCommercialPage";

export const metadata: Metadata = {
  title: "Websites e Preços | Gobime",
  description:
    "Websites, estruturas e valores da Gobime com foco em conversão, performance e experiência digital.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function WebsitesEPrecosPage() {
  return <ClienteFinalCommercialPage />;
}
