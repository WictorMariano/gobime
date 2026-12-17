"use client";

import Link from "next/link";
import {
  useCallback,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { useReducedMotion } from "framer-motion";

import { cn } from "@/site/lib/cn";

const STRENGTH = 0.12;
const MAX_SHIFT = 10;

type MagneticShineButtonProps = Omit<
  ComponentProps<"a">,
  "href" | "children"
> & {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
};

export function MagneticShineButton({
  href,
  children,
  className,
  variant = "primary",
  ...props
}: MagneticShineButtonProps) {
  const reduceMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState({ x: 0, y: 0 });

  const onMouseMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (reduceMotion) return;
      const wrap = wrapRef.current;
      if (!wrap) return;
      const r = wrap.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = (e.clientX - cx) * STRENGTH;
      const dy = (e.clientY - cy) * STRENGTH;
      setShift({
        x: Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, dx)),
        y: Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, dy)),
      });
    },
    [reduceMotion]
  );

  const reset = useCallback(() => setShift({ x: 0, y: 0 }), []);

  const isInternal =
    href.startsWith("#") ||
    href.startsWith("/#") ||
    (href.startsWith("/") && !href.startsWith("//"));

  const inner = (
    <span
      className={cn(
        "relative inline-flex min-h-11 items-center justify-center overflow-hidden rounded-xl px-6 py-2.5 text-sm font-medium transition-[transform,box-shadow] duration-200",
        variant === "primary" &&
          "border border-white/15 bg-white text-black shadow-[0_0_0_1px_rgba(255,255,255,0.08)_inset]",
        variant === "ghost" &&
          "border border-white/15 bg-transparent text-zinc-100 hover:bg-white/[0.04]"
      )}
      style={{
        transform: reduceMotion
          ? undefined
          : `translate(${shift.x}px, ${shift.y}px)`,
      }}
    >
      {variant === "primary" && !reduceMotion && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/45 to-transparent [animation:shine-sweep_2.8s_ease-in-out_infinite]"
        />
      )}
      <span className="relative z-[1]">{children}</span>
    </span>
  );

  return (
    <div
      ref={wrapRef}
      className={cn("inline-block p-1", className)}
      onMouseMove={onMouseMove}
      onMouseLeave={reset}
    >
      {isInternal ? (
        <Link
          href={href}
          className="inline-flex rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/35 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          {...props}
        >
          {inner}
        </Link>
      ) : (
        <a
          href={href}
          className="inline-flex rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/35 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          {...props}
        >
          {inner}
        </a>
      )}
    </div>
  );
}
