'use client';
import { BrandSymbol } from './brand-symbol';
import { MetricDetail } from './crm/metric-detail';
import { FinancialEditForm, FinancialDeleteForm } from './crm/financial-forms';
import { prospectingQueues } from '@/lib/operations';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Sidebar,
  SidebarContent,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { balance, fmtDate, today } from '@/lib/helpers';
import { portfolioEntries } from '@/lib/studio';
import { initialOverlay, overlayReducer } from '@/lib/overlay';
import {
  Activity,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Calculator,
  FolderKanban,
  Package,
  GalleryHorizontalEnd,
  ChevronDown,
  ChevronRight,
  Columns3,
  LayoutDashboard,
  MapPin,
  LoaderCircle,
  MessageCircle,
  MessagesSquare,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Target,
  UserRoundSearch,
  Users,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useReducer, useState } from 'react';
import type { PageActions } from './crm/actions';
import { CalendarWorkspace } from './crm/calendar';
import { Directory, Prospecting, Sales } from './crm/commercial';
import { Dashboard } from './crm/dashboard';
import { CompanyDetail, ProjectDetail } from './crm/details';
import { Finance } from './crm/finance';
import * as Forms from './crm/forms';
import { ProjectMoveForm } from './crm/kanban';
import { AuthForm, Settings, Structure, Templates } from './crm/organization';
import { stageLabel } from '@/lib/products';
import { Products } from './crm/products';
import { Projects } from './crm/projects';
import {
  InternalProjects,
  InternalCardForm,
  InternalColumnForm,
  InternalTagsForm,
} from './crm/internal';
import { SaleEditForm, LeadDeleteForm } from './crm/management';
import { PersonalProjectForm } from './crm/personal';
import { EstimateCalculator } from './crm/estimates';
import { Portfolio, PortfolioForm } from './crm/portfolio';
import { ThemeToggle } from './crm/theme';
import { Btn, Nothing } from './crm/ui';
import { useWorkspace } from './crm/workspace';
import { Briefings } from './crm/briefings';
import { SalesScripts } from './crm/sales-scripts';
import { MapsCapture } from './crm/maps-capture';
import { RecurrenceStopForm } from './crm/recurrence-stop';
import { CashReconciliationForm } from './crm/cash-reconciliation';
import { FinancialContextActions } from './crm/financial-context-actions';
import { ProfileAvatar } from './crm/profile';
const mapsNavigation = [
  ['captacao', 'Painel de captação', LayoutDashboard],
  ['captacao-mapa', 'Mapa', MapPin],
] as const;
const navigation = [
  ['visao-geral', 'Visão geral', LayoutDashboard],
  ['briefings', 'Briefings', MessagesSquare],
  ['prospeccao', 'Prospecção redes', Target],
  ...mapsNavigation,
  ['leads', 'Leads', UserRoundSearch],
  ['clientes', 'Clientes', Users],
  ['produtos', 'Produtos', Package],
  ['vendas', 'Vendas', BriefcaseBusiness],
  ['scripts-venda', 'Scripts de venda', MessageCircle],
  ['projetos', 'Projetos', Columns3],
  ['financeiro', 'Financeiro', Wallet],
  ['agenda', 'Agenda', CalendarDays],
  ['projetos-pessoais', 'Projetos internos', FolderKanban],
  ['orcamentos', 'Calculadora de orçamento', Calculator],
  ['portfolio', 'Portfólio', GalleryHorizontalEnd],
  ['estrutura', 'Minha estrutura', Building2],
  ['copywriting', 'Copywriting', MessagesSquare],
  ['configuracoes', 'Configurações', Settings2],
] as const;
const descriptions: Record<string, [string, string]> = {
  captacao: ['Painel de captação', 'Encontre negócios no Google Maps e leve os contatos certos para seus leads.'],
  briefings: [
    'Briefings dos clientes',
    'As respostas do site, prontas para sua análise.',
  ],
  'projetos-pessoais': [
    'Espaço para suas ideias',
    'Da ideia à conclusão, organize as iniciativas internas da Gobime.',
  ],
  orcamentos: [
    'Quanto vale o próximo projeto?',
    'Transforme esforço, custos e margem em um orçamento claro.',
  ],
  portfolio: [
    'Trabalhos que você colocou no mundo',
    'Reúna suas entregas, o valor cobrado e o tempo dedicado a cada projeto.',
  ],
  'visao-geral': [
    'Um novo dia para crescer',
    'Acompanhe os números. Foque no seu próximo passo.',
  ],
  prospeccao: [
    'Prospecção nas redes sociais',
    'Registre abordagens feitas no Instagram, X e outras redes. Acompanhe conversas e próximos passos.',
  ],
  leads: [
    'Meus leads',
    'Conheça seus contatos e transforme interesse em oportunidade.',
  ],
  clientes: [
    'Clientes da Gobime',
    'Quem já confiou no seu trabalho, com toda a história em um só lugar.',
  ],
  produtos: ['Produtos', 'Cadastre o que você vende e escolha as etapas de entrega de cada produto ou serviço.'],
  vendas: [
    'Negócios que viraram realidade',
    'Contratos, valores e entregas conectados ao seu próximo crescimento.',
  ],
  'scripts-venda': [
    'Scripts prontos para o WhatsApp',
    'Copie, personalize e envie. Organize por etapa e grave as variações que funcionam.',
  ],
  projetos: [
    'Projetos em movimento',
    'Organize cada entrega, acompanhe os prazos e dê vida às ideias.',
  ],
  financeiro: [
    'O pulso financeiro da sua empresa',
    'Saiba o que vendeu, o que recebeu e o que está por vir.',
  ],
  agenda: [
    'Agenda comercial',
    'Reuniões, apresentações e retornos importantes em um só lugar.',
  ],
  estrutura: [
    'A base para crescer',
    'Uma estrutura cuidada faz cada conversa começar melhor.',
  ],
  copywriting: [
    'Biblioteca de copywriting',
    'Scripts, prompts e abordagens prontos para personalizar e usar.',
  ],
  configuracoes: [
    'Do seu jeito',
    'Organize o workspace para a rotina da Gobime.',
  ],
};
const modalTitles: Record<string, string> = {
  'recurrence-stop': 'Encerrar recorrência',
  'cash-reconcile': 'Conciliar ferramentas e retiradas pessoais',
  metric: 'Composição do indicador',
  'payment-edit': 'Editar movimentação',
  'invoice-edit': 'Editar cobrança',
  'expense-edit': 'Editar despesa',
  'financial-delete': 'Excluir lançamento',
  'internal-card': 'Card do projeto interno',
  'internal-column': 'Personalizar coluna',
  'internal-tags': 'Personalizar tags',
  'lead-delete': 'Excluir cadastro',
  'sale-edit': 'Editar venda',
  'delete-sale': 'Excluir venda',
  personal: 'Projeto pessoal',
  portfolio: 'Trabalho no portfólio',
  lead: 'Cadastro de negócio',
  opportunity: 'Organizar oportunidade',
  contact: 'Registrar interação',
  cadence: 'Gerenciar cadência',
  sale: 'Registrar venda',
  project: 'Revisar projeto',
  'project-move': 'Mover projeto',
  task: 'Nova tarefa',
  income: 'Registrar recebimento',
  'expense-payment': 'Registrar pagamento',
  expense: 'Nova despesa',
  structure: 'Revisar estrutura',
  template: 'Modelo de abordagem',
  'sales-script': 'Script de venda',
  reverse: 'Estornar movimentação',
  reschedule: 'Reagendar vencimento',
  'cancel-sale': 'Cancelar venda',
  cash: 'Movimentação de caixa',
  contract: 'Atualizar contrato',
  void: 'Corrigir interação',
  meeting: 'Agendar compromisso',
  recurrence: 'Receita recorrente',
};
function MapsNavigationGroup({ section }: { section: string }) {
  const active = section === 'captacao' || section === 'captacao-mapa';
  const [expanded, setExpanded] = useState(active);
  const submenuId = useId();
  return (
    <div className="maps-nav-group">
      <button
        type="button"
        className="nav-link maps-nav-trigger"
        data-active={active || undefined}
        aria-expanded={expanded}
        aria-controls={submenuId}
        onClick={() => setExpanded((value) => !value)}
      >
        <MapPin aria-hidden="true" />
        <span>Captação no Maps</span>
        <ChevronDown aria-hidden="true" className="maps-nav-chevron" />
      </button>
      <div id={submenuId} className="maps-subnav" hidden={!expanded}>
        {mapsNavigation.map(([key, name]) => (
          <Link
            key={key}
            href={'/crm/' + key}
            aria-current={section === key ? 'page' : undefined}
            className={'nav-link maps-subnav-link' + (section === key ? ' active' : '')}
          >
            {name}
          </Link>
        ))}
      </div>
    </div>
  );
}
export default function Gobime({ section }: { section: string }) {
  const isMaps = section === 'captacao' || section === 'captacao-mapa';
  const isMap = section === 'captacao-mapa';
  const {
    snapshot,
    busy,
    error,
    loginRequired,
    refresh,
    mutationError,
    clearMutationError,
  } = useWorkspace();
  const router = useRouter();
  const [overlay, dispatchOverlay] = useReducer(overlayReducer, initialOverlay);
  const modal =
    overlay.current?.type === 'form' ? overlay.current.target : null;
  const selected = overlay.current?.type === 'detail' ? overlay.current : null;
  const search = overlay.current?.type === 'search' && overlay.open;
  const notifications =
    overlay.current?.type === 'notifications' && overlay.open;
  const setSearch = (value: boolean) =>
    dispatchOverlay(
      value ? { type: 'show', target: { type: 'search' } } : { type: 'close' },
    );
  const setNotifications = (value: boolean) =>
    dispatchOverlay(
      value
        ? { type: 'show', target: { type: 'notifications' } }
        : { type: 'close' },
    );
  const closed = (type: string, value: boolean) => {
    if (!value && overlay.current?.type === type && !overlay.open)
      dispatchOverlay({ type: 'closed' });
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        dispatchOverlay({ type: 'show', target: { type: 'search' } });
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  if (loginRequired)
    return (
      <div className="login-page">
        <div className="login-card">
          <Link className="brand" href="/crm">
            <BrandSymbol />
            gobime<em>.</em>
          </Link>
          <span className="eyebrow">SEU ESPAÇO DE TRABALHO</span>
          <h1>Bom ter você de volta.</h1>
          <p>Entre para continuar cuidando da sua empresa.</p>
          <AuthForm />
        </div>
      </div>
    );
  const s = snapshot?.state;
  const due = s ? prospectingQueues(s).due : [];
  const lateProjects =
    s?.projects.filter(
      (p) =>
        p.stage !== 'Entregue' &&
        p.condition !== 'Cancelado' &&
        p.dueDate &&
        p.dueDate <= today(),
    ) || [];
  const invoices =
    s?.invoices.filter((i) => i.dueDate <= today() && balance(s, i) > 0) || [];
  const expenses = s?.expenses.filter((item) => item.dueDate <= today() && balance(s, item) > 0) || [];
  const overdueCount = due.filter(item => item.nextDate < today()).length + lateProjects.filter(item => item.dueDate < today()).length + invoices.filter(item => item.dueDate < today()).length + expenses.filter(item => item.dueDate < today()).length;
  const noticeCount = due.length + lateProjects.length + invoices.length + expenses.length;
  const open: PageActions['open'] = (target) => {
      clearMutationError();
      dispatchOverlay({ type: 'show', target: { type: 'form', target } });
    },
    detail: PageActions['detail'] = (kind, id) => {
      dispatchOverlay({ type: 'show', target: { type: 'detail', kind, id } });
    };
  const actions = { open, detail };
  const onClose = () =>
    dispatchOverlay({ type: 'close', sequence: overlay.sequence });
  const renderForm = () => {
    if (!s || !modal) return null;
    const id = modal.id || '',
      o = s.opportunities.find((x) => x.id === id),
      p = s.projects.find((x) => x.id === id);
    switch (modal.kind) {
      case 'recurrence-stop': {
        const sale = s.sales.find(item => item.id === id);
        return sale && <RecurrenceStopForm sale={sale} onClose={onClose} />;
      }
      case 'cash-reconcile':
        return <CashReconciliationForm onClose={onClose} />;
      case 'internal-card':
        return (
          <InternalCardForm
            id={modal.id}
            columnId={modal.stage}
            onClose={onClose}
          />
        );
      case 'internal-column':
        return <InternalColumnForm id={modal.id} onClose={onClose} />;
      case 'internal-tags':
        return <InternalTagsForm onClose={onClose} />;
      case 'lead-delete': {
        const company = s.companies.find((x) => x.id === id);
        return (
          company && <LeadDeleteForm company={company} onClose={onClose} />
        );
      }
      case 'sale-edit': {
        const sale = s.sales.find((x) => x.id === id);
        return (
          sale && (
            <SaleEditForm
              sale={sale}
              onClose={onClose}
              onContract={() => open({ kind: 'contract', id })}
              open={open}
            />
          )
        );
      }
      case 'metric':
        return modal.metricScope && <MetricDetail scope={modal.metricScope} {...actions} />;
      case 'payment-edit':
      case 'invoice-edit':
      case 'expense-edit':
        return <><FinancialEditForm id={id} entity={modal.kind === 'payment-edit' ? 'payment' : modal.kind === 'invoice-edit' ? 'invoice' : 'expense'} onClose={onClose} /><FinancialContextActions id={id} entity={modal.kind === 'payment-edit' ? 'payment' : modal.kind === 'invoice-edit' ? 'invoice' : 'expense'} open={open} /></>;
      case 'financial-delete':
        return <FinancialDeleteForm id={id} entity={modal.entity || 'payment'} onClose={onClose} />;
      case 'personal':
        return (
          <PersonalProjectForm
            project={s.personalProjects.find((item) => item.id === id)}
            stage={modal.stage}
            onClose={onClose}
          />
        );
      case 'portfolio':
        return (
          <PortfolioForm
            entry={portfolioEntries(s).find((item) =>
              id
                ? item.id === id
                : modal.source
                  ? item.source === modal.source &&
                    item.sourceId === modal.sourceId
                  : false,
            )}
            onClose={onClose}
          />
        );
      case 'lead':
        return (
          <Forms.LeadForm
            company={s.companies.find((x) => x.id === id)}
            onClose={onClose}
          />
        );
      case 'opportunity':
        return (
          <Forms.OpportunityForm
            opportunity={o}
            companyId={modal.companyId}
            state={s}
            onClose={onClose}
          />
        );
      case 'contact':
        return (
          o && <Forms.ContactForm opportunity={o} state={s} onClose={onClose} />
        );
      case 'cadence':
        return o && <Forms.CadenceForm opportunity={o} onClose={onClose} />;
      case 'sale':
        return (
          <Forms.SaleForm
            opportunity={o}
            companyId={modal.companyId}
            parentSale={s.sales.find((sale) => sale.id === modal.parentSaleId)}
            state={s}
            onClose={onClose}
          />
        );
      case 'project':
        return (
          p && (
            <Forms.ProjectForm
              project={p}
              requestedStage={modal.stage}
              onClose={onClose}
              onMove={() => open({ kind: 'project-move', id: p.id })}
              onRecurrence={() => open({ kind: 'recurrence', id: p.saleId })}
              onSaleEdit={() => open({ kind: 'sale-edit', id: p.saleId })}
            />
          )
        );
      case 'project-move':
        return (
          p && (
            <ProjectMoveForm
              project={p}
              requestedStage={modal.stage}
              onClose={onClose}
              onResolve={(invoiceId) => open({ kind: 'income', id: invoiceId })}
            />
          )
        );
      case 'task':
        return <Forms.TaskForm projectId={id} onClose={onClose} />;
      case 'income': {
        const target = s.invoices.find((x) => x.id === id);
        return (
          target && (
            <Forms.PaymentForm
              target={target}
              kind="income"
              state={s}
              onClose={onClose}
            />
          )
        );
      }
      case 'expense-payment': {
        const target = s.expenses.find((x) => x.id === id);
        return (
          target && (
            <Forms.PaymentForm
              target={target}
              kind="expense"
              state={s}
              onClose={onClose}
            />
          )
        );
      }
      case 'expense':
        return <Forms.ExpenseForm state={s} onClose={onClose} />;
      case 'structure':
        return (
          <Forms.StructureForm
            item={s.structure.find((x) => x.id === id)}
            onClose={onClose}
          />
        );
      case 'template':
        return (
          <Forms.TemplateForm
            template={s.templates.find((x) => x.id === id)}
            onClose={onClose}
          />
        );
      case 'sales-script':
        return (
          <Forms.SalesScriptForm
            script={s.salesScripts.find((x) => x.id === id)}
            onClose={onClose}
          />
        );
      case 'meeting':
        return (
          <Forms.MeetingForm
            meeting={s.meetings.find((meeting) => meeting.id === id)}
            state={s}
            onClose={onClose}
          />
        );
      case 'recurrence': {
        const sale = s.sales.find((item) => item.id === id);
        return sale && <Forms.RecurrenceForm sale={sale} onClose={onClose} />;
      }
      default:
        return (
          <Forms.CorrectionForm
            kind={modal.kind}
            id={id}
            state={s}
            onClose={onClose}
          />
        );
    }
  };
  return (
    <SidebarProvider
      style={{ '--sidebar-width': '246px' } as React.CSSProperties}
    >
      <Sidebar>
        <SidebarContent className="gap-0">
          <Link className="brand" href="/crm">
            <BrandSymbol />
            gobime<em>.</em>
          </Link>
          <Link href="/crm/configuracoes" className="workspace-switch">
            <ProfileAvatar name={s?.settings.owner || 'Gestor Gobime'} photoKey={s?.settings.profilePhotoKey} size={38} />
            <div>
              {s?.settings.owner || 'Gestor Gobime'}
              <small>{s?.settings.companyName || 'Gobime Studio'} · Seu espaço</small>
            </div>
            <ChevronDown size={14} className="ml-auto muted" />
          </Link>
          <div className="nav-label">WORKSPACE</div>
          {navigation.filter(([key]) => !['captacao-mapa', 'projetos-pessoais', 'orcamentos', 'portfolio', 'estrutura', 'copywriting', 'configuracoes'].includes(key)).map(([key, name, Icon]) => key === 'captacao' ? (
            <MapsNavigationGroup key={'maps-' + section} section={section} />
          ) : (
            <Link
              key={key}
              href={key === 'visao-geral' ? '/crm' : '/crm/' + key}
              aria-current={section === key ? 'page' : undefined}
              className={'nav-link ' + (section === key ? 'active' : '')}
            >
              <Icon />
              {name}
              {key === 'prospeccao' && due.length > 0 && (
                <span className="nav-counter">{due.length}</span>
              )}
            </Link>
          ))}
          <div className="nav-label mt-5">ORGANIZAÇÃO</div>
          {navigation.filter(([key]) => ['projetos-pessoais', 'orcamentos', 'portfolio', 'estrutura', 'copywriting', 'configuracoes'].includes(key)).map(([key, name, Icon]) => (
            <Link
              key={key}
              href={'/crm/' + key}
              aria-current={section === key ? 'page' : undefined}
              className={'nav-link ' + (section === key ? 'active' : '')}
            >
              <Icon />
              {name}
            </Link>
          ))}
          <div className="sidebar-bottom">
            <a className="nav-link" href="/" target="_blank" rel="noreferrer">
              Abrir site da Gobime
            </a>
            <div className="sidebar-note">
              <Sparkles size={18} className="green" />
              <strong>
                Pequenos passos.
                <br />
                Grandes negócios.
              </strong>
              Seu próximo cliente começa com uma conversa.
            </div>
            <Link href="/crm/configuracoes" className="profile">
              <ProfileAvatar name={s?.settings.owner || 'Gestor Gobime'} photoKey={s?.settings.profilePhotoKey} size={32} />
              <div>
                {s?.settings.owner || 'Gestor Gobime'}
                <small>Administrador</small>
              </div>
              <Settings2 size={16} className="ml-auto muted" />
            </Link>
          </div>
        </SidebarContent>
      </Sidebar>
      <main className={'app-main' + (isMap ? ' maps-main' : '')}>
        <header className="topbar">
          <div className="breadcrumb">
            <SidebarTrigger className="mobile-trigger" />
            <span>Workspace</span>
            <ChevronRight size={14} />
            {isMaps && <><span>Captação no Maps</span><ChevronRight size={14} /></>}
            <b>{navigation.find((x) => x[0] === section)?.[1]}</b>
          </div>
          <div className="top-actions">
            <ThemeToggle />
            <button className="search-launch" onClick={() => setSearch(true)}>
              <Search size={17} />
              <span>Buscar na Gobime</span>
              <kbd>Ctrl K</kbd>
            </button>
            <span className="top-divider" />
            <button
              className="icon-button notification-button"
              aria-label={`Notificações: ${noticeCount} pendências${overdueCount ? `, ${overdueCount} atrasadas` : ''}`}
              data-overdue={overdueCount > 0 ? 'true' : undefined}
              onClick={() => setNotifications(true)}
            >
              <Bell size={19} />
              {noticeCount > 0 && <span className={'attention-count' + (overdueCount ? ' overdue' : '')} aria-hidden="true">{noticeCount > 99 ? '99+' : noticeCount}</span>}
            </button>
            <Link
              href="/crm/configuracoes"
              className="avatar"
              style={{ width: 32, height: 32 }}
              aria-label="Minha conta"
            >
              <ProfileAvatar name={s?.settings.owner || 'Gestor Gobime'} photoKey={s?.settings.profilePhotoKey} size={32} />
            </Link>
          </div>
        </header>
        <div
          className={'workspace-body' + (isMap ? ' maps-workspace' : '')}
          data-maps-view={isMaps ? (isMap ? 'map' : 'panel') : undefined}
        >
          {!isMap && <div className="page-intro">
            <div>
              <p className="eyebrow">SUA EMPRESA, EM MOVIMENTO</p>
              <h1>
                {descriptions[section]?.[0]}
                <span className="green">.</span>
              </h1>
              <p>{descriptions[section]?.[1]}</p>
            </div>
            <div className="title-actions">
              {![
                'produtos',
                'projetos',
                'projetos-pessoais',
                'configuracoes',
                'briefings',
                'captacao',
                'estrutura',
                'copywriting',
                'scripts-venda',
                'orcamentos',
              ].includes(section) && (
                <Btn
                  kind="primary"
                  disabled={!s}
                  onClick={() =>
                    section === 'projetos-pessoais'
                      ? open({ kind: 'personal' })
                      : section === 'portfolio'
                        ? open({ kind: 'portfolio' })
                        : section === 'financeiro'
                          ? open({ kind: 'expense' })
                          : section === 'vendas'
                            ? open({ kind: 'sale' })
                            : section === 'agenda'
                              ? open({ kind: 'meeting' })
                              : section === 'projetos'
                                ? router.push('/crm/vendas')
                                : open({ kind: 'lead' })
                  }
                >
                  <Plus size={16} />
                  {section === 'projetos-pessoais'
                    ? 'Novo projeto pessoal'
                    : section === 'portfolio'
                      ? 'Adicionar trabalho'
                      : section === 'financeiro'
                        ? 'Nova despesa'
                        : section === 'vendas'
                          ? 'Nova venda'
                          : section === 'agenda'
                            ? 'Novo agendamento'
                            : section === 'projetos'
                              ? 'Ver vendas'
                              : 'Novo lead'}
                </Btn>
              )}
            </div>
          </div>}
          {error && (
            <div className="notice warning" role="alert">
              <span>{error}</span>
              <Btn small onClick={() => void refresh()}>
                <RefreshCw size={14} />
                Tentar novamente
              </Btn>
            </div>
          )}
          {!s ? (
            <div
              className="loading-workspace"
              aria-label="Carregando workspace"
            >
              <div className="metric-grid">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-36 rounded-xl" />
                ))}
              </div>
              <Skeleton className="h-72 rounded-xl" />
              <p>
                <LoaderCircle size={16} className="animate-spin" />
                Abrindo seu workspace...
              </p>
            </div>
          ) : (
            <>
              {section === 'briefings' && <Briefings />}
              {isMaps && <MapsCapture view={isMap ? 'map' : 'panel'} />}
              {section === 'visao-geral' && <Dashboard {...actions} />}{' '}
              {section === 'prospeccao' && <Prospecting {...actions} />}{' '}
              {(section === 'leads' || section === 'clientes') && (
                <Directory
                  key={section}
                  clients={section === 'clientes'}
                  {...actions}
                />
              )}{' '}
              {section === 'produtos' && <Products />}
              {section === 'vendas' && <Sales {...actions} />}{' '}
              {section === 'scripts-venda' && <SalesScripts {...actions} />}{' '}
              {section === 'projetos' && <Projects {...actions} />}{' '}
              {section === 'projetos-pessoais' && (
                <InternalProjects {...actions} />
              )}
              {section === 'orcamentos' && <EstimateCalculator />}
              {section === 'portfolio' && <Portfolio {...actions} />}
              {section === 'financeiro' && <Finance {...actions} />}{' '}
              {section === 'agenda' && <CalendarWorkspace {...actions} />}{' '}
              {section === 'estrutura' && <Structure {...actions} />}{' '}
              {(section === 'copywriting' || section === 'modelos') && (
                <Templates {...actions} />
              )}{' '}
              {section === 'configuracoes' && <Settings />}
              {!isMap && <div className="footer-line">
                <span>
                  <Activity size={13} />
                  {busy
                    ? 'Salvando alterações...'
                    : 'Tudo conectado. Tudo no seu ritmo.'}
                </span>
                <span>
                  <ShieldCheck size={13} />
                  {s.demo
                    ? 'Demonstração · Dados fictícios'
                    : snapshot!.mode === 'local'
                      ? 'Salvo nesta máquina'
                      : snapshot!.mode === 'hosted'
                        ? 'Salvo na nuvem'
                        : 'Conectado ao Supabase'}
                </span>
              </div>}
            </>
          )}
        </div>
      </main>
      <Dialog
        open={!!modal && overlay.open}
        onOpenChange={(value) => {
          if (!value) onClose();
        }}
        onOpenChangeComplete={(value) => closed('form', value)}
      >
        <DialogContent
          className="gobime-dialog"
          finalFocus={() => (overlay.pending ? false : true)}
        >
          <DialogHeader>
            <DialogTitle>{modalTitles[modal?.kind || '']}</DialogTitle>
            <DialogDescription>
              {modal?.kind === 'sale'
                ? 'Confirme o escopo e os valores para iniciar a entrega.'
                : modal?.kind === 'metric'
                  ? 'Confira a origem e o cálculo deste valor.'
                : 'Mantenha os dados e o próximo passo atualizados.'}
            </DialogDescription>
          </DialogHeader>
          {mutationError && (
            <p className="error-note" role="alert">
              {mutationError}
            </p>
          )}
          <div key={overlay.sequence}>{renderForm()}</div>
        </DialogContent>
      </Dialog>
      <Sheet
        open={!!selected && overlay.open}
        onOpenChange={(value) => {
          if (!value) onClose();
        }}
        onOpenChangeComplete={(value) => closed('detail', value)}
      >
        <SheetContent
          className="gobime-sheet"
          finalFocus={() => (overlay.pending ? false : true)}
        >
          <SheetHeader>
            <SheetTitle>
              {selected?.kind === 'company'
                ? 'Ficha do negócio'
                : 'Detalhes do projeto'}
            </SheetTitle>
            <SheetDescription>
              Seu histórico de relacionamento e entrega.
            </SheetDescription>
          </SheetHeader>
          <div className="sheet-body">
            {selected &&
              s &&
              (selected.kind === 'company' &&
              s.companies.some((c) => c.id === selected.id) ? (
                <CompanyDetail
                  key={selected.id}
                  id={selected.id}
                  {...actions}
                />
              ) : selected.kind === 'project' &&
                s.projects.some((p) => p.id === selected.id) ? (
                <ProjectDetail
                  key={selected.id}
                  id={selected.id}
                  {...actions}
                />
              ) : (
                <Nothing title="Registro indisponível" />
              ))}
          </div>
        </SheetContent>
      </Sheet>
      <Sheet
        open={notifications}
        onOpenChange={setNotifications}
        onOpenChangeComplete={(value) => closed('notifications', value)}
      >
        <SheetContent
          className="gobime-sheet notifications-sheet"
          finalFocus={() => (overlay.pending ? false : true)}
        >
          <SheetHeader>
            <SheetTitle>O que precisa da sua atenção</SheetTitle>
            <SheetDescription>
              {noticeCount} pendências com prazo até hoje.
            </SheetDescription>
          </SheetHeader>
          <div className="sheet-body">
            {overdueCount > 0 && <p className="attention-summary" role="status">{overdueCount} pendências atrasadas precisam da sua atenção.</p>}
            {due.map((o) => (
              <button
                className="notification-item"
                key={o.id}
                onClick={() => {
                  setNotifications(false);
                  open({ kind: 'contact', id: o.id });
                }}
              >
                <Target size={18} />
                <span>
                  <strong>
                    {s?.companies.find((c) => c.id === o.companyId)?.name}
                  </strong>
                  <small>
                    {o.nextAction} · {fmtDate(o.nextDate)}
                  </small>
                </span>
                <ChevronRight size={14} />
              </button>
            ))}
            {lateProjects.map((p) => (
              <button
                className="notification-item"
                key={p.id}
                onClick={() => {
                  setNotifications(false);
                  detail('project', p.id);
                }}
              >
                <Columns3 size={18} />
                <span>
                  <strong>{p.title}</strong>
                  <small>Prazo de entrega · {fmtDate(p.dueDate)}</small>
                </span>
              </button>
            ))}
            {invoices.map((i) => (
              <button
                className="notification-item"
                key={i.id}
                onClick={() => {
                  setNotifications(false);
                  open({ kind: 'income', id: i.id });
                }}
              >
                <Wallet size={18} />
                <span>
                  <strong>
                    {s?.companies.find((c) => c.id === i.companyId)?.name}
                  </strong>
                  <small>
                    {i.title} · {fmtDate(i.dueDate)}
                  </small>
                </span>
              </button>
            ))}
            {expenses.map(expense => <button className="notification-item" key={'expense:' + expense.id} onClick={() => { setNotifications(false); open({ kind: 'expense-payment', id: expense.id }); }}>
              <Wallet size={18} /><span><strong>{expense.title}</strong><small>Despesa {expense.dueDate < today() ? 'atrasada' : 'vence hoje'} · {fmtDate(expense.dueDate)}</small></span>
            </button>)}
            {!noticeCount && (
              <Nothing
                title="Tudo em dia."
                description="Suas próximas pendências aparecerão aqui."
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
      <CommandDialog
        open={search}
        onOpenChange={setSearch}
        onOpenChangeComplete={(value) => closed('search', value)}
        title="Buscar na Gobime"
        description="Encontre páginas, negócios e projetos."
      >
        <Command>
          <CommandInput placeholder="Busque um cliente, lead, projeto ou página..." />
          <CommandList>
            <CommandEmpty>Nenhum resultado encontrado.</CommandEmpty>
            <CommandGroup heading="Navegar">
              {navigation.map(([key, name, Icon]) => (
                <CommandItem
                  key={key}
                  value={(key === 'captacao' || key === 'captacao-mapa' ? 'Captação no Maps ' : '') + name}
                  onSelect={() => {
                    setSearch(false);
                    router.push(key === 'visao-geral' ? '/crm' : '/crm/' + key);
                  }}
                >
                  <Icon size={16} />
                  {name}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Leads e clientes">
              {s?.companies.map((c) => (
                <CommandItem
                  key={c.id}
                  value={c.name + ' ' + c.contact + ' ' + c.email + ' ' + c.id}
                  onSelect={() => {
                    setSearch(false);
                    detail('company', c.id);
                  }}
                >
                  <Users size={16} />
                  {c.name}
                  <small className="ml-auto muted">{c.contact}</small>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Projetos">
              {s?.projects.map((p) => (
                <CommandItem
                  key={p.id}
                  value={p.title + ' ' + p.service + ' ' + p.id}
                  onSelect={() => {
                    setSearch(false);
                    detail('project', p.id);
                  }}
                >
                  <Columns3 size={16} />
                  {p.title}
                  <small className="ml-auto muted">{stageLabel(p)}</small>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </SidebarProvider>
  );
}
