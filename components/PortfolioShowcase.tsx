import Image from "next/image";
import Link from "next/link";

import { PortfolioTagIcon } from "@/components/portfolioTagIcons";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { GradientHeading } from "@/components/ui/GradientHeading";

import styles from "./portfolio-showcase.module.css";

type PortfolioProject = (typeof site.portfolio.projects)[number] & {
  highlightStat?: { value: string; label: string };
  cardCtaLabel?: string;
};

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
  projects: PortfolioProject[];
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
  const showcase = projects.slice(0, 4);
  const shown = showcase.length;
  const seeAllIsExternal = /^https?:\/\//.test(seeAllHref);

  return (
    <div className="relative overflow-hidden">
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

      <div className={styles.grid}>
        {showcase.map((p, i) => {
          const isMockup = p.image.startsWith("/portfolio/");

          return (
            <Link
              key={`${p.client}-${i}`}
              href={p.href ?? "#contato"}
              className={cn(
                styles.card,
                "group block rounded-2xl no-underline outline-none focus-visible:ring-2 focus-visible:ring-white/25 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
                i === 3 && styles.cardWide
              )}
            >
              <div
                className={cn(styles.thumb, isMockup && styles.thumbMockup)}
              >
                <span className={styles.badge}>{p.service}</span>
                {isMockup ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image}
                    alt={p.imageAlt ?? `Projeto: ${p.client}`}
                    className={cn(styles.thumbImgMockup, styles.thumbImgFill)}
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                  />
                ) : (
                  <Image
                    src={p.image}
                    alt={p.imageAlt ?? `Projeto: ${p.client}`}
                    fill
                    className={styles.thumbImg}
                    sizes="(max-width: 768px) 100vw, 55vw"
                    priority={i === 0}
                  />
                )}
                <div className={styles.overlay} aria-hidden>
                  <span className={styles.cta}>Ver projeto →</span>
                </div>
              </div>
              <div className={styles.info}>
                <div className={styles.meta}>
                  <span className={styles.service}>{p.service}</span>
                  <span className={styles.yr}>{p.year}</span>
                </div>
                <div className={styles.name}>{p.client}</div>
                <p className={styles.desc}>{p.result}</p>
                <div className={styles.tags}>
                  {p.tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      <PortfolioTagIcon tag={tag} />
                      {tag}
                    </span>
                  ))}
                </div>
                <div className={styles.cardAction} aria-hidden>
                  <span>
                    {p.cardCtaLabel ?? "Ver projeto"}
                  </span>
                </div>
                {p.highlightStat ? (
                  <div className={styles.statRow}>
                    <span className={styles.statN}>{p.highlightStat.value}</span>
                    <span className={styles.statL}>{p.highlightStat.label}</span>
                  </div>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="relative z-[1] mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-500">
          Exibindo{" "}
          <span className="font-medium text-zinc-300">{shown}</span> de{" "}
          <span className="font-medium text-zinc-300">{totalProjectCount}</span>{" "}
          projetos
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
