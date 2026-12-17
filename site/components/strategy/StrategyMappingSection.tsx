import { BalancedHeading } from "@/site/components/studio/BalancedHeading";
import { Reveal } from "@/site/components/ui/Reveal";
import { site } from "@/site/content/site";

import { StrategyRadarMap } from "./StrategyRadar";

export function StrategyMappingSection() {
  const { strategyMapping } = site;

  return (
    <section
      id="estrategia"
      className="r-section r-strategy"
      aria-labelledby="estrategia-heading"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
        <Reveal>
          <div className="max-w-xl">
            <BalancedHeading id="estrategia-heading" text={strategyMapping.title} />
            <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
              {strategyMapping.subtitle}
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="r-radar-panel relative overflow-hidden rounded-2xl px-2 py-6 sm:px-4 sm:py-8">
            <StrategyRadarMap nodes={strategyMapping.nodes} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
