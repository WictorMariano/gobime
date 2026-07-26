"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image, { type StaticImageData } from "next/image";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import {
  getBenefitIcon,
  type BenefitIconKey,
} from "@/components/benefits/benefitCarouselIcons";
import styles from "@/components/benefits/benefits-carousel.module.css";
import compraPeloCelularImage from "@/img icones 2/compra pelo celular.png";
import dashboardLaptopImage from "@/img icones 2/Dashboard laptop.png";
import escadaERitmoImage from "@/img icones 2/escada  e ritmo.png";
import conversaDiretaImage from "@/imagens porque gobime/conversa direta.png";
import { cn } from "@/lib/cn";

export type BenefitCarouselItem = {
  id: number;
  title: string;
  tagline: string;
  description: string;
  icon: BenefitIconKey;
  imageSrc?: string;
  imageAlt?: string;
  imageFit?: "cover" | "contain";
  /** Fundo claro para ilustrações tipo blueprint */
  imageTheme?: "blueprint";
};

type CircularBenefitsCarouselProps = {
  items: readonly BenefitCarouselItem[];
  autoplay?: boolean;
  /** Tempo em ms antes de avançar automaticamente */
  autoplayInterval?: number;
};

const DEFAULT_AUTOPLAY_MS = 9000;

const benefitImagesById = {
  1: dashboardLaptopImage,
  2: conversaDiretaImage,
  3: compraPeloCelularImage,
  4: escadaERitmoImage,
} satisfies Record<number, StaticImageData>;

function calculateGap(width: number) {
  const minWidth = 1024;
  const maxWidth = 1456;
  const minGap = 48;
  const maxGap = 72;
  if (width <= minWidth) return minGap;
  if (width >= maxWidth) {
    return Math.max(minGap, maxGap + 0.06018 * (width - maxWidth));
  }
  return (
    minGap + ((maxGap - minGap) * (width - minWidth)) / (maxWidth - minWidth)
  );
}

