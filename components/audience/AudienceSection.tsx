import { AudienceRadialOrbit } from "@/components/audience/AudienceRadialOrbit";
import { AudienceRichText } from "@/components/audience/AudienceRichText";
import { HeroPrismCta } from "@/components/ui/HeroPrismCta";
import { GradientHeading } from "@/components/ui/GradientHeading";
import { ImmersiveSectionBackdrop } from "@/components/ui/ImmersiveSectionBackdrop";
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
      className="relative isolate mt-0 scroll-mt-24 overflow-hidden py-16 sm:py-20 md:py-24"
      aria-labelledby="para-quem-heading"
    >
      <ImmersiveSectionBackdrop variant="audience" />

      <div className="relative z-[1] mx-auto w-full max-w-[1400px] px-6 sm:px-10 lg:px-14 xl:px-16">
        <Reveal>
          <div className="mx-auto max-w-4xl text-center">
            <GradientHeading
              id="para-quem-heading"
              as="h2"
              className="text-2xl font-semibold sm:text-3xl md:text-4xl lg:text-[2.75rem]"
            >
              {audience.title}
            </GradientHeading>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <AudienceRichText
            paragraphs={audience.paragraphs}
            className="mx-auto mt-8 max-w-4xl text-base leading-relaxed text-zinc-400 sm:text-lg"
          />
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mx-auto mt-8 max-w-3xl text-center text-base text-zinc-500">
            <span className="font-medium text-teal-200/90">
              {audience.packageLabel}
            </span>
            {". "}
            {audience.packageHint}
          </p>
          <p className="mt-3 text-center text-sm text-zinc-600">
            {audience.examplesLead}
          </p>
        </Reveal>

        <Reveal delay={0.12} className="mt-12 sm:mt-16">
          <AudienceRadialOrbit
            nodes={audience.nodes}
            centerLabel={audience.packageLabel}
          />
        </Reveal>

        <Reveal delay={0.16} className="mt-12 flex justify-center sm:mt-14">
          <HeroPrismCta href={contactHref}>{audience.cta}</HeroPrismCta>
        </Reveal>
      </div>
    </section>
  );
}
