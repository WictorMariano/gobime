'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';

export const heroSlides = [
  { file: '01-site-restaurante-terra', label: 'Site de restaurante', name: 'Terra' },
  { file: '02-site-arquitetura-forma', label: 'Site de arquitetura', name: 'Forma' },
  { file: '03-app-rota-tablet', label: 'App em desenvolvimento', name: 'Rota' },
  { file: '04-atendimento-teseu', label: 'Software de atendimento', name: 'Teseu' },
  { file: '05-gestao-nexo-mobile', label: 'Sistema de gestão', name: 'Nexo' },
] as const;

export function StudioHero({ header, review, children }: { header: ReactNode; review: ReactNode; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [onScreen, setOnScreen] = useState(true);
  const [ready, setReady] = useState<number[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const reduceMotion = useReducedMotion();
  const running = !paused && visible && onScreen && !reduceMotion;

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: .12 });
    if (stage.current) observer.observe(stage.current);
    return () => { document.removeEventListener('visibilitychange', update); observer.disconnect(); };
  }, []);

  useEffect(() => {
    const next = (active + 1) % heroSlides.length;
    if (!running || !ready.includes(next)) return;
    const timer = setTimeout(() => setActive(next), 7000);
    return () => clearTimeout(timer);
  }, [active, running, ready]);

  function select(index: number) {
    const next = (index + heroSlides.length) % heroSlides.length;
    if (ready.includes(next)) setActive(next);
  }

  return <section className="r-hero" id="secao-teste" aria-labelledby="secao-teste-heading">
    {header}
    <div className="r-hero-stage" ref={stage}>
      <div className="r-hero-background" aria-hidden="true" onTouchStart={event => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }} onTouchEnd={event => { const start = touch.current; if (start && Math.abs(event.changedTouches[0].clientY - start.y) < 50) { const delta = event.changedTouches[0].clientX - start.x; if (Math.abs(delta) > 45) select(active + (delta < 0 ? 1 : -1)); } touch.current = null; }}>
        {heroSlides.map((slide, index) => <Image unoptimized key={slide.file} className={`r-hero-slide ${index === active ? 'is-active' : ''}`} src={`/images/hero-studio/${slide.file}.webp`} alt="" width={1672} height={941} loading="eager" fetchPriority={index === 0 ? 'high' : 'low'} decoding="async" onLoad={() => setReady(current => current.includes(index) ? current : [...current, index])} />)}
      </div>
      <div className="r-hero-copy r-container">
        <h1 id="secao-teste-heading"><span>Boas ideias</span>{' '}<span>encontram aqui</span>{' '}<span>o próximo passo.</span></h1>
        <p>Sites, sistemas e experiências digitais criados com estratégia, cuidado e personalidade.</p>
        <div className="r-actions"><Link className="r-button r-primary" href="#servicos">Conhecer serviços</Link><Link className="r-button r-secondary" href="#portfolio">Ver projetos</Link></div>
        <div className="r-hero-review">{review}</div>
        <p className="r-hero-art-note">Projetos ilustrativos do estúdio Gobime.</p>
      </div>
      {!reduceMotion && <button className="r-hero-motion-toggle" type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Retomar animação de fundo' : 'Pausar animação de fundo'}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>}
    </div>
    {children}
  </section>;
}
