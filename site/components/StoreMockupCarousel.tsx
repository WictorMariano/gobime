"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { storeMockups } from "@/site/content/store-mockups";

const AUTOPLAY_MS = 6000;

export function StoreMockupCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "center", duration: 28 });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi || paused || storeMockups.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => emblaApi.scrollNext(), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [emblaApi, paused]);

  return (
    <div
      className="r-store-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Mockups de lojas virtuais"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
      }}
    >
      <div className="r-store-viewport" ref={emblaRef}>
        <div className="r-store-track">
          {storeMockups.map((item) => (
            <div className="r-store-slide" key={item.id} role="group" aria-roledescription="slide">
              <figure>
                <Image src={item.src} alt={item.alt} width={1448} height={1086} unoptimized />
              </figure>
            </div>
          ))}
        </div>
      </div>

      <div className="r-store-toolbar">
        <div className="r-slide-navigation">
          <button type="button" aria-label="Mockup anterior" onClick={() => emblaApi?.scrollPrev()}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <div className="r-slide-dots" role="tablist" aria-label="Escolher mockup">
            {storeMockups.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-pressed={selected === index}
                aria-label={`Mostrar mockup ${index + 1}`}
                onClick={() => emblaApi?.scrollTo(index)}
              >
                <i />
              </button>
            ))}
          </div>
          <button type="button" aria-label="Próximo mockup" onClick={() => emblaApi?.scrollNext()}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
