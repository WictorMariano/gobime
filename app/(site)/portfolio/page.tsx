import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/site/components/SiteHeader';
import { SiteFooter } from '@/site/components/SiteFooter';
import { PartnerLogosSection } from '@/site/components/PartnerLogosSection';
import { SocialVideoSection } from '@/site/components/SocialVideoSection';
import { AudienceSection } from '@/site/components/audience/AudienceSection';
import { PortfolioCarousel } from '@/site/components/portfolio/PortfolioCarousel';
import { PortfolioCases } from '@/site/components/portfolio/PortfolioCases';
import { PortfolioSectionHead } from '@/site/components/portfolio/PortfolioSectionHead';
import { site } from '@/site/content/site';

export const metadata: Metadata = {
  title: 'Portfólio | Gobime',
  description: 'Sites institucionais, landings, lojas virtuais e sistemas criados pela Gobime.',
};

const extraTools = [
  { name: 'JavaScript', src: '/tech/javascript.svg' },
  { name: 'Figma', src: '/tech/figma.svg' },
  { name: 'Photoshop', src: '/tech/adobephotoshop.svg' },
  { name: 'Illustrator', src: '/tech/adobeillustrator.svg' },
  { name: 'Cloudflare', src: '/tech/cloudflare.svg' },
];

export default function PortfolioPage() {
  const carousel = site.portfolio.projects.map((project) => ({ ...project, href: '/portfolio#projetos' }));
  const carouselTwo = site.portfolio.projectsSecondWave.map((project) => ({ ...project, href: '/portfolio#projetos' }));
  const tools = [...site.howWeWork.tools, ...extraTools];

  return (
    <div className="r-public-page">
      <SiteHeader />
      <main className="r-page-main">
        <header className="r-container r-page-hero pf-hero">
          <p className="r-page-label">Portfólio Gobime</p>
          <h1>O que já saiu do briefing e foi para o ar.</h1>
          <p className="r-page-lead">
            Sites institucionais, landings, lojas e sistemas. Abre a pasta, vê o resumo e entra no projeto.
          </p>
          <div className="r-actions">
            <a className="r-button r-primary" href="#projetos">
              Ver projetos
            </a>
            <Link className="r-button r-secondary" href="/briefing">
              Quero o meu projeto
            </Link>
          </div>
        </header>

        <section className="pf-reel" aria-label="Carrossel de projetos">
          <PortfolioCarousel projects={carousel} />
          <PortfolioCarousel projects={carouselTwo} reverse compact showControls={false} />
        </section>

        <div id="projetos">
          <PortfolioCases />
        </div>

        <section className="r-container r-section pf-tech" aria-labelledby="portfolio-tech-title">
          <PortfolioSectionHead
            chip="Tecnologias que usamos"
            id="portfolio-tech-title"
            title="Dominamos as"
            accent="ferramentas do mercado."
          >
            Trabalhamos com as principais ferramentas do mercado. Estamos sempre atualizando o leque para atender mais demandas. Se o seu projeto pede outra stack, fale conosco.
          </PortfolioSectionHead>
          <ul className="pf-tech-list">
            {tools.map((tool) => (
              <li key={tool.name}>
                <span className="pf-tech-mark" style={{ '--mark': `url("${tool.src}")` } as CSSProperties} aria-hidden />
                <span>{tool.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <PartnerLogosSection />
        <SocialVideoSection />
        <AudienceSection contactHref={site.links.contact} />

        <section className="r-container r-section pf-close">
          <PortfolioSectionHead
            chip="Próximo passo"
            id="portfolio-close-title"
            title="Quer um projeto"
            accent="nessa linha?"
          >
            Conta o cenário. A gente responde com caminho, prazo e o próximo passo.
          </PortfolioSectionHead>
          <div className="r-actions">
            <Link className="r-button r-primary" href="/briefing">Começar pelo briefing</Link>
            <a className="r-button r-secondary" href={site.links.contact} target="_blank" rel="noopener noreferrer">
              Falar no WhatsApp
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
