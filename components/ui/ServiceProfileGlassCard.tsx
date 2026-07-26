"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";

import { ServiceCardIconSvg } from "@/components/ui/serviceCardIcons";
import sistemasImage1 from "@/img sistemas/7.png";
import sistemasImage2 from "@/img sistemas/8.png";
import sistemasImage3 from "@/img sistemas/9.png";
import consultoriaEmpresasImage from "@/img serviços/consultoria para empresas.png";
import funilImage from "@/img serviços/funil.png";
import videosMotionImage from "@/img serviços/videos motion.png";
import caixaPrevisivelImage from "@/imagens porque gobime/caixa previsivel.png";
import conversaDiretaImage from "@/imagens porque gobime/conversa direta.png";
import escalaImage from "@/imagens porque gobime/escala.png";
import resultadoRealImage from "@/imagens porque gobime/resultado real.png";
import institucionalImage1 from "@/imagens-institucional/a1.png";
import institucionalImage2 from "@/imagens-institucional/b2.png";
import institucionalImage3 from "@/imagens-institucional/c3.png";
import lpImage1 from "@/imagens-lp/1.png";
import lpImage2 from "@/imagens-lp/2.png";
import lpImage3 from "@/imagens-lp/3.png";

import type { ServiceItem } from "./ServiceShrinkCard";

export type ServiceProfileGlassCardProps = {
  item: ServiceItem;
  index?: number;
  /** Link de destino do botão "Saiba mais". */
  learnMoreHref?: string;
  className?: string;
};

const SERVICE_IMAGE_POOL = [
  lpImage1,
  lpImage2,
  lpImage3,
] satisfies readonly StaticImageData[];

const INSTITUTIONAL_IMAGE_POOL = [
  institucionalImage1,
  institucionalImage2,
  institucionalImage3,
] satisfies readonly StaticImageData[];

const SYSTEMS_IMAGE_POOL = [
  sistemasImage1,
  sistemasImage2,
  sistemasImage3,
] satisfies readonly StaticImageData[];

const AI_CONSULTING_IMAGE_POOL = [
  consultoriaEmpresasImage,
  resultadoRealImage,
  conversaDiretaImage,
] satisfies readonly StaticImageData[];

const ATOMIC_PACKAGES_IMAGE_POOL = [
  funilImage,
  escalaImage,
  caixaPrevisivelImage,
] satisfies readonly StaticImageData[];

const COMMERCIAL_VIDEOS_IMAGE_POOL = [
  videosMotionImage,
  escalaImage,
  resultadoRealImage,
] satisfies readonly StaticImageData[];

const LEAD_MAX_LEN = 155;

function splitDescription(text: string, maxLen = LEAD_MAX_LEN) {
  const t = text.trim();
  let lead = t;
  if (lead.length > maxLen) {
    lead = `${lead.slice(0, maxLen - 1).trim()}…`;
  }
  return lead;
}

function getServiceImages(item: ServiceItem, index: number) {
  if (item.title === "Sistemas Web") {
    return [...SYSTEMS_IMAGE_POOL];
  }
  if (item.title === "Consultoria IA para negócios") {
    return [...AI_CONSULTING_IMAGE_POOL];
  }
  if (item.title === "Pacotes Atômicos") {
    return [...ATOMIC_PACKAGES_IMAGE_POOL];
  }
  if (item.title === "Vídeos comerciais") {
    return [...COMMERCIAL_VIDEOS_IMAGE_POOL];
  }

  const pool =
    item.title === "Sites Institucionais"
      ? [...INSTITUTIONAL_IMAGE_POOL]
      : [...SERVICE_IMAGE_POOL];

  return [
    pool[index % pool.length],
    pool[(index + 1) % pool.length],
    pool[(index + 2) % pool.length],
  ];
}

