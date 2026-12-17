import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/site/components/SiteFooter";
import { SiteHeader } from "@/site/components/SiteHeader";
import { consultoriaIaPage } from "@/site/content/consultoria-ia-page";
import { site } from "@/site/content/site";
import consultoriaIa from "@/site/imagens gerais/consultoria ia para negocios ilustrada.png";
import styles from "./consultoria-ia.module.css";

export function ConsultoriaIaPage() {
  const { hero, about, operation, media, management, stack, steps, close } = consultoriaIaPage;

  return (
    <div className="r-public-page">
      <SiteHeader />
      <main className={styles.page}>
        <section className={styles.hero} aria-labelledby="consultoria-hero-title">
          <div className={`r-container ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <h1 id="consultoria-hero-title">{hero.title}</h1>
              <p>{hero.lead}</p>
              <div className="r-actions">
                <a className="r-button r-primary" href={site.links.contact} target="_blank" rel="noopener noreferrer">
                  {hero.primaryCta}
                </a>
                <a className="r-button r-secondary" href="#usos">
                  {hero.secondaryCta}
                </a>
              </div>
            </div>
            <ul className={styles.heroUses} aria-label="O que a IA pode fazer na empresa">
              {hero.uses.map((use) => (
                <li key={use}>{use}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="r-section r-consultoria" aria-labelledby="consultoria-ia-heading">
          <div className="r-container">
            <div className="r-offer-split">
              <div className="r-offer-copy">
                <h2 id="consultoria-ia-heading">
                  {about.title} <span>{about.titleAccent}</span>
                </h2>
                <p>{about.lead}</p>
                <ul className="r-offer-points">
                  {about.points.map((point) => (
                    <li key={point.title}>
                      <strong>{point.title}</strong>
                      <span>{point.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <figure className="r-offer-visual">
                <Image
                  src={consultoriaIa}
                  alt="Estudo ilustrativo de consultoria de IA para negócios"
                  sizes="(max-width: 900px) 86vw, 42vw"
                />
              </figure>
            </div>
          </div>
        </section>

        <section id="usos" className={styles.band} aria-labelledby="operacao-title">
          <div className={`r-container ${styles.asymmetric}`}>
            <header className={styles.blockHead}>
              <p className={styles.kicker}>{operation.kicker}</p>
              <h2 id="operacao-title">{operation.title}</h2>
              <p>{operation.lead}</p>
            </header>
            <ul className={styles.dense}>
              {operation.items.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.bandAlt} aria-labelledby="midia-title">
          <div className={`r-container ${styles.asymmetric} ${styles.asymmetricFlip}`}>
            <ul className={styles.dense}>
              {media.items.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
            <header className={styles.blockHead}>
              <p className={styles.kicker}>{media.kicker}</p>
              <h2 id="midia-title">{media.title}</h2>
              <p>{media.lead}</p>
            </header>
          </div>
        </section>

        <section className={styles.band} aria-labelledby="gestao-title">
          <div className={`r-container ${styles.asymmetric}`}>
            <header className={styles.blockHead}>
              <p className={styles.kicker}>{management.kicker}</p>
              <h2 id="gestao-title">{management.title}</h2>
              <p>{management.lead}</p>
            </header>
            <ul className={styles.dense}>
              {management.items.map((item) => (
                <li key={item.title}>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.stack} aria-labelledby="stack-title">
          <div className="r-container">
            <h2 id="stack-title">{stack.title}</h2>
            <p className={styles.stackLead}>{stack.lead}</p>
            <div className={styles.stackPair}>
              {stack.points.map((point) => (
                <article key={point.title}>
                  <h3>{point.title}</h3>
                  <p>{point.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.steps} aria-labelledby="etapas-title">
          <div className="r-container">
            <header className={styles.stepsHead}>
              <h2 id="etapas-title">{steps.title}</h2>
              <p>{steps.lead}</p>
            </header>
            <ol className={styles.stepList}>
              {steps.items.map((item) => (
                <li key={item.n}>
                  <span>{item.n}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.close} aria-labelledby="consultoria-close-title">
          <div className={`r-container ${styles.closeGrid}`}>
            <div className={styles.closeCopy}>
              <h2 id="consultoria-close-title">{close.title}</h2>
              <p className={styles.closeLine}>{close.line}</p>
              <p className={styles.closeLead}>{close.lead}</p>
              <div className="r-actions">
                <Link className="r-button r-primary" href={site.links.brief}>
                  {close.briefCta}
                </Link>
                <a className="r-button r-secondary" href={site.links.contact} target="_blank" rel="noopener noreferrer">
                  {close.whatsappCta}
                </a>
              </div>
            </div>
            <ul className={styles.closeSignals} aria-label="Como começar">
              {close.signals.map((signal) => (
                <li key={signal.title}>
                  <strong>{signal.title}</strong>
                  <span>{signal.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
