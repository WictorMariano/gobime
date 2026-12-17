import type { Metadata } from "next";

import { BriefingPage } from "@/site/components/briefing/BriefingPage";
import { briefingVideosConfig } from "@/site/content/briefing-videos";

export const metadata: Metadata = {
  title: "Briefing de Vídeo comercial | Gobime",
  description:
    "Briefing curto para produzir um vídeo comercial: formato, rede, tempo e o que o vídeo precisa comunicar.",
};

export default function BriefingVideosRoutePage() {
  return <BriefingPage config={briefingVideosConfig} />;
}
