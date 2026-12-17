"use client";

import type { ReactNode } from "react";

import { ServiceCardIconSvg, type ServiceCardIcon } from "@/site/components/ui/serviceCardIcons";
import { cn } from "@/site/lib/cn";

const LEFT: ServiceCardIcon[] = ["code", "chart", "video"];
const RIGHT: ServiceCardIcon[] = ["layout", "system", "mobile"];

const FLOAT_DELAYS = ["0s", "0.45s", "0.9s"] as const;

function IconStack({
  icons,
  className,
}: {
  icons: ServiceCardIcon[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "hidden shrink-0 flex-col items-center justify-center gap-8 text-white/35 sm:flex md:gap-10",
        className
      )}
      aria-hidden
    >
      {icons.map((icon, i) => (
        <div
          key={icon}
          className="hero-float-icon drop-shadow-[0_1px_10px_rgba(0,0,0,0.4)]"
          style={{ animationDelay: FLOAT_DELAYS[i] ?? "0s" }}
        >
          <ServiceCardIconSvg
            name={icon}
            className="h-7 w-7 md:h-8 md:w-8"
          />
        </div>
      ))}
    </div>
  );
}

type HeroOrbitIconsProps = {
  children: ReactNode;
};

export function HeroOrbitIcons({ children }: HeroOrbitIconsProps) {
  return (
    <div className="flex w-full items-center justify-center gap-4 sm:gap-6 md:gap-10 lg:gap-14 xl:gap-16">
      <IconStack icons={LEFT} />
      <div className="relative z-10 min-w-0 flex-1">{children}</div>
      <IconStack icons={RIGHT} />
    </div>
  );
}
