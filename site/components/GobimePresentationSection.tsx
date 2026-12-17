import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { site } from '@/site/content/site';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';
import { publicExperience } from '@/site/content/public-experience';
import { PresentationVideo } from '@/site/components/PresentationVideo';
import thumbnailCartaDeVenda from '@/site/imagens gerais/thumbneil carta de venda.png';

export function GobimePresentationSection() {
  return <section className="r-section r-gobime-presentation" id="conheca-gobime" aria-labelledby="conheca-gobime-heading">
    <div className="r-container">
      <div className="r-presentation-heading">
        <BalancedHeading id="conheca-gobime-heading" text="Como a Gobime constrói o próximo passo." />
        <p>Um olhar sobre o jeito de criar sites, aplicativos e sistemas que deixam a empresa mais clara, produtiva e pronta para crescer.</p>
      </div>
      <PresentationVideo videoId={publicExperience.presentationYouTubeId} thumbnail={thumbnailCartaDeVenda} />
      <div className="r-presentation-actions"><Link className="r-button r-primary" href={site.links.brief}>Vamos conversar sobre seu projeto<ArrowRight size={21} aria-hidden="true" /></Link></div>
    </div>
  </section>;
}
