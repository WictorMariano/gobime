import Image from 'next/image';
import { ArrowRight, ArrowUpRight, MapPin, Megaphone, Search, Sparkles } from 'lucide-react';
import { site } from '@/site/content/site';

const services = [
  { title: 'SEO local', Icon: Search, description: 'Estrutura do site, páginas de serviços e informações consistentes para melhorar sua presença nas buscas da região.' },
  { title: 'GEO para IA', Icon: Sparkles, description: 'Conteúdo claro, respostas úteis e informações confiáveis para ampliar as chances de seu negócio ser encontrado e citado em buscas com IA.' },
  { title: 'Google Maps', Icon: MapPin, description: 'Atualização e otimização do Perfil da Empresa: categorias, serviços, horários, fotos e informações corretas, respeitando as diretrizes do Google.' },
  { title: 'Campanhas locais', Icon: Megaphone, description: 'Estrutura de anúncios com objetivos, públicos da região, mensagens e páginas de destino alinhadas ao seu negócio.' },
];

export function LocalBusinessSection() {
  return <section id="negocios-locais" className="r-section r-local-business" aria-labelledby="negocios-locais-heading">
    <div className="r-container r-local-layout">
      <p className="r-local-kicker"><MapPin size={14} aria-hidden="true" />Presença local</p>
      <h2 id="negocios-locais-heading">Seu negócio mais perto <span>de quem procura.</span></h2>
      <div className="r-local-intro">
        <p>Uma presença local bem cuidada conecta o que sua empresa oferece às pessoas que estão buscando por isso.</p>
        <p>Unimos busca, mapas, inteligência artificial e anúncios em uma estrutura coerente.</p>
      </div>
      <figure className="r-local-image">
        <Image src="/images/google-maps-otimizacao.png" alt="Exemplo ilustrativo de um negócio local no Google: fachada, avaliações, mapa e perfil no celular" fill sizes="(max-width: 900px) 100vw, 52vw" unoptimized />
      </figure>
      <div className="r-local-side">
        <div className="r-local-offers">
          {services.map(({ title, Icon, description }) => <article key={title}>
            <span className="r-local-icon"><Icon size={18} strokeWidth={1.6} aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{description}</p>
            <ArrowUpRight className="r-local-arrow" size={16} aria-hidden="true" />
          </article>)}
        </div>
        <div className="r-local-action">
          <p>Do primeiro diagnóstico à execução: uma estratégia para o seu cenário e a sua região.</p>
          <a className="r-button r-primary" href={site.links.contact} target="_blank" rel="noopener noreferrer">Quero otimizar meu negócio <ArrowRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </div>
  </section>;
}
