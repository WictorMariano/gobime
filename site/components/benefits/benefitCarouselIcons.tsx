import {
  Layers,
  MessageCircle,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import type { site } from "@/site/content/site";

export type BenefitIconKey = (typeof site.benefits.items)[number]["icon"];

const ICONS: Record<BenefitIconKey, LucideIcon> = {
  wallet: Wallet,
  message: MessageCircle,
  target: Target,
  layers: Layers,
};

export function getBenefitIcon(key: BenefitIconKey): LucideIcon {
  return ICONS[key];
}
