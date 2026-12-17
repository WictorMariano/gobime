'use client';

import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BrandSymbol } from '@/components/brand-symbol';
import { site } from '@/site/content/site';
import { ThemeSwitch } from '@/site/components/ThemeSwitch';

const nav = [
  { label: 'Soluções', href: '/#servicos' },
  { label: 'Sistemas', href: '/sistemas' },
  { label: 'Portfólio', href: '/portfolio' },
  { label: 'Sobre a Gobime', href: '/idealizador' },
];

function ThemeButton({ mobile = false }: { mobile?: boolean }) {
  return <ThemeSwitch className={mobile ? 'g-menu-theme' : 'g-theme-toggle'} />;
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
        {nav.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
      </nav>
      <div className="g-public-header-actions">
        <ThemeButton />
        <Link className="g-header-contact" href="/briefing">Começar um projeto <ArrowUpRight size={16} /></Link>
        <button ref={menuButton} className="g-menu-button" type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(value => !value)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </div>
    {open && <div className="g-mobile-nav" id="mobile-navigation">
      <nav aria-label="Navegação móvel">{nav.map(item => <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}<ArrowUpRight size={17} /></Link>)}</nav>
      <ThemeButton mobile />
      <Link className="g-button g-button-primary" href={site.links.contact} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>Conversar com a Gobime <ArrowUpRight size={17} /></Link>
    </div>}
  </header>;
}
