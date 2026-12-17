'use client';

import Link from 'next/link';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BrandSymbol } from '@/components/brand-symbol';
import { ThemeSwitch } from '@/site/components/ThemeSwitch';

const solutions = [
  { label: 'Sites', href: '/websiteseprecos' },
  { label: 'Sistemas e apps', href: '/sistemas' },
  { label: 'Vídeos comerciais', href: '/portfolio-de-videos' },
  { label: 'Consultoria IA', href: '/consultoria-ia' },
  { label: 'Funis de venda', href: '/pacotesatomicos', highlight: true },
];

const nav = [
  { label: 'Portfólio', href: '/portfolio' },
  { label: 'Sobre a Gobime', href: '/idealizador' },
];

function ThemeButton({ mobile = false }: { mobile?: boolean }) {
  return <ThemeSwitch className={mobile ? 'g-menu-theme' : 'g-theme-toggle'} />;
}

function SolutionsMenu({ onNavigate }: { onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className={'g-nav-drop' + (open ? ' is-open' : '')}>
      <button
        type="button"
        className="g-nav-drop-btn"
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls="solucoes-menu"
        onMouseEnter={() => setOpen(true)}
        onClick={() => setOpen((value) => !value)}
      >
        Soluções
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div id="solucoes-menu" className="g-nav-drop-menu" hidden={!open} role="menu">
        {solutions.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            role="menuitem"
            className={item.highlight ? 'is-featured' : undefined}
            onClick={() => { setOpen(false); onNavigate?.(); }}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);
  return <header className="g-public-header">
    <div className="g-public-header-inner">
      <Link href="/" className="g-public-logo" aria-label="Gobime, página inicial">
        <BrandSymbol theme="auto" /><span>GOBIME</span>
      </Link>
      <nav className="g-public-nav" aria-label="Navegação principal">
        <SolutionsMenu />
        {nav.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
      </nav>
      <div className="g-public-header-actions">
        <ThemeButton />
        <Link className="g-header-contact" href="/briefing">Briefing <ArrowUpRight size={16} /></Link>
        <button ref={menuButton} className="g-menu-button" type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(value => !value)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </div>
    {open && <div className="g-mobile-nav" id="mobile-navigation">
      <nav aria-label="Navegação móvel">
        <p className="g-mobile-label">Soluções</p>
        {solutions.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={item.highlight ? 'is-featured' : undefined}
            onClick={() => setOpen(false)}
          >
            {item.label}<ArrowUpRight size={17} />
          </Link>
        ))}
        {nav.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}<ArrowUpRight size={17} /></Link>)}
      </nav>
      <ThemeButton mobile />
      <Link className="g-button g-button-primary" href="/briefing" onClick={() => setOpen(false)}>Briefing <ArrowUpRight size={17} /></Link>
    </div>}
  </header>;
}
