"use client";

import React, { useEffect, useState } from "react";
import { geminiProOffer } from "@/site/content/gemini-pro-18-meses";
import { GeminiProCheckoutLink } from "./GeminiProCheckoutLink";
import styles from "./gemini-pro.module.css";

export function GeminiProStickyCta() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting);
    }, { threshold: 0.15 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);
  if (!visible) return null;
  return (
    <section className={styles.sticky} aria-label="Comprar oferta">
      <div className={styles.stickyInner}>
        <div>
          <strong>{geminiProOffer.price}</strong>
          <span>{geminiProOffer.duration} + masterclass</span>
        </div>
        <GeminiProCheckoutLink source="sticky-mobile">Garantir por R$ 98</GeminiProCheckoutLink>
      </div>
    </section>
  );
}
