import { GradientHeading } from "@/components/ui/GradientHeading";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/content/site";

import { StrategyRadarMap } from "./StrategyRadar";

export function StrategyMappingSection() {
  const { strategyMapping } = site;

  return (
    <section
      id="estrategia"
      className="mt-20 scroll-mt-24 md:mt-28"
      aria-labelledby="estrategia-heading"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
        <Reveal>
          <div className="max-w-xl">
            <GradientHeading
              id="estrategia-heading"
              as="h2"
              className="text-2xl font-semibold sm:text-3xl md:text-4xl"
            >
              {strategyMapping.title}
            </GradientHeading>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              {strategyMapping.subtitle}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.03] to-transparent px-2 py-6 sm:px-4 sm:py-8">
            <StrategyRadarMap nodes={strategyMapping.nodes} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
