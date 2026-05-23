import { CircularBenefitsCarousel } from "@/components/benefits/CircularBenefitsCarousel";
import { GradientHeading } from "@/components/ui/GradientHeading";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/content/site";

export function BenefitsSection() {
  const { benefits } = site;

  return (
    <section
      id="beneficios"
      className="mt-20 scroll-mt-24 md:mt-28"
      aria-labelledby="beneficios-heading"
    >
      <Reveal>
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <GradientHeading
            id="beneficios-heading"
            as="h2"
            className="text-2xl font-semibold sm:text-3xl md:text-4xl"
          >
            {benefits.titleTop}
            <br />
            <span className="font-semibold">{benefits.titleBottom}</span>
          </GradientHeading>
          <p className="mt-4 text-zinc-400">{benefits.subtitle}</p>
        </div>
      </Reveal>

      <Reveal delay={0.08}>
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.03] to-transparent p-5 sm:p-8 md:p-10">
          <div
            className="pointer-events-none absolute -left-24 top-0 h-48 w-48 rounded-full bg-[#3dffa8]/12 blur-3xl"
            aria-hidden
          />
          <CircularBenefitsCarousel
            items={benefits.items}
            autoplayInterval={9000}
          />
        </div>
      </Reveal>
    </section>
  );
}
