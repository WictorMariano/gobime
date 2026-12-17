"use client";

import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { cn } from "@/site/lib/cn";

import styles from "./portfolio-carousel.module.css";

const MIN_SCROLL_DURATION = 6;
const MAX_SCROLL_DURATION = 22;
const PX_PER_SECOND = 48;

function portfolioSources(src: string) {
  if (src.endsWith(".png")) {
    return {
      webp: src.replace(/\.png$/i, ".webp"),
      fallback: src,
    };
  }

  return { webp: null as string | null, fallback: src };
}

function scrollDuration(scrollMax: number): number {
  if (scrollMax <= 0) return MIN_SCROLL_DURATION;
  return Math.min(
    MAX_SCROLL_DURATION,
    Math.max(MIN_SCROLL_DURATION, scrollMax / PX_PER_SECOND)
  );
}

type PortfolioScrollImageProps = {
  src: string;
  alt: string;
  flush?: boolean;
};

export function PortfolioScrollImage({ src, alt, flush = false }: PortfolioScrollImageProps) {
  const { webp, fallback } = portfolioSources(src);
  const [preferWebp, setPreferWebp] = useState(Boolean(webp));
  const reduceMotion = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [scrollMax, setScrollMax] = useState(0);
  const [finePointer, setFinePointer] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const img = imgRef.current;
    if (!viewport || !img) return;
    setScrollMax(Math.max(0, img.offsetHeight - viewport.clientHeight));
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const observer = new ResizeObserver(() => measure());
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [measure]);

  const canScroll = scrollMax > 0;
  const manualScroll = canScroll && (!finePointer || reduceMotion);
  const duration = scrollDuration(scrollMax);

  return (
    <div
      ref={viewportRef}
      className={cn(
        styles.imageViewport,
        flush && styles.imageViewportFlush,
        manualScroll && styles.imageViewportScrollable
      )}
      style={
        canScroll && finePointer && !reduceMotion
          ? ({
              "--portfolio-scroll-distance": `${scrollMax}px`,
              "--portfolio-scroll-duration": `${duration}s`,
            } as CSSProperties)
          : undefined
      }
    >
      <picture>
        {webp && preferWebp ? <source srcSet={webp} type="image/webp" /> : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={fallback}
          alt={alt}
          className={cn(
            styles.scrollImage,
            canScroll &&
              finePointer &&
              !reduceMotion &&
              styles.scrollImageAnimate
          )}
          loading="lazy"
          decoding="async"
          onLoad={measure}
          onError={() => {
            if (preferWebp) setPreferWebp(false);
          }}
        />
      </picture>
      {canScroll ? (
        <span className={styles.scrollHint} aria-hidden>
          Passe o mouse para ver a página
        </span>
      ) : null}
    </div>
  );
}
