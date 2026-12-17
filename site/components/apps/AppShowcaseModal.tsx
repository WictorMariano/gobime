"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "@/site/components/apps/app-showcase-modal.module.css";
import { cn } from "@/site/lib/cn";

export type ShowcaseCase = {
  id: string;
  name: string;
  category: string;
  summary: string;
  image: string;
  status?: string;
  href?: string;
  primaryLabel?: string;
  extraLinks?: { label: string; href: string }[];
  videoHref?: string;
  cropTop?: boolean;
};

type AppShowcaseModalProps = {
  apps: readonly ShowcaseCase[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  tone: "light" | "dark";
};

export function AppShowcaseModal({
  apps,
  index,
  onIndexChange,
  onClose,
  tone,
}: AppShowcaseModalProps) {
  const open = index !== null;
  const [shownIndex, setShownIndex] = useState(index ?? 0);
  const total = apps.length;
  const displayIndex = index ?? shownIndex;

  useEffect(() => {
    if (index !== null) setShownIndex(index);
  }, [index]);

  const app = apps[displayIndex];
  const upcoming = app.status === "Em breve" || !app.href;
  const primaryLabel = app.primaryLabel ?? "Ver o projeto";
  const extraLinks = app.extraLinks ?? [];
  const go = (step: number) => onIndexChange((displayIndex + step + total) % total);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") onIndexChange((displayIndex - 1 + total) % total);
      if (e.key === "ArrowRight") onIndexChange((displayIndex + 1) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, displayIndex, total, onIndexChange]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} data-tone={tone} />
        <Dialog.Popup className={styles.popup} data-tone={tone}>
          <Dialog.Close className={styles.closeIcon} aria-label="Fechar">
            <X size={18} aria-hidden="true" />
          </Dialog.Close>

          <div className={styles.body} key={app.id}>
            <figure className={cn(styles.media, app.cropTop && styles.mediaTop)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={app.image} alt={`Tela do ${app.name}`} draggable={false} />
            </figure>
            {app.videoHref ? (
              <a
                className={styles.video}
                href={app.videoHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className={styles.videoPlay} aria-hidden="true">▶</span>
                <span>Ver como ficou o projeto</span>
              </a>
            ) : null}

            <div className={styles.copy}>
              <div className={styles.tags}>
                <span className={styles.category}>{app.category}</span>
                <span className={cn(styles.status, upcoming && styles.statusSoon)}>
                  {app.status}
                </span>
              </div>
              <Dialog.Title className={styles.title}>{app.name}</Dialog.Title>
              <Dialog.Description className={styles.summary}>
                {app.summary}
              </Dialog.Description>
              <p className={styles.counter} aria-live="polite">
                {String(displayIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </p>
            </div>
          </div>

          <div className={styles.footer}>
            <div className={styles.nav}>
              <button
                type="button"
                className={styles.navBtn}
                onClick={() => go(-1)}
                aria-label="Projeto anterior"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.navBtn}
                onClick={() => go(1)}
                aria-label="Próximo projeto"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.actions}>
              {extraLinks.map((link) => (
                <a
                  key={link.href + link.label}
                  className={styles.secondary}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
              <Dialog.Close className={styles.secondary}>Fechar</Dialog.Close>
              {upcoming ? (
                <button type="button" className={styles.primary} disabled>
                  Em breve
                </button>
              ) : (
                <a
                  className={styles.primary}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {primaryLabel} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
