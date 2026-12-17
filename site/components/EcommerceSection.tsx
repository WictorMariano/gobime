import Link from "next/link";
import { ArrowUpRight, Clock3, Layers3, Palette, ShoppingBag } from "lucide-react";
import { StoreMockupCarousel } from "@/site/components/StoreMockupCarousel";

const cards = [
  { title: "Catálogo e checkout", Icon: ShoppingBag },
  { title: "Prazo de 15 a 20 dias", Icon: Clock3 },
  { title: "Visual da sua marca", Icon: Palette },
  { title: "Modelos prontos para adaptar", Icon: Layers3 },
];

export function EcommerceSection() {
  return (
    <section className="r-section r-store" id="loja-virtual" aria-labelledby="loja-virtual-heading">
      <div className="r-container r-store-layout">
        <div className="r-store-copy">
          <p className="r-local-kicker"><ShoppingBag size={14} aria-hidden="true" />Loja virtual</p>
          <h2 id="loja-virtual-heading">Sua vitrine, aberta <span>o tempo todo.</span></h2>
          <p>Montamos a loja com base e templates próprios, personalizada, em 15 a 20 dias.</p>
          <div className="r-store-cards">
            {cards.map(({ title, Icon }) => (
              <article key={title}>
                <span className="r-local-icon"><Icon size={16} strokeWidth={1.6} aria-hidden="true" /></span>
                <h3>{title}</h3>
              </article>
            ))}
          </div>
          <Link className="r-button r-primary" href="/briefing-sites">Quero minha loja virtual <ArrowUpRight size={16} /></Link>
        </div>
        <StoreMockupCarousel />
      </div>
    </section>
  );
}
