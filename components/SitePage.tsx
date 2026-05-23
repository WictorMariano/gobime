import { site } from "@/content/site";
import { BackgroundOrbs } from "@/components/BackgroundOrbs";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { GradientHeading } from "@/components/ui/GradientHeading";
import { HeroOrbitIcons } from "@/components/ui/HeroOrbitIcons";
import { MagneticShineButton } from "@/components/ui/MagneticShineButton";
import { Reveal } from "@/components/ui/Reveal";
import { TestimonialsMarquee } from "@/components/TestimonialsMarquee";
import { BenefitsSection } from "@/components/benefits/BenefitsSection";
import { ServiceProfileGlassCard } from "@/components/ui/ServiceProfileGlassCard";
import { HeroPrismCta } from "@/components/ui/HeroPrismCta";
import { AudienceSection } from "@/components/audience/AudienceSection";
import { PortfolioShowcase } from "@/components/PortfolioShowcase";
import { TestSectionHero } from "@/components/TestSectionHero";
import { HeroStatsGlowBar } from "@/components/HeroStatsGlowBar";
import { FunnelSpotlightImage } from "@/components/ui/FunnelSpotlightImage";
import { NicheChip } from "@/components/ui/NicheChip";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { StrategyMappingSection } from "@/components/strategy/StrategyMappingSection";

export function SitePage() {
  return (
    <div id="topo" className="relative isolate min-h-screen">
      <BackgroundOrbs />

      <TestSectionHero
        header={<SiteHeader />}
        videoSrc={site.testSection.backgroundVideoSrc}
      >
        <div className="flex min-h-0 w-full flex-1 flex-col">
          <div className="flex min-h-[min(22rem,42vh)] flex-1 flex-col items-center justify-center gap-10 py-8 sm:gap-12 sm:py-10 md:min-h-[min(26rem,48vh)] md:gap-14 md:py-12 lg:min-h-[min(28rem,52vh)] lg:gap-16 lg:py-14">
            <div className="relative mx-auto w-full max-w-5xl px-2 sm:px-4">
              <Reveal>
                <HeroOrbitIcons>
                  <div className="mx-auto max-w-2xl text-center">
                    <GradientHeading
                      id="secao-teste-heading"
                      as="h1"
                      className="text-3xl font-semibold leading-[1.2] tracking-[-0.03em] drop-shadow-[0_2px_24px_rgba(0,0,0,0.45)] sm:text-4xl md:text-5xl lg:leading-[1.15]"
                    >
                      {site.testSection.slogan}
                    </GradientHeading>
                    <p className="mx-auto mt-4 max-w-xl text-balance text-base leading-relaxed text-teal-50/90 drop-shadow-[0_1px_12px_rgba(0,0,0,0.5)] sm:mt-5 sm:text-lg">
                      {site.testSection.subtitle}
                    </p>
                  </div>
                </HeroOrbitIcons>
              </Reveal>
            </div>
            <div className="flex w-full justify-center">
              <Reveal delay={0.05}>
                <HeroPrismCta href={site.links.brief}>
                  {site.testSection.sectionCta}
                </HeroPrismCta>
              </Reveal>
            </div>
          </div>
          <div className="mt-auto w-full shrink-0 pt-10 md:pt-14 lg:pt-16">
            <Reveal delay={0.1}>
              <HeroStatsGlowBar items={site.statsShowcase.items} />
            </Reveal>
          </div>
        </div>
      </TestSectionHero>

      <main className="relative z-[1] mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 md:pt-20">
        <section
          id="servicos"
          className="scroll-mt-24"
          aria-labelledby="servicos-heading"
        >
          <Reveal>
            <div className="mx-auto mb-10 max-w-3xl text-center">
              <GradientHeading
                id="servicos-heading"
                as="h2"
                className="text-2xl font-semibold sm:text-3xl md:text-4xl"
              >
                {site.services.title}
              </GradientHeading>
              <p className="mt-4 text-pretty text-zinc-400">
                {site.services.intro}
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {site.services.items.map((item, i) => (
              <Reveal key={`glass-${item.title}`} delay={i * 0.06}>
                <div className="flex justify-center">
                  <ServiceProfileGlassCard
                    item={item}
                    footerHref={site.links.brief}
                  />
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="mx-auto mt-12 max-w-2xl text-center md:mt-16">
              <p className="funnel-intro-text text-sm font-medium leading-relaxed sm:text-base">
                {site.services.funnelIntro}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="mx-auto mt-8 flex max-w-4xl flex-col items-center md:mt-10">
              <div className="w-full max-w-md sm:max-w-lg md:max-w-xl">
                <div className="rounded-2xl bg-gradient-to-br from-sky-500/30 via-slate-900/90 to-cyan-950/95 p-[3px] shadow-[0_28px_80px_-12px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,255,255,0.07)]">
                  <FunnelSpotlightImage />
                </div>
              </div>
              <div className="mx-auto mt-6 max-w-lg px-2 text-center sm:mt-8">
                <p className="text-sm text-zinc-400 sm:text-base">
                  {site.services.funnelStructuresLead}
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2 sm:mt-4 sm:gap-2.5">
                  {site.services.funnelStructureNiches.map((label, i) => (
                    <NicheChip key={`${label}-${i}`}>{label}</NicheChip>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        <AudienceSection contactHref={site.links.contact} />

        {/* Portfólio */}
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
              seeAllHref="#contato"
              totalProjectCount={site.portfolio.totalProjectCount}
              ctaLabel={site.portfolio.cta}
              ctaHref="#contato"
              projects={site.portfolio.projects}
            />
          </Reveal>
        </section>

        <BenefitsSection />

        {/* Depoimentos */}
        <section
          id="depoimentos"
          className="relative isolate mt-20 scroll-mt-24 overflow-hidden rounded-2xl border border-white/[0.07] bg-black py-12 md:mt-28 md:py-16"
          aria-labelledby="depoimentos-heading"
        >
          <Reveal>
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

        {/* CTA final */}
        <section
          id="contato"
          className="mt-20 scroll-mt-24 md:mt-28"
          aria-labelledby="cta-heading"
        >
          <Reveal>
            <SpotlightCard className="p-8 text-center sm:p-10">
              <GradientHeading
                id="cta-heading"
                as="h2"
                className="text-2xl font-semibold sm:text-3xl"
              >
                {site.finalCta.title}
              </GradientHeading>
              <p className="mx-auto mt-3 max-w-lg text-sm text-zinc-400">
                Envie seu briefing ou fale com a gente pelo WhatsApp. Retorno em
                até 24 horas.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <MagneticShineButton href={site.links.brief}>
                  {site.finalCta.button}
                </MagneticShineButton>
                <MagneticShineButton
                  href={site.links.whatsapp}
                  variant="ghost"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </MagneticShineButton>
              </div>
            </SpotlightCard>
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
