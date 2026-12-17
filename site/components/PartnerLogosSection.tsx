'use client';

import { site } from '@/site/content/site';
import { PortfolioSectionHead } from '@/site/components/portfolio/PortfolioSectionHead';
import { usePublicTheme } from '@/site/components/PublicTheme';
import styles from './partner-logos.module.css';

export function PartnerLogosSection() {
  const { logos } = site.partners;
  const { theme } = usePublicTheme();

  return (
    <section className="r-section r-partners" id="parceiros" aria-labelledby="parceiros-heading">
      <div className="r-container">
        <PortfolioSectionHead
          chip="Empresas parceiras"
          id="parceiros-heading"
          title="Condições para implementar"
          accent="o que há de mais atual."
        >
          Descontos e condições exclusivas para colocar as tecnologias mais atuais no seu projeto ou na sua empresa.
        </PortfolioSectionHead>
        <ul className={styles.grid}>
          {logos.map((logo) => {
            const src = theme === 'dark' && logo.srcDark ? logo.srcDark : logo.src;
            return (
              <li key={logo.name} className={styles.card}>
                <img
                  src={src}
                  alt={`Logotipo da ${logo.name}`}
                  className={styles.logo}
                  data-mono={logo.mono ? 'true' : 'false'}
                />
                <span>{logo.name}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
