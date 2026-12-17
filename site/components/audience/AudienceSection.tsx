'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Check, Layers3, Lightbulb, Search, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { publicExperience } from '@/site/content/public-experience';

const tabIcons = [ShoppingCart, Search, Layers3, Lightbulb];
const tabVisuals = [
  { src: '/images/hero-studio/01-site-restaurante-terra.webp', alt: 'Experiência digital de venda e loja virtual.' },
  { src: '/images/hero-studio/02-site-arquitetura-forma.webp', alt: 'Site institucional apresentado em uma composição editorial.' },
  { src: '/images/hero-studio/05-gestao-nexo-mobile.webp', alt: 'Painel de gestão e operação em diferentes telas.' },
  { src: '/images/hero-studio/03-app-rota-tablet.webp', alt: 'Aplicativo em desenvolvimento exibido em um tablet.' },
];

export function AudienceSection({ contactHref }: { contactHref: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const audience = publicExperience.audiences[activeIndex];
  const visual = tabVisuals[activeIndex];

  return (
    <section className="r-section r-audience" id="para-quem" aria-labelledby="para-quem-heading">
      <div className="r-container">
        <div className="r-section-heading r-audience-heading">
          <h2 id="para-quem-heading">Seu momento é o nosso <span>ponto de partida.</span></h2>
          <p>Cada negócio tem um próximo passo. Encontre o caminho que conversa com o seu.</p>
        </div>

        <div className="r-audience-tabs" role="tablist" aria-label="Caminhos para o seu negócio">
          {publicExperience.audiences.map((item, index) => {
            const Icon = tabIcons[index];
            const isActive = activeIndex === index;
            return (
              <button
                key={item.label}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="audience-panel"
                className="r-audience-tab"
                onClick={() => setActiveIndex(index)}
              >
                <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                <span>{item.label.replace(/^Quero /, '')}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className="r-audience-panel" id="audience-panel" role="tabpanel" aria-live="polite">
          <div className="r-audience-panel-copy">
            <h3>{audience.title} <span>{audience.titleAccent}</span></h3>
            <p className="r-audience-description">{audience.description}</p>

            <div className="r-audience-detail">
              <p><strong>O desafio.</strong> {audience.problem}</p>
              <p><strong>O caminho.</strong> {audience.solution}</p>
            </div>

            <ul className="r-audience-deliverables" aria-label="O que podemos construir">
              {audience.deliverables.map((item) => (
                <li key={item}><Check size={15} aria-hidden="true" />{item}</li>
              ))}
            </ul>

            <Link className="r-button r-primary r-audience-cta" href={audience.href}>
              {audience.cta}<ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <figure className="r-audience-panel-visual">
            <Image src={visual.src} alt={visual.alt} fill sizes="(max-width: 900px) 100vw, 58vw" priority={activeIndex === 0} />
            <figcaption>Um próximo passo com forma, clareza e movimento.</figcaption>
          </figure>
        </div>

        <Link className="r-audience-help r-text-link" href={contactHref}>
          Ainda não sabe por onde começar? Vamos conversar <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
