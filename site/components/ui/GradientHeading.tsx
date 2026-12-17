import type { ElementType, ComponentPropsWithoutRef } from "react";

import { BalancedText } from "@/site/components/studio/BalancedHeading";
import { cn } from "@/site/lib/cn";

type GradientHeadingProps<T extends ElementType = "h2"> = {
  as?: T;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className">;

export function GradientHeading<T extends ElementType = "h2">({
  as,
  className,
  children,
  ...props
}: GradientHeadingProps<T>) {
  const Comp = (as ?? "h2") as ElementType;

  return (
    <Comp
      className={cn(
        "r-editorial-heading tracking-[-0.05em]",
        className
      )}
      {...props}
    >{typeof children === "string" ? <BalancedText text={children} /> : children}</Comp>
  );
}
