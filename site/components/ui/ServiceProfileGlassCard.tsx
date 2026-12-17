import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';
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
import consultoriaEmpresas from '@/site/img serviços/consultoria para empresas.png';
import resultadoReal from '@/site/imagens porque gobime/resultado real.png';
import conversaDireta from '@/site/imagens porque gobime/conversa direta.png';

const images: Record<string, (StaticImageData | string)[]> = {
  'Landing Pages': [lp1, lp2, lp3],
  'Sites Institucionais': [institucional1, institucional2, institucional3],
  'Sistemas Web': [sistema1, sistema2, sistema3],
  'Consultoria IA para negócios': [consultoriaEmpresas, resultadoReal, conversaDireta],
  'Aplicativos sob medida': ['/images/servicos/criando-app-verde.png'],
  'Vídeos comerciais': ['/images/servicos/videos-comerciais-mockup.png'],
};
export function ServiceProfileGlassCard({ item, learnMoreHref = '#contato', className = '', id }: {
  item: ServiceItem; learnMoreHref?: string; className?: string; index?: number; id?: string;
}) {
  const pool = images[item.title] || images['Landing Pages'];
  const single = pool.length === 1;
  const external = !learnMoreHref.startsWith('/') && !learnMoreHref.startsWith('#');
  return <article id={id} className={'service-profile-card r-service-stack ' + className}>
    <BalancedHeading as="h3" text={item.title} />
    <Link className={'r-service-fan' + (single ? ' r-service-fan-single' : '') + (!single && typeof pool[0] === 'string' ? ' r-service-fan-art' : '')} href={learnMoreHref} aria-label={'Conhecer ' + item.title} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      {pool.map((src, index) => <span className="r-service-leaf" data-leaf={index} key={index}>
        <Image src={src} alt={index === 0 ? (typeof src === 'string' ? 'Estudo ilustrativo de ' : 'Exemplo visual de ') + item.title.toLocaleLowerCase('pt-BR') : ''} fill sizes="(max-width:600px) 48vw, (max-width:900px) 24vw, 190px" loading="lazy" />
      </span>)}
    </Link>
    <p>{item.description}</p>
    <Link className="r-service-cta" href={learnMoreHref} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} aria-label={'Saiba mais sobre ' + item.title}>Saiba mais</Link>
  </article>;
}
