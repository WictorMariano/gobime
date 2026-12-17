"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "@/site/components/apps/app-folder.module.css";
import { cn } from "@/site/lib/cn";

const W = 340;
const H = 272;
const HEADROOM = 54;
const FRONT_TOP = 74;
const FRONT_H = H - FRONT_TOP;
const OPEN_DELAY_MS = 450;

const BACK_PATH =
  "M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z";
const FRONT_PATH =
  "M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 " +
  (FRONT_H - 22) +
  "A22 22 0 0 1 318 " +
  FRONT_H +
  "L22 " +
  FRONT_H +
  "A22 22 0 0 1 0 " +
  (FRONT_H - 22) +
  "Z";

export type AppFolderCardProps = {
  name: string;
  description: string;
  image: string;
  status: string;
  onOpen: () => void;
  /** Becoming true folds the folder back down, e.g. once its popup closes. */
  forceClosed?: boolean;
  tone?: "light" | "dark";
  width?: number;
  appear?: boolean;
  appearDelay?: number;
  className?: string;
  crop?: "top" | "center";
};

export function AppFolderCard({
  name,
  description,
  image,
  status,
  onOpen,
  forceClosed = false,
  tone = "dark",
  width = 300,
  appear = true,
  appearDelay = 0,
  className,
  crop = "center",
}: AppFolderCardProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef(0);
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(!appear);
  const upcoming = status === "Em breve";
  const k = width / W;

  useEffect(() => {
    if (!appear) return;
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setEntered(true);
      return;
    }
    let t = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        t = window.setTimeout(() => setEntered(true), appearDelay);
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [appear, appearDelay]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let raf = 0;
    let px = 0;
    let py = 0;
    const write = () => {
      raf = 0;
      el.style.setProperty("--af-px", px.toFixed(3));
      el.style.setProperty("--af-py", py.toFixed(3));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 2 - 1;
      py = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(write);
    };
    const leave = () => {
      px = 0;
      py = 0;
      if (!raf) raf = requestAnimationFrame(write);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (forceClosed && !openTimer.current) setOpen(false);
  }, [forceClosed]);

  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  const openFolder = useCallback(() => {
    if (openTimer.current) return;
    setOpen(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      onOpen();
      return;
    }
    openTimer.current = window.setTimeout(() => {
      openTimer.current = 0;
      onOpen();
    }, OPEN_DELAY_MS);
  }, [onOpen]);

  return (
    <div
      ref={rootRef}
      className={cn(styles.root, className)}
      data-tone={tone}
      data-crop={crop}
      data-open={open || undefined}
      data-entered={entered || undefined}
      style={{ width, height: (H + HEADROOM) * k }}
    >
      <div
        className={styles.stage}
        style={{ transform: `translateY(${HEADROOM * k}px) scale(${k})` }}
      >
        <div className={styles.tilt}>
          <div className={styles.shadow} aria-hidden="true" />

          <div
            className={styles.back}
            style={{ clipPath: `path('${BACK_PATH}')` }}
            aria-hidden="true"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.art} src={image} alt="" draggable={false} />
            <div className={styles.backSheen} />
          </div>
          <svg
            className={cn(styles.rim, styles.backRim)}
            viewBox={`0 0 ${W} ${H}`}
            aria-hidden="true"
          >
            <path d={BACK_PATH} />
          </svg>

          <div className={styles.files} aria-hidden="true">
            <button
              type="button"
              tabIndex={-1}
              className={styles.sheet}
              onClick={openFolder}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={styles.sheetArt} src={image} alt="" draggable={false} />
              <span className={styles.sheetOverlay} />
              <span className={styles.sheetHead}>
                <span className={styles.sheetName}>{name}</span>
                <span className={cn(styles.sheetMeta, upcoming && styles.sheetMetaSoon)}>
                  {status}
                </span>
              </span>
              <p className={styles.sheetDesc}>{description}</p>
            </button>
          </div>

          <div
            className={styles.front}
            style={{ clipPath: `path('${FRONT_PATH}')` }}
          >
            <div className={styles.tint} aria-hidden="true" />
            <div className={styles.spec} aria-hidden="true" />
            <svg
              className={cn(styles.rim, styles.frontRim)}
              viewBox={`0 0 ${W} ${FRONT_H}`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`af-rim-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
                  <stop offset="0.35" stopColor="#fff" stopOpacity="0.35" />
                  <stop offset="1" stopColor="#60f840" stopOpacity="0.35" />
                </linearGradient>
              </defs>
              <path d={FRONT_PATH} stroke={`url(#af-rim-${uid})`} />
            </svg>
            <button
              type="button"
              className={styles.hit}
              aria-haspopup="dialog"
              aria-label={`Abrir ${name}: ${description}`}
              onClick={openFolder}
            />
            <div className={styles.label}>
              <span className={styles.title}>{name}</span>
              <span className={styles.meta}>{status}</span>
            </div>
          </div>

          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className={cn(styles.cta, upcoming && styles.ctaSoon)}
            onClick={openFolder}
          >
            {upcoming ? "Em breve" : "Abrir"}
          </button>
        </div>
      </div>
    </div>
  );
}
