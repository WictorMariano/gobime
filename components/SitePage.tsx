import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import {
  CirclePlay,
  MessageCircle,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

import heroLayoutGobime from "@/imagens gerais/heroLayoutgobime.png";
import clientLogo1 from "@/logotipos clientes/1.png";
import clientLogo2 from "@/logotipos clientes/2.png";
import clientLogo3 from "@/logotipos clientes/3.png";
import clientLogo4 from "@/logotipos clientes/4.png";
import clientLogo5 from "@/logotipos clientes/5.png";
import { site } from "@/content/site";
import { BackgroundOrbs } from "@/components/BackgroundOrbs";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { GradientHeading } from "@/components/ui/GradientHeading";
import { Reveal } from "@/components/ui/Reveal";
import { TestimonialsMarquee } from "@/components/TestimonialsMarquee";
import { BenefitsSection } from "@/components/benefits/BenefitsSection";
import { ServiceProfileGlassCard } from "@/components/ui/ServiceProfileGlassCard";
import { HeroPrismCta } from "@/components/ui/HeroPrismCta";
import { AudienceSection } from "@/components/audience/AudienceSection";
import { ImmersiveSectionBackdrop } from "@/components/ui/ImmersiveSectionBackdrop";
import { PortfolioShowcase } from "@/components/PortfolioShowcase";
import { TestSectionHero } from "@/components/TestSectionHero";
import { HeroStatsGlowBar } from "@/components/HeroStatsGlowBar";
import { FunnelSpotlightImage } from "@/components/ui/FunnelSpotlightImage";
import { NicheChip } from "@/components/ui/NicheChip";
import { StrategyMappingSection } from "@/components/strategy/StrategyMappingSection";

const heroClientLogos = [
  {
    name: "Cliente Gobime 1",
    src: clientLogo1,
  },
  {
    name: "Cliente Gobime 2",
    src: clientLogo2,
  },
  {
    name: "Cliente Gobime 3",
    src: clientLogo3,
  },
  {
    name: "Cliente Gobime 4",
    src: clientLogo4,
  },
  {
    name: "Cliente Gobime 5",
    src: clientLogo5,
  },
] as const;

function HeroReviewStrip() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex -space-x-3">
        {heroClientLogos.map((logo, i) => (
          <span
            key={logo.name}
            className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-2 border-black/80 bg-white p-0.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            style={{ zIndex: heroClientLogos.length - i }}
          >
            <Image
              src={logo.src}
              alt={`Logo ${logo.name}`}
              width={34}
              height={34}
              className="h-full w-full scale-125 object-contain"
            />
          </span>
        ))}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1 text-[var(--gobime-neon)]">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-current" />
          ))}
          <span className="ml-2 text-sm text-zinc-100">4,9 de 5 estrelas</span>
        </div>
        <p className="mt-1 text-sm text-zinc-400">
          Empresas atendidas pela Gobime
        </p>
      </div>
    </div>
  );
}

function HeroDashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[620px] lg:mx-0 lg:max-w-none">
      <div className="absolute -left-10 top-8 h-64 w-64 rounded-full bg-[var(--gobime-neon)]/18 blur-3xl" />
      <div className="absolute right-2 bottom-4 h-72 w-72 rounded-full bg-cyan-500/16 blur-3xl" />
      <Image
        src={heroLayoutGobime}
        alt="Prévia visual de uma interface digital com métricas de conversão, desempenho e leads."
        priority
        sizes="(min-width: 1280px) 48vw, (min-width: 1024px) 46vw, 92vw"
        className="hero-dashboard-float relative z-10 h-auto w-full drop-shadow-[0_28px_80px_rgba(0,0,0,0.62)] lg:origin-center"
      />
    </div>
  );
}

function FinalCtaMarqueeItem() {
  return (
    <div className="flex items-center gap-8 px-5">
      <span>Diagnóstico Da Marca</span>
      <span className="text-[var(--gobime-neon)]">✦</span>
      <span>Funil Com Clareza</span>
      <span className="text-cyan-300/80">✦</span>
      <span>Página Pronta Para Converter</span>
      <span className="text-[var(--gobime-neon)]">✦</span>
      <span>Estrutura Digital De Verdade</span>
      <span className="text-cyan-300/80">✦</span>
    </div>
  );
}

