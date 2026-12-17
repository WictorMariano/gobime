"use client";

import { ArrowRight, Check } from "lucide-react";
import { motion } from "framer-motion";
import { useMemo, useState, type CSSProperties, type PointerEvent } from "react";

import { BalancedText } from "@/site/components/studio/BalancedHeading";
import { PageHero } from "@/site/components/studio/PageHero";
import { BackgroundOrbs } from "@/site/components/BackgroundOrbs";
import { SiteFooter } from "@/site/components/SiteFooter";
import { SiteHeader } from "@/site/components/SiteHeader";
import { InteractivePriceCard } from "@/site/components/parceiros/InteractivePriceCard";
import { HeroPrismCta } from "@/site/components/ui/HeroPrismCta";
import { clienteFinalPage } from "@/site/content/cliente-final";
import { site } from "@/site/content/site";
import { cn } from "@/site/lib/cn";

function SectionCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-white/[0.09] bg-white/[0.03] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:p-8",
        className
      )}
    >
      <h2 className="text-xl font-semibold tracking-[-0.03em] text-white sm:text-2xl">
        <BalancedText text={title} />
      </h2>
      <div className="mt-5 space-y-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
        {children}
      </div>
    </section>
  );
}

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

function parseMonthlyRange(price: string) {
  const hasPlusSuffix = price.trim().includes("+");
  const raw = [...price.matchAll(/\d[\d.]*/g)].map((m) =>
    Number(m[0].replace(/\./g, ""))
  );
  if (raw.length === 0) return { min: 0, max: 0, single: true, hasPlusSuffix };
  if (raw.length === 1) {
    return { min: raw[0], max: raw[0], single: true, hasPlusSuffix };
  }
  return { min: raw[0], max: raw[1], single: false, hasPlusSuffix };
}

function formatBRL(value: number) {
  return `R$ ${Math.round(value).toLocaleString("pt-BR")}`;
}

type RecurringPlanCardProps = {
  name: string;
  monthlyLabel: string;
  yearlyLabel: string;
  yearlyMonthlyLabel: string;
  yearlyOriginalLabel: string;
  items: readonly string[];
  featured?: boolean;
  contactHref: string;
  isYearly: boolean;
};

