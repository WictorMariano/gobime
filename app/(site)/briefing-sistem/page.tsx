import type { Metadata } from "next";

import { BriefingPage } from "@/site/components/briefing/BriefingPage";
import { briefingSistemConfig } from "@/site/content/briefing-sistem";

export const metadata: Metadata = {
  title: "Briefing de Sistemas | Gobime",
  description:
    "Briefing para sistema web, software ou aplicativo mobile — quiz ou formulário em etapas.",
};

export default function BriefingSistemRoutePage() {
  return <BriefingPage config={briefingSistemConfig} />;
}
