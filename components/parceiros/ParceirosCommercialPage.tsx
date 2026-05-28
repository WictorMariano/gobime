import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { BackgroundOrbs } from "@/components/BackgroundOrbs";
import { InteractivePriceCard } from "@/components/parceiros/InteractivePriceCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { GradientHeading } from "@/components/ui/GradientHeading";
import { parceirosPage } from "@/content/parceiros";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

function SectionCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-white/[0.09] bg-white/[0.03] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:p-8",
        className
      )}
    >
      <h2 className="text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
        {title}
      </h2>
      <div className="mt-5 space-y-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
        {children}
      </div>
    </section>
  );
}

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

export function ParceirosCommercialPage() {
  const data = parceirosPage;

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden">
      <BackgroundOrbs />
      <SiteHeader />

      <div className="relative z-[1] mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--gobime-neon)]">
            Gobime
          </p>
          <GradientHeading
            as="h1"
            className="mt-4 text-3xl font-bold sm:text-4xl md:text-5xl"
          >
            Tabela Comercial Para Agências Parceiras
          </GradientHeading>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.intro}
          </p>
        </header>

        <div className="mt-14 space-y-10 sm:mt-16">
          <section aria-labelledby="tabela-servicos">
            <h2
              id="tabela-servicos"
              className="mb-6 text-center text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500"
            >
              Tabela de Serviços
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.services.map((service) => (
                <InteractivePriceCard
                  key={`${service.name}-${service.structure}`}
                  name={service.name}
                  structure={service.structure}
                  price={service.price}
                  featured={service.featured}
                />
              ))}
            </div>
          </section>

          <SectionCard title={data.landingPagesInfo.title}>
            {data.landingPagesInfo.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div>
              <a
                href={data.landingPagesInfo.examplesLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/10 px-5 py-2.5 text-sm font-semibold text-[var(--gobime-neon)] transition hover:bg-[var(--gobime-neon)]/20"
              >
                {data.landingPagesInfo.examplesLabel}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </SectionCard>

          <SectionCard title={data.immersion3D.title}>
            {data.immersion3D.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div>
              <a
                href={data.immersion3D.examplesLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/10 px-5 py-2.5 text-sm font-semibold text-[var(--gobime-neon)] transition hover:bg-[var(--gobime-neon)]/20"
              >
                {data.immersion3D.examplesLabel}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </SectionCard>

          <SectionCard title={data.developmentPolicy.title}>
            {data.developmentPolicy.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div>
              <p className="mb-3 font-medium text-zinc-200">
                A aprovação inicial inclui:
              </p>
              <BulletList items={data.developmentPolicy.approvalIncludes} />
            </div>
          </SectionCard>

          <SectionCard title={data.revisionPolicy.title}>
            <BulletList items={data.revisionPolicy.items} />
            <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-amber-100/90">
              {data.revisionPolicy.note}
            </p>
          </SectionCard>

          <SectionCard title={data.hosting.title}>
            <div>
              <p className="mb-3 font-medium text-zinc-200">
                Os valores apresentados NÃO incluem:
              </p>
              <BulletList items={data.hosting.notIncluded} />
            </div>
            <p>{data.hosting.support}</p>
            <p>{data.hosting.clientNote}</p>
          </SectionCard>

          <section aria-labelledby="comparativo-hospedagem">
            <h2
              id="comparativo-hospedagem"
              className="mb-5 text-xl font-semibold text-white sm:text-2xl"
            >
              Comparativo de Hospedagem
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-white/[0.09]">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.04]">
                    <th className="px-5 py-4 font-semibold text-zinc-200">
                      Plataforma
                    </th>
                    <th className="px-5 py-4 font-semibold text-zinc-200">
                      Faixa de Preço
                    </th>
                    <th className="px-5 py-4 font-semibold text-zinc-200">
                      Observação
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.hostingCompare.map((row) => (
                    <tr
                      key={row.platform}
                      className={cn(
                        "border-b border-white/[0.06] last:border-0",
                        row.recommended && "bg-[var(--gobime-neon)]/5"
                      )}
                    >
                      <td className="px-5 py-4 font-medium text-white">
                        {row.platform}
                        {row.recommended ? (
                          <span className="ml-2 text-xs text-[var(--gobime-neon)]">
                            ★
                          </span>
                        ) : null}
                      </td>
                      <td className="px-5 py-4 text-zinc-400">
                        {row.priceRange}
                      </td>
                      <td className="px-5 py-4 text-zinc-400">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <SectionCard title={data.vercelRecommendation.title}>
            <p>{data.vercelRecommendation.intro}</p>
            <p>{data.vercelRecommendation.freeTier}</p>
            <div>
              <p className="mb-3 font-medium text-zinc-200">
                Isso torna a plataforma extremamente vantajosa para:
              </p>
              <BulletList items={data.vercelRecommendation.idealFor} />
            </div>
          </SectionCard>

          <SectionCard title={data.vercelCosts.title}>
            <p className="font-medium text-zinc-200">
              A hospedagem pode gerar custos adicionais quando:
            </p>
            <BulletList items={data.vercelCosts.triggers} />
            <p>
              Nestes casos, os planos pagos começam em aproximadamente{" "}
              <span className="font-semibold text-white">
                {data.vercelCosts.paidFrom}
              </span>
              .
            </p>
            <p>{data.vercelCosts.alternative}</p>
          </SectionCard>

          <SectionCard title={data.domain.title}>
            <p>
              O domínio geralmente custa{" "}
              <span className="font-semibold text-[var(--gobime-neon)]">
                {data.domain.price}
              </span>
              .
            </p>
            <p className="font-medium text-zinc-200">O valor varia conforme:</p>
            <BulletList items={data.domain.factors} />
          </SectionCard>

          <SectionCard title="Observações">
            <BulletList items={data.notes} />
          </SectionCard>

          <div className="flex flex-col items-center gap-6 rounded-2xl border border-white/[0.09] bg-gradient-to-b from-white/[0.05] to-transparent px-6 py-10 text-center">
            <p className="text-lg font-bold tracking-[0.12em] text-white uppercase">
              Gobime
            </p>
            <p className="text-sm text-zinc-400">{data.footer}</p>
            <a
              href={site.links.contact}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/10 px-6 py-3 text-sm font-semibold text-[var(--gobime-neon)] transition hover:bg-[var(--gobime-neon)]/20"
            >
              Falar com a Gobime
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <p className="mt-10 text-center text-xs text-zinc-600">
          Página exclusiva para parceiros.{" "}
          <Link href="/" className="text-zinc-500 underline-offset-2 hover:text-zinc-300 hover:underline">
            Voltar ao site
          </Link>
        </p>
      </div>
      <SiteFooter />
    </div>
  );
}
