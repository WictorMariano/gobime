import type { ReactNode } from "react";
import { MessageCircle, MousePointerClick, ShieldCheck } from "lucide-react";
import { site } from "@/site/content/site";
import { Reveal } from "@/site/components/ui/Reveal";
import { HeroPrismCta } from "@/site/components/ui/HeroPrismCta";
import { BalancedHeading } from "@/site/components/studio/BalancedHeading";

function FinalCtaMarqueeItem() {
  return (
    <div className="flex items-center gap-8 px-5">
      <span>Diagnóstico Da Marca</span>
      <span className="final-cta-mark">✦</span>
      <span>Funil Com Clareza</span>
      <span className="final-cta-mark">✦</span>
      <span>Página Pronta Para Converter</span>
      <span className="final-cta-mark">✦</span>
      <span>Estrutura Digital De Verdade</span>
      <span className="final-cta-mark">✦</span>
    </div>
  );
}

function FinalCtaPill({ icon, children }: { icon: ReactNode; children: string }) {
  return (
    <span className="final-cta-pill inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold sm:text-sm">
      <span className="final-cta-pill-icon">{icon}</span>
      {children}
    </span>
  );
}

export function FinalCtaSection() {
  return (
    <section id="contato" className="relative z-[1] mt-20 scroll-mt-24 md:mt-28" aria-labelledby="cta-heading">
      <Reveal>
        <div className="final-cta-shell relative isolate min-h-[70vh] w-full overflow-hidden px-4 py-16 text-center sm:px-6 md:py-24">
          <div className="final-cta-aurora absolute left-1/2 top-1/2 -z-10 h-[36rem] w-[80rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" />
          <div className="final-cta-grid absolute inset-0 -z-10" />
          <div className="final-cta-giant absolute -bottom-8 left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap" aria-hidden>
            GOBIME
          </div>

          <div className="final-cta-ribbon absolute left-1/2 top-8 w-[120%] -translate-x-1/2 -rotate-2 overflow-hidden py-3">
            <div className="final-cta-marquee flex w-max text-xs font-bold uppercase tracking-[0.25em]">
              <FinalCtaMarqueeItem />
              <FinalCtaMarqueeItem />
              <FinalCtaMarqueeItem />
              <FinalCtaMarqueeItem />
            </div>
          </div>

          <div className="relative z-10 mx-auto mt-16 flex w-full max-w-5xl flex-col items-center">
            <BalancedHeading id="cta-heading" className="final-cta-heading" text="Pronto pra começar?" />
            <p className="final-cta-lead mx-auto mt-5 max-w-2xl text-sm leading-relaxed sm:text-base">
              Envie seu briefing ou fale com a gente pelo WhatsApp. A gente entende o cenário, aponta o caminho e responde em até 24 horas.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <FinalCtaPill icon={<MousePointerClick className="h-4 w-4" />}>Briefing Rápido</FinalCtaPill>
              <FinalCtaPill icon={<ShieldCheck className="h-4 w-4" />}>Sem Compromisso Inicial</FinalCtaPill>
              <FinalCtaPill icon={<MessageCircle className="h-4 w-4" />}>Retorno Em Até 24h</FinalCtaPill>
            </div>

            <div className="mt-10">
              <HeroPrismCta href={site.links.whatsapp}>Falar No WhatsApp</HeroPrismCta>
            </div>

            <div className="mt-10 grid w-full gap-3 text-left sm:grid-cols-3">
              <div className="final-cta-step">
                <p>Diagnóstico</p>
                <p>Entendemos seu cenário e montamos a direção ideal para seu momento.</p>
              </div>
              <div className="final-cta-step">
                <p>Direcionamento</p>
                <p>Você recebe uma visão clara de estrutura, prioridade e próximos passos.</p>
              </div>
              <div className="final-cta-step">
                <p>Execução</p>
                <p>Partimos para construção com foco em conversão e crescimento real.</p>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
