'use client';

import type { CSSProperties } from 'react';
import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';
import { useAmbientMotion } from '@/site/components/studio/useAmbientMotion';
import styles from './testimonials-marquee.module.css';

export type TestimonialMarqueeItem = {
  highlight: string; quote: string; author: string; role: string;
  initials?: string; logoSrc?: string; logoBg?: 'light' | 'dark' | 'brand'; logoFit?: 'contain' | 'cover';
};

function Card({ item, duplicate = false }: { item: TestimonialMarqueeItem; duplicate?: boolean }) {
  return <li className={styles.card} aria-hidden={duplicate || undefined} inert={duplicate || undefined}>
    <blockquote><p className={styles.highlight}>{item.highlight}</p><p className={styles.quote}>“{item.quote}”</p>
      <footer className={styles.footer}>
        <span className={styles.avatar}>{item.logoSrc ? <Image src={item.logoSrc} alt="" loading="lazy" width={40} height={40} style={{ objectFit: item.logoFit ?? 'contain' }} /> : item.initials ?? item.author.slice(0, 2)}</span>
        <div><cite className={styles.author}>{item.author}</cite><span className={styles.role}>{item.role}</span></div>
      </footer>
    </blockquote>
  </li>;
}

export function TestimonialsMarquee({ title, subtitle, items, headingId }: { title: string; subtitle: string; items: TestimonialMarqueeItem[]; headingId: string }) {
  const { ref, reduced, paused, setPaused, running } = useAmbientMotion();
  const columns = [0, 1, 2].map(column => items.filter((_, index) => index % 3 === column));
  return <div ref={ref} className={styles.section} data-running={running}>
    <header className="r-section-heading"><BalancedHeading id={headingId} text={title} /><p>{subtitle}</p></header>
    <div className={styles.mobile}><p className={styles.hint}>Deslize para conhecer as experiências</p><ul className={styles.mobileScroll}>{items.map(item => <Card key={item.author} item={item} />)}</ul></div>
    <div className={styles.desktop}>
      {reduced ? <ul className={styles.staticGrid}>{items.map(item => <Card key={item.author} item={item} />)}</ul> : <>
        <div className={styles.controls}><button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Retomar depoimentos' : 'Pausar depoimentos'}>{paused ? <Play size={15} /> : <Pause size={15} />}{paused ? 'Retomar movimento' : 'Pausar para ler'}</button></div>
        <div className={styles.columns} aria-label="Experiências de clientes">{columns.map((column, index) => <div className={styles.column} key={index}><ul className={styles.track} style={{ '--duration': [68, 58, 62][index] + 's' } as CSSProperties}>{[0, 1].map(loop => column.map(item => <Card key={loop + item.author} item={item} duplicate={loop === 1} />))}</ul></div>)}</div>
      </>}
    </div>
  </div>;
}
