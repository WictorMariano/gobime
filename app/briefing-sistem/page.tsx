import type { Metadata } from "next";

import { BriefingPage } from "@/components/briefing/BriefingPage";
import { briefingSistemConfig } from "@/content/briefing-sistem";

export const metadata: Metadata = {
  title: "Briefing de Sistemas | Gobime",
  description:
    "Briefing para sistema web, software ou aplicativo mobile — quiz ou formulário em etapas.",
};

export default function BriefingSistemRoutePage() {
  return <BriefingPage config={briefingSistemConfig} />;
}
