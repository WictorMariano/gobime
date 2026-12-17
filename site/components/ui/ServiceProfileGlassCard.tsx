import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';
import { AppCreateAnimation } from '@/site/components/ui/AppCreateAnimation';
import type { ServiceItem } from './ServiceShrinkCard';
import lp1 from '@/site/imagens-lp/1.png';
import lp2 from '@/site/imagens-lp/2.png';
import lp3 from '@/site/imagens-lp/3.png';
import institucional1 from '@/site/imagens-institucional/a1.png';
import institucional2 from '@/site/imagens-institucional/b2.png';
import institucional3 from '@/site/imagens-institucional/c3.png';
import sistema1 from '@/site/img sistemas/7.png';
import sistema2 from '@/site/img sistemas/8.png';
import sistema3 from '@/site/img sistemas/9.png';

const images: Record<string, (StaticImageData | string)[]> = {
  'Landing Pages': [lp1, lp2, lp3],
  'Sites Institucionais': [institucional1, institucional2, institucional3],
  'Sistemas Web': [sistema1, sistema2, sistema3],
};

export function ServiceProfileGlassCard({ item, learnMoreHref = '#contato', className = '', id }: {
  item: ServiceItem; learnMoreHref?: string; className?: string; index?: number; id?: string;
}) {
  const pool = images[item.title] || images['Landing Pages'];
  const app = item.title === 'Aplicativos sob medida';
  const sistemas = item.title === 'Sistemas Web';
  const external = !learnMoreHref.startsWith('/') && !learnMoreHref.startsWith('#');
  const visual = app ? (
    <Link
      className="r-service-fan r-service-fan-single r-service-fan-app"
      href={learnMoreHref}
      aria-label={'Conhecer ' + item.title}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      <span className="r-service-leaf" data-leaf="0">
        <AppCreateAnimation />
      </span>
    </Link>
  ) : (
    <Link
      className={'r-service-fan' + (sistemas ? ' r-service-fan-sistemas' : '')}
      href={learnMoreHref}
      aria-label={'Conhecer ' + item.title}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      {pool.map((src, index) => (
        <span className="r-service-leaf" data-leaf={index} key={index}>
          <Image
            src={src}
            alt={index === 0 ? 'Exemplo visual de ' + item.title.toLocaleLowerCase('pt-BR') : ''}
            fill
            sizes="(max-width:680px) 86vw, (max-width:1100px) 42vw, 190px"
            loading="lazy"
            style={{ objectFit: 'cover', objectPosition: 'top center' }}
          />
        </span>
      ))}
    </Link>
  );

  return (
    <article id={id} className={'service-profile-card r-service-stack ' + className}>
      <BalancedHeading as="h3" text={item.title} />
      {visual}
      <p>{item.description}</p>
      <Link
        className="r-service-cta"
        href={learnMoreHref}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        aria-label={'Saiba mais sobre ' + item.title}
      >
        Saiba mais
      </Link>
    </article>
  );
}
