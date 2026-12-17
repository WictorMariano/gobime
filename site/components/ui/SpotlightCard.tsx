"use client";

import {
  useCallback,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
} from "react";
import { useReducedMotion } from "framer-motion";

import { cn } from "@/site/lib/cn";

type SpotlightCardProps = ComponentProps<"div"> & {
  /** Spotlight intensity 0–1 when hover-capable */
  intensity?: number;
};

export function SpotlightCard({
  className,
  children,
  intensity = 1,
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [active, setActive] = useState(false);

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (reduceMotion) return;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setCoords({
        x: ((e.clientX - r.left) / r.width) * 100,
        y: ((e.clientY - r.top) / r.height) * 100,
      });
    },
    [reduceMotion]
  );

  const showSpotlight = active && !reduceMotion;

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.02]",
        className
      )}
      style={
        {
          "--sx": `${coords.x}%`,
          "--sy": `${coords.y}%`,
        } as React.CSSProperties
      }
      {...props}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300",
          reduceMotion
            ? "opacity-100"
            : showSpotlight
              ? "opacity-100"
              : "opacity-0 md:group-hover:opacity-100"
        )}
        style={{
          background: reduceMotion
            ? `radial-gradient(ellipse 120% 80% at 50% 0%, rgba(255,255,255,${0.06 * intensity}), transparent 55%)`
            : `radial-gradient(520px circle at var(--sx) var(--sy), rgba(255,255,255,${0.09 * intensity}), rgba(255,255,255,0.04) 22%, transparent 52%)`,
        }}
      />
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
