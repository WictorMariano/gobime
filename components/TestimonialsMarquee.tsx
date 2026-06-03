"use client";

import { useReducedMotion } from "framer-motion";
import type { CSSProperties } from "react";

import { GradientHeading } from "@/components/ui/GradientHeading";
import { cn } from "@/lib/cn";

import styles from "./testimonials-marquee.module.css";

export type TestimonialMarqueeItem = {
  highlight: string;
  quote: string;
  author: string;
  role: string;
  initials?: string;
  logoSrc?: string;
  logoBg?: "light" | "dark" | "brand";
  logoFit?: "contain" | "cover";
};

const COLUMN_DURATIONS = [16, 20, 18] as const;

function initialsFromAuthor(author: string, explicit?: string) {
  if (explicit?.trim()) return explicit.trim().slice(0, 3);
  const parts = author.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const a = parts[0]?.[0];
    const b = parts[1]?.[0];
    if (a && b) return (a + b).toUpperCase();
  }
  return author.slice(0, 2).toUpperCase();
}

function splitIntoColumns(
  items: TestimonialMarqueeItem[],
  columnCount: number
): TestimonialMarqueeItem[][] {
  const columns: TestimonialMarqueeItem[][] = Array.from(
    { length: columnCount },
    () => []
  );

  items.forEach((item, index) => {
    columns[index % columnCount]?.push(item);
  });

  return columns.filter((column) => column.length > 0);
}

function TestimonialCard({
  item,
  className,
}: {
  item: TestimonialMarqueeItem;
  className?: string;
}) {
  const initials = initialsFromAuthor(item.author, item.initials);

  return (
    <li className={cn(styles.card, className)} tabIndex={0}>
      <blockquote className="m-0 p-0">
        <p className={styles.highlight}>{item.highlight}</p>
        <p className={styles.quote}>
          <span className="text-zinc-600">&ldquo;</span>
          {item.quote}
          <span className="text-zinc-600">&rdquo;</span>
        </p>
        <footer className={styles.footer}>
          {item.logoSrc ? (
            <span className={cn(styles.avatar, styles.avatarLogo)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.logoSrc}
                alt={`Logo ${item.author}`}
                className={styles.avatarImg}
              />
            </span>
          ) : (
            <span className={styles.avatar} aria-hidden>
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <cite className={styles.author}>{item.author}</cite>
            <span className={styles.role}>{item.role}</span>
          </div>
        </footer>
      </blockquote>
    </li>
  );
}

function TestimonialsColumn({
  items,
  duration,
  className,
}: {
  items: TestimonialMarqueeItem[];
  duration: number;
  className?: string;
}) {
  return (
    <div className={cn(styles.column, className)}>
      <ul
        className={cn(
          styles.columnTrack,
          styles.columnTrackAnimate,
          "m-0 list-none p-0"
        )}
        style={
          {
            "--column-duration": `${duration}s`,
          } as CSSProperties
        }
      >
        {[0, 1].map((loopIndex) =>
          items.map((item) => (
            <TestimonialCard
              key={`${loopIndex}-${item.author}`}
              item={item}
            />
          ))
        )}
      </ul>
    </div>
  );
}

function TestimonialsMobileCarousel({ items }: { items: TestimonialMarqueeItem[] }) {
  return (
    <div className={styles.mobileWrap}>
      <p className={styles.mobileHint} aria-hidden>
        Deslize para ver mais depoimentos →
      </p>

      <div
        className={styles.mobileScroll}
        role="list"
        aria-label="Depoimentos — deslize para o lado"
      >
        {items.map((item) => (
          <div key={item.author} role="listitem" className={styles.mobileScrollItem}>
            <ul className="m-0 list-none p-0">
              <TestimonialCard item={item} className={styles.cardMobile} />
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function TestimonialsDesktopColumns({
  items,
}: {
  items: TestimonialMarqueeItem[];
}) {
  const columns = splitIntoColumns(items, 3);

  return (
    <div
      className={styles.columnsRegion}
      role="region"
      aria-label="Depoimentos em rolagem"
    >
      {columns.map((columnItems, index) => (
        <TestimonialsColumn
          key={`col-${index}`}
          items={columnItems}
          duration={COLUMN_DURATIONS[index] ?? 18}
          className={cn(
            index === 1 && "hidden md:block",
            index === 2 && "hidden lg:block"
          )}
        />
      ))}
    </div>
  );
}

type TestimonialsMarqueeProps = {
  title: string;
  subtitle: string;
  items: TestimonialMarqueeItem[];
  headingId: string;
};

export function TestimonialsMarquee({
  title,
  subtitle,
  items,
  headingId,
}: TestimonialsMarqueeProps) {
  const reduceMotion = useReducedMotion();
  const animate = !reduceMotion && items.length > 0;

  return (
    <div className={styles.section}>
      <header className={styles.header}>
        <span className={styles.badge}>Depoimentos</span>
        <GradientHeading
          id={headingId}
          as="h2"
          className="mt-6 text-2xl font-semibold sm:text-3xl md:text-4xl"
        >
          {title}
        </GradientHeading>
        <p className="mt-4 text-base leading-relaxed text-zinc-400 sm:text-lg">
          {subtitle}
        </p>
      </header>

      <div className="sr-only">
        <ul>
          {items.map((item) => (
            <li key={item.author}>
              <strong>{item.author}</strong>: {item.highlight}. {item.quote} (
              {item.role})
            </li>
          ))}
        </ul>
      </div>

      {/* Mobile: carrossel horizontal com snap — um card legível por vez */}
      <div className={cn(styles.mobileWrap, "md:hidden")}>
        <TestimonialsMobileCarousel items={items} />
      </div>

      {/* Desktop / tablet: colunas verticais (inalterado) */}
      {animate ? (
        <div className="hidden md:block">
          <TestimonialsDesktopColumns items={items} />
        </div>
      ) : (
        <div className={cn(styles.staticGrid, "hidden md:grid")} role="list">
          {items.map((item) => (
            <div key={item.author} role="listitem">
              <ul className="m-0 list-none p-0">
                <TestimonialCard item={item} />
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
