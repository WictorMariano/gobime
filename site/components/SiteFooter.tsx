import Link from 'next/link';
import { ArrowUpRight, LogIn } from 'lucide-react';
import { BrandSymbol } from '@/components/brand-symbol';
import { site } from '@/site/content/site';

const links = [
  ['Soluções', '/#servicos'], ['Sistemas', '/sistemas'], ['Portfólio', '/portfolio'],
  ['Sites e preços', '/websiteseprecos'], ['Loja virtual', '/#loja-virtual'], ['Aplicativos', '/#aplicativos'],
  ['Para parceiros', '/paraparceiros'], ['Pacotes para parceiros', '/pacotesparceiros'],
  ['Apresentação', '/apresentacao'], ['Briefing', '/briefing'], ['Sobre a Gobime', '/idealizador'],
] as const;

export function SiteFooter() {
  return <footer className="g-public-footer">
    <div className="g-footer-grid">
      <div className="g-footer-brand"><Link href="/" className="g-public-logo"><BrandSymbol theme="auto" /><span>GOBIME</span></Link><p>Sites, softwares e experiências digitais para empresas que querem dar forma ao próximo passo.</p></div>
      <nav className="g-footer-links" aria-label="Links do rodapé">{links.map(([label, href]) => <Link key={href} href={href}>{label}<ArrowUpRight size={14} /></Link>)}</nav>
      <div className="g-footer-contact"><span>Vamos conversar?</span><a href={site.links.contact} target="_blank" rel="noopener noreferrer">WhatsApp da Gobime <ArrowUpRight size={16} /></a><a href={site.links.instagram} target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight size={16} /></a></div>
    </div>
    <div className="g-footer-bottom"><span>© {new Date().getFullYear()} Gobime. Todos os direitos reservados.</span><span>Feito para ideias que merecem existir.</span><Link href="/login" className="g-footer-login"><LogIn size={17} aria-hidden="true" />Login</Link></div>
  </footer>;
}
