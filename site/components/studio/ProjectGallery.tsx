"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { site } from "@/site/content/site";

const projects = [site.portfolio.projects[0], site.portfolio.projects[8], site.portfolio.projects[1], site.portfolio.projects[7]];

export function ProjectGallery() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const project = projects[active];
  useEffect(() => { if (!open) return; const previous = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = previous; }; }, [open]);
  return <><div className="gs-project-grid">{projects.map((item, index) => <button className={`gs-project gs-project-${index}`} key={item.client} type="button" onClick={() => { setActive(index); setOpen(true); dialog.current?.showModal(); }} aria-label={`Ver projeto ${item.client}`}><div className="gs-project-image"><div className="gs-project-browser"><div><i /><i /><i /><span>{item.client}</span></div><img src={item.image} alt={item.imageAlt} loading="lazy" width={700} height={900} /></div><span className="gs-project-open"><ArrowUpRight size={24} /></span></div><div className="gs-project-info"><div><h3>{item.client}</h3><p>{item.service}</p></div><span>{item.year}</span></div></button>)}</div><dialog className="gs-project-dialog" ref={dialog} aria-labelledby="project-dialog-title" onClose={() => setOpen(false)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}><div className="gs-project-dialog-header"><div><h2 id="project-dialog-title">{project.client}</h2><p>{project.result}</p></div><button type="button" aria-label="Fechar projeto" onClick={() => dialog.current?.close()}><X size={24} /></button></div><div className="gs-project-dialog-image"><img src={project.image} alt={project.imageAlt} width={1200} height={2400} /></div></dialog></>;
}
