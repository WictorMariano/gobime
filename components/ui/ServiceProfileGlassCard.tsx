"use client";

import { useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

import { ServiceCardIconSvg } from "@/components/ui/serviceCardIcons";

import type { ServiceItem } from "./ServiceShrinkCard";

export type ServiceProfileGlassCardProps = {
  item: ServiceItem;
  /** Se definido, a faixa inferior é clicável (ex.: `#contato` ou briefing). */
  footerHref?: string;
  className?: string;
};

const LEAD_MAX_LEN = 110;

function splitDescription(text: string, maxLen = LEAD_MAX_LEN) {
  const t = text.trim();
  const match = t.match(/^(.+?[.!?])(\s+)([\s\S]*)$/);
  const firstFull = match?.[1] ?? t;
  let lead = firstFull;
  if (lead.length > maxLen) {
    lead = `${lead.slice(0, maxLen - 1).trim()}…`;
  }
  const rest = match?.[3]?.trim() ?? "";
  return { lead, rest };
}

const FOOTER_LABEL = "Começar agora";

export function ServiceProfileGlassCard({
  item,
  footerHref,
  className,
}: ServiceProfileGlassCardProps) {
  const reduceMotion = useReducedMotion();
  const { lead: descriptionLead, rest: descriptionRest } = splitDescription(
    item.description
  );
  const hasSobre = descriptionRest.length > 0;

  return (
    <article
      aria-label={`Serviço: ${item.title}`}
      className={cn(
        "group relative flex w-full max-w-[290px] flex-col overflow-hidden rounded-[26px] outline-none focus-visible:ring-2 focus-visible:ring-[#3dffa8]/45",
        className
      )}
    >
      <div
        className="relative z-[1] p-5"
        style={{
          background: `
            radial-gradient(140% 120% at 0% 0%, rgba(255,255,255,0.12), transparent 45%),
            radial-gradient(90% 70% at 100% 0%, rgba(56,189,248,0.06), transparent 50%),
            radial-gradient(80% 60% at 0% 100%, rgba(45,130,110,0.07), transparent 48%),
            linear-gradient(180deg, #141414, #050505)`,
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-[250ms] ease-out group-hover:opacity-100 group-focus-within:opacity-100"
          style={{
            background: `radial-gradient(140px 120px at 30% 0%, rgba(255,255,255,0.22), rgba(255,255,255,0.08) 40%, transparent 70%)`,
          }}
          aria-hidden
        />

        <div className="relative z-[2]">
          {item.icon ? (
            <div className="mb-2 flex items-center gap-2" aria-hidden>
              <ServiceCardIconSvg
                name={item.icon}
                className="h-4 w-4 shrink-0 text-white/50"
              />
            </div>
          ) : null}
          <h3 className="text-[15px] font-semibold leading-snug text-white">
            {item.title}
          </h3>
          <p className="mt-3 text-xs leading-relaxed text-white/[0.72]">
            {descriptionLead}
          </p>
        </div>
      </div>

      {hasSobre ? (
        <div
          className={cn(
            "flex-1 overflow-hidden bg-[#0c0c0c]",
            reduceMotion
              ? "max-h-[17rem]"
              : "max-h-0 transition-[max-height] duration-[450ms] [transition-timing-function:cubic-bezier(0.2,0.8,0.2,1)] group-hover:max-h-[17rem] group-focus-within:max-h-[17rem]"
          )}
        >
          <div className="border-t border-white/[0.06] px-5 pt-3.5 pb-6">
            <div className="text-[13px] font-semibold text-white">Sobre</div>
            <p className="mt-1.5 text-xs leading-relaxed text-white/[0.75]">
              {descriptionRest}
            </p>
          </div>
        </div>
      ) : null}

      {footerHref ? (
        <a
          href={footerHref}
          className={cn(
            "metallic-green-cta-strip mt-1 block shrink-0 rounded-b-[26px] no-underline transition-opacity hover:opacity-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300/70",
            !hasSobre && "rounded-t-[26px]"
          )}
        >
          <span className="relative z-[1]">{FOOTER_LABEL}</span>
        </a>
      ) : (
        <div
          className={cn(
            "metallic-green-cta-strip mt-1 shrink-0 rounded-b-[26px]",
            !hasSobre && "rounded-t-[26px]"
          )}
        >
          <span className="relative z-[1]">{FOOTER_LABEL}</span>
        </div>
      )}
    </article>
  );
}
