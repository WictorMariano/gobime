"use client";

import Image from "next/image";
import {
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { useReducedMotion } from "framer-motion";

import { cn } from "@/site/lib/cn";

import styles from "./funnel-spotlight-image.module.css";

const SPOTLIGHT_SIZE = "clamp(88px, 16vw, 172px)";
const RIPPLE_SIZE = "clamp(88px, 16vw, 172px)";

type FunnelSpotlightImageProps = {
  className?: string;
};

function spotlightMask(x: number, y: number): CSSProperties {
  const gradient = `radial-gradient(circle ${SPOTLIGHT_SIZE} at ${x}% ${y}%, transparent 0%, transparent 62%, black 72%)`;
  return {
    maskImage: gradient,
    WebkitMaskImage: gradient,
  };
}

export function FunnelSpotlightImage({ className }: FunnelSpotlightImageProps) {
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

  const showHole = active && !reduceMotion;

  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-[13px] bg-black ring-1 ring-inset ring-white/10",
        className
      )}
      onPointerMove={onPointerMove}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
    >
      <Image
        src="/funil-vendas.png"
        alt="Funil de vendas: do primeiro contato à conversão, com etapas claras."
        width={518}
        height={1024}
        className="relative z-0 mx-auto w-full rounded-[11px]"
        sizes="(max-width: 768px) 100vw, 576px"
      />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] rounded-[11px] bg-black/28"
        style={showHole ? spotlightMask(coords.x, coords.y) : undefined}
      />

      {showHole && (
        <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden rounded-[11px]">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={styles.ripple}
              style={{
                left: `${coords.x}%`,
                top: `${coords.y}%`,
                width: RIPPLE_SIZE,
                height: RIPPLE_SIZE,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
