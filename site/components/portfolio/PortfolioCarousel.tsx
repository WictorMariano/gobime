"use client";

import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useAmbientMotion } from "@/site/components/studio/useAmbientMotion";
import { useMemo, type CSSProperties } from "react";

import { cn } from "@/site/lib/cn";

import { PortfolioScrollImage } from "./PortfolioScrollImage";
import styles from "./portfolio-carousel.module.css";

const CAROUSEL_COUNT = 9;
const GAP = 24;

export type PortfolioCarouselProject = {
  client: string;
  service: string;
  year: string;
  result: string;
  image: string;
  imageAlt?: string;
  href?: string;
  /** Full-page screenshot; scrolls vertically inside the card on hover. */
  scrollPreview?: boolean;
};

type CarouselItem = PortfolioCarouselProject & {
  carouselKey: string;
};

function isScrollPreview(item: PortfolioCarouselProject): boolean {
  if (item.scrollPreview === false) return false;
  if (item.scrollPreview === true) return true;
  return item.image.startsWith("/portfolio/sites/");
}

function isLegacyMockup(image: string): boolean {
  return image.startsWith("/portfolio/") && !image.startsWith("/portfolio/sites/");
}

function buildCarouselItems(projects: PortfolioCarouselProject[]): CarouselItem[] {
  if (projects.length === 0) return [];

  const count = Math.max(CAROUSEL_COUNT, projects.length);
  return Array.from({ length: count }, (_, i) => {
    const project = projects[i % projects.length];
    return {
      ...project,
      carouselKey: `carousel-${i}`,
    };
  });
}

function PortfolioCard({ item }: { item: CarouselItem }) {
  const useScroll = isScrollPreview(item);
  const isMockup = isLegacyMockup(item.image);
  const href = item.href ?? "/portfolio";

  return (
    <Link
      href={href}
      className={cn(
        styles.card,
        "block h-full w-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--gobime-neon)]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      )}
    >
      {useScroll ? (
        <PortfolioScrollImage
          src={item.image}
          alt={item.imageAlt ?? `Projeto: ${item.client}`}
        />
      ) : (
        <div className={styles.imageWrap}>
          {isMockup ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.image}
              alt={item.imageAlt ?? `Projeto: ${item.client}`}
              className={cn(styles.image, styles.imageMockup)}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <Image
              src={item.image}
              alt={item.imageAlt ?? `Projeto: ${item.client}`}
              fill
              className={styles.image}
              sizes="356px"
            />
          )}
        </div>
      )}

      <div className={styles.overlay} aria-hidden />
      <div className={styles.caption}>
        <span className={styles.category}>{item.service}</span>
        <p className={styles.title}>{item.client}</p>
      </div>
    </Link>
  );
}

export function PortfolioCarousel({
  projects,
  reverse = false,
  compact = false,
  showControls = false,
}: {
  projects: PortfolioCarouselProject[];
  reverse?: boolean;
  compact?: boolean;
  showControls?: boolean;
}) {
  const { ref, reduced: reduceMotion, paused, setPaused, running } = useAmbientMotion();
  const carouselItems = useMemo(() => buildCarouselItems(projects), [projects]);
  const animate = !reduceMotion && carouselItems.length > 0;

  if (carouselItems.length === 0) return null;

  return (
    <div
      ref={ref}
      data-running={running}
      className={cn(styles.root, compact && styles.rootCompact)}
      style={{ "--portfolio-carousel-gap": `${GAP}px` } as CSSProperties}
      aria-label={reverse ? "Mais projetos do portfólio" : "Carrossel de projetos do portfólio"}
    >
      {animate && showControls && (
        <div className={styles.controls}>
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? "Retomar portfólio" : "Pausar portfólio"}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
            {paused ? "Retomar movimento" : "Pausar para explorar"}
          </button>
        </div>
      )}
      <div className={styles.fadeLeft} aria-hidden />
      <div className={styles.fadeRight} aria-hidden />

      {animate ? (
        <div className={styles.marqueeViewport}>
          <div
            className={cn(
              styles.marqueeTrack,
              styles.marqueeTrackAnimate,
              reverse && styles.marqueeTrackReverse
            )}
          >
            <div className={styles.marqueeGroup}>
              {carouselItems.map((item) => (
                <PortfolioCard key={`a-${item.carouselKey}`} item={item} />
              ))}
            </div>
            <div className={styles.marqueeGroup} aria-hidden inert>
              {carouselItems.map((item) => (
                <PortfolioCard key={`b-${item.carouselKey}`} item={item} />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <ul className={styles.staticRow}>
          {carouselItems.map((item) => (
            <li key={item.carouselKey} className="shrink-0">
              <PortfolioCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
