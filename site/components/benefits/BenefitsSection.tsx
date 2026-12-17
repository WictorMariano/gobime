'use client';

import { CircularBenefitsCarousel } from '@/site/components/benefits/CircularBenefitsCarousel';
import { BalancedText } from '@/site/components/studio/BalancedHeading';
import { site } from '@/site/content/site';

export function BenefitsSection() {
  const { benefits } = site;

  return (
    <section id="beneficios" className="r-section r-benefits" aria-labelledby="beneficios-heading">
      <div className="r-benefits-intro">
        <h2 id="beneficios-heading">
          <span><BalancedText text={benefits.titleTop} /></span>
          <span><BalancedText text={benefits.titleBottom} /></span>
        </h2>
        <p>{benefits.subtitle}</p>
      </div>
      <div className="r-benefits-stage">
        <CircularBenefitsCarousel items={benefits.items} autoplayInterval={9000} />
      </div>
    </section>
  );
}
