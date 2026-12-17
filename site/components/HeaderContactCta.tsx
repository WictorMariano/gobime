"use client";

import Link from "next/link";

import { cn } from "@/site/lib/cn";

import styles from "./header-contact-cta.module.css";

type HeaderContactCtaProps = {
  href: string;
  label?: string;
  /** Largura total (ex.: drawer mobile). */
  fullWidth?: boolean;
  className?: string;
  onClick?: () => void;
};

export function HeaderContactCta({
  href,
  label = "Contato",
  fullWidth,
  className,
  onClick,
}: HeaderContactCtaProps) {
  const isInternal =
    href.startsWith("#") ||
    href.startsWith("/#") ||
    (href.startsWith("/") && !href.startsWith("//"));

  const wrapClass = cn(styles.wrap, fullWidth && styles.wrapFull, className);

  if (isInternal) {
    return (
      <div className={wrapClass}>
        <Link href={href} className={styles.btn} onClick={onClick}>
          {label}
        </Link>
      </div>
    );
  }

  return (
    <div className={wrapClass}>
      <a href={href} className={styles.btn} onClick={onClick}>
        {label}
      </a>
    </div>
  );
}
