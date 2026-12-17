"use client";

import { ArrowRight, Check } from "lucide-react";
import Image from 'next/image';
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { BalancedText } from "@/site/components/studio/BalancedHeading";
import { BackgroundOrbs } from "@/site/components/BackgroundOrbs";
import { SiteFooter } from "@/site/components/SiteFooter";
import { SiteHeader } from "@/site/components/SiteHeader";
import { GradientHeading } from "@/site/components/ui/GradientHeading";
import { HeroPrismCta } from "@/site/components/ui/HeroPrismCta";
import { apresentacaoPage } from "@/site/content/apresentacao";
import { site } from "@/site/content/site";
import { cn } from "@/site/lib/cn";

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gobime-neon)]">
      {children}
    </p>
  );
}

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-4 space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-sm text-zinc-300">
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

function GlassCard({
  children,
  className,
  featured,
}: {
  children: ReactNode;
  className?: string;
  featured?: boolean;
}) {
  return (
    <article
      className={cn(
        "relative rounded-2xl border border-white/[0.1] bg-[#101a16]/70 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.4)] ring-1 ring-white/[0.03] backdrop-blur-md sm:p-7",
        featured &&
          "border-[var(--gobime-neon)]/35 bg-[var(--gobime-neon)]/[0.04] shadow-[0_24px_80px_rgba(96,248,64,0.12)]",
        className
      )}
    >
      {children}
    </article>
  );
}

function SectionShell({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-28 border-t border-white/[0.05] py-16 sm:py-20 md:py-24",
        className
      )}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">{children}</div>
    </section>
  );
}

