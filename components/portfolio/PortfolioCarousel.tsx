"use client";

import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { useMemo, type CSSProperties } from "react";

import { cn } from "@/lib/cn";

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

  return Array.from({ length: CAROUSEL_COUNT }, (_, i) => {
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
  const href = item.href ?? "#contato";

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
        <h3 className={styles.title}>{item.client}</h3>
      </div>
    </Link>
  );
}

export function PortfolioCarousel({
  projects,
}: {
  projects: PortfolioCarouselProject[];
}) {
  const reduceMotion = useReducedMotion();
  const carouselItems = useMemo(() => buildCarouselItems(projects), [projects]);
  const animate = !reduceMotion && carouselItems.length > 0;

  if (carouselItems.length === 0) return null;

  return (
    <div
      className={styles.root}
      style={{ "--portfolio-carousel-gap": `${GAP}px` } as CSSProperties}
      aria-label="Carrossel de projetos do portfólio"
    >
      <div className={styles.fadeLeft} aria-hidden />
      <div className={styles.fadeRight} aria-hidden />

      {animate ? (
        <div className={styles.marqueeViewport}>
          <div
            className={cn(
              styles.marqueeTrack,
              styles.marqueeTrackAnimate
            )}
          >
            <div className={styles.marqueeGroup}>
              {carouselItems.map((item) => (
                <PortfolioCard key={`a-${item.carouselKey}`} item={item} />
              ))}
            </div>
            <div className={styles.marqueeGroup} aria-hidden>
              {carouselItems.map((item) => (
                <PortfolioCard key={`b-${item.carouselKey}`} item={item} />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.staticRow} role="list">
          {carouselItems.map((item) => (
            <div key={item.carouselKey} role="listitem" className="shrink-0">
              <PortfolioCard item={item} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
