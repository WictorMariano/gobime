"use client";

import { useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useSyncExternalStore } from "react";

import { cn } from "@/site/lib/cn";

import type { ServiceCardIcon } from "@/site/components/ui/serviceCardIcons";

export type ServiceItem = {
  title: string;
  description: string;
  includes?: string;
  cta: string;
  coverImageSrc?: string;
  icon?: ServiceCardIcon;
};

type ServiceShrinkCardProps = {
  item: ServiceItem;
  className?: string;
};

function subscribeHoverCapability(cb: () => void) {
  const mq = window.matchMedia("(hover: hover)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getHoverCapabilitySnapshot() {
  return window.matchMedia("(hover: hover)").matches;
}

function getHoverCapabilityServerSnapshot() {
  return false;
}

function usePrefersHover() {
  return useSyncExternalStore(
    subscribeHoverCapability,
    getHoverCapabilitySnapshot,
    getHoverCapabilityServerSnapshot
  );
}

function subscribeClientMounted() {
  return () => {};
}

function getClientMountedSnapshot() {
  return true;
}

function getClientMountedServerSnapshot() {
  return false;
}

function useClientMounted() {
  return useSyncExternalStore(
    subscribeClientMounted,
    getClientMountedSnapshot,
    getClientMountedServerSnapshot
  );
}

const SERVICE_COVER_SIZES = "(max-width: 768px) 100vw, 33vw";

function ServiceCardCoverBackground({ src }: { src: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
      <Image
        src={src}
        alt=""
        fill
        className="object-cover"
        sizes={SERVICE_COVER_SIZES}
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/55 to-black/70"
        aria-hidden
      />
    </div>
  );
}

function ServiceCardStatic({ item, className }: ServiceShrinkCardProps) {
  const cover = item.coverImageSrc;

  if (cover) {
    return (
      <div
        className={cn(
          "relative min-h-[380px] overflow-hidden rounded-2xl border border-white/[0.1] sm:min-h-[400px]",
          className
        )}
      >
        <ServiceCardCoverBackground src={cover} />
        <div className="relative z-10 flex min-h-[380px] flex-col p-6 sm:min-h-[400px] sm:p-7">
          <h3 className="text-lg font-semibold tracking-[-0.03em] text-white">
            {item.title}
          </h3>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">
            {item.description}
          </p>
          <p className="mt-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
            O que inclui
          </p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            {item.includes}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex min-h-[380px] flex-col rounded-2xl border border-white/[0.1] bg-white/[0.03] p-6 sm:min-h-[400px] sm:p-7",
        className
      )}
    >
      <h3 className="text-lg font-semibold tracking-[-0.03em] text-white">
        {item.title}
      </h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">
        {item.description}
      </p>
      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
        O que inclui
      </p>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.includes}</p>
    </div>
  );
}

export function ServiceShrinkCard({
  item,
  className,
}: ServiceShrinkCardProps) {
  const reduceMotion = useReducedMotion();
  const prefersHover = usePrefersHover();
  const mounted = useClientMounted();

  if (!mounted || reduceMotion || !prefersHover) {
    return <ServiceCardStatic item={item} className={className} />;
  }

  return (
    <>
      <div className={cn("md:hidden", className)}>
        <ServiceCardStatic item={item} />
      </div>

      <div
        className={cn(
          "group relative hidden aspect-[3/5] min-h-[420px] w-full overflow-hidden rounded-2xl border border-white/[0.12] shadow-[0_15px_60px_rgba(0,0,0,0.5)] outline-none focus-visible:ring-2 focus-visible:ring-white/30 md:block",
          item.coverImageSrc ? "bg-[#101a16]" : "bg-black",
          className
        )}
        tabIndex={0}
      >
        {item.coverImageSrc ? (
          <ServiceCardCoverBackground src={item.coverImageSrc} />
        ) : null}
        <div className="absolute inset-0 z-[1] flex flex-col overflow-hidden p-5 pt-6 md:p-6 md:pt-7">
          <span className="sr-only">{item.title}</span>
          <p className="bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-[13px] leading-snug text-transparent md:text-sm md:leading-relaxed">
            {item.description}
          </p>
          <p className="mt-3 text-[10px] font-medium uppercase tracking-wider text-zinc-500 md:mt-4 md:text-xs">
            O que inclui
          </p>
          <p className="mt-1.5 bg-gradient-to-b from-zinc-300 to-zinc-600 bg-clip-text text-[13px] leading-snug text-transparent md:mt-2 md:text-sm md:leading-relaxed">
            {item.includes}
          </p>
        </div>

        <div
          className={cn(
            "absolute bottom-0 left-0 z-10 flex w-full items-center justify-center overflow-hidden rounded-t-2xl bg-white px-3 text-center text-black",
            item.coverImageSrc
              ? "h-[60px] border-t border-black/10 shadow-[0_-4px_24px_rgba(0,0,0,0.35),0_2px_8px_rgba(0,0,0,0.12)] transition-shadow duration-300 ease-in-out group-hover:shadow-[0_-8px_32px_rgba(0,0,0,0.45),0_2px_10px_rgba(0,0,0,0.16)]"
              : "h-full max-h-full shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-[height] duration-500 ease-in-out group-hover:h-[60px] group-focus-within:h-[60px]"
          )}
          aria-hidden
        >
          <h3
            className={cn(
              "font-bold leading-[1.1]",
              item.coverImageSrc
                ? "text-xl md:text-2xl"
                : "text-3xl transition-[font-size] duration-500 ease-in-out group-hover:text-xl group-focus-within:text-xl md:text-4xl"
            )}
          >
            {item.title}
          </h3>
        </div>
      </div>
    </>
  );
}
