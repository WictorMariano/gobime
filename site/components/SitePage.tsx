import Link from 'next/link';
import { Plus, Star } from 'lucide-react';
import { site } from '@/site/content/site';
import { SiteHeader } from '@/site/components/SiteHeader';
import { SiteFooter } from '@/site/components/SiteFooter';
import { TestimonialsMarquee } from '@/site/components/TestimonialsMarquee';
import { BenefitsSection } from '@/site/components/benefits/BenefitsSection';
import { HowWeWorkSection } from '@/site/components/HowWeWorkSection';
import { PartnerLogosSection } from '@/site/components/PartnerLogosSection';
import { StrategyMappingSection } from '@/site/components/strategy/StrategyMappingSection';
import { PortfolioCarousel } from '@/site/components/portfolio/PortfolioCarousel';
import { GobimeAppsSection } from '@/site/components/GobimeAppsSection';
import { StudioHero } from '@/site/components/studio/StudioHero';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';
import { ServiceProfileGlassCard } from '@/site/components/ui/ServiceProfileGlassCard';
import { ConsultoriaIASection } from '@/site/components/ConsultoriaIASection';
import { VideosComerciaisSection } from '@/site/components/VideosComerciaisSection';
import { LocalBusinessSection } from '@/site/components/LocalBusinessSection';
import { FinalCtaSection } from '@/site/components/FinalCtaSection';
import { EcommerceSection } from './EcommerceSection.tsx';
import { ClientLogoMarquee } from '@/site/components/ClientLogoMarquee';
import { EvidenceStats } from '@/site/components/EvidenceStats';
import { GobimePresentationSection } from '@/site/components/GobimePresentationSection';
import { clientTestimonialExamples } from '@/site/content/client-testimonial-examples';

const serviceHrefs = ['/websiteseprecos', '/websiteseprecos', '/briefing-sistem', '/briefing-sistem'];
const homePortfolio = site.portfolio.projects.map(project => ({ ...project, href: '/portfolio' }));
const homePortfolioSecond = site.portfolio.projectsSecondWave.map(project => ({ ...project, href: '/portfolio' }));

function HeroReviewStrip() {
  return <div className="r-review-strip">
    <ClientLogoMarquee />
    <div>
      <p>Empresas atendidas pela Gobime</p>
      <div className="r-review-stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={12} fill="currentColor" />)}<span>4,9 de 5 estrelas</span></div>
    </div>
  </div>;
}

export function SitePage() {
  return <div id="topo" className="r-home">
    <StudioHero header={<SiteHeader />} review={<HeroReviewStrip />}>
      <EvidenceStats />
    </StudioHero>
    <main>
      <section className="r-section r-services" id="servicos" aria-labelledby="servicos-heading">
        <div className="r-container">
          <div className="r-section-heading r-services-heading">
            <h2 id="servicos-heading">Conheça nossos <span>principais serviços.</span></h2>
            <p>A gente desenha e desenvolve <strong>páginas e sistemas</strong> com foco no que importa: clareza, velocidade e um caminho óbvio para o visitante agir. Do primeiro clique ao fluxo que roda no dia a dia, tudo conversa com o objetivo do seu negócio.</p>
          </div>
          <div className="r-services-grid">{site.services.items.map((item, index) => <ServiceProfileGlassCard key={item.title} item={item} learnMoreHref={serviceHrefs[index]} id={item.title === 'Aplicativos sob medida' ? 'aplicativos' : undefined} />)}</div>
          <div className="r-services-ctas r-actions">
            <Link className="r-button r-primary" href={site.links.brief}>Fazer orçamento do projeto</Link>
            <a className="r-button r-secondary" href={site.links.whatsapp} target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>
          </div>
        </div>
      </section>
      <ConsultoriaIASection />
      <VideosComerciaisSection />
      <GobimePresentationSection />
      <GobimeAppsSection />
      <LocalBusinessSection />
      <EcommerceSection />
      <section className="r-section r-portfolio" id="portfolio" aria-labelledby="portfolio-heading">
        <div className="r-container">
          <div className="r-section-heading r-portfolio-heading">
            <h2 id="portfolio-heading">Do briefing à página no ar, <span>projetos que já trabalham.</span></h2>
            <p>
              Sites, landings, lojas e sistemas que saíram da conversa e foram para o mundo.{" "}
              <strong>Cada um tem um motivo</strong> para existir e um próximo passo claro.
            </p>
          </div>
        </div>
        <PortfolioCarousel projects={homePortfolio} />
        <PortfolioCarousel projects={homePortfolioSecond} reverse compact showControls={false} />
        <div className="r-container r-portfolio-bottom">
          <p>{site.portfolio.totalProjectCount} projetos em destaque</p>
          <Link className="r-button r-secondary" href="/portfolio">{site.portfolio.cta}</Link>
          <a className="r-text-link" href="https://www.behance.net/wictormariano" target="_blank" rel="noopener noreferrer">Conheça o acervo no Behance</a>
        </div>
      </section>
      <HowWeWorkSection />
      <div className="r-container"><BenefitsSection /></div>
      <PartnerLogosSection />
      <section className="r-section r-testimonials" id="depoimentos" aria-labelledby="depoimentos-heading"><div className="r-container"><TestimonialsMarquee title={site.testimonials.title} subtitle={site.testimonials.subtitle} items={[...site.testimonials.items, ...clientTestimonialExamples]} headingId="depoimentos-heading" /><div className="r-testimonials-closing"><p>{site.testimonials.closing}</p><Link className="r-button r-primary" href={site.links.brief}>{site.testimonials.cta}</Link></div></div></section>
      <div className="r-container"><StrategyMappingSection /></div>
      <section className="r-section r-faq" id="faq" aria-labelledby="faq-heading"><div className="r-container r-faq-layout"><BalancedHeading id="faq-heading" text="Perguntas que merecem clareza." /><div className="r-faq-items">{site.faq.items.map(item => <details key={item.q}><summary>{item.q}<Plus size={18} aria-hidden="true" /></summary><p>{item.a}</p></details>)}</div><div className="r-faq-closing"><p>Ainda tem alguma dúvida?</p><a className="r-button r-primary" href={site.links.contact} target="_blank" rel="noopener noreferrer">Fale direto conosco</a></div></div></section>
      <FinalCtaSection />
    </main>
    <SiteFooter />
  </div>;
}
