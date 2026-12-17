"use client";

import React, { useState } from "react";
import { geminiProLanding } from "@/site/content/gemini-pro-18-meses";
import styles from "./gemini-pro.module.css";

export function GeminiProShowcase() {
  const items = geminiProLanding.showcase.items;
  const [active, setActive] = useState(0);
  const item = items[active];
  return (
    <div className={styles.gallery}>
      <div className={styles.thumbs} role="tablist" aria-label="Exemplos de criação com IA">
        {items.map((entry, index) => (
          <button
            key={entry.title}
            type="button"
            role="tab"
            aria-selected={active === index}
            onClick={() => setActive(index)}
          >
            {/* eslint-disable-next-line next/no-img-element */}
            <img src={entry.image} alt="" width={168} height={96} />
          </button>
        ))}
      </div>
      <article className={styles.shot}>
        {/* eslint-disable-next-line next/no-img-element */}
        <img src={item.image} alt={item.title} width={1200} height={800} />
        <span>{item.tool}</span>
        <h3>{item.title}</h3>
        <p className={styles.muted}>{item.description}</p>
        <p className={styles.prompt}>Prompt de exemplo: {item.prompt}</p>
      </article>
    </div>
  );
}
