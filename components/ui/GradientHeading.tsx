import type { ElementType, ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/cn";

type GradientHeadingProps<T extends ElementType = "h2"> = {
  as?: T;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

export function GradientHeading<T extends ElementType = "h2">({
  as,
  className,
  ...props
}: GradientHeadingProps<T>) {
  const Comp = (as ?? "h2") as ElementType;

  return (
    <Comp
      className={cn(
        "gobime-text-glow bg-gradient-to-b from-white from-30% via-[var(--gobime-neon-soft)] via-55% to-[var(--gobime-neon)] to-90% bg-clip-text text-transparent [-webkit-text-fill-color:transparent] tracking-[-0.05em]",
        className
      )}
      {...props}
    />
  );
}