function FinalCtaPill({
  icon,
  children,
}: {
  icon: ReactNode;
  children: string;
}) {
  return (
    <span className="final-cta-pill inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold text-zinc-300 sm:text-sm">
      <span className="text-[var(--gobime-neon)]">{icon}</span>
      {children}
    </span>
  );
}

function getServiceLearnMoreHref(title: string) {
  if (
    title === "Landing Pages" ||
    title === "Sites Institucionais" ||
    title === "Sistemas Web"
  ) {
    return "/websiteseprecos";
  }
  if (title === "Pacotes Atômicos") {
    return "/pacotesatomicos";
  }
  if (title === "Vídeos comerciais" || title === "Consultoria IA para negócios") {
    return site.links.contact;
  }
  return site.links.brief;
}

export function SitePage() {
  return (
    <div id="topo" className="relative isolate min-h-screen">
      <BackgroundOrbs />

      <TestSectionHero
        header={<SiteHeader />}
        videoSrc={site.testSection.backgroundVideoSrc}
      >
        <div className="flex min-h-0 w-full flex-1 flex-col justify-between gap-8">
          <div className="relative flex flex-1 flex-col items-center gap-10 py-8 md:py-10 lg:min-h-[560px] lg:items-start lg:justify-center lg:gap-0 lg:py-12 xl:min-h-[600px]">
            <Reveal className="relative z-20 w-full">
              <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:max-w-[760px] lg:text-left xl:max-w-[820px]">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium text-zinc-200 shadow-[0_12px_40px_rgba(0,0,0,0.3)] backdrop-blur-md">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-[var(--gobime-neon)]/10 text-[var(--gobime-neon)]">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  Estrutura Digital Que Gera Resultados
                </div>

                <h1
                  id="secao-teste-heading"
                  className="mt-6 text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.055em] text-white drop-shadow-[0_2px_28px_rgba(0,0,0,0.58)] sm:text-5xl md:text-[3.45rem] lg:text-[3.9rem]"
                >
                  <span className="block">Criamos A Sua</span>
                  <span className="block">
                    Estrutura{" "}
                    <span className="text-[var(--gobime-neon)]">Digital</span>{" "}
                    Para
                  </span>
                  <span className="block text-[var(--gobime-neon)]">
                    Você Vender Mais
                  </span>
                </h1>

                <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-300 drop-shadow-[0_1px_12px_rgba(0,0,0,0.55)] sm:text-lg lg:mx-0">
                  {site.testSection.subtitle}
                </p>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                  <HeroPrismCta href="#servicos">Conhecer Serviços</HeroPrismCta>
                  <Link
                    href="#portfolio"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-black/25 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.06]"
                  >
                    <CirclePlay className="h-4 w-4" />
                    Ver Cases
                  </Link>
                </div>

                <div className="mt-8 flex justify-center lg:justify-start">
                  <HeroReviewStrip />
                </div>
              </div>
            </Reveal>

            <div className="w-full lg:pointer-events-none lg:absolute lg:-right-36 lg:top-[53%] lg:z-0 lg:w-[46vw] lg:max-w-[700px] lg:-translate-y-1/2 lg:opacity-95 xl:-right-44 xl:top-[52%] xl:w-[48vw] xl:max-w-[790px]">
              <HeroDashboardPreview />
            </div>
          </div>

          <div className="mt-auto w-full shrink-0">
            <Reveal delay={0.12}>
              <HeroStatsGlowBar items={site.statsShowcase.items} />
            </Reveal>
          </div>
        </div>
      </TestSectionHero>

      <main className="relative z-[1] overflow-x-clip pb-24 pt-0">
        {/* Serviços — encaixa na hero sem faixa entre seções */}
        <section
          id="servicos"
          className="relative isolate -mt-px scroll-mt-24 overflow-hidden pt-14 pb-16 sm:pt-16 sm:pb-20 md:pt-20 md:pb-24"
          aria-labelledby="servicos-heading"
        >
          <ImmersiveSectionBackdrop variant="services" />
          <div className="relative z-[1] mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-12 xl:px-14">
            <Reveal>
              <div className="mx-auto mb-12 max-w-4xl text-center md:mb-16">
                <GradientHeading
                  id="servicos-heading"
                  as="h2"
                  className="text-2xl font-semibold sm:text-3xl md:text-4xl lg:text-[2.75rem]"
                >
                  {site.services.title}
                </GradientHeading>
                <p className="mt-5 text-pretty text-base leading-relaxed text-zinc-400 sm:text-lg">
                  {site.services.intro}
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 justify-items-center gap-7 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 lg:gap-8">
              {site.services.items.map((item, i) => (
                <Reveal key={`glass-${item.title}`} delay={i * 0.05} className="w-full max-w-md">
                  <ServiceProfileGlassCard
                    item={item}
                    index={i}
                    learnMoreHref={getServiceLearnMoreHref(item.title)}
                  />
                </Reveal>
              ))}
            </div>

            <Reveal>
              <div className="mx-auto mt-16 max-w-3xl text-center md:mt-20">
                <p className="funnel-intro-text text-base font-medium leading-relaxed sm:text-lg">
                  {site.services.funnelIntro}
                </p>
              </div>
            </Reveal>

            <Reveal>
              <div className="mx-auto mt-10 flex w-full flex-col items-center md:mt-14">
                <div className="w-full max-w-3xl lg:max-w-4xl">
                  <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-emerald-950/40 via-slate-950/80 to-teal-950/50 p-[2px] shadow-[0_32px_100px_-24px_rgba(0,0,0,0.85)]">
                    <FunnelSpotlightImage />
                  </div>
                </div>
                <div className="mx-auto mt-8 max-w-2xl px-2 text-center sm:mt-10">
                  <p className="text-base leading-relaxed text-zinc-400">
                    {site.services.funnelStructuresLead}
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5 sm:mt-5 sm:gap-3">
                    {site.services.funnelStructureNiches.map((label, i) => (
                      <NicheChip key={`${label}-${i}`}>{label}</NicheChip>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <AudienceSection contactHref={site.links.contact} />

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <section
          id="portfolio"
          className="mt-20 scroll-mt-24 md:mt-28"
          aria-labelledby="portfolio-heading"
        >
          <Reveal>
            <PortfolioShowcase
              headlineTop={site.portfolio.headlineTop}
              headlineBottomBefore={site.portfolio.headlineBottomBefore}
              headlineBottomEmphasis={site.portfolio.headlineBottomEmphasis}
              subtitle={site.portfolio.subtitle}
              seeAllLabel={site.portfolio.seeAllLabel}
              seeAllHref="https://www.behance.net/wictormariano"
              totalProjectCount={site.portfolio.totalProjectCount}
              ctaLabel={site.portfolio.cta}
              ctaHref="#contato"
              projects={site.portfolio.projects}
            />
          </Reveal>
        </section>

        <BenefitsSection />

        </div>

        {/* Depoimentos — largura total, fora do max-w-6xl */}
        <section
          id="depoimentos"
          className="relative isolate mt-20 scroll-mt-24 w-full overflow-hidden py-12 md:mt-28 md:py-16"
          aria-labelledby="depoimentos-heading"
        >
          <ImmersiveSectionBackdrop variant="testimonials" />

          <Reveal className="relative z-[1]">
            <TestimonialsMarquee
              headingId="depoimentos-heading"
              title={site.testimonials.title}
              subtitle={site.testimonials.subtitle}
              items={site.testimonials.items}
            />
          </Reveal>

          <Reveal className="relative z-[1] mx-auto mt-10 flex max-w-2xl flex-col items-center px-4 text-center sm:px-6">
            <p className="text-base leading-relaxed text-zinc-400 sm:text-lg">
              {site.testimonials.closing}
            </p>
            <div className="mt-8 flex justify-center">
              <HeroPrismCta href={site.links.brief}>
                {site.testimonials.cta}
              </HeroPrismCta>
            </div>
          </Reveal>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <StrategyMappingSection />

        {/* FAQ */}
        <section
          id="faq"
          className="mt-20 scroll-mt-24 md:mt-28"
          aria-labelledby="faq-heading"
        >
          <Reveal>
            <div className="mb-10 max-w-2xl">
              <GradientHeading
                id="faq-heading"
                as="h2"
                className="text-2xl font-semibold sm:text-3xl md:text-4xl"
              >
                {site.faq.title}
              </GradientHeading>
              <p className="mt-4 text-zinc-400">{site.faq.subtitle}</p>
            </div>
          </Reveal>

          <div className="space-y-3">
            {site.faq.items.map((item, i) => (
              <Reveal key={item.q} delay={i * 0.04}>
                <details className="group rounded-2xl border border-white/[0.09] bg-white/[0.02] px-5 transition-colors open:bg-white/[0.04] sm:px-6">
                  <summary className="cursor-pointer list-none py-4 text-sm font-medium text-white marker:content-none [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center justify-between gap-3">
                      {item.q}
                      <span className="text-zinc-500 transition-transform group-open:rotate-45">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="border-t border-white/[0.06] pb-4 pt-3 text-sm leading-relaxed text-zinc-400">
                    {item.a}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        </div>
      </main>

      <section
        id="contato"
        className="relative z-[1] mt-20 scroll-mt-24 md:mt-28"
        aria-labelledby="cta-heading"
      >
        <Reveal>
          <div className="final-cta-shell relative isolate min-h-[70vh] w-full overflow-hidden border-y border-white/[0.09] bg-black px-4 py-16 text-center shadow-[0_32px_100px_rgba(0,0,0,0.55)] sm:px-6 md:py-24">
            <div className="final-cta-aurora absolute left-1/2 top-1/2 -z-10 h-[36rem] w-[80rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" />
            <div className="final-cta-grid absolute inset-0 -z-10" />
            <div
              className="final-cta-giant absolute -bottom-8 left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap"
              aria-hidden
            >
              GOBIME
            </div>

            <div className="absolute left-1/2 top-8 w-[120%] -translate-x-1/2 -rotate-2 overflow-hidden border-y border-white/10 bg-black/45 py-3 backdrop-blur-md">
              <div className="final-cta-marquee flex w-max text-xs font-bold uppercase tracking-[0.25em] text-zinc-500">
                <FinalCtaMarqueeItem />
                <FinalCtaMarqueeItem />
                <FinalCtaMarqueeItem />
                <FinalCtaMarqueeItem />
              </div>
            </div>

            <div className="relative z-10 mx-auto mt-16 flex w-full max-w-5xl flex-col items-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium uppercase tracking-[0.22em] text-zinc-400 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[var(--gobime-neon)]" />
                Próximo Passo
              </p>
              <h2
                id="cta-heading"
                className="final-cta-title mt-7 text-balance text-4xl font-black tracking-[-0.06em] text-white sm:text-5xl md:text-7xl"
              >
                Pronto Pra Começar?
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                Envie seu briefing ou fale com a gente pelo WhatsApp. A gente
                entende o cenário, aponta o caminho e responde em até 24 horas.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <FinalCtaPill icon={<MousePointerClick className="h-4 w-4" />}>
                  Briefing Rápido
                </FinalCtaPill>
                <FinalCtaPill icon={<ShieldCheck className="h-4 w-4" />}>
                  Sem Compromisso Inicial
                </FinalCtaPill>
                <FinalCtaPill icon={<MessageCircle className="h-4 w-4" />}>
                  Retorno Em Até 24h
                </FinalCtaPill>
              </div>

              <div className="mt-10">
                <HeroPrismCta href={site.links.whatsapp}>Falar No WhatsApp</HeroPrismCta>
              </div>

              <div className="mt-10 grid w-full gap-3 text-left sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm">
                  <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                    Diagnóstico
                  </p>
                  <p className="mt-2 text-sm text-zinc-300">
                    Entendemos seu cenário e montamos a direção ideal para seu momento.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm">
                  <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                    Direcionamento
                  </p>
                  <p className="mt-2 text-sm text-zinc-300">
                    Você recebe uma visão clara de estrutura, prioridade e próximos passos.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm">
                  <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">
                    Execução
                  </p>
                  <p className="mt-2 text-sm text-zinc-300">
                    Partimos para construção com foco em conversão e crescimento real.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </div>
  );
}
