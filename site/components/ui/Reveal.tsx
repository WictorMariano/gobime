"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

import { cn } from "@/site/lib/cn";

const motionByTag = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  li: motion.li,
} as const;

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: keyof typeof motionByTag;
};

export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: RevealProps) {
  const reduceMotion = useReducedMotion();
  const M = motionByTag[as];

  return (
    <M
      className={cn(className)}
      initial={
        reduceMotion ? false : { opacity: 0, y: 20 }
      }
      whileInView={
        reduceMotion ? undefined : { opacity: 1, y: 0 }
      }
      viewport={{ once: true, margin: "-48px 0px" }}
      transition={{
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
        delay,
      }}
    >
      {children}
    </M>
  );
}
