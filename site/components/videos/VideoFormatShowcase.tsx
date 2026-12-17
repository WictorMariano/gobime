"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Monitor, Play, Smartphone, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAmbientMotion } from "@/site/components/studio/useAmbientMotion";
import { VideoModal } from "@/site/components/videos/VideoExamplesCarousel";
import type { VideoExample, VideoFormat } from "@/site/content/videos";
import { videosPage } from "@/site/content/videos";
import styles from "./videos-showcase.module.css";

const ease = [0.22, 1, 0.36, 1] as const;

function ShowcaseVideo({
  item,
  active,
  muted,
  previewFrame,
}: {
  item: VideoExample;
  active: boolean;
  muted: boolean;
  previewFrame?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    el.muted = muted;
    if (active) {
      const play = el.play();
      if (play) play.catch(() => undefined);
      return;
    }
    el.pause();
  }, [active, muted, item.src]);

  return (
    <video
      ref={video}
      className={styles.video}
      src={item.src}
      muted={muted}
      loop
      playsInline
      preload={active || previewFrame ? "auto" : "metadata"}
      aria-label={`${item.title} para ${item.client}`}
      onLoadedMetadata={(event) => {
        if (!previewFrame || active) return;
        const el = event.currentTarget;
        if (el.duration > 1) el.currentTime = 0.8;
      }}
    />
  );
}

function GlassArrow({
  direction,
  onClick,
}: {
  direction: "prev" | "next";
  onClick: () => void;
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      className={styles.arrow}
      onClick={onClick}
      aria-label={direction === "prev" ? "Vídeo anterior" : "Próximo vídeo"}
    >
      <span>
        <i className={styles.arrowTint} aria-hidden="true" />
        <i className={styles.arrowSpec} aria-hidden="true" />
        <Icon size={18} aria-hidden="true" />
      </span>
    </button>
  );
}

export function VideoFormatShowcase({
  items,
  format,
  chip,
  title,
  accent,
  text,
}: {
  items: VideoExample[];
  format: VideoFormat;
  chip?: string;
  title: string;
  accent?: string;
  text: string;
}) {
  const { ref, running } = useAmbientMotion();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [modal, setModal] = useState<{ item: VideoExample; sound: boolean } | null>(null);
  const item = items[index];
  const prev = items[(index - 1 + items.length) % items.length];
  const next = items[(index + 1) % items.length];

  if (!item) return null;

  const go = (step: number) => {
    setDirection(step);
    setIndex((current) => (current + step + items.length) % items.length);
  };

  const open = (sound: boolean) => setModal({ item, sound });
  const Icon = format === "vertical" ? Smartphone : Monitor;
  const previewing = running && !modal;

  return (
    <article ref={ref} className={styles.card} data-format={format}>
      <header className={styles.cardHead}>
        {chip ? (
          <p className={styles.cardChip}>
            <Icon size={14} strokeWidth={1.8} aria-hidden="true" />
            {chip}
          </p>
        ) : null}
        <h3 className={styles.cardTitle}>
          {title}
          {accent ? <em> {accent}</em> : null}
        </h3>
        <p className={styles.cardText}>{text}</p>
      </header>

      <div className={styles.stage}>
        <GlassArrow direction="prev" onClick={() => go(-1)} />

        <div className={styles.deck}>
          <AnimatePresence initial={false}>
            {prev && prev.id !== item.id ? (
              <motion.button
                key={`prev-${prev.id}`}
                type="button"
                className={`${styles.peek} ${styles.peekPrev}`}
                onClick={() => go(-1)}
                aria-label={`Ver ${prev.client}`}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 0.34 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease }}
              >
                <ShowcaseVideo item={prev} active={false} muted previewFrame />
              </motion.button>
            ) : null}
            {next && next.id !== item.id ? (
              <motion.button
                key={`next-${next.id}`}
                type="button"
                className={`${styles.peek} ${styles.peekNext}`}
                onClick={() => go(1)}
                aria-label={`Ver ${next.client}`}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 0.34 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease }}
              >
                <ShowcaseVideo item={next} active={false} muted previewFrame />
              </motion.button>
            ) : null}
          </AnimatePresence>

          <div className={styles.main} data-slot="main">
            <AnimatePresence custom={direction} initial={false} mode="popLayout">
              <motion.button
                key={item.id}
                type="button"
                className={styles.mainScreen}
                onClick={() => open(true)}
                aria-label={`Abrir ${item.title} de ${item.client}`}
                custom={direction}
                initial={reduced ? false : { x: direction > 0 ? "18%" : "-18%", opacity: 0, scale: 0.94 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                exit={{ x: direction > 0 ? "-18%" : "18%", opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.48, ease }}
              >
                <ShowcaseVideo item={item} active={previewing} muted />
                <span className={styles.play}>
                  <span>
                    <Play size={22} fill="currentColor" aria-hidden="true" />
                  </span>
                </span>
              </motion.button>
            </AnimatePresence>
          </div>
        </div>

        <GlassArrow direction="next" onClick={() => go(1)} />
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={() => open(false)}>
          <Play size={15} fill="currentColor" aria-hidden="true" />
          {videosPage.watchVideo}
        </button>
        <button type="button" className={styles.secondary} onClick={() => open(true)}>
          <Volume2 size={15} aria-hidden="true" />
          {videosPage.watchSound}
        </button>
      </div>

      <VideoModal item={modal?.item ?? null} sound={modal?.sound ?? true} onClose={() => setModal(null)} />
    </article>
  );
}
