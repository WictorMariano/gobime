"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { getGeminiProCheckoutHref, geminiProOffer } from "@/site/content/gemini-pro-18-meses";
import { trackGeminiProEvent } from "./track";
import styles from "./gemini-pro.module.css";

export function GeminiProCheckoutLink({
  children,
  className,
  source,
}: {
  children: string;
  className?: string;
  source: string;
}) {
  const href = getGeminiProCheckoutHref();
  const external = Boolean(geminiProOffer.checkoutUrl);
  return (
    <a
      className={className ?? styles.cta}
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      data-checkout-source={source}
      onClick={() => trackGeminiProEvent("begin_checkout", { source })}
    >
      {children}
      <ArrowRight size={18} aria-hidden="true" />
    </a>
  );
}
