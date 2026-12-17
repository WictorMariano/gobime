import type { Metadata } from "next";

import { BriefingPage } from "@/site/components/briefing/BriefingPage";
import { briefingIdVisualConfig } from "@/site/content/briefing-idvisual";

export const metadata: Metadata = {
  title: "Briefing de Identidade Visual | Gobime",
  description:
    "Briefing curto para criar logo, cores, tipografia e a direção visual da sua marca.",
};

export default function BriefingIdVisualRoutePage() {
  return <BriefingPage config={briefingIdVisualConfig} />;
}
