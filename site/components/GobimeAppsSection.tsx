import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gobimeApps } from "@/site/content/gobime-apps";
import { BalancedHeading } from "@/site/components/studio/BalancedHeading";

export function GobimeAppsSection() {
  return (
    <section className="r-section r-software-section" id="sistemas" aria-labelledby="sistemas-heading">
      <div className="r-container">
        <div className="r-section-heading r-apps-heading">
          <BalancedHeading id="sistemas-heading" text={gobimeApps.title} />
          <p>{gobimeApps.intro}</p>
          <Link className="r-text-link" href="/sistemas">
            Conhecer plataformas e apps <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="r-apps-grid">
          {gobimeApps.items.map((app) => {
            const upcoming = app.status === "Em breve";
            const body = (
              <>
                <figure className={upcoming && !app.image ? "r-apps-soon" : undefined}>
                  {app.image ? (
                    <Image src={app.image} alt={`Visão do ${app.name}`} width={1600} height={900} unoptimized />
                  ) : (
                    <span>Em breve</span>
                  )}
                  <figcaption>{app.status}</figcaption>
                </figure>
                <div>
                  <h3>{app.name}</h3>
                  <p>{app.description}</p>
                  {!upcoming && <span className="r-text-link">Conhecer <ArrowUpRight size={16} /></span>}
                </div>
              </>
            );
            return upcoming || !app.href ? (
              <article key={app.id} className="r-apps-card r-apps-card-soon">{body}</article>
            ) : (
              <a key={app.id} className="r-apps-card" href={app.href} target="_blank" rel="noopener noreferrer">
                {body}
              </a>
            );
          })}
        </div>
        <div className="r-custom">
          <div>
            <BalancedHeading as="h3" text="Seu processo pede algo próprio?" />
            <p>Também criamos sistemas personalizados a partir da rotina, dos desafios e das pessoas da sua empresa.</p>
          </div>
          <Link className="r-button r-secondary" href="/briefing-sistem">
            Desenhar meu sistema <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
