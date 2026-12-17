import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Plus, Star } from 'lucide-react';
import { site } from '@/site/content/site';
import { SiteHeader } from '@/site/components/SiteHeader';
import { SiteFooter } from '@/site/components/SiteFooter';
import { TestimonialsMarquee } from '@/site/components/TestimonialsMarquee';
import { BenefitsSection } from '@/site/components/benefits/BenefitsSection';
import { AudienceSection } from '@/site/components/audience/AudienceSection';
import { StrategyMappingSection } from '@/site/components/strategy/StrategyMappingSection';
import { PortfolioCarousel } from '@/site/components/portfolio/PortfolioCarousel';
import { GobimeAppsSection } from '@/site/components/GobimeAppsSection';
import { StudioHero } from '@/site/components/studio/StudioHero';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';
import { ServiceProfileGlassCard } from '@/site/components/ui/ServiceProfileGlassCard';
import { LocalBusinessSection } from '@/site/components/LocalBusinessSection';
import { EcommerceSection } from './EcommerceSection.tsx';
import { ClientLogoMarquee } from '@/site/components/ClientLogoMarquee';
import { GobimePresentationSection } from '@/site/components/GobimePresentationSection';
import { clientTestimonialExamples } from '@/site/content/client-testimonial-examples';

const serviceHrefs = ['/websiteseprecos', '/websiteseprecos', '/briefing-sistem', site.links.contact, '/briefing-sistem', site.links.contact];

function HeroReviewStrip() {
  return <div className="r-review-strip">
    <ClientLogoMarquee />
    <div><div className="r-review-stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} fill="currentColor" />)}<span>4,9 de 5 estrelas</span></div><p>Empresas atendidas pela Gobime</p></div>
  </div>;
}

export function SitePage() {
  return <div id="topo" className="r-home">
    <StudioHero header={<SiteHeader />} review={<HeroReviewStrip />}>
      <div className="r-evidence r-container" aria-label="Indicadores da empresa">{site.statsShowcase.items.map(item => <div key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div>
    </StudioHero>
    <main>
      <section className="r-section r-services" id="servicos" aria-labelledby="servicos-heading">
        <div className="r-container">
          <div className="r-section-heading"><BalancedHeading id="servicos-heading" text={site.services.title} /><p>{site.services.intro}</p></div>
          <div className="r-services-grid">{site.services.items.map((item, index) => <ServiceProfileGlassCard key={item.title} item={item} learnMoreHref={serviceHrefs[index]} id={index === 4 ? 'aplicativos' : undefined} />)}</div>
          <div className="r-process">
            <div className="r-process-art">
              <div className="r-process-art-dark">
                <Image unoptimized src="/images/fluxo-vendas/fluxo-vendas-dark.png" alt="Fluxo de vendas da atração até a venda" loading="lazy" width={1122} height={1402} />
              </div>
              <div className="r-process-art-light">
                <Image unoptimized src="/images/fluxo-vendas/fluxo-vendas-light.png" alt="Fluxo de vendas da atração até a venda" loading="lazy" width={1122} height={1402} />
              </div>
            </div>
            <div className="r-process-copy"><BalancedHeading text="Cada etapa tem um propósito." /><p>{site.services.funnelIntro}</p><ol>{[
              ['Atrair a atenção', 'Uma mensagem que conversa com a necessidade de quem chega.'],
              ['Apresentar a oferta', 'Conteúdo e páginas que explicam valor com clareza.'],
              ['Facilitar o contato', 'Um próximo passo simples, do interesse à conversa ou compra.'],
            ].map(([title, text]) => <li key={title}><strong>{title}</strong><p>{text}</p></li>)}</ol><p className="r-process-niches">Estruturas completas para lançamentos, venda direta, e-commerce e outros modelos de negócio.</p><Link className="r-text-link" href="/briefing-sites">Planejar minha estrutura <ArrowUpRight size={16} /></Link></div>
          </div>
        </div>
      </section>
      <GobimePresentationSection />
      <GobimeAppsSection />
      <LocalBusinessSection />
      <EcommerceSection />
      <AudienceSection contactHref={site.links.contact} />
      <section className="r-section r-portfolio" id="portfolio" aria-labelledby="portfolio-heading"><div className="r-container"><div className="r-section-heading"><BalancedHeading id="portfolio-heading" text="Projetos que fazem a diferença." /><div><p>{site.portfolio.subtitle}</p><Link className="r-text-link" href="/portfolio">Ver portfólio completo <ArrowUpRight size={17} /></Link></div></div></div><PortfolioCarousel projects={site.portfolio.projects.map(project => ({ ...project, href: '/portfolio' }))} /><div className="r-container r-portfolio-bottom"><p>{site.portfolio.totalProjectCount} projetos em destaque</p><a className="r-text-link" href="https://www.behance.net/wictormariano" target="_blank" rel="noopener noreferrer">Conheça o acervo no Behance <ArrowUpRight size={17} /></a></div></section>
      <div className="r-container"><BenefitsSection /></div>
      <section className="r-section r-testimonials" id="depoimentos" aria-labelledby="depoimentos-heading"><div className="r-container"><TestimonialsMarquee title={site.testimonials.title} subtitle={site.testimonials.subtitle} items={[...site.testimonials.items, ...clientTestimonialExamples]} headingId="depoimentos-heading" /><div className="r-testimonials-closing"><p>{site.testimonials.closing}</p><Link className="r-button r-secondary" href={site.links.brief}>{site.testimonials.cta}</Link></div></div></section>
      <div className="r-container"><StrategyMappingSection /></div>
      <section className="r-section r-faq" id="faq" aria-labelledby="faq-heading"><div className="r-container r-faq-grid"><div><BalancedHeading id="faq-heading" text="Perguntas que merecem clareza." /><p>{site.faq.subtitle}</p><a className="r-text-link" href={site.links.contact}>Fale com a Gobime <ArrowUpRight size={16} /></a></div><div className="r-faq-items">{site.faq.items.map(item => <details key={item.q}><summary>{item.q}<Plus size={18} aria-hidden="true" /></summary><p>{item.a}</p></details>)}</div></div></section>
      <section className="r-section r-contact" id="contato" aria-labelledby="cta-heading"><div className="r-container"><div className="r-contact-top"><BalancedHeading id="cta-heading" text="Vamos dar forma ao seu próximo passo?" /><div><p>Envie seu briefing ou fale com a gente pelo WhatsApp. Vamos entender o cenário e desenhar o caminho para o seu projeto.</p><div className="r-actions"><Link className="r-button r-primary" href={site.links.brief}>Começar meu projeto</Link><a className="r-text-link" href={site.links.whatsapp}>Falar no WhatsApp <ArrowUpRight size={16} /></a></div></div></div><div className="r-contact-steps">{[
        ['Diagnóstico do negócio', 'Entendemos seu cenário e montamos a direção para seu momento.'],
        ['Direcionamento do projeto', 'Você recebe uma visão clara de estrutura, prioridade e próximos passos.'],
        ['Execução com cuidado', 'Partimos para a construção com foco nos objetivos combinados.'],
      ].map(([title, description]) => <div key={title}><BalancedHeading as="h3" text={title} /><p>{description}</p></div>)}</div></div></section>
    </main>
    <SiteFooter />
  </div>;
}
