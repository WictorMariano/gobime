"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { publicExperience } from "@/site/content/public-experience";
import { ProductPreview } from "./ProductPreview";

export function SystemsShowcase() {
  const [active, setActive] = useState(0);
  const products = publicExperience.products;
  const product = products[active];
  const select = (index: number) => setActive((index + products.length) % products.length);
  return <div className="gs-showcase" aria-roledescription="carrossel" aria-label="Sistemas SaaS da Gobime">
    <div className="gs-product-tabs" role="tablist" aria-label="Escolher um sistema">{products.map((item, index) => <button id={`product-tab-${item.id}`} aria-controls="product-panel" tabIndex={active === index ? 0 : -1} role="tab" aria-selected={active === index} key={item.id} onClick={() => select(index)} onKeyDown={event => { const next = event.key === "ArrowRight" ? (index + 1) % products.length : event.key === "ArrowLeft" ? (index - 1 + products.length) % products.length : event.key === "Home" ? 0 : event.key === "End" ? products.length - 1 : null; if (next !== null) { event.preventDefault(); select(next); document.getElementById(`product-tab-${products[next].id}`)?.focus(); } }}><span className="gs-product-tab-icon">{item.icon}</span><span>{item.name}<small>{item.category}</small></span><ArrowUpRight size={16} /></button>)}</div>
    <div className="gs-product-panel" id="product-panel" role="tabpanel" aria-labelledby={`product-tab-${product.id}`} tabIndex={0}>
      <div className="gs-product-copy" key={`${product.id}-copy`}><span className="gs-eyebrow">{product.category}</span><h3>{product.headline}</h3><p>{product.description}</p><div className="gs-tags">{product.tags.map(tag => <span key={tag}>{tag}</span>)}</div><a href={product.href} target="_blank" rel="noopener noreferrer" className="gs-text-link">{product.linkLabel}<ArrowUpRight size={17} /></a></div>
      <div className="gs-product-visual" key={product.id}><ProductPreview kind={product.kind} name={product.name} /></div>
    </div>
    <div className="gs-showcase-bottom"><span><b>0{active + 1}</b> / 0{products.length}<span className="gs-showcase-hint">Software que acompanha o seu negócio.</span></span><div><button type="button" aria-label="Sistema anterior" onClick={() => select(active - 1)}><ArrowLeft size={18} /></button><button type="button" aria-label="Próximo sistema" onClick={() => select(active + 1)}><ArrowRight size={18} /></button></div></div>
  </div>;
}