export function ApresentacaoComercialPage() {
  const data = apresentacaoPage;
  const [tabId, setTabId] = useState<(typeof data.pricingTabs)[number]["id"]>(
    data.pricingTabs[0].id
  );
  const activeTab =
    data.pricingTabs.find((tab) => tab.id === tabId) ?? data.pricingTabs[0];

  return (
    <div className="r-legacy r-presentation relative isolate min-h-screen overflow-x-hidden">
      <BackgroundOrbs />
      <SiteHeader />

      <main className="relative z-[1]">
        <section
          id="inicio"
          className="scroll-mt-28 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16"
        >
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:gap-14">
            <div>
              <Eyebrow>{data.title}</Eyebrow>
              <h1 className="max-w-4xl text-4xl font-semibold tracking-[-0.055em] text-white sm:text-5xl md:text-6xl lg:text-[4.25rem] lg:leading-[0.95]">
                <span className="block"><BalancedText text={data.hero.line1} /></span>{' '}
                <span className="mt-1 block text-transparent [-webkit-text-stroke:1px_rgba(245,250,247,0.45)]">
                  <BalancedText text={data.hero.line2} />
                </span>{' '}
                <span className="mt-1 block text-[var(--gobime-neon)]">
                  <BalancedText text={data.hero.line3} />
                </span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                {data.hero.lead}
              </p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                {data.hero.pills.map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-zinc-200"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--gobime-neon)]" />
                    {pill}
                  </span>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#problemas"
                  className="inline-flex min-h-11 items-center rounded-xl border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/15 px-5 py-2.5 text-sm font-semibold text-[var(--gobime-neon)] transition hover:bg-[var(--gobime-neon)]/25"
                >
                  Ver o diagnóstico
                </a>
                <a
                  href="#pacotes"
                  className="inline-flex min-h-11 items-center rounded-xl border border-white/15 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-white/25 hover:text-white"
                >
                  Ver pacotes
                </a>
              </div>
            </div>

            <aside className="rounded-2xl border border-white/[0.1] bg-gradient-to-b from-white/[0.08] to-white/[0.03] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-7">
              <Image unoptimized className="r-presentation-art" src="/art/services/pacotes-atomicos.webp" alt="Estudo ilustrativo de uma estrutura de criação e comunicação" width={1536} height={1024} />
              <p className="text-lg font-semibold tracking-[-0.03em] text-white">
                {data.hero.panelTitle}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {data.hero.panelText}
              </p>
              <div className="mt-6 space-y-3">
                {data.hero.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-black/30 px-4 py-3"
                  >
                    <span className="text-sm font-medium text-zinc-200">
                      {metric.label}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gobime-neon)]">
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </section>

        <SectionShell id="problemas">
          <Eyebrow>{data.problems.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.problems.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.problems.lead}
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.problems.items.map((item) => (
              <GlassCard key={item.number}>
                <span className="text-sm font-semibold text-[var(--gobime-neon)]">
                  {item.number}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  <BalancedText text={item.title} />
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {item.description}
                </p>
              </GlassCard>
            ))}
          </div>
        </SectionShell>

        <SectionShell id="solucao">
          <Eyebrow>{data.solution.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {"Estrutura digital sob medida para sua empresa."}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.solution.lead}
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.solution.points.map((point) => (
              <GlassCard key={point.title} featured>
                <h3 className="text-xl font-semibold text-white">
                  <BalancedText text={point.title} />
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {point.description}
                </p>
              </GlassCard>
            ))}
          </div>
        </SectionShell>

        <SectionShell id="camadas">
          <Eyebrow>{data.layers.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.layers.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.layers.lead}
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.layers.items.map((layer) => (
              <GlassCard key={layer.number}>
                <span className="text-sm font-semibold text-[var(--gobime-neon)]">
                  {layer.number}
                </span>
                <h3 className="mt-3 text-xl font-semibold text-white">
                  <BalancedText text={layer.title === "Crescimento" ? "Crescimento contínuo" : layer.title} />
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {layer.description}
                </p>
                <BulletList items={layer.items} />
              </GlassCard>
            ))}
          </div>
        </SectionShell>

        <SectionShell id="crescimento">
          <Eyebrow>{data.growth.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.growth.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.growth.lead}
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <GlassCard>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gobime-neon)]">
                {data.growth.organic.tag}
              </span>
              <h3 className="mt-3 text-xl font-semibold text-white">
                <BalancedText text={data.growth.organic.title} />
              </h3>
              <BulletList items={data.growth.organic.items} />
            </GlassCard>
            <GlassCard featured>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gobime-neon)]">
                {data.growth.paid.tag}
              </span>
              <h3 className="mt-3 text-xl font-semibold text-white">
                <BalancedText text={data.growth.paid.title} />
              </h3>
              <BulletList items={data.growth.paid.items} />
            </GlassCard>
          </div>
          <p className="mt-6 text-sm text-zinc-600">{data.growth.footnote}</p>
        </SectionShell>

        <SectionShell id="guia">
          <Eyebrow>{data.guide.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.guide.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.guide.lead}
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.guide.items.map((item) => (
              <GlassCard
                key={item.name}
                featured={"featured" in item && Boolean(item.featured)}
              >
                {"featured" in item && item.featured ? (
                  <span className="mb-3 inline-flex rounded-full border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--gobime-neon)]">
                    Mais escolhido
                  </span>
                ) : null}
                <h3 className="text-2xl font-semibold text-white"><BalancedText text={"Pacote " + item.name} /></h3>
                <p className="mt-2 text-sm font-medium text-[var(--gobime-neon)]">
                  {item.forWho}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                  {item.when}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  {item.fit}
                </p>
              </GlassCard>
            ))}
          </div>
        </SectionShell>

        <SectionShell id="bases">
          <Eyebrow>{data.bases.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.bases.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.bases.lead}
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.bases.items.map((base) => (
              <GlassCard key={base.title} className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gobime-neon)]">
                  {base.kicker}
                </span>
                <h3 className="mt-3 text-xl font-semibold text-white">
                  <BalancedText text={base.title} />
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {base.description}
                </p>
                <BulletList items={base.items} />
                <div className="mt-auto border-t border-white/[0.08] pt-5">
                  <p className="text-xs uppercase tracking-[0.14em] text-zinc-500">
                    A partir de
                  </p>
                  <p className="mt-1 text-2xl font-bold tracking-[-0.03em] text-[var(--gobime-neon)]">
                    {base.price}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </SectionShell>

        <SectionShell id="pacotes">
          <Eyebrow>{data.packages.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.packages.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.packages.lead}
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.packages.items.map((pkg) => (
              <GlassCard key={pkg.name} featured={pkg.featured}>
                {pkg.featured ? (
                  <span className="mb-3 inline-flex rounded-full border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--gobime-neon)]">
                    Mais escolhido
                  </span>
                ) : null}
                <span className="block text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  {pkg.kicker}
                </span>
                <h3 className="mt-2 text-2xl font-semibold text-white">
                  <BalancedText text={"Pacote " + pkg.name} />
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {pkg.description}
                </p>
                <BulletList items={pkg.items} />
              </GlassCard>
            ))}
          </div>
          <p className="mt-6 text-sm text-zinc-600">{data.packages.footnote}</p>
        </SectionShell>

        <SectionShell id="precos">
          <Eyebrow>{data.pricing.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.pricing.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.pricing.lead}
          </p>

          <div
            role="tablist"
            aria-label="Tipos de projeto"
            className="mt-8 flex flex-col gap-2 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-2 sm:flex-row"
          >
            {data.pricingTabs.map((tab) => {
              const selected = tab.id === activeTab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTabId(tab.id)}
                  className={cn(
                    "flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition",
                    selected
                      ? "bg-[var(--gobime-neon)]/15 text-[var(--gobime-neon)]"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {activeTab.plans.map((plan) => (
              <GlassCard
                key={`${activeTab.id}-${plan.name}`}
                featured={plan.featured}
              >
                {plan.featured ? (
                  <span className="mb-3 inline-flex rounded-full border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--gobime-neon)]">
                    Mais escolhido
                  </span>
                ) : null}
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  {plan.tier}
                </span>
                <h3 className="mt-2 text-2xl font-semibold text-white">
                  <BalancedText text={"Plano " + plan.name} />
                </h3>
                <p className="mt-4 text-3xl font-bold tracking-[-0.04em] text-[var(--gobime-neon)]">
                  {plan.price}
                </p>
                <p className="mt-1 text-xs text-zinc-500">{plan.note}</p>
                <BulletList items={plan.items} />
                <p className="mt-5 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-zinc-500">
                  {plan.footer}
                </p>
              </GlassCard>
            ))}
          </div>
        </SectionShell>

        <SectionShell id="sistema">
          <Eyebrow>{data.system.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.system.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.system.lead}
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.system.items.map((item) => (
              <GlassCard key={item.number} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--gobime-neon)]/30 bg-[var(--gobime-neon)]/10 text-xs font-bold text-[var(--gobime-neon)]">
                  {item.number}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-white">
                    <BalancedText text={item.title} />
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </SectionShell>

        <SectionShell id="mensalidades">
          <Eyebrow>{data.recurring.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.recurring.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.recurring.lead}
          </p>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.recurring.plans.map((plan) => (
              <GlassCard key={plan.name} featured={plan.featured}>
                {plan.featured ? (
                  <span className="mb-3 inline-flex rounded-full border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--gobime-neon)]">
                    Mais escolhido
                  </span>
                ) : null}
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  {plan.tier}
                </span>
                <h3 className="mt-2 text-2xl font-semibold text-white"><BalancedText text={"Plano " + plan.name} /></h3>
                <p className="mt-4 text-3xl font-bold tracking-[-0.04em] text-[var(--gobime-neon)]">
                  {plan.price}
                  <span className="text-base font-medium text-zinc-500">
                    {plan.period}
                  </span>
                </p>
                <BulletList items={plan.items} />
              </GlassCard>
            ))}
          </div>
          <p className="mt-6 text-sm text-zinc-600">{data.recurring.footnote}</p>
        </SectionShell>

        <SectionShell id="como-funciona">
          <Eyebrow>{data.path.eyebrow}</Eyebrow>
          <GradientHeading
            as="h2"
            className="max-w-3xl text-3xl font-semibold sm:text-4xl md:text-5xl"
          >
            {data.path.title}
          </GradientHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {data.path.lead}
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data.path.steps.map((step) => (
              <GlassCard key={step.number}>
                <span className="text-sm font-semibold text-[var(--gobime-neon)]">
                  {step.number}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  <BalancedText text={step.title === "Diagnóstico" ? "Diagnóstico do negócio" : step.title === "Construção" ? "Construção do projeto" : step.title === "Implantação" ? "Implantação da estrutura" : "Ativação do projeto"} />
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {step.description}
                </p>
              </GlassCard>
            ))}
          </div>
          <p className="mt-6 text-sm text-zinc-600">{data.path.footnote}</p>
        </SectionShell>

        <SectionShell id="contato" className="pb-24">
          <div className="rounded-3xl border border-white/[0.1] bg-gradient-to-b from-[var(--gobime-neon)]/[0.08] via-zinc-950/80 to-black/60 px-6 py-12 text-center shadow-[0_32px_100px_rgba(0,0,0,0.5)] sm:px-10 sm:py-16">
            <Eyebrow>{data.cta.eyebrow}</Eyebrow>
            <h2 className="mx-auto max-w-3xl text-3xl font-semibold tracking-[-0.045em] text-white sm:text-4xl md:text-5xl">
              {data.cta.titleBefore}{" "}
              <span className="text-[var(--gobime-neon)]">
                {data.cta.titleAccent}
              </span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              {data.cta.lead}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <HeroPrismCta href="/briefing-sites">
                {data.cta.briefingLabel}
              </HeroPrismCta>
              <a
                href={site.links.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-zinc-100 transition hover:border-[var(--gobime-neon)]/40 hover:bg-[var(--gobime-neon)]/10"
              >
                {data.cta.whatsappLabel}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-8 text-sm text-zinc-600">
              Prefere ver a tabela detalhada?{" "}
              <Link
                href="/websiteseprecos"
                className="text-zinc-400 underline-offset-2 hover:text-zinc-200 hover:underline"
              >
                Websites e preços
              </Link>
            </p>
          </div>
        </SectionShell>
      </main>

      <SiteFooter />
    </div>
  );
}
