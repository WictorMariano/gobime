"use client";

import type { ComponentPropsWithoutRef, CSSProperties } from "react";
import {
  Filter,
  LayoutTemplate,
  Map,
  Megaphone,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAmbientMotion } from "@/site/components/studio/useAmbientMotion";

import { cn } from "@/site/lib/cn";

import styles from "./strategy-radar.module.css";

export type StrategyNodeIcon =
  | "target"
  | "route"
  | "funnel"
  | "megaphone"
  | "layout"
  | "trending";

const ICON_MAP: Record<StrategyNodeIcon, LucideIcon> = {
  target: Target,
  route: Map,
  funnel: Filter,
  megaphone: Megaphone,
  layout: LayoutTemplate,
  trending: TrendingUp,
};

const RING_COUNT = 8;
const RING_STEP_REM = 5;

type CircleProps = ComponentPropsWithoutRef<typeof motion.div> & {
  idx?: number;
};

export function Circle({ className, children, idx = 0, style, ...rest }: CircleProps) {
  return (
    <motion.div
      {...rest}
      style={style}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: idx * 0.1, duration: 0.2 }}
      className={cn(
        "pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full border border-neutral-500/30",
        className
      )}
    >
      {children}
    </motion.div>
  );
}

type RadarProps = {
  className?: string;
};

export function Radar({ className }: RadarProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className={cn(
        "relative flex h-20 w-20 items-center justify-center rounded-full",
        className
      )}
      aria-hidden
    >
      <div
        style={{ transformOrigin: "left center" }}
        className={cn(
          "absolute bottom-0 left-1/2 z-40 flex h-[5px] w-[min(400px,88vw)] items-center overflow-hidden bg-transparent",
          styles.sweep
        )}
      >
        <div className="relative z-40 h-px w-full bg-gradient-to-r from-[var(--gobime-neon)] via-[var(--gobime-neon)]/50 to-transparent" />
      </div>

      {Array.from({ length: RING_COUNT }).map((_, idx) => (
        <Circle
          key={`ring-${idx}`}
          idx={idx}
          style={{
            height: `${(idx + 1) * RING_STEP_REM}rem`,
            width: `${(idx + 1) * RING_STEP_REM}rem`,
            border: `1px solid rgba(96, 248, 64, ${Math.max(0.12, 1 - (idx + 1) * 0.1)})`,
          }}
        />
      ))}
    </motion.div>
  );
}

type IconContainerProps = {
  icon: StrategyNodeIcon;
  text: string;
  delay?: number;
  className?: string;
};

export function IconContainer({ icon, text, delay = 0, className }: IconContainerProps) {
  const Icon = ICON_MAP[icon];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2, delay }}
      className={cn(
        "relative z-50 flex w-[5.25rem] flex-col items-center justify-center space-y-2 sm:w-[5.75rem]",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800/90 shadow-inner">
        <Icon className="h-6 w-6 text-[var(--gobime-neon)]" strokeWidth={1.75} />
      </div>
      <div className="hidden rounded-md px-2 py-1 md:block">
        <p className="max-w-[6.5rem] text-center text-xs font-bold text-slate-400">
          {text}
        </p>
      </div>
      <p className="max-w-[5.5rem] text-center text-[0.65rem] font-semibold text-slate-500 md:hidden">
        {text}
      </p>
    </motion.div>
  );
}

export type StrategyRadarNode = {
  text: string;
  icon: StrategyNodeIcon;
  angle: number;
  radius: number;
};

type StrategyRadarMapProps = {
  nodes: readonly StrategyRadarNode[];
  className?: string;
};

function semiArcPosition(angleDeg: number, radiusPercent: number): CSSProperties {
  const rad = (angleDeg * Math.PI) / 180;
  const left = 50 + radiusPercent * Math.cos(rad);
  const top = 100 + radiusPercent * Math.sin(rad);

  return {
    left: `${left}%`,
    top: `${top}%`,
    transform: "translate(-50%, -50%)",
  };
}

export function StrategyRadarMap({ nodes, className }: StrategyRadarMapProps) {
  const { ref, running } = useAmbientMotion();
  return (
    <div
      ref={ref}
      data-radar-running={running}
      className={cn(
        "relative mx-auto w-full max-w-3xl overflow-hidden",
        "h-[min(20rem,56vw)] sm:h-[22rem] md:h-[24rem]",
        className
      )}
    >
      <motion.div className="absolute bottom-0 left-1/2 -translate-x-1/2">
        <Radar />
      </motion.div>

      <div className="pointer-events-none absolute inset-x-3 bottom-0 top-2 sm:inset-x-6 md:inset-x-8">
        {nodes.map((node, i) => (
          <motion.div
            key={node.text}
            className="pointer-events-auto absolute"
            style={semiArcPosition(node.angle, node.radius)}
          >
            <IconContainer icon={node.icon} text={node.text} delay={0.1 + i * 0.08} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
