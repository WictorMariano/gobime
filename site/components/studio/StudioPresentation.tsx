"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play, RotateCcw, X } from "lucide-react";
import { BrandSymbol } from "@/components/brand-symbol";
import { publicExperience } from "@/site/content/public-experience";
import { CreationFrame } from "./CreationStory";

const chapters = [
  ["Toda evolução começa com uma ideia.", "Uma necessidade real. Uma oportunidade de fazer melhor."],
  ["Clareza antes de código.", "Estratégia, jornada e design dão forma ao que vem a seguir."],
  ["Design que funciona. Tecnologia que conecta.", "Construímos cada detalhe para transformar intenção em experiência."],
  ["Seu site atrai. Seu sistema organiza.", "Presença e operação conectadas ao que seu negócio precisa."],
  ["O próximo capítulo começa com você.", "Conte sua ideia. A Gobime ajuda a colocar no mundo."],
];

export function StudioPresentation() {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const stage = Math.min(4, Math.floor(elapsed / 6));
  useEffect(() => {
    if (!open || !playing || publicExperience.presentationVideoSrc) return;
    const interval = window.setInterval(() => setElapsed(value => { if (value >= 29) { setPlaying(false); return 30; } return document.hidden ? value : value + 1; }), 1000);
    return () => window.clearInterval(interval);
  }, [open, playing]);
  useEffect(() => { if (!open) return; const previous = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = previous; }; }, [open]);
  function close() { video.current?.pause(); setOpen(false); setPlaying(false); }
  function launch() { setElapsed(0); setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); setOpen(true); dialog.current?.showModal(); }
  return <>
    <button className="gs-film-poster" type="button" onClick={launch} aria-label="Assistir à apresentação da Gobime, 30 segundos">
      <div className="gs-film-grid" /><div className="gs-film-top"><span>GOBIME EM MOVIMENTO</span><span>01 / FILME MANIFESTO</span></div>
      <div className="gs-film-art"><span className="gs-film-outline">IDEIA</span><span className="gs-film-word">REALIDADE<span>↗</span></span><div className="gs-film-play"><Play size={24} fill="currentColor" /></div></div>
      <div className="gs-film-bottom"><span><BrandSymbol theme="dark" /> Uma boa ideia muda tudo.</span><span>VER APRESENTAÇÃO <b>00:30</b></span></div>
    </button>
    <dialog ref={dialog} className="gs-film-dialog" aria-labelledby="gs-film-title" onClose={close} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="gs-film-player"><button className="gs-dialog-close" type="button" onClick={() => dialog.current?.close()} aria-label="Fechar apresentação"><X size={22} /></button>
        {publicExperience.presentationVideoSrc ? <><h2 id="gs-film-title" className="sr-only">Apresentação Gobime</h2><video ref={video} src={open ? publicExperience.presentationVideoSrc : undefined} controls playsInline preload="none" aria-label="Apresentação Gobime" /></> : <>
          <div className="gs-film-scene"><CreationFrame stage={stage} /></div><div className="gs-film-caption"><span className="gs-eyebrow">GOBIME · {String(stage + 1).padStart(2, "0")} / 05</span><h2 id="gs-film-title">{chapters[stage][0]}</h2><p>{chapters[stage][1]}</p>{elapsed === 30 && <a href="/briefing" className="gs-text-link">Vamos criar o próximo capítulo <ArrowUpRight size={16} /></a>}</div>
          <div className="gs-film-timeline"><button type="button" onClick={() => { if (elapsed === 30) setElapsed(0); setPlaying(!playing); }} aria-label={playing ? "Pausar apresentação" : elapsed === 30 ? "Rever apresentação" : "Reproduzir apresentação"}>{playing ? <Pause size={18} /> : elapsed === 30 ? <RotateCcw size={18} /> : <Play size={18} />}</button><div>{chapters.map((chapter, index) => <button type="button" key={chapter[0]} aria-label={`Capítulo ${index + 1}: ${chapter[0]}`} aria-pressed={stage === index} onClick={() => { setElapsed(index * 6); setPlaying(false); }}><span style={{ width: `${Math.min(100, Math.max(0, (elapsed - index * 6) / 6 * 100))}%` }} /></button>)}</div><span>00:{String(elapsed).padStart(2, "0")} / 00:30</span></div>
        </>}
      </div>
    </dialog>
  </>;
}
