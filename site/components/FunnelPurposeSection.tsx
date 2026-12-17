import Image from 'next/image';
import Link from 'next/link';
import { Eye, MessageCircle, Presentation } from 'lucide-react';
import { site } from '@/site/content/site';

const processSteps = [
  { title: 'Atrair a atenção', text: 'Uma mensagem que conversa com a necessidade de quem chega.', Icon: Eye },
  { title: 'Apresentar a oferta', text: 'Conteúdo e páginas que explicam valor com clareza.', Icon: Presentation },
  { title: 'Facilitar o contato', text: 'Um próximo passo simples, do interesse à conversa ou compra.', Icon: MessageCircle },
] as const;

export function FunnelPurposeSection() {
  return (
    <div className="r-process">
      <div className="r-process-art">
        <div className="r-process-art-dark">
          <Image unoptimized src="/images/fluxo-vendas/fluxo-vendas-dark.png" alt="Fluxo de vendas da atração até a venda" loading="lazy" width={1122} height={1402} />
        </div>
        <div className="r-process-art-light">
          <Image unoptimized src="/images/fluxo-vendas/fluxo-vendas-light.png" alt="Fluxo de vendas da atração até a venda" loading="lazy" width={1122} height={1402} />
        </div>
      </div>
      <div className="r-process-copy">
        <h2 id="etapas-funil">Cada etapa tem um <span>propósito.</span></h2>
        <p>{site.services.funnelIntro}</p>
        <ol>{processSteps.map(({ title, text, Icon }) => (
          <li key={title}>
            <span className="r-process-icon"><Icon size={18} strokeWidth={1.6} aria-hidden="true" /></span>
            <div>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </li>
        ))}</ol>
        <p className="r-process-niches">Estruturas completas para lançamentos, venda direta, e-commerce e outros modelos de negócio.</p>
        <Link className="r-button r-primary" href="/briefing-sites">Planejar minha estrutura</Link>
      </div>
    </div>
  );
}
