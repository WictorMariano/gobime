import { ArrowUpRight, CalendarDays, Check, ChevronRight, LayoutGrid, MessageCircle, MoreHorizontal, Plus, Search, Sparkles } from "lucide-react";

export type PreviewKind = "beauty" | "crm" | "restaurant" | "content";

export function ProductPreview({ kind = "crm", name = "Seu produto", compact = false }: { kind?: PreviewKind; name?: string; compact?: boolean }) {
  return (
    <div className={`gs-product-preview gs-preview-${kind}${compact ? " gs-preview-compact" : ""}`} aria-label={`Conceito visual ilustrativo de ${name}`} role="img">
      <div className="gs-preview-top"><span className="gs-preview-mark">{name.charAt(0)}</span><b>{name}</b><span className="gs-preview-search"><Search size={12} /> Buscar</span><span className="gs-avatar">G</span></div>
      <div className="gs-preview-body">
        <aside className="gs-preview-sidebar"><LayoutGrid size={17} /><CalendarDays size={17} /><MessageCircle size={17} /><Sparkles size={17} /><span /></aside>
        <div className="gs-preview-content">
          <div className="gs-preview-heading"><div><small>{kind === "beauty" ? "BEM-VINDO AO SEU ESPAÇO" : kind === "restaurant" ? "SABOR EM CADA DETALHE" : kind === "content" ? "SUA PRÓXIMA IDEIA COMEÇA AQUI" : "CADA CONVERSA IMPORTA"}</small><strong>{kind === "beauty" ? "Um dia cheio de possibilidades." : kind === "restaurant" ? "À mesa, com você." : kind === "content" ? "O que vamos criar hoje?" : "Conexões que avançam."}</strong></div><span className="gs-preview-add"><Plus size={14} /></span></div>
          {kind === "crm" && <><div className="gs-preview-summary"><span><i /> Atendimento</span><span>Visão da equipe <ChevronRight size={12} /></span></div><div className="gs-kanban">{["Primeiro contato", "Em conversa", "Próximo passo"].map((label, i) => <div className="gs-kanban-column" key={label}><small><i />{label}</small>{[0, 1].map(row => <div className="gs-kanban-card" key={row}><div><span className="gs-avatar">{["AC", "ML", "BR", "LA", "GS", "AP"][i * 2 + row]}</span><MoreHorizontal size={12} /></div><b>{["Novo relacionamento", "Uma nova oportunidade", "Vamos conversar"][i]}</b><span className="gs-line" /><span className="gs-preview-tag">{["Contato recebido", "Em atendimento", "Acompanhar"][i]}</span></div>)}</div>)}</div></>}
          {kind === "beauty" && <><div className="gs-calendar-days">{["SEG", "TER", "QUA", "QUI", "SEX"].map((day, i) => <span className={i === 2 ? "selected" : ""} key={day}><small>{day}</small><b>{12 + i}</b></span>)}</div><div className="gs-appointments">{["Design & cuidado", "Seu próximo atendimento", "Um momento de beleza"].map((label, i) => <div key={label}><small>{["09:00", "10:30", "14:00"][i]}</small><span className={`gs-appointment-color color-${i}`} /><div><b>{label}</b><span>Seu espaço. Seu jeito de atender.</span></div><Check size={14} /></div>)}</div></>}
          {kind === "restaurant" && <><div className="gs-menu-tabs"><span>Os favoritos</span><span>Da cozinha</span><span>Bebidas</span></div><div className="gs-menu-grid">{["Feito para compartilhar", "Uma pausa saborosa", "Da casa, com carinho"].map((label, i) => <div className="gs-menu-card" key={label}><div className={`gs-dish dish-${i}`}><span /><i /><em /></div><b>{label}</b><small>Conheça o nosso cardápio</small></div>)}</div></>}
          {kind === "content" && <><div className="gs-ai-prompt"><Sparkles size={18} /><span>Uma nova campanha para a minha marca<span className="gs-caret" /></span><ArrowUpRight size={16} /></div><div className="gs-content-grid">{["Uma ideia.\nMuitas histórias.", "Sua marca\nem movimento.", "Crie o\npróximo capítulo."].map((label, i) => <div className={`gs-content-tile tile-${i}`} key={label}><small>CRIADO COM IA</small><b>{label}</b><span>01 — CONCEITO CRIATIVO</span></div>)}</div></>}
        </div>
      </div>
      <div className="gs-preview-disclaimer">Conceito visual ilustrativo · conheça o produto na demonstração</div>
    </div>
  );
}
