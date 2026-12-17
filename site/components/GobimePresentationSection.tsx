import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { site } from '@/site/content/site';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';
import { publicExperience } from '@/site/content/public-experience';

export function GobimePresentationSection() {
  const videoId = publicExperience.presentationYouTubeId;
  const hasVideo = /^[A-Za-z0-9_-]{11}$/.test(videoId);
  return <section className="r-section r-gobime-presentation" id="conheca-gobime" aria-labelledby="conheca-gobime-heading">
    <div className="r-container">
      <div className="r-presentation-heading">
        <BalancedHeading id="conheca-gobime-heading" text="Como a Gobime constrói o próximo passo." />
        <p>Um olhar sobre o jeito de criar sites, aplicativos e sistemas que deixam a empresa mais clara, produtiva e pronta para crescer.</p>
      </div>
      <div className="r-presentation-video">
        {hasVideo ? <iframe src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&controls=1`} title="Conheça a Gobime: vídeo de apresentação" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen /> : <>
          <Image src="/images/hero-studio/03-app-rota-tablet.webp" alt="Estudo de um aplicativo em um tablet, representando o processo de criação da Gobime" fill sizes="(max-width: 768px) 100vw, 1320px" />
          <div className="r-presentation-caption"><span>Vídeo de apresentação em breve</span></div>
        </>}
      </div>
      <div className="r-presentation-actions"><Link className="r-button r-primary" href={site.links.brief}>Vamos conversar sobre seu projeto<ArrowRight size={21} aria-hidden="true" /></Link></div>
    </div>
  </section>;
}
