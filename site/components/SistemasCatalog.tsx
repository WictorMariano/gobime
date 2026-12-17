'use client';

import { useState } from 'react';
import { AppFolderCard } from '@/site/components/apps/AppFolderCard';
import { AppShowcaseModal, type ShowcaseCase } from '@/site/components/apps/AppShowcaseModal';
import { usePublicTheme } from '@/site/components/PublicTheme';
import { gobimeApps } from '@/site/content/gobime-apps';
import { site } from '@/site/content/site';

const cases: ShowcaseCase[] = gobimeApps.items.map((app) => ({
  id: app.id,
  name: app.name,
  category: app.category,
  summary: app.summary,
  image: app.image,
  status: app.status,
  href: app.href || undefined,
  primaryLabel: 'Ver o projeto',
  extraLinks: app.href
    ? [{ label: 'Behance', href: site.links.behance }]
    : [],
  videoHref: app.id === 'clickepico' || app.id === 'teseu' ? site.links.youtube : undefined,
  cropTop: true,
}));

export function SistemasCatalog() {
  const { theme } = usePublicTheme();
  const tone = theme === 'light' ? 'light' : 'dark';
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <>
      <div className="r-apps-folders">
        {gobimeApps.items.map((app, index) => (
          <AppFolderCard
            key={app.id}
            name={app.name}
            description={app.description}
            image={app.image}
            status={app.status}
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
    </>
  );
}
