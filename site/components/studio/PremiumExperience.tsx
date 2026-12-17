"use client";

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import { softwareCatalog, softwareContact, type Software } from '@/site/content/software-catalog';

export function ImageDepth({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => el.classList.toggle('gx-in-view', entry.isIntersecting), { threshold: .15 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`gx-image-depth ${className}`}>{children}</div>;
}

export function BrandArtwork({ className = '' }: { className?: string }) {
  return <div className={`r-studio-art ${className}`}><Image unoptimized src="/images/hero-studio/02-site-arquitetura-forma.webp" alt="Estudo ilustrativo de um projeto digital no estúdio Gobime" width="1672" height="941" /></div>;
}

function SoftwareCard({ product, detail = false }: { product: Software; detail?: boolean }) {
  return <article className="r-software-card" id={detail ? product.id : undefined}>
    <Link className="r-software-image" href={detail ? softwareContact(product.name) : `/sistemas#${product.id}`} target={detail ? '_blank' : undefined} rel={detail ? 'noopener noreferrer' : undefined} aria-label={`Conhecer ${product.name}, ${product.sector}`}>
      <Image unoptimized src={product.image} alt={`Composição editorial ilustrativa para ${product.sector.toLocaleLowerCase('pt-BR')}`} loading="lazy" width="1536" height="1024" />
      <span className="r-software-status">{product.concept ? 'Conceito demonstrativo' : 'Produto Gobime'}</span>
      <span className="r-image-arrow" aria-hidden="true"><ArrowUpRight size={22} /></span>
    </Link>
    <div className="r-software-copy"><p className="r-product-sector">{product.sector}</p><h3>{product.displayName}</h3><p>{product.description}</p>{detail && <a className="r-text-link" href={product.href || softwareContact(product.name)} target="_blank" rel="noopener noreferrer">{product.href ? 'Visitar o produto' : 'Conversar sobre esta solução'} <ArrowUpRight size={16} /></a>}</div>
  </article>;
}

export function SoftwareCollection({ full = false }: { full?: boolean }) {
  const [filter, setFilter] = useState('Todos');
  const [query, setQuery] = useState('');
  const rail = useRef<HTMLDivElement>(null);
  const products = softwareCatalog.filter(p => !full || ((filter === 'Todos' || p.group === filter) && `${p.name} ${p.sector}`.toLocaleLowerCase('pt-BR').includes(query.toLocaleLowerCase('pt-BR'))));
  function move(direction: number) {
    const el = rail.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <div className="r-software-collection">
    {full ? <div className="r-catalog-controls"><label>Filtrar por segmento<select value={filter} onChange={e => setFilter(e.target.value)}>{['Todos', 'Saúde', 'Serviços', 'Automotivo', 'Comércio', 'Operação', 'Criatividade'].map(group => <option key={group}>{group}</option>)}</select></label><label>Buscar software<input type="search" placeholder="Nome ou segmento" value={query} onChange={e => setQuery(e.target.value)} /></label></div> : <div className="r-rail-heading"><p>Uma coleção de 12 possibilidades</p><div><button type="button" aria-label="Softwares anteriores" onClick={() => move(-1)}><ChevronLeft size={20} /></button><button type="button" aria-label="Próximos softwares" onClick={() => move(1)}><ChevronRight size={20} /></button></div></div>}
    <div ref={rail} className={full ? 'r-catalog-grid' : 'r-software-rail'} aria-label="Coleção de softwares" tabIndex={full ? undefined : 0}>{products.map(product => <SoftwareCard key={product.id} product={product} detail={full} />)}</div>
    {products.length === 0 && <output className="r-empty">Nenhuma solução encontrada. Tente outro nome ou <Link href="/briefing-sistem">conte o que você precisa</Link>.</output>}
    <p className="r-concept-note">Imagens ilustrativas. Os conceitos demonstrativos exploram possibilidades por segmento; disponibilidade e recursos são confirmados em conversa com a Gobime.</p>
  </div>;
}

const scenes = [
  { image: '/images/hero-studio/03-app-rota-tablet.webp', title: 'Uma ideia merece ganhar forma.', description: 'Estratégia, design e desenvolvimento desde a primeira conversa.' },
  { image: '/portfolio/noxglobal.png', title: 'Uma marca merece ser lembrada.', description: 'Sites e páginas que colocam sua identidade em primeiro plano.' },
  { image: '/portfolio/sites/click-epico.webp', title: 'Cada negócio tem seu próprio mundo.', description: 'Softwares para diferentes setores, com experiências pensadas para cada rotina.' },
  { image: '/portfolio/cal-camara-arbitral.png', title: 'Um processo pode virar uma solução.', description: 'Sistemas sob medida para conectar o que a sua empresa precisa.' },
];

export function StudioFilm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (!opened || !playing || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % scenes.length), 5000);
    return () => clearInterval(timer);
  }, [opened, playing]);
  useEffect(() => {
    if (!opened) return;
    const old = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = old; };
  }, [opened]);
  function open() { setIndex(0); setOpened(true); setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches); dialog.current?.showModal(); }
  return <>
    <button type="button" className="gx-play-button" onClick={open}><span><Play size={15} fill="currentColor" /></span>Conheça o universo Gobime</button>
    <dialog className="gx-film" ref={dialog} onClose={() => { setOpened(false); setPlaying(false); }} aria-label="Apresentação visual da Gobime">
      <button className="gx-film-close" type="button" onClick={() => dialog.current?.close()} aria-label="Fechar apresentação"><X /></button>
      {opened && <div className="gx-film-scene" key={index}><Image unoptimized src={scenes[index].image} alt="" width="1536" height="1024" /><div><h2>{scenes[index].title}</h2><p>{scenes[index].description}</p></div></div>}
      <div className="gx-film-controls"><span>Apresentação visual</span><div><button type="button" onClick={() => setIndex(i => (i + scenes.length - 1) % scenes.length)} aria-label="Cena anterior"><ChevronLeft /></button><button type="button" onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Pausar apresentação' : 'Reproduzir apresentação'}>{playing ? <Pause /> : <Play />}</button><button type="button" onClick={() => setIndex(i => (i + 1) % scenes.length)} aria-label="Próxima cena"><ChevronRight /></button></div><span>{index + 1} / {scenes.length}</span></div>
    </dialog>
  </>;
}
