import {
  Briefcase,
  Building2,
  Rocket,
  ShoppingCart,
  TrendingUp,
  User,
  type LucideIcon,
} from "lucide-react";

import type { site } from "@/site/content/site";

export type AudienceIconKey = (typeof site.audience.nodes)[number]["icon"];

const ICONS: Record<AudienceIconKey, LucideIcon> = {
  user: User,
  building: Building2,
  rocket: Rocket,
  cart: ShoppingCart,
  briefcase: Briefcase,
  trending: TrendingUp,
};

export function getAudienceIcon(key: AudienceIconKey): LucideIcon {
  return ICONS[key];
}
