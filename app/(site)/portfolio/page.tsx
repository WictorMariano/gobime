import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteHeader } from '@/site/components/SiteHeader';
import { SiteFooter } from '@/site/components/SiteFooter';
import { PortfolioCarousel } from '@/site/components/portfolio/PortfolioCarousel';
import { PageHero } from '@/site/components/studio/PageHero';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';
import { site } from '@/site/content/site';

export const metadata: Metadata = { title: 'Portfólio | Gobime', description: 'Uma seleção dos sites, experiências digitais e sistemas criados pela Gobime.' };
export default function PortfolioPage() {
  const projects = site.portfolio.projects.map((project, index) => ({ ...project, id: 'projeto-' + (index + 1), href: '#projeto-' + (index + 1) }));
  return <div className="r-public-page"><SiteHeader /><main className="r-page-main">
    <div className="r-container"><PageHero label="Portfólio Gobime" title="Cada marca tem uma história. Cada projeto, uma forma." description="Conheça os trabalhos que nasceram de conversas, contexto e cuidado com cada detalhe. Navegue pelas páginas para explorar a diversidade das nossas entregas." /></div>
    <PortfolioCarousel projects={projects} />
    <section className="r-container r-section" aria-labelledby="portfolio-cases-title"><div className="r-section-heading"><BalancedHeading id="portfolio-cases-title" text="Projetos para olhar de perto." /><p>Sites e experiências digitais desenvolvidos para diferentes negócios. Escolha um projeto e converse com a gente sobre o que você quer construir.</p></div>
      <div className="r-project-grid">{projects.map(item => <article key={item.id} id={item.id} className="r-project-case"><a href={site.links.contact} target="_blank" rel="noopener noreferrer" aria-label={'Conversar sobre o projeto ' + item.client}><figure><Image unoptimized src={item.image} alt={item.imageAlt ?? 'Site de ' + item.client} loading="lazy" /></figure><div className="r-project-caption"><div><p className="r-project-name">{item.client}</p><p>{item.service}</p></div><ArrowUpRight size={22} /></div></a></article>)}</div>
      <div className="r-actions r-project-actions"><a className="r-button r-primary" href="https://www.behance.net/wictormariano" target="_blank" rel="noopener noreferrer">Explorar o Behance <ArrowUpRight size={17} /></a><Link className="r-button r-secondary" href="/briefing">Quero criar meu projeto <ArrowUpRight size={17} /></Link></div>
    </section>
  </main><SiteFooter /></div>;
}
