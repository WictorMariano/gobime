'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { site } from '@/site/content/site';

function parseStat(value: string) {
  const match = value.match(/^([^\d]*)(\d+)(.*)$/);
  if (!match) return { prefix: '', target: null as number | null, suffix: value };
  return { prefix: match[1], target: Number(match[2]), suffix: match[3] };
}

function StatValue({ value, active }: { value: string; active: boolean }) {
  const parsed = parseStat(value);
  const reduceMotion = useReducedMotion();
  const immediate = Boolean(reduceMotion) || parsed.target === null;
  const [display, setDisplay] = useState(immediate ? value : `${parsed.prefix}0${parsed.suffix}`);

  useEffect(() => {
    if (immediate || parsed.target === null) {
      setDisplay(value);
      return;
    }
    if (!active) return;
    const controls = animate(0, parsed.target, {
      duration: 1.2,
      ease: 'easeOut',
      onUpdate(latest) {
        setDisplay(`${parsed.prefix}${Math.round(latest)}${parsed.suffix}`);
      },
    });
    return () => controls.stop();
  }, [active, immediate, parsed.prefix, parsed.suffix, parsed.target, value]);

  return <strong>{display}</strong>;
}

export function EvidenceStats() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  return (
    <div ref={ref} className="r-evidence r-container" aria-label="Indicadores da empresa">
      {site.statsShowcase.items.map(item => (
        <div key={item.label}>
          <StatValue value={item.value} active={inView} />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
