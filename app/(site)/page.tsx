import type { Metadata } from "next";
import { SitePage } from "@/site/components/SitePage";

export const metadata: Metadata = {
  title: "Gobime. Sites, sistemas e vídeos para o seu negócio",
  description:
    "A Gobime cria sites, sistemas, vídeos comerciais e consultoria de IA. Do briefing à página no ar, com clareza e um próximo passo óbvio.",
};

export default function Home() {
  return <SitePage />;
}
