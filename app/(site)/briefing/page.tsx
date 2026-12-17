import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteFooter } from '@/site/components/SiteFooter';
import { SiteHeader } from '@/site/components/SiteHeader';
import { PageHero } from '@/site/components/studio/PageHero';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';

export const metadata: Metadata = { title: 'Briefing | Gobime', description: 'Conte sua ideia. Escolha o briefing para sites, sistemas, vídeo comercial ou identidade visual.' };
const cards = [
  { href: '/briefing-sites', title: 'Sites e páginas', hint: 'Landing page, site institucional ou loja virtual.', image: '/images/hero-studio/02-site-arquitetura-forma.webp' },
  { href: '/briefing-sistem', title: 'Sistemas e aplicativos', hint: 'Software web, aplicativo mobile ou uma solução que une os dois.', image: '/images/hero-studio/03-app-rota-tablet.webp' },
  { href: '/briefing-idvisual', title: 'Identidade visual', hint: 'Logo, cores, tipografia e direção visual para a sua marca.', image: '/art/services/pacotes-atomicos.webp' },
  { href: '/briefing-videos', title: 'Vídeo comercial', hint: 'Vídeo vertical ou horizontal para redes, campanhas e anúncios.', image: '/art/services/videos-comerciais.webp' },
];
export default function BriefingHubPage() {
  return <div className="r-public-page"><SiteHeader /><main className="r-container r-page-main">
    <PageHero label="Vamos começar" title="Seu próximo projeto começa nesta conversa." description="Escolha o que você quer construir. O briefing ajuda a conhecer seu negócio, suas prioridades e o resultado que você espera." />
    <div className="r-briefing-grid">{cards.map(card => <Link key={card.href} href={card.href} className="r-briefing-choice"><figure><Image unoptimized src={card.image} alt="" width={1536} height={1024} loading="lazy" /></figure><div><BalancedHeading as="h2" text={card.title} /><p>{card.hint}</p><span className="r-text-link">Preencher briefing <ArrowUpRight size={17} /></span></div></Link>)}</div>
  </main><SiteFooter /></div>;
}
