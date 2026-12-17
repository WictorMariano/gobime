import Link from "next/link";

import {
  PortfolioCarousel,
  type PortfolioCarouselProject,
} from "@/site/components/portfolio/PortfolioCarousel";
import { GradientHeading } from "@/site/components/ui/GradientHeading";

import styles from "./portfolio-showcase.module.css";

type PortfolioShowcaseProps = {
  headlineTop: string;
  headlineBottomBefore: string;
  headlineBottomEmphasis: string;
  subtitle: string;
  seeAllLabel: string;
  seeAllHref: string;
  totalProjectCount: number;
  ctaLabel: string;
  ctaHref: string;
  projects: PortfolioCarouselProject[];
};

export function PortfolioShowcase({
  headlineTop,
  headlineBottomBefore,
  headlineBottomEmphasis,
  subtitle,
  seeAllLabel,
  seeAllHref,
  totalProjectCount,
  ctaLabel,
  ctaHref,
  projects,
}: PortfolioShowcaseProps) {
  const seeAllIsExternal = /^https?:\/\//.test(seeAllHref);

  return (
    <div className="relative">
      <div className={styles.radialDecor} aria-hidden />

      <div className="relative z-[1] mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <GradientHeading
            id="portfolio-heading"
            as="h2"
            className="text-2xl font-semibold leading-snug sm:text-3xl md:text-4xl"
          >
            {headlineTop}
            <br />
            <span>
              {headlineBottomBefore}
              <span className="font-semibold">{headlineBottomEmphasis}</span>
            </span>
          </GradientHeading>
          <p className="mt-4 text-zinc-400">{subtitle}</p>
        </div>
        <Link
          href={seeAllHref}
          target={seeAllIsExternal ? "_blank" : undefined}
          rel={seeAllIsExternal ? "noopener noreferrer" : undefined}
          className="inline-flex w-fit shrink-0 items-center rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-300 no-underline transition-colors hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white"
        >
          {seeAllLabel} →
        </Link>
      </div>

      <div className={styles.carouselBleed}>
        <PortfolioCarousel projects={projects} />
      </div>

      <div className="relative z-[1] mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500">
          <span className="font-medium text-zinc-300">{totalProjectCount}</span>{" "}
          projetos em destaque no portfólio
        </p>
        <Link
          href={ctaHref}
          className="inline-flex w-fit items-center rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-300 no-underline transition-colors hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-white"
        >
          {ctaLabel} →
        </Link>
      </div>
    </div>
  );
}
