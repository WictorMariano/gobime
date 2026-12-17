"use client";

import { ArrowRight, Link2 } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ElementType,
  type MouseEvent,
} from "react";

import styles from "@/site/components/audience/radial-orbital-timeline.module.css";
import { cn } from "@/site/lib/cn";

export type RadialTimelineItem = {
  id: number;
  title: string;
  content: string;
  category: string;
  icon: ElementType<{ size?: number; className?: string }>;
  relatedIds: number[];
};

type RadialOrbitalTimelineProps = {
  timelineData: readonly RadialTimelineItem[];
  centerLabel: string;
};

function subscribeClientMounted() {
  return () => {};
}

function getClientMountedSnapshot() {
  return true;
}

function getClientMountedServerSnapshot() {
  return false;
}

function useIsClient() {
  return useSyncExternalStore(
    subscribeClientMounted,
    getClientMountedSnapshot,
    getClientMountedServerSnapshot
  );
}

export function RadialOrbitalTimeline({
  timelineData,
  centerLabel,
}: RadialOrbitalTimelineProps) {
  const [expandedItems, setExpandedItems] = useState<Record<number, boolean>>(
    {}
  );
  const [rotationAngle, setRotationAngle] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [pulseEffect, setPulseEffect] = useState<Record<number, boolean>>({});
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const [orbitRadius, setOrbitRadius] = useState(168);
  const [reduceMotion, setReduceMotion] = useState(false);
  const isClient = useIsClient();

  const containerRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReduceMotion(mq.matches);
      if (mq.matches) setAutoRotate(false);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const w = el.offsetWidth;
      setOrbitRadius(Math.min(188, Math.max(108, w * 0.34)));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isClient]);

  const getRelatedItems = useCallback(
    (itemId: number) => {
      const current = timelineData.find((item) => item.id === itemId);
      return current?.relatedIds ?? [];
    },
    [timelineData]
  );

  const centerViewOnNode = useCallback(
    (nodeId: number) => {
      const nodeIndex = timelineData.findIndex((item) => item.id === nodeId);
      if (nodeIndex < 0) return;
      const targetAngle = (nodeIndex / timelineData.length) * 360;
      setRotationAngle(270 - targetAngle);
    },
    [timelineData]
  );

  const handleContainerClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === containerRef.current || e.target === orbitRef.current) {
      setExpandedItems({});
      setActiveNodeId(null);
      setPulseEffect({});
      if (!reduceMotion) setAutoRotate(true);
    }
  };

  const toggleItem = (id: number) => {
    setExpandedItems((prev) => {
      const next: Record<number, boolean> = {};
      Object.keys(prev).forEach((key) => {
        next[Number(key)] = false;
      });

      const opening = !prev[id];
      next[id] = opening;

      if (opening) {
        setActiveNodeId(id);
        setAutoRotate(false);
        const related = getRelatedItems(id);
        const pulses: Record<number, boolean> = {};
        related.forEach((relId) => {
          pulses[relId] = true;
        });
        setPulseEffect(pulses);
        centerViewOnNode(id);
      } else {
        setActiveNodeId(null);
        if (!reduceMotion) setAutoRotate(true);
        setPulseEffect({});
      }

      return next;
    });
  };

  useEffect(() => {
    if (!isClient || !autoRotate || reduceMotion) return;

    const rotationTimer = window.setInterval(() => {
      setRotationAngle((prev) => Number(((prev + 0.28) % 360).toFixed(3)));
    }, 50);

    return () => window.clearInterval(rotationTimer);
  }, [isClient, autoRotate, reduceMotion]);

  const calculateNodePosition = (index: number, total: number) => {
    const angle = ((index / total) * 360 + rotationAngle) % 360;
    const radian = (angle * Math.PI) / 180;

    const x = Math.round(orbitRadius * Math.cos(radian));
    const y = Math.round(orbitRadius * Math.sin(radian));
    const zIndex = Math.round(100 + 50 * Math.cos(radian));
    const opacity = Number(
      Math.max(
        0.45,
        Math.min(1, 0.45 + 0.55 * ((1 + Math.sin(radian)) / 2))
      ).toFixed(3)
    );

    return { x, y, zIndex, opacity };
  };

  const isRelatedToActive = (itemId: number) => {
    if (!activeNodeId) return false;
    return getRelatedItems(activeNodeId).includes(itemId);
  };

  const activeItem =
    activeNodeId !== null
      ? timelineData.find((item) => item.id === activeNodeId)
      : null;

  const ringSize = orbitRadius * 2 + 48;
  const showDetail =
    activeItem !== null &&
    activeItem !== undefined &&
    expandedItems[activeItem.id];

  return (
    <div className={styles.root} ref={containerRef} onClick={handleContainerClick}>
      <div className={styles.orbitShell}>
        <div
          className={styles.orbitStage}
          ref={orbitRef}
          style={{ ["--ring-size" as string]: `${ringSize}px` }}
        >
          <div className={styles.hub} aria-hidden>
            <div className={styles.hubPing} />
            <div className={styles.hubCore}>
              <span className={styles.hubLabel}>{centerLabel}</span>
            </div>
          </div>

          <div className={styles.ring} aria-hidden />

          {isClient
            ? timelineData.map((item, index) => {
            const position = calculateNodePosition(
              index,
              timelineData.length
            );
            const isExpanded = Boolean(expandedItems[item.id]);
            const isRelated = isRelatedToActive(item.id);
            const isPulsing = Boolean(pulseEffect[item.id]);
            const Icon = item.icon;

            return (
              <div
                key={item.id}
                ref={(el) => {
                  nodeRefs.current[item.id] = el;
                }}
                className={styles.node}
                style={{
                  zIndex: isExpanded ? 200 : position.zIndex,
                  opacity: isExpanded ? 1 : position.opacity,
                  transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))`,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleItem(item.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleItem(item.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                aria-label={`${item.title}. ${isExpanded ? "Fechar" : "Ver detalhes"}`}
              >
                <div
                  className={cn(
                    styles.nodeGlow,
                    isPulsing && styles.nodeGlowPulse
                  )}
                  aria-hidden
                />

                <div
                  className={cn(
                    styles.nodeIcon,
                    isExpanded && styles.nodeIconActive,
                    isRelated && !isExpanded && styles.nodeIconRelated
                  )}
                >
                  <Icon size={16} aria-hidden />
                </div>

                <span
                  className={cn(
                    styles.nodeTitle,
                    isExpanded && styles.nodeTitleActive
                  )}
                >
                  {item.title}
                </span>
              </div>
            );
          })
            : null}
        </div>
      </div>

      {showDetail && activeItem ? (
        <div
          id="audience-orbit-detail"
          role="region"
          aria-label={activeItem.title}
          className={styles.detailPanel}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.detailHeader}>
            <span className={styles.detailBadge}>{activeItem.category}</span>
          </div>
          <h3 className={styles.detailTitle}>{activeItem.title}</h3>
          <p className={styles.detailText}>{activeItem.content}</p>

          {activeItem.relatedIds.length > 0 ? (
            <div className={styles.relatedBlock}>
              <p className={styles.relatedLabel}>
                <Link2 size={12} aria-hidden />
                Perfis relacionados
              </p>
              <div className={styles.relatedList}>
                {activeItem.relatedIds.map((relatedId) => {
                  const related = timelineData.find((i) => i.id === relatedId);
                  if (!related) return null;
                  return (
                    <button
                      key={relatedId}
                      type="button"
                      className={styles.relatedBtn}
                      onClick={() => toggleItem(relatedId)}
                    >
                      {related.title}
                      <ArrowRight size={12} aria-hidden />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <p className={styles.hint}>
          Clique em um perfil na órbita para ver o fit com o Pacote Atômico.
        </p>
      )}
    </div>
  );
}
