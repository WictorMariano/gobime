import type { ReactElement } from "react";

import { cn } from "@/site/lib/cn";

export const SERVICE_CARD_ICON_IDS = [
  "code",
  "chart",
  "video",
  "layout",
  "system",
  "mobile",
] as const;

export type ServiceCardIcon = (typeof SERVICE_CARD_ICON_IDS)[number];

const common = {
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

type IconProps = { className?: string };

function IconCode({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={cn(className)} aria-hidden>
      <path {...common} d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 6l-2 12" />
    </svg>
  );
}

function IconChart({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={cn(className)} aria-hidden>
      <path {...common} d="M4 19V5M4 19h16" />
      <path {...common} d="M7 15v-4M11 15V8M15 15v-6M19 15v-9" />
    </svg>
  );
}

function IconVideo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={cn(className)} aria-hidden>
      <rect {...common} x="3" y="5" width="18" height="14" rx="2" />
      <path {...common} d="M10 9l5 3-5 3V9z" />
    </svg>
  );
}

function IconLayout({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={cn(className)} aria-hidden>
      <rect {...common} x="3" y="4" width="18" height="16" rx="2" />
      <path {...common} d="M3 9h18M9 9v11" />
    </svg>
  );
}

function IconSystem({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={cn(className)} aria-hidden>
      <rect {...common} x="4" y="4" width="16" height="6" rx="1" />
      <rect {...common} x="4" y="14" width="16" height="6" rx="1" />
      <path {...common} d="M8 10v4M16 10v4" />
    </svg>
  );
}

function IconMobile({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={cn(className)} aria-hidden>
      <rect {...common} x="7" y="3" width="10" height="18" rx="2" />
      <rect fill="currentColor" stroke="none" x="10" y="18" width="4" height="1" rx="0.3" />
    </svg>
  );
}

const MAP: Record<ServiceCardIcon, (p: IconProps) => ReactElement> = {
  code: IconCode,
  chart: IconChart,
  video: IconVideo,
  layout: IconLayout,
  system: IconSystem,
  mobile: IconMobile,
};

export function ServiceCardIconSvg({
  name,
  className,
}: {
  name: ServiceCardIcon;
  className?: string;
}) {
  const Cmp = MAP[name];
  return <Cmp className={className} />;
}
