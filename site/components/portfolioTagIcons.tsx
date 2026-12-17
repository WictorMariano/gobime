import {
  Building2,
  FileText,
  LayoutDashboard,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";

const PORTFOLIO_TAG_ICONS: Record<string, LucideIcon> = {
  Institucional: Building2,
  Blog: FileText,
  CMS: LayoutDashboard,
  Checkout: ShoppingCart,
};

export function PortfolioTagIcon({
  tag,
  className = "h-3 w-3 shrink-0",
}: {
  tag: string;
  className?: string;
}) {
  const Icon = PORTFOLIO_TAG_ICONS[tag];
  if (!Icon) return null;
  return <Icon className={className} aria-hidden />;
}
