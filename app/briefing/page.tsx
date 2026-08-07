import type { Metadata } from "next";
import Link from "next/link";
import { AppWindow, LayoutTemplate, Palette } from "lucide-react";

import { BackgroundOrbs } from "@/components/BackgroundOrbs";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Briefing | Gobime",
  description:
    "Escolha o briefing certo: sites, sistemas/aplicativos ou identidade visual.",
};

const cards = [
  {
    href: "/briefing-sites",
    title: "Briefing de sites",
    hint: "Landing page, site institucional ou loja virtual.",
    icon: LayoutTemplate,
  },
  {
    href: "/briefing-sistem",
    title: "Briefing de sistemas",
    hint: "Sistema web, software ou aplicativo mobile — ou ambos.",
    icon: AppWindow,
  },
  {
    href: "/briefing-idvisual",
    title: "Briefing de identidade visual",
    hint: "Logo, cores, tipografia e direção visual da marca.",
    icon: Palette,
  },
] as const;

export default function BriefingHubPage() {
  return (
    <div className="relative isolate min-h-screen overflow-x-hidden">
      <BackgroundOrbs />
      <SiteHeader />

      <main className="relative z-[1] mx-auto w-full max-w-4xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--gobime-neon)]">
            Gobime
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl md:text-5xl">
            Qual briefing você precisa?
          </h1>
          <p className="mt-4 text-base leading-relaxed text-zinc-400 sm:text-lg">
            Escolha o formulário certo para o tipo de projeto. Depois você pode
            responder em modo quiz ou em etapas.
          </p>
        </header>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group rounded-2xl border border-white/[0.1] bg-zinc-950/70 p-6 shadow-[0_18px_60px_rgba(0,0,0,0.35)] ring-1 ring-white/[0.03] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[var(--gobime-neon)]/40"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-[var(--gobime-neon)]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="mt-5 block text-xl font-semibold text-white">
                  {card.title}
                </span>
                <span className="mt-2 block text-sm leading-relaxed text-zinc-400">
                  {card.hint}
                </span>
              </Link>
            );
          })}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
