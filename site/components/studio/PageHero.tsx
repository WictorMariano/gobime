import type { ReactNode } from 'react';
import Image from 'next/image';
import { BalancedHeading } from './BalancedHeading';

export function PageHero({ label, title, description, image, imageAlt, children }: { label: string; title: string; description: string; image?: string; imageAlt?: string; children?: ReactNode }) {
  return <header className={'r-page-hero' + (image ? ' r-page-hero-visual' : '')}>
    <div><p className="r-page-label">{label}</p><BalancedHeading as="h1" text={title} /><p className="r-page-lead">{description}</p>{children && <div className="r-actions">{children}</div>}</div>
    {image && <figure><Image unoptimized src={image} alt={imageAlt ?? ''} width={1536} height={1024} loading="eager" /><figcaption>Composição ilustrativa · Estúdio Gobime</figcaption></figure>}
  </header>;
}
