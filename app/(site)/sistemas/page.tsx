import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/site/components/SiteHeader";
import { SiteFooter } from "@/site/components/SiteFooter";
import { PageHero } from "@/site/components/studio/PageHero";
import { SistemasCatalog } from "@/site/components/SistemasCatalog";
import { SocialVideoSection } from "@/site/components/SocialVideoSection";
import { AudienceSection } from "@/site/components/audience/AudienceSection";
import { sistemasPage } from "@/site/content/sistemas-page";
import { site } from "@/site/content/site";

export const metadata: Metadata = {
  title: "Sistemas e apps | Gobime",
  description:
    "Sistemas personalizados, plataformas prontas para implementar na sua empresa e desenvolvimento de aplicativos.",
};

export default function SistemasPage() {
  return (
    <div className="r-public-page">
      <SiteHeader />
      <main className="r-page-main r-systems-page">
        <div className="r-container">
          <PageHero
            label={sistemasPage.label}
            title={sistemasPage.title}
            description={sistemasPage.description}
            image="/images/apps-gobime/teseu-space.png"
            imageAlt="Tela completa do Teseu.space, sistema de atendimento comercial da Gobime"
            imageFit="contain"
            imageCaption={sistemasPage.heroExample}
          >
            <a className="r-button r-primary" href="#catalogo">
              Ver projetos
            </a>
            <Link className="r-button r-secondary" href="/briefing-sistem">
              Quero o meu projeto
            </Link>
          </PageHero>
        </div>

        <section className="r-container" aria-labelledby="modelos-heading">
          <div className="r-heading-stack">
            <h2 id="modelos-heading">O que a gente faz aqui.</h2>
            <p>Três caminhos. O briefing mostra qual cabe no seu negócio agora.</p>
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

        <section id="catalogo" className="r-container r-section" aria-labelledby="catalog-title">
          <div className="r-heading-stack">
            <h2 id="catalog-title">{sistemasPage.catalogTitle}</h2>
            <p>{sistemasPage.catalogIntro}</p>
          </div>
          <SistemasCatalog />
          <div className="r-custom">
            <div>
              <h3>Ainda não sabe qual caminho seguir?</h3>
              <p>Envie um briefing. Vamos ver se um sistema pronto atende, se vale personalizar ou se o seu processo pede um app novo.</p>
            </div>
            <Link className="r-button r-primary" href="/briefing-sistem">
              Fazer o diagnóstico
            </Link>
          </div>
        </section>

        <SocialVideoSection />
        <AudienceSection contactHref={site.links.contact} />

        <section className="r-container r-section pf-close">
          <h2>Quer um sistema nessa linha?</h2>
          <p>Conta a rotina. A gente responde com caminho, prazo e o próximo passo.</p>
          <div className="r-actions">
            <Link className="r-button r-primary" href="/briefing-sistem">Começar pelo briefing</Link>
            <a className="r-button r-secondary" href={site.links.contact} target="_blank" rel="noopener noreferrer">
              Falar no WhatsApp
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
