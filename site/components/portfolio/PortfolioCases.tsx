'use client';

import { useMemo, useState } from 'react';
import { AppFolderCard } from '@/site/components/apps/AppFolderCard';
import { AppShowcaseModal } from '@/site/components/apps/AppShowcaseModal';
import { usePublicTheme } from '@/site/components/PublicTheme';
import {
  allPortfolioProjects,
  portfolioCategories,
  projectCategory,
  toPortfolioShowcase,
  type PortfolioCategory,
} from '@/site/lib/portfolio';

export function PortfolioCases() {
  const { theme } = usePublicTheme();
  const tone = theme === 'light' ? 'light' : 'dark';
  const [category, setCategory] = useState<PortfolioCategory>('institucional');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const cases = useMemo(
    () =>
      allPortfolioProjects()
        .filter((project) => projectCategory(project.service) === category)
        .map(toPortfolioShowcase),
    [category],
  );
  const active = portfolioCategories.find((item) => item.id === category);

  return (
    <section className="r-container r-section pf-cases" aria-labelledby="portfolio-cases-title">
      <div className="pf-cases-intro">
        <p className="pf-chip">Os projetos</p>
        <h2 id="portfolio-cases-title">Explore o que a gente já <span>construiu.</span></h2>
        <p>Abra o ficheiro, escolha o tipo e veja de perto os sites, lojas e sistemas que saíram do briefing.</p>
      </div>
      <div className="pf-file" role="tablist" aria-label="Ficheiro de projetos">
        {portfolioCategories.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`pf-tab-${item.id}`}
            aria-selected={category === item.id}
            aria-controls={`pf-panel-${item.id}`}
            tabIndex={category === item.id ? 0 : -1}
            onClick={() => {
              setCategory(item.id);
              setActiveIndex(null);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {active ? <p className="pf-tab-summary">{active.summary}</p> : null}
      <div
        className="r-apps-folders"
        role="tabpanel"
        id={`pf-panel-${category}`}
        aria-labelledby={`pf-tab-${category}`}
      >
        {cases.map((item, index) => (
          <AppFolderCard
            key={item.id}
            name={item.name}
            description={item.summary}
            image={item.image}
            status={item.status ?? item.category}
            onOpen={() => setActiveIndex(index)}
            forceClosed={activeIndex === null}
            tone={tone}
            crop="top"
            appearDelay={index * 70}
          />
        ))}
      </div>
      <AppShowcaseModal
        apps={cases}
        index={activeIndex}
        onIndexChange={setActiveIndex}
        onClose={() => setActiveIndex(null)}
        tone={tone}
      />
    </section>
  );
}
