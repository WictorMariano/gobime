"use client";

import { useMemo, useState, type CSSProperties, type PointerEvent } from "react";
import {
  Blocks,
  BrainCircuit,
  Building2,
  Globe2,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { cn } from "@/lib/cn";

type InteractivePriceCardProps = {
  name: string;
  structure: string;
  price: string;
  featured?: boolean;
  priceClassName?: string;
  footerLabel?: string;
};

const MAX_ROTATION = 14;

function renderServiceIcon(name: string) {
  const label = name.toLowerCase();

  if (label.includes("loja")) return <ShoppingBag className="h-4 w-4" />;
  if (label.includes("web app")) return <Blocks className="h-4 w-4" />;
  if (label.includes("sistema") || label.includes("software")) {
    return <BrainCircuit className="h-4 w-4" />;
  }
  if (label.includes("institucional")) return <Building2 className="h-4 w-4" />;
  if (label.includes("landing") || label.includes("onepage") || label.includes("lp")) {
    return <Globe2 className="h-4 w-4" />;
  }

  return <Sparkles className="h-4 w-4" />;
}

export function InteractivePriceCard({
  name,
  structure,
  price,
  featured,
  priceClassName,
  footerLabel = "Parceiros",
}: InteractivePriceCardProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [pointer, setPointer] = useState({ x: 50, y: 50 });
  const [isActive, setIsActive] = useState(false);

  const cardStyle = useMemo(
    () =>
      ({
        transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(${isActive ? "-6px" : "0px"})`,
        transition: isActive
          ? "transform 120ms ease-out"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      }) satisfies CSSProperties,
    [isActive, tilt.x, tilt.y]
  );

  const laminationStyle = useMemo(
    () =>
      ({
        backgroundPosition: `${pointer.x}% ${pointer.y}%`,
      }) satisfies CSSProperties,
    [pointer.x, pointer.y]
  );

  const glowStyle = useMemo(
    () =>
      ({
        background: `radial-gradient(circle at ${pointer.x}% ${pointer.y}%, rgba(61,255,168,0.25), transparent 45%)`,
      }) satisfies CSSProperties,
    [pointer.x, pointer.y]
  );

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    const rotateY = ((px - 50) / 50) * MAX_ROTATION;
    const rotateX = ((50 - py) / 50) * MAX_ROTATION;

    setPointer({ x: px, y: py });
    setTilt({ x: rotateX, y: rotateY });
  }

  function onPointerLeave() {
    setIsActive(false);
    setPointer({ x: 50, y: 50 });
    setTilt({ x: 0, y: 0 });
  }

  return (
    <div className="group [perspective:1400px]">
      <article
        className={cn(
          "relative flex h-full min-h-[290px] flex-col overflow-hidden rounded-2xl border bg-[#06090f] p-5 shadow-[0_22px_50px_-22px_rgba(0,0,0,0.95)] will-change-transform sm:min-h-[310px]",
          featured
            ? "border-[var(--gobime-neon)]/45"
            : "border-white/15 hover:border-white/25"
        )}
        style={cardStyle}
        onPointerMove={onPointerMove}
        onPointerEnter={() => setIsActive(true)}
        onPointerLeave={onPointerLeave}
      >
        <div className="pointer-events-none absolute inset-0 opacity-70 mix-blend-color-dodge">
          <div
            className="h-full w-full bg-[linear-gradient(130deg,rgba(147,51,234,0.1),rgba(6,182,212,0.18),rgba(61,255,168,0.2),rgba(250,204,21,0.1),rgba(147,51,234,0.08))] bg-[length:230%_230%] transition-[background-position] duration-200"
            style={laminationStyle}
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_0.8px,transparent_0.8px)] [background-size:3px_3px] opacity-[0.08]" />
        <div className="pointer-events-none absolute inset-0 transition-opacity duration-200" style={glowStyle} />
        <div className="pointer-events-none absolute inset-y-0 -left-[120%] w-1/2 skew-x-[-22deg] bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-all duration-700 group-hover:left-[140%] group-hover:opacity-100" />

        <div className="relative z-[1] flex items-start justify-between gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-white/95">
            {name}
          </h3>
          <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 px-2 text-xs font-semibold text-[var(--gobime-neon)] shadow-[0_0_14px_rgba(61,255,168,0.35)]">
            {renderServiceIcon(name)}
          </span>
        </div>

        {featured ? (
          <span className="relative z-[1] mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--gobime-neon)]">
            <Sparkles className="h-3 w-3" />
            Destaque
          </span>
        ) : null}

        <div className="relative z-[1] mt-4 flex-1 rounded-xl border border-white/10 bg-black/45 p-3.5 backdrop-blur-sm">
          <p className="text-sm leading-relaxed text-zinc-300">{structure}</p>
        </div>

        <div className="relative z-[1] mt-4 flex items-end justify-between gap-4 border-t border-white/10 pt-4">
          <p
            className={cn(
              "text-2xl font-extrabold tracking-[-0.04em] text-[var(--gobime-neon)] sm:text-[1.85rem]",
              priceClassName
            )}
          >
            {price}
          </p>
          <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            {footerLabel}
          </p>
        </div>
      </article>
    </div>
  );
}
