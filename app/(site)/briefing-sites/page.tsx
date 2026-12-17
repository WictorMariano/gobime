import type { Metadata } from "next";

import { BriefingPage } from "@/site/components/briefing/BriefingPage";
import { briefingSitesConfig } from "@/site/content/briefing-sites";

export const metadata: Metadata = {
  title: "Briefing de Sites | Gobime",
  description:
    "Briefing para landing page, site institucional ou loja virtual — quiz ou formulário em etapas.",
};

export default function BriefingSitesRoutePage() {
  return <BriefingPage config={briefingSitesConfig} />;
}
