import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { BackgroundOrbs } from "@/components/BackgroundOrbs";
import { InteractivePriceCard } from "@/components/parceiros/InteractivePriceCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { GradientHeading } from "@/components/ui/GradientHeading";
import { pacotesParceirosPage } from "@/content/pacotes-parceiros";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <Check
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gobime-neon)]"
            aria-hidden
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function PacotesParceirosPage() {
  const data = pacotesParceirosPage;

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden">
      <BackgroundOrbs />
      <SiteHeader />

      <div className="relative z-[1] mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <header className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--gobime-neon)]">
            Gobime
          </p>
          <GradientHeading
            as="h1"
            className="mt-4 text-3xl font-bold sm:text-4xl md:text-5xl"
          >
            Estruturas e Funis Digitais para Parceiros
          </GradientHeading>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.intro}
          </p>
        </header>

        <section className="mt-10 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:p-8">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
            Cada estrutura é pensada para:
          </h2>
          <div className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
            <BulletList items={data.goals} />
          </div>
        </section>

        <section aria-labelledby="pacotes" className="mt-10">
          <h2
            id="pacotes"
            className="mb-6 text-center text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500"
          >
            Pacotes Atômicos Para Parceiros
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.packages.map((pkg) => (
              <div
                key={pkg.name}
                className="space-y-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4"
              >
                <InteractivePriceCard
                  name={pkg.name}
                  structure={`Focado em: ${pkg.focus.join(" • ")}`}
                  price={pkg.price}
                  featured={pkg.featured}
                />
                <div className="rounded-xl border border-white/10 bg-black/35 p-4 text-sm text-zinc-300">
                  <p className="mb-3 text-xs uppercase tracking-[0.18em] text-zinc-500">
                    Estrutura
                  </p>
                  <ol className="space-y-2">
                    {pkg.steps.map((step, index) => (
                      <li key={step} className="flex gap-2.5">
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-[var(--gobime-neon)]/35 text-[11px] font-semibold text-[var(--gobime-neon)]">
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:p-8">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
            Observações
          </h2>
          <div className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
            <BulletList items={data.notes} />
          </div>
        </section>

        <div className="mt-10 flex flex-col items-center gap-6 rounded-2xl border border-white/[0.09] bg-gradient-to-b from-white/[0.05] to-transparent px-6 py-10 text-center">
          <p className="text-lg font-bold tracking-[0.12em] text-white uppercase">
            Gobime
          </p>
          <p className="text-sm text-zinc-400">{data.footer}</p>
          <a
            href={site.links.contact}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border border-[var(--gobime-neon)]/40",
              "bg-[var(--gobime-neon)]/10 px-6 py-3 text-sm font-semibold text-[var(--gobime-neon)]",
              "transition hover:bg-[var(--gobime-neon)]/20"
            )}
          >
            Falar com a Gobime
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <p className="mt-10 text-center text-xs text-zinc-600">
          Página exclusiva para parceiros.{" "}
          <Link
            href="/"
            className="text-zinc-500 underline-offset-2 hover:text-zinc-300 hover:underline"
          >
            Voltar ao site
          </Link>
        </p>
      </div>
      <SiteFooter />
    </div>
  );
}
