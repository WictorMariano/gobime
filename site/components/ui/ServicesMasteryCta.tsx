"use client";

import Link from "next/link";
import type { CSSProperties } from "react";

import { ServicesMasteryCtaTurbulence } from "@/site/components/ui/ServicesMasteryCtaTurbulence";

import styles from "./services-mastery-cta.module.css";

type ParticleVar = {
  a: string;
  x: string;
  y: string;
  d: string;
  f?: string;
  t?: string;
};

const PARTICLES: ParticleVar[] = [
  { a: "-45deg", x: "53%", y: "15%", d: "4em", f: "0.7", t: "0.15" },
  { a: "150deg", x: "40%", y: "70%", d: "7.5em", f: "0.8", t: "0.08" },
  { a: "10deg", x: "90%", y: "65%", d: "7em", f: "0.6", t: "0.25" },
  { a: "-120deg", x: "15%", y: "10%", d: "4em", f: "1", t: "0" },
  { a: "-175deg", x: "10%", y: "25%", d: "5.25em", f: "0.6", t: "0.32" },
  { a: "-18deg", x: "80%", y: "25%", d: "4.75em", f: "0.5", t: "0.4" },
  { a: "-30deg", x: "60%", y: "45%", d: "9em", f: "0.9", t: "0.5" },
  { a: "175deg", x: "9%", y: "30%", d: "6em", f: "0.95", t: "0.6" },
];

function particleStyle(p: ParticleVar): CSSProperties {
  return {
    ["--a" as string]: p.a,
    ["--x" as string]: p.x,
    ["--y" as string]: p.y,
    ["--d" as string]: p.d,
    ...(p.f != null ? { ["--f" as string]: p.f } : {}),
    ...(p.t != null ? { ["--t" as string]: p.t } : {}),
  };
}

type ServicesMasteryCtaProps = {
  href: string;
  children: string;
  className?: string;
  /** Menor, sem animação por letra (evita “fantasma” em textos curtos). */
  compact?: boolean;
  /**
   * Inclui os `<defs>` dos filtros SVG (`url(#gobime-cta-turb-*)`).
   * Só um botão na página deve ter `true` para não duplicar ids no DOM.
   */
  withTurbulenceDefs?: boolean;
};

export function ServicesMasteryCta({
  href,
  children,
  className,
  compact = false,
  withTurbulenceDefs = true,
}: ServicesMasteryCtaProps) {
  const chars = children.split("");

  const inner = (
    <>
      {withTurbulenceDefs ? <ServicesMasteryCtaTurbulence /> : null}
      <svg
        className={styles.splash}
        viewBox="0 0 423 274"
        fill="none"
        stroke="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M93.3368 136.663C49.6104 128.127 30.5087 134.168 2.08112 145.122"
          strokeLinecap="round"
        />
        <path
          d="M94.6914 170.451C55.042 190.819 43.7361 207.401 28.1198 233.623"
          strokeLinecap="round"
        />
        <path
          d="M147.365 181.074C124.487 219.412 123.652 239.483 124.252 270.021"
          strokeLinecap="round"
        />
        <path d="M209.461 179.848L209.461 271.744" strokeLinecap="round" />
        <path
          d="M271.59 181.074C294.468 219.412 295.303 239.483 294.703 270.021"
          strokeLinecap="round"
        />
        <path
          d="M327.264 170.451C366.913 190.819 378.219 207.401 393.835 233.623"
          strokeLinecap="round"
        />
        <path
          d="M329.618 136.663C373.345 128.127 392.446 134.168 420.874 145.122"
          strokeLinecap="round"
        />
        <path
          d="M328.313 104.665C355.465 69.244 373.772 61.0955 402.313 50.4414"
          strokeLinecap="round"
        />
        <path
          d="M268.666 93.3922C282.624 50.9621 297.219 37.204 320.646 17.6894"
          strokeLinecap="round"
        />
        <path d="M209.461 93.5837L209.461 1.68781" strokeLinecap="round" />
        <path
          d="M150.289 93.3922C136.331 50.9621 121.736 37.204 98.3089 17.6894"
          strokeLinecap="round"
        />
        <path
          d="M93.6422 104.665C66.4898 69.244 48.1828 61.0955 19.6421 50.4414"
          strokeLinecap="round"
        />
      </svg>

      <span className={styles.button}>
        <span className={styles.wrap}>
          <span className={styles.particles} aria-hidden>
            {PARTICLES.map((p, i) => (
              <span
                key={i}
                className={styles.particle}
                style={particleStyle(p)}
              />
            ))}
          </span>
          <div className={styles.electric} aria-hidden />
          <div className={styles.glass} aria-hidden />
          <div className={styles.reflex} aria-hidden />
          <div className={styles.outline} aria-hidden>
            <div className={styles.rainbow} />
          </div>
          <div className={styles.text}>
            <p className={styles.state1}>
              {chars.map((char, i) => (
                <span
                  key={`${i}-${char}`}
                  className={styles.charWrap}
                  style={
                    {
                      ["--i"]: i,
                    } as CSSProperties
                  }
                >
                  <span className={styles.charInner}>
                    {char === " " ? "\u00a0" : char}
                  </span>
                </span>
              ))}
            </p>
          </div>
          <div className={styles.liquid} aria-hidden>
            <div className={styles.wave} />
          </div>
          <div className={styles.bg} aria-hidden />
        </span>
      </span>
    </>
  );

  const merged = [
    styles.area,
    compact && styles.areaCompact,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const isInternal =
    href.startsWith("#") ||
    href.startsWith("/#") ||
    (href.startsWith("/") && !href.startsWith("//"));

  if (isInternal) {
    return (
      <Link href={href} className={merged}>
        <span className={styles.areaButton}>{inner}</span>
      </Link>
    );
  }

  return (
    <a href={href} className={merged}>
      <span className={styles.areaButton}>{inner}</span>
    </a>
  );
}
