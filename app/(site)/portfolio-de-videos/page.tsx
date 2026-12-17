import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/site/components/SiteHeader';
import { SiteFooter } from '@/site/components/SiteFooter';
import { PageHero } from '@/site/components/studio/PageHero';
import { PortfolioSectionHead } from '@/site/components/portfolio/PortfolioSectionHead';
import { VideoExamplesGallery } from '@/site/components/videos/VideoExamplesCarousel';
import { horizontalVideos, verticalVideos, videosPage } from '@/site/content/videos';

export const metadata: Metadata = {
  title: 'Portfólio de vídeos | Gobime',
  description:
    'Vídeos comerciais com motion graphic, motion design, inteligência artificial, dublagem, legenda e animação.',
};

export default function PortfolioDeVideosPage() {
  return (
    <div className="r-public-page">
      <SiteHeader />
      <main className="r-page-main">
        <div className="r-container">
          <PageHero
            label={videosPage.label}
            title={videosPage.title}
            description={videosPage.description}
            image="/images/servicos/videos-comerciais-mockup.png"
            imageAlt="Exemplos de vídeos comerciais da Gobime"
          >
            <a className="r-button r-primary" href="#exemplos">
              {videosPage.ctaPrimary}
            </a>
            <a
              className="r-button r-secondary"
              href={videosPage.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
            >
              {videosPage.ctaSecondary}
            </a>
          </PageHero>
        </div>

        <section className="r-container r-section" aria-labelledby="video-process-heading">
          <div className="r-heading-stack">
            <h2 id="video-process-heading">{videosPage.processTitle}</h2>
            <p>{videosPage.processLead}</p>
          </div>
          <div className="r-video-process">
            {videosPage.process.map((item) => (
              <article key={item.title} className="r-systems-model">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="exemplos" className="r-container r-section" aria-labelledby="video-examples-heading">
          <PortfolioSectionHead
            chip="Portfólio"
            id="video-examples-heading"
            title="O que já fizemos"
            accent="para outras empresas."
          >
            {videosPage.examplesLead}
          </PortfolioSectionHead>
          <div className="r-video-examples">
            <div>
              <h3>{videosPage.verticalTitle}</h3>
              <VideoExamplesGallery items={verticalVideos} format="vertical" />
            </div>
            <div>
              <h3>{videosPage.horizontalTitle}</h3>
              <VideoExamplesGallery items={horizontalVideos} format="horizontal" />
            </div>
          </div>
        </section>

        <section className="r-container r-section pf-close">
          <h2>{videosPage.closeTitle}</h2>
          <p>{videosPage.closeLead}</p>
          <div className="r-actions">
            <a className="r-button r-primary" href={videosPage.whatsapp} target="_blank" rel="noopener noreferrer">
              Pedir orçamento
            </a>
            <Link className="r-button r-secondary" href="/briefing-videos">
              Falar pelo briefing
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
