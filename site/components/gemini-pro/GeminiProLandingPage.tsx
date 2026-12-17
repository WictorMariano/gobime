import React from "react";
import { Check, Minus } from "lucide-react";
import { BrandSymbol } from "@/components/brand-symbol";
import {
  geminiProLanding as copy,
  geminiProOffer,
} from "@/site/content/gemini-pro-18-meses";
import { GeminiProCheckoutLink } from "./GeminiProCheckoutLink";
import { GeminiProShowcase } from "./GeminiProShowcase";
import { GeminiProStickyCta } from "./GeminiProStickyCta";
import { GeminiProTracker } from "./GeminiProTracker";
import styles from "./gemini-pro.module.css";

function Cell({ value }: { value: boolean | string }) {
  if (typeof value === "string") return value;
  return value ? <Check className={styles.check} size={18} aria-label="Incluído" /> : <Minus className={styles.dash} size={18} aria-label="Não incluído" />;
}

export function GeminiProLandingPage() {
  return (
    <div className={styles.root} data-page="gemini-pro">
      <GeminiProTracker />
      <header className={styles.header}>
        <div className={`${styles.wrap} ${styles.headerInner}`}>
          <a className={styles.logo} href="#hero" aria-label="Oferta Gemini Pro, início">
            <BrandSymbol theme="light" />
            GOBIME
          </a>
          <nav className={styles.nav} aria-label="Seções da oferta">
            {copy.nav.map((item) => (
              <a key={item.href} href={item.href}>{item.label}</a>
            ))}
          </nav>
          <GeminiProCheckoutLink className={`${styles.cta} ${styles.headerCta}`} source="header">
            {copy.hero.cta}
          </GeminiProCheckoutLink>
        </div>
      </header>

      <main>
        <section id="hero" className={styles.wrap}>
          <div className={styles.hero}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>{copy.hero.eyebrow}</p>
              <h1>{copy.hero.title}</h1>
              <p className={styles.lead}>{copy.hero.description}</p>
              <ul className={styles.pills}>
                {copy.hero.pills.map((pill) => <li key={pill}>{pill}</li>)}
              </ul>
              <div className={styles.priceBlock}>
                <p className={styles.price}>{geminiProOffer.price}</p>
                <p>{copy.hero.priceNote}</p>
              </div>
              <GeminiProCheckoutLink source="hero">{copy.hero.cta}</GeminiProCheckoutLink>
            </div>
            <div className={styles.heroVisual} aria-hidden="true">
              {/* eslint-disable-next-line next/no-img-element */}
              <img className={styles.sparkle} src="/images/gemini-pro/icon-gemini.png" alt="" width={220} height={220} />
              <span className={styles.chip}>Imagens</span>
              <span className={styles.chip}>Vídeo</span>
              <span className={styles.chip}>Documentos</span>
            </div>
          </div>
        </section>

        <section className={styles.section} id="possibilidades">
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <p className={styles.eyebrow}>{copy.possibilities.eyebrow}</p>
              <h2>{copy.possibilities.title}</h2>
              <p className={styles.lead}>{copy.possibilities.subtitle}</p>
            </div>
            <div className={styles.grid4}>
              {copy.possibilities.items.map((item) => (
                <article key={item.title} className={styles.card}>
                  {/* eslint-disable-next-line next/no-img-element */}
                  <img src={item.image} alt="" width={960} height={640} />
                  <h3>{item.title}</h3>
                  <p className={styles.muted}>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.mist}`} id="recursos">
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <p className={styles.eyebrow}>{copy.ecosystem.eyebrow}</p>
              <h2>{copy.ecosystem.title}</h2>
            </div>
            <div className={styles.grid3}>
              {copy.ecosystem.items.map((item) => (
                <article key={item.title} className={styles.tool}>
                  {/* eslint-disable-next-line next/no-img-element */}
                  <img src={item.icon} alt="" width={40} height={40} />
                  <h3>{item.title}</h3>
                  <p className={styles.muted}>{item.description}</p>
                </article>
              ))}
            </div>
            <p className={styles.note}>{copy.ecosystem.note}</p>
          </div>
        </section>

        <section className={`${styles.section} ${styles.dark}`} id="vitrine">
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <p className={styles.eyebrow}>{copy.showcase.eyebrow}</p>
              <h2>{copy.showcase.title}</h2>
            </div>
            <GeminiProShowcase />
          </div>
        </section>

        <section className={`${styles.section} ${styles.dark}`} id="masterclass">
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <p className={styles.eyebrow}>{copy.masterclass.eyebrow}</p>
              <h2>{copy.masterclass.title}</h2>
              <p className={styles.lead}>{copy.masterclass.subtitle}</p>
            </div>
            <div className={styles.course}>
              <div className={styles.cover}>
                <p className={styles.eyebrow}>{copy.masterclass.courseNote}</p>
                <strong>{copy.masterclass.courseTitle}</strong>
              </div>
              <div className={styles.modules}>
                {copy.masterclass.modules.map((module) => (
                  <article key={module} className={styles.module}>{module}</article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} id="publico">
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <p className={styles.eyebrow}>{copy.audiences.eyebrow}</p>
              <h2>{copy.audiences.title}</h2>
            </div>
            <div className={styles.audienceGrid}>
              {copy.audiences.items.map((item) => (
                <article key={item.title} className={styles.audience}>
                  <h3>{item.title}</h3>
                  <p className={styles.muted}>{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.mist}`} id="comparativo">
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <p className={styles.eyebrow}>{copy.comparison.eyebrow}</p>
              <h2>{copy.comparison.title}</h2>
            </div>
            <table className={styles.compare}>
              <caption className={styles.srOnly}>Comparativo da oferta</caption>
              <thead>
                <tr>{copy.comparison.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
              </thead>
              <tbody>
                {copy.comparison.rows.map(([benefit, isolated, ours]) => (
                  <tr key={benefit}>
                    <th scope="row">{benefit}</th>
                    <td><Cell value={isolated} /></td>
                    <td><Cell value={ours} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.section} id="como-funciona">
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <p className={styles.eyebrow}>{copy.steps.eyebrow}</p>
              <h2>{copy.steps.title}</h2>
            </div>
            <div className={styles.grid3}>
              {copy.steps.items.map((item, index) => (
                <article key={item.title} className={styles.step}>
                  <p className={styles.eyebrow}>0{index + 1}</p>
                  <h3>{item.title}</h3>
                  <p className={styles.muted}>{item.description}</p>
                </article>
              ))}
            </div>
            <p className={styles.note}>{copy.steps.note}</p>
          </div>
        </section>

        <section className={`${styles.section} ${styles.mist}`} id="oferta">
          <div className={styles.wrap}>
            <article className={styles.offerCard}>
              <div>
                <p className={styles.eyebrow}>{copy.offer.eyebrow}</p>
                <h2>{copy.offer.title}</h2>
                <p className={styles.lead}>{copy.offer.packageName}</p>
                <ul className={styles.included}>
                  {copy.offer.included.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div>
                <p className={styles.price}>{geminiProOffer.price}</p>
                <p className={styles.muted}>Equivalente a aproximadamente {geminiProOffer.monthlyEquivalent} por mês durante {geminiProOffer.duration}.</p>
                <GeminiProCheckoutLink source="offer">{copy.offer.cta}</GeminiProCheckoutLink>
                <p className={styles.note}>{copy.offer.disclaimer}</p>
              </div>
            </article>
          </div>
        </section>

        <section className={styles.section} id="faq">
          <div className={styles.wrap}>
            <div className={styles.sectionHead}>
              <p className={styles.eyebrow}>Perguntas frequentes</p>
              <h2>Tudo o que você precisa saber antes de comprar.</h2>
            </div>
            <div className={styles.faq}>
              {copy.faq.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.close}`} id="cta-final">
          <div className={styles.wrap}>
            <h2>{copy.close.title}</h2>
            <p className={styles.lead}>{copy.close.subtitle}</p>
            <GeminiProCheckoutLink source="close">{copy.close.cta}</GeminiProCheckoutLink>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.wrap}>
          <p>{copy.footer.disclaimer}</p>
          <div className={styles.footerRow}>
            <p>© {new Date().getFullYear()} Gobime. {copy.footer.legalPending}</p>
            <a href={geminiProOffer.supportWhatsApp} target="_blank" rel="noopener noreferrer">{copy.footer.supportLabel}</a>
          </div>
        </div>
      </footer>
      <GeminiProStickyCta />
    </div>
  );
}
