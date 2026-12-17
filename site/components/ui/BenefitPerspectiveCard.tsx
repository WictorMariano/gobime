"use client";

import { useReducedMotion } from "framer-motion";

import { cn } from "@/site/lib/cn";

export type BenefitCardItem = {
  badgeTop: string;
  badgeBottom: string;
  title: string;
  description: string;
};

type BenefitPerspectiveCardProps = {
  item: BenefitCardItem;
  className?: string;
};

export function BenefitPerspectiveCard({
  item,
  className,
}: BenefitPerspectiveCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        "perspective-[1100px] px-1 pt-4 pb-2 sm:px-2 sm:pt-5",
        className
      )}
    >
      <article
        className={cn(
          "group relative w-full rounded-2xl border-2 border-white/[0.14] shadow-[0_30px_60px_-28px_rgba(0,0,0,0.85)] transition-[transform,box-shadow] duration-500 ease-in-out [transform-style:preserve-3d]",
          !reduceMotion &&
            "hover:-translate-y-1 hover:shadow-[0_36px_70px_-24px_rgba(255,255,255,0.06)] hover:[transform:rotate3d(0.45,1,0,26deg)]"
        )}
      >
        <div
          className="benefit-card-surface pointer-events-none absolute inset-0 rounded-[inherit]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute top-7 right-5 z-[2] flex h-[4.25rem] w-[4.25rem] flex-col justify-center border border-white/25 bg-[#101a16]/90 px-2 py-2 text-center shadow-[0_14px_28px_-12px_rgba(0,0,0,0.9)] backdrop-blur-sm [transform:translate3d(0,0,72px)] sm:right-6 sm:h-[4.5rem] sm:w-[4.5rem]"
          aria-hidden
        >
          <span className="text-[0.55rem] font-semibold uppercase tracking-[0.15em] text-zinc-500">
            {item.badgeTop}
          </span>
          <span className="font-semibold tabular-nums tracking-tight text-white">
            {item.badgeBottom}
          </span>
        </div>

        <div
          className={cn(
            "relative z-[1] border-t border-white/[0.08] bg-gradient-to-b from-white/[0.07] via-white/[0.02] to-transparent px-5 pb-6 pt-14 [transform-style:preserve-3d] sm:px-7 sm:pb-7 sm:pt-16"
          )}
        >
          <h3
            className={cn(
              "text-lg font-semibold tracking-[-0.04em] text-white transition-transform duration-500 ease-in-out",
              !reduceMotion &&
                "[transform:translate3d(0,0,46px)] group-hover:[transform:translate3d(0,0,58px)]"
            )}
          >
            {item.title}
          </h3>
          <p
            className={cn(
              "mt-3 text-sm font-medium leading-relaxed text-zinc-400 transition-transform duration-500 ease-in-out",
              !reduceMotion &&
                "[transform:translate3d(0,0,28px)] group-hover:[transform:translate3d(0,0,42px)]"
            )}
          >
            {item.description}
          </p>
        </div>
      </article>
    </div>
  );
}
