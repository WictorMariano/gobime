import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/site/components/SiteHeader";
import { SiteFooter } from "@/site/components/SiteFooter";
import { PageHero } from "@/site/components/studio/PageHero";
import { BalancedHeading } from "@/site/components/studio/BalancedHeading";
import { gobimeApps } from "@/site/content/gobime-apps";
import { sistemasPage } from "@/site/content/sistemas-page";

export const metadata: Metadata = {
  title: "Sistemas e apps | Gobime",
  description:
    "Plataformas e aplicativos prontos da Gobime, com opção de contratação anual, licença para personalizar ou um sistema criado do zero.",
};

export default function SistemasPage() {
  return (
    <div className="r-public-page">
      <SiteHeader />
      <main className="r-container r-page-main r-systems-page">
        <PageHero
          label={sistemasPage.label}
          title={sistemasPage.title}
          description={sistemasPage.description}
          image="/images/apps-gobime/teseu-space.png"
          imageAlt="Visão do Teseu.space, sistema de atendimento comercial da Gobime"
        >
          <a className="r-button r-primary" href="#catalogo">
            Ver os apps prontos <ArrowUpRight size={17} />
          </a>
          <Link className="r-button r-secondary" href="/briefing-sistem">
            Contar o que eu preciso
          </Link>
        </PageHero>

        <section aria-labelledby="modelos-heading">
          <div className="r-section-heading">
            <BalancedHeading id="modelos-heading" text="Três formas de contratar." />
            <p>A Gobime implementa o que já existe, adapta o que precisa mudar ou constrói o que ainda não tem nome.</p>
          </div>
          <div className="r-systems-models">
            {sistemasPage.models.map((model) => (
              <article key={model.title} className="r-systems-model">
                <h3>{model.title}</h3>
                <p>{model.description}</p>
              </article>
            ))}
          </div>
          <p className="r-systems-note">{sistemasPage.note}</p>
        </section>

        <section id="catalogo" className="r-section" aria-labelledby="catalog-title">
          <div className="r-section-heading r-apps-heading">
            <BalancedHeading id="catalog-title" text={sistemasPage.catalogTitle} />
            <p>{sistemasPage.catalogIntro}</p>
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
              <BalancedHeading as="h3" text="Ainda não sabe qual caminho seguir?" />
              <p>Envie um briefing. Vamos ver se um app pronto atende, se vale personalizar ou se o seu processo pede um sistema novo.</p>
            </div>
            <Link className="r-button r-primary" href="/briefing-sistem">
              Fazer o diagnóstico <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
