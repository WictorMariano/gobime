"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAmbientMotion } from "@/site/components/studio/useAmbientMotion";
import type { VideoExample, VideoFormat } from "@/site/content/videos";

function VideoFrame({
  item,
  format,
  active,
}: {
  item: VideoExample;
  format: VideoFormat;
  active: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el) return;

    const sync = (shouldPlay: boolean) => {
      if (shouldPlay) {
        const play = el.play();
        if (play) play.catch(() => undefined);
        return;
      }
      el.pause();
    };

    const observer = new IntersectionObserver(
      ([entry]) => sync(active && entry.isIntersecting),
      { threshold: 0.35 }
    );
    observer.observe(el);
    sync(false);

    return () => {
      observer.disconnect();
      el.pause();
    };
  }, [active, item.src]);

  return (
    <video
      ref={video}
      className="r-video-frame"
      src={item.src}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={`${item.title} para ${item.client}`}
      data-format={format}
    />
  );
}

export function VideoModal({
  item,
  onClose,
  sound = true,
}: {
  item: VideoExample | null;
  onClose: () => void;
  sound?: boolean;
}) {
  useEffect(() => {
    if (!item) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div className="r-video-modal" role="dialog" aria-modal="true" aria-labelledby="video-modal-title">
      <button type="button" className="r-video-modal-backdrop" aria-label="Fechar vídeo" onClick={onClose} />
      <div className="r-video-modal-panel" data-format={item.format}>
        <button type="button" className="r-video-modal-close" onClick={onClose} aria-label="Fechar">
          <X size={18} aria-hidden="true" />
        </button>
        <video src={item.src} controls autoPlay muted={!sound} playsInline preload="metadata" />
        <div className="r-video-modal-copy">
          <p id="video-modal-title">{item.client}</p>
          <span>{item.title}</span>
        </div>
      </div>
    </div>
  );
}

function VideoCard({
  item,
  format,
  active,
  onOpen,
}: {
  item: VideoExample;
  format: VideoFormat;
  active: boolean;
  onOpen: (item: VideoExample) => void;
}) {
  return (
    <button
      type="button"
      className="r-video-card"
      data-format={format}
      onClick={() => onOpen(item)}
      aria-label={`Abrir ${item.title} de ${item.client}`}
    >
      <VideoFrame item={item} format={format} active={active} />
      <span className="r-video-card-caption">
        <strong>{item.client}</strong>
        <em>{item.title}</em>
      </span>
    </button>
  );
}

export function VideoExamplesGallery({
  items,
  format,
}: {
  items: VideoExample[];
  format: VideoFormat;
}) {
  const { ref, running } = useAmbientMotion();
  const [open, setOpen] = useState<VideoExample | null>(null);

  return (
    <div ref={ref} className="r-video-gallery" data-format={format}>
      {items.map((item) => (
        <VideoCard
          key={item.id}
          item={item}
          format={format}
          active={running && !open}
          onOpen={setOpen}
        />
      ))}
      <VideoModal item={open} onClose={() => setOpen(null)} />
    </div>
  );
}