function getImageStyle(index: number): CSSProperties {
  return {
    "--x": `${index * 14}%`,
    "--tx": `${index * 26}%`,
    "--ri": `${index * 2 - 3}deg`,
    "--r": `${index * 5 - 5}deg`,
    zIndex: 10 - index,
  } as CSSProperties;
}

function ServiceStats({ item }: { item: ServiceItem }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400">
      {item.icon ? (
        <span className="flex items-center gap-1.5">
          <ServiceCardIconSvg
            name={item.icon}
            className="h-4 w-4 text-[var(--gobime-neon)]"
          />
          <span>Execução sob medida</span>
        </span>
      ) : null}
      <span className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--gobime-neon)] shadow-[0_0_12px_var(--gobime-neon)]" />
        <span>Foco em conversão</span>
      </span>
    </div>
  );
}

export function ServiceProfileGlassCard({
  item,
  index = 0,
  learnMoreHref,
  className,
}: ServiceProfileGlassCardProps) {
  const images = getServiceImages(item, index);
  const descriptionLead = splitDescription(item.description);
  const href = learnMoreHref ?? "#contato";
  const isInternal = href.startsWith("/") || href.startsWith("#");

  return (
    <div
      className={cn(
        "group relative mx-auto block h-full w-full max-w-sm overflow-hidden rounded-2xl border border-white/[0.1] bg-zinc-950/70 p-6 text-white shadow-[0_18px_60px_rgba(0,0,0,0.35)] ring-1 ring-white/[0.03] backdrop-blur-md transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-[var(--gobime-neon)]/35 hover:shadow-[0_28px_80px_rgba(0,0,0,0.48)]",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(61,255,168,0.16),transparent_32%),radial-gradient(circle_at_100%_20%,rgba(56,189,248,0.1),transparent_30%)] opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative flex h-full flex-col">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h3 className="text-xl font-bold tracking-[-0.055em] text-white sm:text-2xl">
            {item.title}
          </h3>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-200 transition-transform duration-300 ease-in-out group-hover:translate-x-1 group-hover:text-[var(--gobime-neon)]">
            <ArrowRight className="h-5 w-5" />
          </span>
        </div>

        {/* Galeria 4:5 — altura = uma foto (48% do card), sem vão embaixo */}
        <div className="relative mb-3 w-full overflow-visible">
          <div className="relative aspect-[4/5] w-[48%] overflow-visible">
            {images.map((src, imageIndex) => (
              <div
                key={`${item.title}-${imageIndex}`}
                className={cn(
                  "absolute top-0 left-0 aspect-[4/5] w-full translate-x-[var(--x)] rotate-[var(--ri)] overflow-hidden rounded-xl border-2 border-black/70 bg-zinc-900 shadow-[0_16px_36px_rgba(0,0,0,0.45)] transition-all duration-300 ease-in-out",
                  "group-hover:translate-x-[var(--tx)] group-hover:rotate-[var(--r)]"
                )}
                style={getImageStyle(imageIndex)}
              >
                <Image
                  src={src}
                  alt={`${item.title} visual ${imageIndex + 1}`}
                  fill
                  sizes="(min-width: 1024px) 180px, 42vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-white/10" />
              </div>
            ))}
          </div>
        </div>

        <ServiceStats item={item} />

        <p className="text-sm leading-relaxed text-zinc-400">
          {descriptionLead}
        </p>

        <div className="mt-6">
          {isInternal ? (
            <Link
              href={href}
              aria-label={`Saiba mais sobre ${item.title}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 bg-white/[0.05] px-5 py-2 text-sm font-semibold text-zinc-100 transition hover:border-[var(--gobime-neon)]/60 hover:bg-[var(--gobime-neon)]/10 hover:text-white"
            >
              Saiba mais
            </Link>
          ) : (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Saiba mais sobre ${item.title}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 bg-white/[0.05] px-5 py-2 text-sm font-semibold text-zinc-100 transition hover:border-[var(--gobime-neon)]/60 hover:bg-[var(--gobime-neon)]/10 hover:text-white"
            >
              Saiba mais
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
