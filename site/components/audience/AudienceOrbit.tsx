"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import {
  getAudienceIcon,
  type AudienceIconKey,
} from "@/site/components/audience/audienceOrbitIcons";
import styles from "@/site/components/audience/audience-orbit.module.css";
import { cn } from "@/site/lib/cn";

export type AudienceOrbitNode = {
  id: number;
  title: string;
  content: string;
  icon: AudienceIconKey;
};

type AudienceOrbitProps = {
  nodes: readonly AudienceOrbitNode[];
  centerLabel: string;
};

const MIN_RADIUS = 100;
const MAX_RADIUS = 148;

function getPosition(index: number, total: number, radius: number) {
  const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
}

export function AudienceOrbit({ nodes, centerLabel }: AudienceOrbitProps) {
  const [activeId, setActiveId] = useState<number | null>(null);
  const [radius, setRadius] = useState(MAX_RADIUS);
  const stageRef = useRef<HTMLDivElement>(null);

  const activeNode = nodes.find((n) => n.id === activeId) ?? null;

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const update = () => {
      const size = stage.offsetWidth;
      const nodePad = 44;
      const fit = size / 2 - nodePad;
      setRadius(Math.min(MAX_RADIUS, Math.max(MIN_RADIUS, fit)));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const toggle = (id: number) => {
    setActiveId((current) => (current === id ? null : id));
  };

  const ringSize = radius * 2 + 88;

  const renderNodeButton = (
    node: AudienceOrbitNode,
    className: string,
    style?: CSSProperties,
    activeClassName?: string
  ) => {
    const isActive = activeId === node.id;
    const isDimmed = activeId !== null && !isActive;
    const Icon = getAudienceIcon(node.icon);

    return (
      <button
        key={node.id}
        type="button"
        className={cn(
          className,
          isActive && (activeClassName ?? styles.nodeActive),
          isDimmed && styles.nodeDimmed
        )}
        style={style}
        onClick={() => toggle(node.id)}
        aria-expanded={isActive}
        aria-controls={isActive ? "audience-orbit-detail" : undefined}
        aria-label={`${node.title}. ${isActive ? "Fechar" : "Ver detalhes"}`}
      >
        <span className={styles.iconWrap}>
          <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden />
        </span>
        <span className={styles.nodeLabel}>{node.title}</span>
      </button>
    );
  };

  return (
    <motion.div
      className={styles.wrap}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <motion.div
        className={styles.grid}
        role="list"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.05 } },
        }}
      >
        {nodes.map((node) => (
          <motion.div
            key={node.id}
            variants={{
              hidden: { opacity: 0, y: 8 },
              visible: { opacity: 1, y: 0 },
            }}
            className="min-w-0"
          >
            {renderNodeButton(
              node,
              styles.gridNode,
              undefined,
              styles.gridNodeActive
            )}
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        ref={stageRef}
        className={styles.stage}
        role="list"
        aria-label="Perfis atendidos"
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <motion.div
          className={styles.ring}
          style={{ width: ringSize, height: ringSize }}
          aria-hidden
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.05 }}
        />
        <motion.div
          className={styles.hub}
          aria-hidden
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35, delay: 0.08 }}
        >
          <span className={styles.hubLabel}>{centerLabel}</span>
        </motion.div>
        {nodes.map((node, index) => {
          const { x, y } = getPosition(index, nodes.length, radius);
          return renderNodeButton(node, styles.node, {
            left: `calc(50% + ${x}px)`,
            top: `calc(50% + ${y}px)`,
          });
        })}
      </motion.div>

      <AnimatePresence mode="wait">
        {activeNode ? (
          <motion.div
            id="audience-orbit-detail"
            key={activeNode.id}
            role="region"
            aria-label={activeNode.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={styles.panel}
          >
            <p className={styles.panelTitle}>{activeNode.title}</p>
            <p className={styles.panelText}>{activeNode.content}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