function RecurringPlanCard({
  name,
  monthlyLabel,
  yearlyLabel,
  yearlyMonthlyLabel,
  yearlyOriginalLabel,
  items,
  featured,
  contactHref,
  isYearly,
}: RecurringPlanCardProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState(false);
  const MAX_ROTATION = 10;

  const transformStyle = {
    transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(${isActive ? "-5px" : "0px"})`,
    transition: isActive
      ? "transform 100ms ease-out"
      : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
  } satisfies CSSProperties;

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * 100;
    const py = ((event.clientY - rect.top) / rect.height) * 100;
    const rotateY = ((px - 50) / 50) * MAX_ROTATION;
    const rotateX = ((50 - py) / 50) * MAX_ROTATION;
    setTilt({ x: rotateX, y: rotateY });
  }

  function onPointerLeave() {
    setIsActive(false);
    setTilt({ x: 0, y: 0 });
  }

  return (
    <div className="group [perspective:1300px]">
      <article
        onPointerMove={onPointerMove}
        onPointerEnter={() => setIsActive(true)}
        onPointerLeave={onPointerLeave}
        style={transformStyle}
        className={cn(
          "relative overflow-hidden rounded-2xl border p-5 text-white will-change-transform",
          "bg-[linear-gradient(100deg,#131313_0%,#1e1e1e_52%,#151515_100%)]",
          featured
            ? "border-[var(--gobime-action)]/70 shadow-[0px_-13px_220px_0px_rgba(23,123,69,0.75)]"
            : "border-neutral-800"
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent,rgba(23,123,69,0.35),transparent)] opacity-30" />
        <div className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-all duration-700 group-hover:left-[130%] group-hover:opacity-100" />

        <div className="relative">
          <div className="flex justify-between">
            <h3 className="mb-2 text-3xl"><BalancedText text={"Plano " + name} /></h3>
            {featured ? (
              <span className="h-fit rounded-full border border-[var(--gobime-brand)]/50 bg-[var(--gobime-action)]/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--gobime-neon-soft)]">
                Destaque
              </span>
            ) : null}
          </div>

          {isYearly ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-semibold text-white sm:text-4xl">
                  {yearlyMonthlyLabel}
                </span>
                <span className="text-sm text-zinc-300">/mês no anual</span>
              </div>
              <p className="mt-1 text-sm text-zinc-300">{yearlyLabel} à vista</p>
              <p className="mt-1 text-xs text-zinc-400 line-through">
                {yearlyOriginalLabel} sem desconto
              </p>
              <p className="mt-2 inline-flex rounded-full border border-[var(--gobime-brand)]/40 bg-[var(--gobime-action)]/15 px-2.5 py-1 text-[11px] font-semibold text-[var(--gobime-neon-soft)]">
                15% OFF no plano anual
              </p>
            </>
          ) : (
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-semibold text-white sm:text-4xl">
                {monthlyLabel}
              </span>
              <span className="text-zinc-300">/mês</span>
            </div>
          )}

          <div className="mt-5">
            <HeroPrismCta href={contactHref} className="w-full justify-center">
              Contratar plano
            </HeroPrismCta>
          </div>

          <div className="mt-5 space-y-3 border-t border-neutral-700 pt-4">
            <p className="mb-3 text-base font-medium">O plano inclui:</p>
            <ul className="space-y-2">
              {items.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <span className="grid h-2.5 w-2.5 place-content-center rounded-full bg-neutral-500" />
                  <span className="text-sm text-gray-300">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </div>
  );
}

export function ClienteFinalCommercialPage() {
  const data = clienteFinalPage;
  const [yearly, setYearly] = useState(false);

  const recurringPlans = useMemo(
    () =>
      data.recurringPlans.plans.map((plan) => {
        const parsed = parseMonthlyRange(plan.price);
        const { min, max, single, hasPlusSuffix } = parsed;
        const annualMin = min * 12 * 0.85;
        const annualMax = max * 12 * 0.85;

        return {
          ...plan,
          monthlyLabel: single
            ? `${formatBRL(min)}${hasPlusSuffix ? "+" : ""}`
            : `${formatBRL(min)} ~ ${formatBRL(max)}`,
          yearlyLabel: single
            ? `${formatBRL(annualMin)}${hasPlusSuffix ? "+" : ""}/ano`
            : `${formatBRL(annualMin)} ~ ${formatBRL(annualMax)}/ano`,
          yearlyMonthlyLabel: single
            ? `${formatBRL(annualMin / 12)}${hasPlusSuffix ? "+" : ""}`
            : `${formatBRL(annualMin / 12)} ~ ${formatBRL(annualMax / 12)}`,
          yearlyOriginalLabel: single
            ? `${formatBRL(min * 12)}${hasPlusSuffix ? "+" : ""}/ano`
            : `${formatBRL(min * 12)} ~ ${formatBRL(max * 12)}/ano`,
        };
      }),
    [data.recurringPlans.plans]
  );

  return (
    <div className="r-legacy relative isolate min-h-screen overflow-x-hidden">
      <BackgroundOrbs />
      <SiteHeader />

      <div className="r-legacy-main r-container">
        <PageHero label="Websites e preços" title="Presença digital com propósito. Investimento claro desde o início." description={data.intro} image="/images/hero-studio/02-site-arquitetura-forma.webp" imageAlt="Composição editorial de projetos e materiais de criação" />

        <div className="mt-14 space-y-10 sm:mt-16">
          <section aria-labelledby="tabela-servicos">
            <h2
              id="tabela-servicos"
              className="mb-6 text-center text-sm font-semibold uppercase tracking-[0.2em] text-zinc-500"
            >
              Preços Gerais
            </h2>
            <p className="mb-6 text-center text-sm text-zinc-400">
              Observação: Os preços podem variar de acordo com o periodo e a urgencia.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.services.map((service) => (
                <InteractivePriceCard
                  key={`${service.name}-${service.structure}`}
                  name={service.name}
                  structure={service.structure}
                  price={service.price}
                  featured={service.featured}
                  priceClassName="text-[var(--gobime-action)]"
                  footerLabel="Web"
                />
              ))}
            </div>
          </section>

          <SectionCard title={data.landingPagesInfo.title}>
            {data.landingPagesInfo.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div>
              <a
                href={data.landingPagesInfo.examplesLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/10 px-5 py-2.5 text-sm font-semibold text-[var(--gobime-neon)] transition hover:bg-[var(--gobime-neon)]/20"
              >
                {data.landingPagesInfo.examplesLabel}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </SectionCard>

          <SectionCard title={data.immersion3D.title}>
            {data.immersion3D.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div>
              <a
                href={data.immersion3D.examplesLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--gobime-neon)]/40 bg-[var(--gobime-neon)]/10 px-5 py-2.5 text-sm font-semibold text-[var(--gobime-neon)] transition hover:bg-[var(--gobime-neon)]/20"
              >
                {data.immersion3D.examplesLabel}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </SectionCard>

          <SectionCard title={data.developmentPolicy.title}>
            {data.developmentPolicy.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div>
              <p className="mb-3 font-medium text-zinc-200">
                A aprovação inicial inclui:
              </p>
              <BulletList items={data.developmentPolicy.approvalIncludes} />
            </div>
          </SectionCard>

          <SectionCard title={data.revisionPolicy.title}>
            <BulletList items={data.revisionPolicy.items} />
            <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-amber-100/90">
              {data.revisionPolicy.note}
            </p>
          </SectionCard>

          <SectionCard title={data.hosting.title}>
            <div>
              <p className="mb-3 font-medium text-zinc-200">
                Os valores apresentados NAO incluem:
              </p>
              <BulletList items={data.hosting.notIncluded} />
            </div>
            <p>{data.hosting.support}</p>
            <p>{data.hosting.clientNote}</p>
          </SectionCard>

        </div>
      </div>

      <section className="relative z-[1] mt-6 min-h-screen w-screen overflow-x-hidden bg-black py-24">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] [background-size:68px_78px] opacity-20" />
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(23,123,69,0.06)_0_1px,transparent_1px_56px),repeating-linear-gradient(90deg,rgba(23,123,69,0.05)_0_1px,transparent_1px_56px)]" />
        <div className="pointer-events-none absolute left-0 right-0 top-[-260px] h-[760px] bg-[radial-gradient(ellipse_at_top,rgba(96,248,64,0.9),rgba(14,80,52,0.42)_40%,transparent_74%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(34,197,94,0.38),transparent_58%)]" />
        <div className="pointer-events-none absolute left-[-22%] top-[18%] h-[420px] w-[420px] rounded-full bg-[var(--gobime-action)]/15 blur-[110px]" />
        <div className="pointer-events-none absolute right-[-22%] top-[18%] h-[420px] w-[420px] rounded-full bg-[var(--gobime-action)]/15 blur-[110px]" />
        <div className="pointer-events-none absolute inset-0 opacity-55">
          {Array.from({ length: 32 }).map((_, i) => (
            <motion.span
              key={`particle-${i}`}
              className="absolute h-1 w-1 rounded-full bg-[var(--gobime-brand)]/70 blur-[0.3px]"
              style={{
                left: `${(i * 17) % 100}%`,
                top: `${(i * 29) % 100}%`,
              }}
              initial={{
                x: 0,
                y: 0,
                opacity: 0.25,
                scale: 0.8,
              }}
              animate={{
                x: [0, (i % 2 === 0 ? 12 : -12), 0],
                y: [0, (i % 3 === 0 ? -20 : -12), 0],
                opacity: [0.2, 0.75, 0.2],
                scale: [0.75, 1.15, 0.75],
              }}
              transition={{
                duration: 4.5 + (i % 7) * 0.8,
                delay: (i % 8) * 0.25,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        <article className="relative z-10 mx-auto max-w-3xl space-y-2 px-4 text-center sm:px-6">
          <h2 className="r-maintenance-heading font-semibold text-white">
            <BalancedText text="Assessoria e manutenção" />
          </h2>
          <p style={{ color: "var(--public-copy)" }}>
            Pagamento anual à vista recebe 15% de desconto.
          </p>

          <div className="pt-3">
            <div className="flex justify-center">
              <div className="relative flex rounded-full border border-zinc-700 bg-neutral-900 p-1">
                <button
                  onClick={() => setYearly(false)}
                  className={cn(
                    "relative z-10 h-10 rounded-full px-4 py-2 text-sm font-medium transition-colors sm:px-6",
                    yearly ? "text-zinc-300" : "text-white"
                  )}
                >
                  {!yearly ? (
                    <motion.span
                      layoutId="pricing-switch"
                      className="absolute inset-0 rounded-full border-2 border-[var(--gobime-action)] bg-gradient-to-t from-[var(--gobime-brand)] to-[var(--gobime-action)] shadow-sm shadow-[var(--gobime-action)]"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  ) : null}
                  <span className="relative">Mensal</span>
                </button>

                <button
                  onClick={() => setYearly(true)}
                  className={cn(
                    "relative z-10 h-10 rounded-full px-4 py-2 text-sm font-medium transition-colors sm:px-6",
                    yearly ? "text-white" : "text-zinc-300"
                  )}
                >
                  {yearly ? (
                    <motion.span
                      layoutId="pricing-switch"
                      className="absolute inset-0 rounded-full border-2 border-[var(--gobime-action)] bg-gradient-to-t from-[var(--gobime-brand)] to-[var(--gobime-action)] shadow-sm shadow-[var(--gobime-action)]"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  ) : null}
                  <span className="relative">Anual (15% OFF)</span>
                </button>
              </div>
            </div>
          </div>
        </article>

        <div className="relative z-10 mx-auto mt-12 grid max-w-6xl gap-4 px-4 sm:px-6 md:grid-cols-3">
          {recurringPlans.map((plan) => {
            const isFeatured = plan.name === "Pro";

            return (
              <RecurringPlanCard
                key={plan.name}
                name={plan.name}
                monthlyLabel={plan.monthlyLabel}
                yearlyLabel={plan.yearlyLabel}
                yearlyMonthlyLabel={plan.yearlyMonthlyLabel}
                yearlyOriginalLabel={plan.yearlyOriginalLabel}
                items={plan.items}
                featured={isFeatured}
                contactHref={site.links.contact}
                isYearly={yearly}
              />
            );
          })}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
