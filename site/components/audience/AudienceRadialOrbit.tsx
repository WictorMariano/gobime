"use client";

import {
  RadialOrbitalTimeline,
  type RadialTimelineItem,
} from "@/site/components/audience/RadialOrbitalTimeline";
import { getAudienceIcon } from "@/site/components/audience/audienceOrbitIcons";
import type { site } from "@/site/content/site";

type AudienceNode = (typeof site.audience.nodes)[number];

type AudienceRadialOrbitProps = {
  nodes: readonly AudienceNode[];
  centerLabel: string;
};

function buildRelatedIds(
  nodes: readonly AudienceNode[],
  index: number
): number[] {
  const total = nodes.length;
  const prev = nodes[(index - 1 + total) % total]?.id;
  const next = nodes[(index + 1) % total]?.id;
  return [prev, next].filter((id): id is number => id !== undefined);
}

function toTimelineData(nodes: readonly AudienceNode[]): RadialTimelineItem[] {
  return nodes.map((node, index) => ({
    id: node.id,
    title: node.title,
    content: node.content,
    category: "Perfil",
    icon: getAudienceIcon(node.icon),
    relatedIds: buildRelatedIds(nodes, index),
  }));
}

export function AudienceRadialOrbit({
  nodes,
  centerLabel,
}: AudienceRadialOrbitProps) {
  const timelineData = toTimelineData(nodes);

  return (
    <RadialOrbitalTimeline
      timelineData={timelineData}
      centerLabel={centerLabel}
    />
  );
}