export function CircularBenefitsCarousel({
  items,
  autoplay = true,
  autoplayInterval = DEFAULT_AUTOPLAY_MS,
}: CircularBenefitsCarouselProps) {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [containerWidth, setContainerWidth] = useState(1200);
  const [isPaused, setIsPaused] = useState(false);
  const visualRef = useRef<HTMLDivElement>(null);
  const autoplayRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const length = items.length;
  const active = items[activeIndex];

  useEffect(() => {
    const handleResize = () => {
      if (visualRef.current) {
        setContainerWidth(visualRef.current.offsetWidth);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const clearAutoplay = useCallback(() => {
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
      autoplayRef.current = null;
    }
  }, []);

  const startAutoplay = useCallback(() => {
    clearAutoplay();
    if (!autoplay || reduceMotion || isPaused || length < 2) return;
    autoplayRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % length);
    }, autoplayInterval);
  }, [
    autoplay,
    autoplayInterval,
    clearAutoplay,
    isPaused,
    length,
    reduceMotion,
  ]);

  useEffect(() => {
    startAutoplay();
    return clearAutoplay;
  }, [startAutoplay, clearAutoplay]);

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(index);
      clearAutoplay();
      startAutoplay();
    },
    [clearAutoplay, startAutoplay]
  );

  const handleNext = useCallback(() => {
    goTo((activeIndex + 1) % length);
  }, [activeIndex, goTo, length]);

  const handlePrev = useCallback(() => {
    goTo((activeIndex - 1 + length) % length);
  }, [activeIndex, goTo, length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleNext, handlePrev]);

  const getCardStyle = useCallback(
    (index: number): CSSProperties => {
      const gap = calculateGap(containerWidth);
      const maxStickUp = gap * 0.8;
      const isActive = index === activeIndex;
      const isLeft = (activeIndex - 1 + length) % length === index;
      const isRight = (activeIndex + 1) % length === index;

      const transition = reduceMotion
        ? "opacity 0.35s ease"
        : "all 0.8s cubic-bezier(0.4, 2, 0.3, 1)";

      if (reduceMotion) {
        return {
          zIndex: isActive ? 3 : 1,
          opacity: isActive ? 1 : 0,
          pointerEvents: isActive ? "auto" : "none",
          transition,
        };
      }

      if (isActive) {
        return {
          zIndex: 3,
          opacity: 1,
          pointerEvents: "auto",
          transform: "translateX(0px) translateY(0px) scale(1)",
          transition,
        };
      }
      if (isLeft) {
        return {
          zIndex: 2,
          opacity: 0.55,
          pointerEvents: "auto",
          transform: `translateX(-${gap}px) translateY(-${maxStickUp}px) scale(0.9)`,
          transition,
        };
      }
      if (isRight) {
        return {
          zIndex: 2,
          opacity: 0.55,
          pointerEvents: "auto",
          transform: `translateX(${gap}px) translateY(-${maxStickUp}px) scale(0.9)`,
          transition,
        };
      }
      return {
        zIndex: 1,
        opacity: 0,
        pointerEvents: "none",
        transition,
      };
    },
    [activeIndex, containerWidth, length, reduceMotion]
  );

  const quoteVariants = useMemo(
    () => ({
      initial: { opacity: 0, y: 16 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -16 },
    }),
    []
  );

  return (
    <div
      className={styles.root}
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setIsPaused(false);
        }
      }}
    >
      <div className={styles.grid}>
        <div className={styles.visualWrap} ref={visualRef}>
          {items.map((item, index) => {
            const Icon = getBenefitIcon(item.icon);
            const imageSrc: StaticImageData | string | undefined =
              benefitImagesById[item.id as keyof typeof benefitImagesById] ??
              item.imageSrc;
            const hasImage = Boolean(imageSrc);
            const fitContain = item.imageFit === "contain";
            const isBlueprint = item.imageTheme === "blueprint";
            const imageClass = cn(
              fitContain ? styles.cardImageContain : styles.cardImage,
              isBlueprint && styles.cardImageBlueprint
            );

            return (
              <div
                key={item.id}
                className={styles.card}
                style={getCardStyle(index)}
                aria-hidden={index !== activeIndex}
              >
                {hasImage ? (
                  <div
                    className={cn(
                      styles.cardMedia,
                      isBlueprint && styles.cardMediaBlueprint
                    )}
                  >
                    {typeof imageSrc === "string" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imageSrc}
                        alt={item.imageAlt ?? item.title}
                        className={imageClass}
                        loading="eager"
                        decoding="async"
                      />
                    ) : (
                      <Image
                        src={imageSrc}
                        alt={item.imageAlt ?? item.title}
                        className={imageClass}
                        priority
                      />
                    )}
                  </div>
                ) : (
                  <div className={styles.placeholder}>
                    <span className={styles.placeholderIcon}>
                      <Icon className="h-7 w-7" aria-hidden />
                    </span>
                    <span className={styles.placeholderLabel}>
                      {item.tagline}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className={styles.content}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              className={styles.copy}
              variants={quoteVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.35, ease: "easeInOut" }}
            >
              <p className={styles.step}>
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(length).padStart(2, "0")}
              </p>
              <h3 className={styles.title}>{active.title}</h3>
              <p className={styles.tagline}>{active.tagline}</p>
              {reduceMotion ? (
                <p className={styles.description}>{active.description}</p>
              ) : (
                <p className={styles.description}>
                  {active.description.split(" ").map((word, i) => (
                    <motion.span
                      key={`${activeIndex}-${i}`}
                      initial={{ filter: "blur(8px)", opacity: 0, y: 4 }}
                      animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        ease: "easeInOut",
                        delay: 0.025 * i,
                      }}
                      style={{ display: "inline-block" }}
                    >
                      {word}&nbsp;
                    </motion.span>
                  ))}
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          <div className={styles.controls}>
            <div
              className={styles.dots}
              role="tablist"
              aria-label="Selecionar diferencial"
            >
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={index === activeIndex}
                  aria-label={`${item.title}`}
                  className={cn(
                    styles.dot,
                    index === activeIndex && styles.dotActive
                  )}
                  onClick={() => goTo(index)}
                />
              ))}
            </div>

            <div className={styles.arrows}>
              <button
                type="button"
                className={styles.arrowBtn}
                onClick={handlePrev}
                aria-label="Diferencial anterior"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden />
              </button>
              <button
                type="button"
                className={styles.arrowBtn}
                onClick={handleNext}
                aria-label="Próximo diferencial"
              >
                <ChevronRight className="h-6 w-6" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
