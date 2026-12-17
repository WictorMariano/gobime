import Link from 'next/link';
import { ArrowUpRight, LogIn } from 'lucide-react';
import { BrandSymbol } from '@/components/brand-symbol';
import { site } from '@/site/content/site';
import { FooterSocialsCard } from '@/site/components/FooterSocialsCard';
import { FooterBitcoinButton } from '@/site/components/FooterBitcoinButton';

const links = [
  ['Soluções', '/#servicos'], ['Portfólio', '/portfolio'], ['Sobre a Gobime', '/idealizador'],
  ['Sites', '/websiteseprecos'], ['Sistemas e apps', '/sistemas'],
  ['Vídeos comerciais', '/portfolio-de-videos'], ['Consultoria IA', '/consultoria-ia'],
  ['Funis de venda', '/pacotesatomicos'],
  ['Para parceiros', '/paraparceiros'], ['Pacotes para parceiros', '/pacotesparceiros'],
  ['Apresentação', '/apresentacao'], ['Briefing', '/briefing'],
  ['Política de privacidade', '/politica-de-privacidade'],
  ['Termos de uso', '/termos-de-uso'],
] as const;

export function SiteFooter() {
  return (
    <footer className="g-public-footer">
      <div className="g-footer-grid">
        <div className="g-footer-brand">
          <Link href="/" className="g-public-logo"><BrandSymbol theme="auto" /><span>GOBIME</span></Link>
          <p>Sites, softwares e experiências digitais para empresas que querem dar forma ao próximo passo.</p>
        </div>
        <nav className="g-footer-links" aria-label="Links do rodapé">
          {links.map(([label, href]) => <Link key={href} href={href}>{label}<ArrowUpRight size={14} /></Link>)}
        </nav>
        <div className="g-footer-aside">
          <div className="g-footer-contact">
            <span>Vamos conversar?</span>
            <a href={site.links.contact} target="_blank" rel="noopener noreferrer">WhatsApp da Gobime <ArrowUpRight size={16} /></a>
            <a href={`mailto:${site.links.email}`}>{site.links.email}</a>
          </div>
          <FooterSocialsCard />
          <div className="g-footer-bitcoin">
            <p>{site.footer.bitcoinNote}</p>
            <FooterBitcoinButton />
          </div>
        </div>
      </div>
      <div className="g-footer-bottom">
        <Link href="/login" className="g-footer-login"><LogIn size={17} aria-hidden="true" />Login</Link>
        <span>© {new Date().getFullYear()} Gobime. Todos os direitos reservados.</span>
        <span>CNPJ {site.footer.cnpj}</span>
      </div>
    </footer>
  );
}
