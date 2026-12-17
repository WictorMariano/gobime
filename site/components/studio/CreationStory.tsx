"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Code2, MousePointer2, Pause, Play, Sparkles } from "lucide-react";
import { BrandSymbol } from "@/components/brand-symbol";
import { ProductPreview } from "./ProductPreview";

export const creationStages = ["Ideia", "Design", "Código", "Produto", "Gobime"];

export function CreationFrame({ stage }: { stage: number }) {
  return <div className={`gs-creation-frame gs-stage-${stage}`}>
    {stage === 0 && <div className="gs-idea-scene"><span className="gs-scene-eyebrow"><Sparkles size={14} /> O COMEÇO DE ALGO GRANDE</span><div className="gs-idea-text">E se a minha ideia<span className="gs-type-line">virasse realidade?<i /></span></div><div className="gs-idea-input"><span>Quero criar algo que faça a diferença.</span><ArrowUpRight size={19} /></div><div className="gs-idea-tags"><span>Um site</span><span>Um aplicativo</span><span>Um sistema</span></div></div>}
    {stage === 1 && <div className="gs-design-scene"><div className="gs-design-toolbar"><span /><span /><span /><small>Do pensamento à forma</small></div><div className="gs-wireframe"><div className="gs-wire-nav"><b>sua marca</b><span /><span /><i /></div><div className="gs-wire-main"><div><small>OLÁ, NOVAS POSSIBILIDADES</small><strong>Uma ideia.<br />Todo um mundo.</strong><p /><p /><span className="gs-wire-button">Vamos começar <ArrowUpRight size={12} /></span></div><div className="gs-wire-art"><span /><span /><span /></div></div><div className="gs-design-selection"><MousePointer2 size={20} /><span>Design com intenção</span></div></div></div>}
    {stage === 2 && <div className="gs-code-scene"><div className="gs-code-header"><Code2 size={16} /><span>ideia.tsx</span><small>construindo possibilidades</small></div><pre><code><span className="code-muted">01  </span><span className="code-green">const</span> seuProjeto = &#123;<br /><span className="code-muted">02  </span>  ideia: <span className="code-string">"fazer a diferença"</span>,<br /><span className="code-muted">03  </span>  design: <span className="code-string">"com propósito"</span>,<br /><span className="code-muted">04  </span>  tecnologia: <span className="code-string">"que conecta"</span>,<br /><span className="code-muted">05  </span>  próximoPasso: <span className="code-string">"colocar no mundo"</span><br /><span className="code-muted">06  </span>&#125;;<br /><br /><span className="code-muted">08  </span><span className="code-green">return</span> &lt;<span className="code-string">SuaPróximaGrandeIdeia</span> /&gt;;</code></pre><div className="gs-build-status"><Check size={15} /> Ideia pronta para ganhar vida.<span /></div></div>}
    {stage === 3 && <div className="gs-product-scene"><ProductPreview compact kind="crm" name="Seu próximo produto" /><div className="gs-product-live"><span /> Da ideia para a experiência.</div></div>}
    {stage === 4 && <div className="gs-brand-scene"><div className="gs-brand-orbit" /><BrandSymbol theme="dark" /><strong>GOBIME<span>®</span></strong><p>A gente faz a alquimia digital.</p><span className="gs-brand-signature">ESTRATÉGIA + DESIGN + TECNOLOGIA</span></div>}
  </div>;
}

export function CreationStory() {
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update(); media.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    if (root.current) observer.observe(root.current);
    return () => { media.removeEventListener("change", update); observer.disconnect(); };
  }, []);
  useEffect(() => {
    if (paused || reduced || !visible) return;
    const timer = window.setInterval(() => { if (!document.hidden) setStage(value => (value + 1) % creationStages.length); }, 4200);
    return () => window.clearInterval(timer);
  }, [paused, reduced, visible, stage]);
  return <div ref={root} className="gs-creation" data-paused={paused || reduced}>
    <div className="gs-creation-top"><span><i /> GOBIME CREATIVE ENGINE</span><span>IDEIA → REALIDADE</span></div>
    <div className="gs-creation-stage" aria-label={`Da ideia ao produto: ${creationStages[stage]}`}><CreationFrame stage={stage} /></div>
    <div className="gs-creation-controls"><div aria-label="Etapas da criação">{creationStages.map((label, i) => <button type="button" key={label} aria-label={`Ver etapa ${label}`} aria-pressed={stage === i} onClick={() => { setStage(i); setPaused(true); }}><span className={stage === i ? "active" : ""} /><small>{label}</small></button>)}</div><button className="gs-motion-toggle" type="button" aria-label={paused || reduced ? "Reproduzir animação" : "Pausar animação"} onClick={() => { setPaused(value => !value); if (reduced) { setReduced(false); setPaused(false); } }}>{paused || reduced ? <Play size={14} /> : <Pause size={14} />}</button></div>
  </div>;
}
