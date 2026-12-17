import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SiteHeader } from '@/site/components/SiteHeader';
import { SiteFooter } from '@/site/components/SiteFooter';
import { PageHero } from '@/site/components/studio/PageHero';
import { BalancedHeading } from '@/site/components/studio/BalancedHeading';

export const metadata: Metadata = { title: 'Sobre a Gobime | Gobime', description: 'Estratégia, direção visual e tecnologia para dar forma a boas ideias.' };
export default function IdealizadorPage() {
  return <div className="r-public-page"><SiteHeader /><main className="r-container r-page-main">
    <PageHero label="Sobre a Gobime" title="Ideias boas merecem uma forma à altura." description="A Gobime une estratégia, direção visual e tecnologia para criar sites, produtos digitais e sistemas que fazem sentido no mundo real." image="/art/services/consultoria-ia.webp" imageAlt="Mesa de criação com estudos, materiais e luz natural">
      <Link className="r-button r-primary" href="/briefing">Conte sua ideia <ArrowUpRight size={17} /></Link>
    </PageHero>
    <section className="r-section r-about-grid"><article><p className="r-page-label">Como pensamos</p><BalancedHeading text="Clareza em cada escolha." /><p>Começamos pela pergunta certa: o que precisa ficar mais claro, mais desejável ou mais fácil de operar? A partir daí, cada decisão visual e técnica tem um motivo.</p><Link className="r-text-link" href="/briefing">Vamos construir juntos <ArrowUpRight size={17} /></Link></article><article><p className="r-page-label">O que fazemos</p><BalancedHeading text="Da primeira impressão à rotina." /><p>Sites que apresentam valor. Páginas que conduzem à ação. Softwares que organizam o trabalho. E sistemas sob medida quando a operação pede algo próprio.</p><Link className="r-text-link" href="/sistemas">Conhecer os sistemas <ArrowUpRight size={17} /></Link></article></section>
    <section className="r-section r-founder" aria-labelledby="founder-heading">
      <p className="r-page-label">O fundador</p>
      <h2 id="founder-heading">Wictor Mariano da Silva</h2>
      <p>
        A Gobime começa com o Wictor. Ele veio do mundo cripto, onde aprendeu que produto bom é o que a pessoa entende e usa sem enrolação.
        O gosto por criar sites deixou de ser hobby e virou ofício: desenhar, programar e colocar no ar. A Gobime nasceu daí, para empresas terem presença e sistema com a mesma clareza.
      </p>
    </section>
  </main><SiteFooter /></div>;
}
