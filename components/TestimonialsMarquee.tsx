"use client";

import { useReducedMotion } from "framer-motion";

import { GradientHeading } from "@/components/ui/GradientHeading";
import { cn } from "@/lib/cn";

export type TestimonialMarqueeItem = {
  highlight: string;
  quote: string;
  author: string;
  role: string;
  initials?: string;
  logoSrc?: string;
  /** Fundo do avatar quando há logo (padrão: claro) */
  logoBg?: "light" | "dark" | "brand";
  /** cover recorta laterais em logos retangulares */
  logoFit?: "contain" | "cover";
};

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

function TestimonialCard({ item }: { item: TestimonialMarqueeItem }) {
  const initials = initialsFromAuthor(item.author, item.initials);

  return (
    <article
      className={cn(
        "flex h-full min-h-[280px] w-[min(100vw-2rem,340px)] shrink-0 flex-col rounded-2xl border border-white/[0.12] bg-white/[0.04] p-6 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.9)] backdrop-blur-md sm:min-h-[260px] sm:w-[360px]"
      )}
    >
      <p className="text-base font-semibold leading-snug tracking-[-0.03em] text-white">
        {item.highlight}
      </p>
      <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">
        <span className="text-zinc-600">&ldquo;</span>
        {item.quote}
        <span className="text-zinc-600">&rdquo;</span>
      </blockquote>
      <footer className="mt-6 flex items-center gap-3 border-t border-white/[0.07] pt-5">
        {item.logoSrc ? (
          <span
            className={cn(
              "relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border",
              item.logoBg === "brand" &&
                "border-sky-400/30 bg-sky-500 p-1 shadow-[0_0_12px_rgba(14,165,233,0.35)]",
              item.logoBg === "dark" && "border-white/[0.12] bg-black p-1.5",
              (item.logoBg === "light" || !item.logoBg) &&
                "border-white/[0.14] bg-white shadow-[0_0_0_1px_rgba(255,255,255,0.06)]",
              item.logoFit === "cover" ? "p-0" : "p-1.5"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.logoSrc}
              alt={`Logo ${item.author}`}
              className={cn(
                item.logoFit === "cover"
                  ? "h-full w-full scale-[1.22] object-cover object-center"
                  : "h-full w-full object-contain object-center",
                item.logoBg === "brand" && "mix-blend-screen"
              )}
            />
          </span>
        ) : (
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.06] text-xs font-semibold tracking-wide text-zinc-200"
            aria-hidden
          >
            {initials}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">{item.author}</p>
          <p className="truncate text-xs text-zinc-500">{item.role}</p>
        </div>
      </footer>
    </article>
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
  const animate = !reduceMotion;

  return (
    <div className="relative">
      <div className="relative z-[1] mx-auto mb-10 max-w-2xl px-1 text-center">
        <GradientHeading
          id={headingId}
          as="h2"
          className="text-2xl font-semibold sm:text-3xl md:text-4xl"
        >
          {title}
        </GradientHeading>
        <p className="mt-4 text-zinc-400">{subtitle}</p>
      </div>

      {animate ? (
        <>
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

          <div
            className="relative z-[1] -mx-4 mt-1 sm:-mx-6 sm:mt-2 md:mt-4"
            aria-hidden
          >
            <div className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-10 bg-gradient-to-r from-black via-black/80 to-transparent sm:w-16 md:w-24" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-[2] w-10 bg-gradient-to-l from-black via-black/80 to-transparent sm:w-16 md:w-24" />

            <div className="overflow-hidden px-4 pb-2 sm:px-6">
              <div className="testimonial-marquee-track testimonial-marquee-track--animate select-none">
                <div className="flex shrink-0 gap-5 pr-5">
                  {items.map((item) => (
                    <TestimonialCard key={`a-${item.author}`} item={item} />
                  ))}
                </div>
                <div className="flex shrink-0 gap-5 pr-5">
                  {items.map((item) => (
                    <TestimonialCard key={`b-${item.author}`} item={item} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div
          className="relative z-[1] mt-4 grid grid-cols-1 gap-4 px-4 sm:grid-cols-2 sm:px-6 md:mt-6 lg:grid-cols-3"
          role="list"
        >
          {items.map((item) => (
            <div key={item.author} role="listitem">
              <TestimonialCard item={item} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
