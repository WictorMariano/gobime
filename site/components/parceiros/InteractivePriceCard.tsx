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

import { BalancedText } from "@/site/components/studio/BalancedHeading";
import { cn } from "@/site/lib/cn";

type InteractivePriceCardProps = {
  name: string;
  structure: string;
  price: string;
  featured?: boolean;
  priceClassName?: string;
  footerLabel?: string;
};

const MAX_ROTATION = 4;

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

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    const rotateY = ((px - 50) / 50) * MAX_ROTATION;
    const rotateX = ((50 - py) / 50) * MAX_ROTATION;

    setTilt({ x: rotateX, y: rotateY });
  }

  function onPointerLeave() {
    setIsActive(false);
    setTilt({ x: 0, y: 0 });
  }

  return (
    <div className="group [perspective:1400px]">
      <article
        className={cn(
          "relative flex h-full min-h-[290px] flex-col overflow-hidden rounded-2xl border bg-[var(--gobime-surface)] p-5 shadow-[0_16px_48px_rgba(13,20,17,0.18)] will-change-transform sm:min-h-[310px]",
          featured
            ? "border-[var(--gobime-brand)]"
            : "border-[var(--gobime-border)] hover:border-[var(--gobime-action)]/40"
        )}
        style={cardStyle}
        onPointerMove={onPointerMove}
        onPointerEnter={() => setIsActive(true)}
        onPointerLeave={onPointerLeave}
      >
        <div className="relative z-[1] flex items-start justify-between gap-3">
          <h3 className="r-price-name text-sm font-semibold text-[var(--gobime-ink)]">
            <BalancedText text={name} />
          </h3>
          <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-[var(--gobime-border)] bg-[var(--gobime-surface-soft)] px-2 text-xs font-semibold text-[var(--gobime-action)]">
            {renderServiceIcon(name)}
          </span>
        </div>

        {featured ? (
          <span className="relative z-[1] mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--gobime-action)]/20 bg-[var(--gobime-surface-soft)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--gobime-action)]">
            <Sparkles className="h-3 w-3" />
            Destaque
          </span>
        ) : null}

        <div className="relative z-[1] mt-4 flex-1 rounded-xl border border-[var(--gobime-border)] bg-[var(--public-panel-soft)] p-3.5">
          <p className="text-sm leading-relaxed text-[var(--gobime-muted)]">{structure}</p>
        </div>

        <div className="relative z-[1] mt-4 flex items-end justify-between gap-4 border-t border-[var(--gobime-border)] pt-4">
          <p
            className={cn(
              "text-2xl font-extrabold tracking-[-0.04em] text-[var(--gobime-action)] sm:text-[1.85rem]",
              priceClassName
            )}
          >
            {price}
          </p>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--gobime-muted)]">
            {footerLabel}
          </p>
        </div>
      </article>
    </div>
  );
}
