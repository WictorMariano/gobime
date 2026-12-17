import type { ReactNode } from 'react';

export function PortfolioSectionHead({
  chip,
  id,
  title,
  accent,
  children,
}: {
  chip?: string;
  id: string;
  title: string;
  accent?: string;
  children: ReactNode;
}) {
  return (
    <div className="pf-head">
      {chip ? <p className="pf-chip">{chip}</p> : null}
      <h2 id={id}>
        {title}
        {accent ? <span> {accent}</span> : null}
      </h2>
      <p>{children}</p>
    </div>
  );
}
