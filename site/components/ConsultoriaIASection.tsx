import Image from 'next/image';
import { site } from '@/site/content/site';
import consultoriaIa from '@/site/imagens gerais/consultoria ia para negocios ilustrada.png';

export function ConsultoriaIASection() {
  const { title, lead, points, cta } = site.services.consultoria;

  return (
    <section className="r-section r-consultoria" id="consultoria-ia" aria-labelledby="consultoria-ia-heading">
      <div className="r-container">
        <div className="r-offer-split">
          <div className="r-offer-copy">
            <h2 id="consultoria-ia-heading">Consultoria IA <span>para negócios.</span></h2>
            <p>{lead}</p>
            <ul className="r-offer-points">
              {points.map((point) => (
                <li key={point.title}>
                  <strong>{point.title}</strong>
                  <span>{point.text}</span>
                </li>
              ))}
            </ul>
            <a className="r-button r-primary" href={site.links.contact} target="_blank" rel="noopener noreferrer">
              {cta}
            </a>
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
  );
}
