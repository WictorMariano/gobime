import { AudienceRadialOrbit } from "@/components/audience/AudienceRadialOrbit";
import { AudienceRichText } from "@/components/audience/AudienceRichText";
import { HeroPrismCta } from "@/components/ui/HeroPrismCta";
import { GradientHeading } from "@/components/ui/GradientHeading";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/content/site";

type AudienceSectionProps = {
  contactHref: string;
};

export function AudienceSection({ contactHref }: AudienceSectionProps) {
  const { audience } = site;

  return (
    <section
      id="para-quem"
      className="mt-20 scroll-mt-24 md:mt-28"
      aria-labelledby="para-quem-heading"
    >
      <Reveal>
        <div className="mx-auto max-w-3xl text-center">
          <GradientHeading
            id="para-quem-heading"
            as="h2"
            className="text-2xl font-semibold sm:text-3xl md:text-4xl"
          >
            {audience.title}
          </GradientHeading>
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <AudienceRichText
          paragraphs={audience.paragraphs}
          className="mx-auto mt-8 max-w-3xl text-sm text-zinc-400 sm:text-base"
        />
      </Reveal>

      <Reveal delay={0.1}>
        <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-zinc-500">
          <span className="font-medium text-teal-200/90">
            {audience.packageLabel}
          </span>
          {". "}
          {audience.packageHint}
        </p>
        <p className="mt-2 text-center text-xs text-zinc-600">
          {audience.examplesLead}
        </p>
      </Reveal>

      <Reveal delay={0.12} className="mt-10 sm:mt-14">
        <AudienceRadialOrbit
          nodes={audience.nodes}
          centerLabel={audience.packageLabel}
        />
      </Reveal>

      <Reveal delay={0.16} className="mt-10 flex justify-center">
        <HeroPrismCta href={contactHref}>{audience.cta}</HeroPrismCta>
      </Reveal>
    </section>
  );
}
