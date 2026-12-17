"use client";

import { Check, Gauge, Target, Trophy } from "lucide-react";
import Image from "next/image";
import { useState, type CSSProperties, type PointerEvent } from "react";

import { BalancedText } from "@/site/components/studio/BalancedHeading";
import { BackgroundOrbs } from "@/site/components/BackgroundOrbs";
import { FunnelPurposeSection } from "@/site/components/FunnelPurposeSection";
import { SiteFooter } from "@/site/components/SiteFooter";
import { SiteHeader } from "@/site/components/SiteHeader";
import { HeroPrismCta } from "@/site/components/ui/HeroPrismCta";
import { pacotesAtomicosPage } from "@/site/content/pacotes-atomicos";
import paginasFunil from "@/site/imagem pagina funil/paginas.png";
import { cn } from "@/site/lib/cn";

import { site } from "@/site/content/site";

const PACOTES_ATOMICOS_WHATSAPP_LINK = site.links.whatsapp;

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <Check
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--gobime-neon)]"
            aria-hidden
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function AtomicoPricingCard({
  name,
  focus,
  steps,
  price,
  featured,
}: {
  name: string;
  focus: readonly string[];
  steps: readonly string[];
  price: string;
  featured?: boolean;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const style = {
    transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(${active ? "-6px" : "0px"})`,
    transition: active
      ? "transform 110ms ease-out"
      : "transform 380ms cubic-bezier(0.22, 1, 0.36, 1)",
  } satisfies CSSProperties;

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    setTilt({
      x: ((50 - py) / 50) * 10,
      y: ((px - 50) / 50) * 10,
    });
  }

  function onPointerLeave() {
    setActive(false);
    setTilt({ x: 0, y: 0 });
  }

  return (
    <div className="group [perspective:1300px]">
      <article
        style={style}
        onPointerEnter={() => setActive(true)}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className={cn(
          "relative overflow-hidden rounded-2xl border p-5 text-white will-change-transform",
          "bg-[linear-gradient(100deg,#131313_0%,#1e1e1e_52%,#151515_100%)]",
          featured
            ? "border-[var(--gobime-action)]/70 shadow-[0px_-13px_220px_0px_rgba(23,123,69,0.75)]"
            : "border-neutral-800"
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent,rgba(23,123,69,0.35),transparent)] opacity-30" />
        <div className="pointer-events-none absolute -left-[120%] inset-y-0 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-all duration-700 group-hover:left-[130%] group-hover:opacity-100" />
        <div className="relative">
          <div className="flex items-start justify-between gap-2">
            <h3 className="r-package-name text-2xl font-semibold"><BalancedText text={name} /></h3>
            {featured ? (
              <span className="rounded-full border border-[var(--gobime-brand)]/50 bg-[var(--gobime-action)]/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--gobime-neon-soft)]">
                Destaque
              </span>
            ) : null}
          </div>

          <p className="mt-3 text-3xl font-semibold text-zinc-100 [text-shadow:0_0_12px_rgba(255,255,255,0.24)]">
            {price}
          </p>

          <p className="mt-4 text-sm text-zinc-300">
            Focado em: {focus.join(" • ")}
          </p>

          <div className="mt-5">
            <HeroPrismCta
              href={PACOTES_ATOMICOS_WHATSAPP_LINK}
              className="w-full justify-center"
            >
              Contratar estrutura
            </HeroPrismCta>
          </div>

          <div className="mt-5 border-t border-neutral-700 pt-4">
            <p className="mb-3 text-sm font-medium text-zinc-200">Estrutura</p>
            <ol className="space-y-2 text-sm text-zinc-300">
              {steps.map((step, index) => (
                <li key={step} className="flex gap-2.5">
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-[var(--gobime-action)]/45 text-[11px] font-semibold text-[var(--gobime-neon-soft)]">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-5 border-t border-neutral-700 pt-4">
            <p className="mb-3 text-sm font-medium text-zinc-200">
              Inclusos em todos os planos:
            </p>
            <ul className="space-y-2 text-sm text-zinc-300">
              <li className="flex items-center gap-2">
                <span className="grid h-2.5 w-2.5 place-content-center rounded-full bg-neutral-500" />
                <span>Design (banners, artes)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="grid h-2.5 w-2.5 place-content-center rounded-full bg-neutral-500" />
                <span>Copywriting incluso</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="grid h-2.5 w-2.5 place-content-center rounded-full bg-neutral-500" />
                <span>20 criativos estaticos</span>
              </li>
            </ul>
          </div>
        </div>
      </article>
    </div>
  );
}

export function PacotesAtomicosPage() {
  const data = pacotesAtomicosPage;

  return (
    <div className="r-legacy r-packages relative isolate min-h-screen overflow-x-hidden">
      <BackgroundOrbs />
      <SiteHeader />

      <div className="r-legacy-main r-container">
        <header className="grid items-center gap-6 lg:grid-cols-[1fr_1.25fr]">
          <div className="space-y-6">
            <span className="inline-flex rounded-full border border-[var(--gobime-action)]/35 bg-[var(--gobime-action)]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.13em] text-[var(--gobime-neon-soft)]">
              Estrategia que gera resultados
            </span>
            <div>
              <h1 className="text-4xl font-bold leading-[1.04] text-white sm:text-5xl">
                <BalancedText text="Pacotes Atômicos" />{' '}
                <br />
                <span className="text-[var(--gobime-neon)]"><BalancedText text="do clique ao cliente." /></span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                {data.intro}
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-[var(--gobime-action)]/30 bg-[var(--gobime-action)]/10 text-[var(--gobime-neon-soft)]">
                  <Target className="h-4 w-4" />
                </span>
                <p className="text-sm text-zinc-300">
                  <span className="font-semibold text-white">Estrategia + Execucao.</span> Da
                  captacao a fidelizacao, cada etapa com objetivo comercial claro.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-[var(--gobime-action)]/30 bg-[var(--gobime-action)]/10 text-[var(--gobime-neon-soft)]">
                  <Gauge className="h-4 w-4" />
                </span>
                <p className="text-sm text-zinc-300">
                  <span className="font-semibold text-white">Mais performance.</span> Otimizacao
                  de cada ponto de contato para conversao, AOV e recorrencia.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-[var(--gobime-action)]/30 bg-[var(--gobime-action)]/10 text-[var(--gobime-neon-soft)]">
                  <Trophy className="h-4 w-4" />
                </span>
                <p className="text-sm text-zinc-300">
                  <span className="font-semibold text-white">Foco no resultado final.</span>{" "}
                  Estruturas validadas que conectam oferta, experiencia e venda.
                </p>
              </div>
            </div>
            <div>
              <HeroPrismCta href={PACOTES_ATOMICOS_WHATSAPP_LINK}>
                Falar com especialista
              </HeroPrismCta>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[linear-gradient(160deg,rgba(8,15,12,0.96),rgba(7,8,12,0.94))] p-4 shadow-[0_0_70px_rgba(23,123,69,0.16)] sm:p-5">
            <Image
              src={paginasFunil}
              alt="Fluxo visual completo de funil com páginas, upsells, downsells e recorrência."
              className="h-auto w-full rounded-xl border border-[var(--gobime-action)]/20 object-cover shadow-[0_0_45px_rgba(23,123,69,0.2)]"
              priority
            />
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/35 p-3 text-[11px] text-zinc-300 sm:grid-cols-4">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--gobime-brand)]/90" /> + Leads qualificados
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--gobime-brand)]/90" /> + Conversao
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--gobime-brand)]/90" /> + AOV
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[var(--gobime-brand)]/90" /> + Recorrencia
              </span>
            </div>
          </div>
        </header>

        <section className="mt-10 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:p-8">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
            Cada estrutura é pensada para:
          </h2>
          <div className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
            <BulletList items={data.goals} />
          </div>
        </section>

        <section className="r-process-embed mt-16" aria-labelledby="etapas-funil">
          <FunnelPurposeSection />
        </section>

        <section aria-labelledby="pacotes" className="mt-10">
          <h2
            id="pacotes"
            className="mb-6 text-center text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500"
          >
            Estruturas de Funil
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {data.packages.map((pkg) => (
              <AtomicoPricingCard
                key={pkg.name}
                name={pkg.name}
                focus={pkg.focus}
                steps={pkg.steps}
                price={pkg.price}
                featured={pkg.featured}
              />
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-white/[0.09] bg-white/[0.03] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:p-8">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
            Observações importantes
          </h2>
          <div className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
            <BulletList items={data.notes} />
          </div>
        </section>

      </div>
      <SiteFooter />
    </div>
  );
}
