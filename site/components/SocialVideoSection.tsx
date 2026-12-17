import { ArrowUpRight } from 'lucide-react';
import { site } from '@/site/content/site';
import { PortfolioSectionHead } from '@/site/components/portfolio/PortfolioSectionHead';

export function SocialVideoSection() {
  return (
    <section className="r-container r-section pf-social" aria-labelledby="social-video-title">
      <PortfolioSectionHead
        chip="Redes"
        id="social-video-title"
        title="Resumo dos projetos"
        accent="nas redes."
      >
        No Instagram e no TikTok a gente mostra o projeto em vídeo: o que foi feito, como ficou e o caminho da ideia.
        Vale acompanhar por lá se você quer ver o trabalho em movimento.
      </PortfolioSectionHead>
      <div className="pf-social-grid">
        <a
          className="pf-social-card"
          href={site.links.instagram}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="pf-social-screen" aria-hidden>
            <span className="pf-social-play">▶</span>
          </span>
          <span className="pf-social-copy">
            <strong>Instagram</strong>
            <span>Resumos curtos dos projetos, stories e o dia a dia da entrega.</span>
            <em>
              Ver no Instagram <ArrowUpRight size={16} />
            </em>
          </span>
        </a>
        <a
          className="pf-social-card"
          href={site.links.tiktok}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="pf-social-screen" aria-hidden>
            <span className="pf-social-play">▶</span>
          </span>
          <span className="pf-social-copy">
            <strong>TikTok</strong>
            <span>Vídeos rápidos de como o site ou o sistema ficou no ar.</span>
            <em>
              Ver no TikTok <ArrowUpRight size={16} />
            </em>
          </span>
        </a>
      </div>
    </section>
  );
}
