'use client';
import { prospectingQueues, saleCollection } from '@/lib/operations';
import { stageLabel, workflowOf } from '@/lib/products';
import { salesDateRange } from '@/lib/finance-ledger';
import { directoryCompanies } from '@/lib/metric-details';
import { isNetworkProspectingOpportunity } from '@/lib/prospecting-controls';
import { balance } from '@/lib/helpers';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  addDays,
  csvEncode,
  fmtDate,
  missionCount,
  money,
  netPayments,
  progress,
  safeUrl,
  today,
} from '@/lib/helpers';
import type { Company, Opportunity } from '@/lib/types';
import { CADENCE, CONVERSATION_STATUSES, FOLLOW_UPS } from '@/lib/types';
import {
  Archive,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MessageCircle,
  SlidersHorizontal,
  Target,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { PageActions } from './actions';
import {
  Avatar,
  Badge,
  Btn,
  CheckField,
  Choice,
  Field,
  Metric,
  Nothing,
  SearchField,
  ViewTabs,
  download,
  stageTone,
} from './ui';
import { notify, useWorkspace } from './workspace';
import { ProspectingControls } from './prospecting-controls';
import type { ProspectingControlRequest } from './prospecting-controls';

export function ContactLinks({ company }: { company: Company }) {
  const phone = company.phone.replace(/\D/g, '');
  return (
    <div className="contact-links">
      {phone && (
        <a
          className="icon-button"
          title="Abrir WhatsApp"
          aria-label="Abrir WhatsApp"
          target="_blank"
          rel="noreferrer"
          href={'https://wa.me/' + (phone.length <= 11 ? '55' : '') + phone}
        >
          <MessageCircle size={16} />
        </a>
      )}
      {safeUrl(company.instagram) && (
        <a
          className="icon-button"
          aria-label="Abrir Instagram"
          title="Abrir Instagram"
          href={safeUrl(company.instagram)}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={15} />
        </a>
      )}
      {company.email && (
        <a
          className="icon-button"
          title="Escrever e-mail"
          aria-label="Escrever e-mail"
          href={'mailto:' + company.email}
        >
          <Mail size={15} />
        </a>
      )}
    </div>
  );
}

export function Prospecting({ open, detail }: PageActions) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const [mode, setMode] = useState('cadencia'),
    [q, setQ] = useState(''),
    [niche, setNiche] = useState('Todos'),
    [cadenceStep, setCadenceStep] = useState(0),
    [followUp, setFollowUp] = useState(0),
    [conversation, setConversation] = useState('Todas');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [control, setControl] = useState<ProspectingControlRequest | null>(null);
  const date = today();
  const {
    open: openOpportunities,
    due,
    initial: initialCadence,
    called,
  } = prospectingQueues(s, date);
  const prospectingIds = new Set(
    s.opportunities
      .filter((o) =>
        isNetworkProspectingOpportunity(
          o,
          s.companies.find((c) => c.id === o.companyId),
        ),
      )
      .map((o) => o.id),
  );
  const interactions = s.interactions.filter(
    (i) => i.date === date && !i.voided && prospectingIds.has(i.opportunityId),
  );
  const count = missionCount({ ...s, interactions }, date),
    goal = s.settings.dailyGoal;
  const matches = (o: Opportunity) => {
    const c = s.companies.find((c) => c.id === o.companyId)!;
    return (
      (niche === 'Todos' || c.niche === niche) &&
      `${c.name} ${c.contact} ${o.title}`
        .toLowerCase()
        .includes(q.toLowerCase())
    );
  };
  const rows =
    mode === 'cadencia'
      ? initialCadence
          .filter((o) => o.cadenceStep === cadenceStep)
          .filter(matches)
      : called
          .filter(
            (o) =>
              (conversation === 'Todas' ||
                o.conversationStatus === conversation) &&
              Math.min(Math.max(o.attempts, 1), 5) === followUp + 1,
          )
          .filter(matches);
  const sortedRows = rows.sort((a, b) =>
    (a.nextDate || '9999').localeCompare(b.nextDate || '9999'),
  );
  const copyMessage = async (message: string) => {
    try {
      await navigator.clipboard.writeText(message);
      notify('Mensagem copiada.');
    } catch {
      notify(
        'Não foi possível copiar. Selecione a mensagem e copie manualmente.',
        'error',
      );
    }
  };
  const setStatus = async (o: Opportunity, status: string) => {
    if (status === 'Cliente fechou') {
      open({ kind: 'sale', id: o.id });
      return;
    }
    await run(
      'opportunity.conversation.set',
      { id: o.id, status },
      'Fase da negociação atualizada.',
    );
  };
  return (
    <>
      <div className="prospect-hero">
        <div>
          <span className="eyebrow">PROSPECÇÃO POR REDES SOCIAIS</span>
          <h2>Conexões no Instagram, X e outras redes.</h2>
          <p>
            Organize e registre suas abordagens manuais. O Gobime não envia DMs.
            A busca de estabelecimentos fica em Maps; os leads importados continuam
            no cadastro global de Leads, separados desta fila de redes.
          </p>
          <div className="hero-numbers">
            <span>
              <b>{due.length}</b> ações para hoje
            </span>
            <span>
              <b>
                {
                  openOpportunities.filter(
                    (o) => o.stage === 'Proposta enviada',
                  ).length
                }
              </b>{' '}
              propostas em aberto
            </span>
          </div>
        </div>
        <div className="compact-mission">
          <div>
            <Target size={18} />
            <span>Missão diária</span>
            <strong>
              {count}
              <small> / {goal}</small>
            </strong>
          </div>
          <Progress
            value={Math.min(100, goal > 0 ? (count / goal) * 100 : 0)}
          />
          <p>
            {count >= goal
              ? 'Meta alcançada. Boas conversas fazem a diferença.'
              : `Faltam ${goal - count} negócios com uma abordagem ao decisor.`}
          </p>
          <small>Conta cada negócio uma vez por dia.</small>
        </div>
      </div>
      <ViewTabs
        value={mode}
        onChange={setMode}
        items={[
          {
            id: 'cadencia',
            label: 'Cadência',
            count: initialCadence.length,
          },
          {
            id: 'chamados',
            label: 'Já chamei',
            count: called.length,
          },
          {
            id: 'historico',
            label: 'Histórico de hoje',
            count: interactions.length,
          },
        ]}
      />
      {mode !== 'historico' && <p className="page-note">Use <strong>Retirar card</strong> para tirar um negócio desta fila. O contato continua em Leads e pode voltar em <strong>Removidos da prospecção</strong>.</p>}
      <ProspectingControls
        state={s}
        selectedIds={selectedIds}
        visibleIds={mode === 'historico' ? [] : sortedRows.map((o) => o.id)}
        onSelectionChange={setSelectedIds}
        request={control}
        onRequest={setControl}
      />
      {mode !== 'historico' ? (
        <>
          <div className="filter-bar">
            <SearchField
              value={q}
              onChange={setQ}
              placeholder="Buscar negócio ou pessoa..."
            />
            <Choice
              label="Nicho"
              value={niche}
              onChange={setNiche}
              options={['Todos', ...new Set(s.companies.map((c) => c.niche))]}
            />
            <Link href="/crm/leads" className="text-link">
              Ver meus leads
              <ArrowUpRight size={14} />
            </Link>
          </div>
          {mode === 'cadencia' ? (
            <>
              <div className="prospecting-intro">
                <strong>Preparação até a primeira abordagem</strong>
                <span>
                  Selecione uma etapa para ver os leads que estão nela.
                </span>
              </div>
              <div className="cadence-strip interactive-steps">
                {CADENCE.slice(0, 3).map((step, i) => {
                  const total = initialCadence.filter(
                    (o) => o.cadenceStep === i && matches(o),
                  ).length;
                  return (
                    <button
                      type="button"
                      key={step.name}
                      className={cadenceStep === i ? 'active' : ''}
                      aria-pressed={cadenceStep === i}
                      onClick={() => setCadenceStep(i)}
                    >
                      <span>{String(i + 1).padStart(2, '0')}</span>
                      <strong>{step.name}</strong>
                      <small>
                        {total} {total === 1 ? 'lead' : 'leads'}
                      </small>
                    </button>
                  );
                })}
              </div>
              <div className="step-guidance">
                <span>O que fazer nesta etapa</span>
                <strong>{CADENCE[cadenceStep].action}</strong>
              </div>
            </>
          ) : (
            <>
              <div
                className="conversation-tags"
                aria-label="Filtrar fase da negociação"
              >
                {['Todas', ...CONVERSATION_STATUSES].map((status) => (
                  <button
                    type="button"
                    key={status}
                    className={conversation === status ? 'active' : ''}
                    onClick={() => setConversation(status)}
                  >
                    {status}
                    <span>
                      {
                        called.filter((o) =>
                          status === 'Todas'
                            ? true
                            : o.conversationStatus === status,
                        ).length
                      }
                    </span>
                  </button>
                ))}
              </div>
              <div className="followup-strip">
                {FOLLOW_UPS.map((step, i) => {
                  const total = called.filter(
                    (o) => Math.min(Math.max(o.attempts, 1), 5) === i + 1,
                  ).length;
                  return (
                    <button
                      type="button"
                      key={step.name}
                      className={followUp === i ? 'active' : ''}
                      aria-pressed={followUp === i}
                      onClick={() => setFollowUp(i)}
                    >
                      <strong>{i + 1}ª tentativa</strong>
                      <small>
                        {total
                          ? `${total} ${total === 1 ? 'lead' : 'leads'}`
                          : 'vazio'}
                      </small>
                    </button>
                  );
                })}
              </div>
              <div className="copy-suggestion">
                <div>
                  <span>{FOLLOW_UPS[followUp].delay}</span>
                  <strong>{FOLLOW_UPS[followUp].name}</strong>
                </div>
                <p>{FOLLOW_UPS[followUp].copy}</p>
                <Btn
                  small
                  onClick={() => void copyMessage(FOLLOW_UPS[followUp].copy)}
                >
                  <Copy size={14} /> Copiar mensagem
                </Btn>
              </div>
            </>
          )}
          {sortedRows.length ? (
            <div className="lead-grid">
              {sortedRows.map((o) => {
                const c = s.companies.find((c) => c.id === o.companyId)!;
                const closed = ['Ganho', 'Perdido'].includes(o.stage);
                const actionable = !closed && !c.optOut;
                const overdue = !closed && !!o.nextDate && o.nextDate < date;
                return (
                  <article className="lead-card prospecting-card" key={o.id}>
                    <div className="prospecting-card-selection">
                      <CheckField
                        label={`Selecionar ${c.name} · ${o.title}`}
                        checked={selectedIds.includes(o.id)}
                        disabled={busy}
                        onChange={(checked) =>
                          setSelectedIds((ids) =>
                            checked
                              ? [...new Set([...ids, o.id])]
                              : ids.filter((id) => id !== o.id),
                          )
                        }
                      />
                    </div>
                    <Btn small className="remove-prospect-card" disabled={busy}
                      aria-label={'Retirar card de ' + c.name}
                      onClick={()=>setControl({mode:'remove',scope:'selected',opportunityIds:[o.id]})}>
                      <Archive size={14}/> Retirar card
                    </Btn>
                    <div className="card-company">
                      <Avatar name={c.name} color={c.color} />
                      <button onClick={() => detail('company', c.id)}>
                        <h3>{c.name}</h3>
                        <p>
                          {c.niche} {c.city && '· ' + c.city}
                        </p>
                      </button>
                      <Badge tone={stageTone(o.stage)}>
                        {o.conversationStatus ||
                          CADENCE[o.cadenceStep]?.name ||
                          o.stage}
                      </Badge>
                    </div>
                    <div className="lead-person">
                      <Users size={14} />
                      {c.contact || 'Contato a definir'}
                      <span>{c.role}</span>
                    </div>
                    <div className="next-action">
                      <span className="eyebrow">
                        {mode === 'cadencia'
                          ? `ETAPA ${o.cadenceStep + 1} · ${CADENCE[o.cadenceStep].name}`
                          : `${Math.min(Math.max(o.attempts, 1), 5)}ª TENTATIVA · PRÓXIMO PASSO`}
                      </span>
                      <p>
                        {o.nextAction ||
                          'Defina o próximo passo desta oportunidade.'}
                      </p>
                      <div>
                        <span className={overdue ? 'red-text' : ''}>
                          <CalendarDays size={13} />
                          {o.nextDate
                            ? o.nextDate === date
                              ? 'Hoje'
                              : fmtDate(o.nextDate)
                            : 'Sem data'}
                        </span>
                        <span>{o.attempts} abordagens registradas</span>
                      </div>
                    </div>
                    {actionable ? (
                      <div className="lead-card-actions">
                        <ContactLinks company={c} />
                        {mode === 'cadencia' ? (
                          <Btn
                            small
                            onClick={() => open({ kind: 'cadence', id: o.id })}
                            title="Gerenciar cadência"
                          >
                            <SlidersHorizontal size={15} /> Cadência
                          </Btn>
                        ) : (
                          <Choice
                            label="Fase da negociação"
                            value={o.conversationStatus || 'Já chamei'}
                            onChange={(status) => void setStatus(o, status)}
                            options={[...CONVERSATION_STATUSES]}
                          />
                        )}
                        <Btn
                          small
                          kind="primary"
                          disabled={c.optOut}
                          onClick={() => open({ kind: 'contact', id: o.id })}
                        >
                          <Check size={15} />
                          Registrar
                        </Btn>
                      </div>
                    ) : (
                      <p className="page-note">
                        {closed
                          ? `Oportunidade encerrada · ${o.stage}`
                          : 'Contato pausado a pedido do cliente'}
                      </p>
                    )}
                    <div className="card-bottom-links">
                      <button
                        className="text-link"
                        onClick={() => open({ kind: 'opportunity', id: o.id })}
                      >
                        Editar oportunidade
                      </button>
                      <button
                        className="text-link green"
                        disabled={!actionable}
                        onClick={() => open({ kind: 'sale', id: o.id })}
                      >
                        Fechar negócio
                        <ArrowRight size={14} />
                      </button>

                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <Nothing
              title={
                mode === 'cadencia'
                  ? `Nenhum lead em ${CADENCE[cadenceStep].name.toLowerCase()}.`
                  : `Nenhum lead nesta tentativa e fase.`
              }
              description="Escolha outro passo, ajuste os filtros ou cadastre um novo lead."
              action={() => open({ kind: 'lead' })}
              label="Novo lead"
            />
          )}
        </>
      ) : (
        <div className="panel activity-panel">
          {interactions.length ? (
            interactions.map((i) => (
              <div className="activity-row" key={i.id}>
                <span className="activity-icon">
                  <MessageCircle size={17} />
                </span>
                <div>
                  <button
                    className="text-link"
                    onClick={() => detail('company', i.companyId)}
                  >
                    {s.companies.find((c) => c.id === i.companyId)?.name}
                  </button>
                  <p>{i.note}</p>
                  <small>
                    {i.channel} ·{' '}
                    {i.countsMission
                      ? 'Abordagem ao decisor'
                      : 'Interação registrada'}
                  </small>
                </div>
                <Btn small onClick={() => open({ kind: 'void', id: i.id })}>
                  Desfazer
                </Btn>
              </div>
            ))
          ) : (
            <Nothing
              title="Nenhuma interação hoje"
              description="As conversas que você registrar aparecerão aqui."
            />
          )}
        </div>
      )}
    </>
  );
}

export function Directory({
  clients = false,
  open,
  detail,
}: PageActions & { clients?: boolean }) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const [q, setQ] = useState(''),
    [niche, setNiche] = useState('Todos'),
    [tab, setTab] = useState('todos');
  const everClient = (c: Company) => s.sales.some((x) => x.companyId === c.id);
  const hasProject = (c: Company) =>
    s.projects.some(
      (x) =>
        x.companyId === c.id &&
        x.stage !== 'Entregue' &&
        x.condition !== 'Cancelado',
    );
  const hasOpen = (c: Company) =>
    s.opportunities.some(
      (x) => x.companyId === c.id && !['Ganho', 'Perdido'].includes(x.stage),
    );
  const pool = directoryCompanies(s, clients);
  const filtered = pool.filter(
    (c) =>
      (tab === 'lixeira'
        ? !!c.deletedAt
        : !c.deletedAt && (tab === 'arquivados' ? c.archived : !c.archived)) &&
      (tab !== 'ativos' || hasProject(c)) &&
      (tab !== 'antigos' || !hasProject(c)) &&
      (tab !== 'andamento' || hasOpen(c)) &&
      (tab !== 'encerrados' || !hasOpen(c)) &&
      (niche === 'Todos' || niche === c.niche) &&
      `${c.name} ${c.contact} ${c.email} ${c.phone}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const exportRows = () =>
    download(
      `gobime-${clients ? 'clientes' : 'leads'}-${today()}.csv`,
      csvEncode([
        [
          'name',
          'contact',
          'role',
          'niche',
          'city',
          'phone',
          'email',
          'instagram',
          'website',
          'source',
          'notes',
        ],
        ...filtered.map((c) => [
          c.name,
          c.contact,
          c.role,
          c.niche,
          c.city,
          c.phone,
          c.email,
          c.instagram,
          c.website,
          c.source,
          c.notes,
        ]),
      ]),
    );
  return (
    <>
      <div className="directory-summary">
        <span className="large-count">
          {pool
            .filter((c) => !c.archived)
            .length.toString()
            .padStart(2, '0')}
        </span>
        <div>
          <h2>
            {clients
              ? 'Relacionamentos que já viraram negócio.'
              : 'Seu próximo cliente está aqui.'}
          </h2>
          <p>
            {clients
              ? 'Todos que já compraram, com histórico de vendas, projetos e recebimentos.'
              : 'Todos os contatos, incluindo clientes que já compraram. O cadastro e o histórico são os mesmos.'}
          </p>
        </div>
        <Btn onClick={exportRows}>
          <Download size={16} />
          Exportar CSV
        </Btn>
      </div>
      <ViewTabs
        value={tab}
        onChange={setTab}
        items={
          clients
            ? [
                { id: 'todos', label: 'Todos os clientes' },
                { id: 'ativos', label: 'Com projeto em andamento' },
                { id: 'antigos', label: 'Clientes antigos' },
                { id: 'arquivados', label: 'Arquivados' },
                { id: 'lixeira', label: 'Lixeira' },
              ]
            : [
                { id: 'todos', label: 'Todos os leads' },
                { id: 'andamento', label: 'Em prospecção' },
                { id: 'encerrados', label: 'Sem oportunidade aberta' },
                { id: 'arquivados', label: 'Arquivados' },
                { id: 'lixeira', label: 'Lixeira' },
              ]
        }
      />
      <div className="filter-bar">
        <SearchField
          value={q}
          onChange={setQ}
          placeholder="Buscar nome, pessoa, telefone ou e-mail..."
        />
        <Choice
          label="Nicho"
          value={niche}
          onChange={setNiche}
          options={['Todos', ...new Set(pool.map((c) => c.niche))]}
        />
        <span className="muted text-sm ml-auto">
          {filtered.length} cadastros
        </span>
      </div>
      <div className="panel table-panel">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Negócio / pessoa</TableHead>
              <TableHead>Nicho e origem</TableHead>
              <TableHead>Relacionamento</TableHead>
              <TableHead>
                {clients ? 'Valor contratado' : 'Próxima ação'}
              </TableHead>
              <TableHead>Contato</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((c) => {
              const opportunities = s.opportunities
                .filter(
                  (o) =>
                    o.companyId === c.id &&
                    !['Ganho', 'Perdido'].includes(o.stage),
                )
                .sort((a, b) =>
                  (a.nextDate || '9999').localeCompare(b.nextDate || '9999'),
                );
              const o = opportunities[0];
              return (
                <TableRow key={c.id}>
                  <TableCell>
                    <button
                      className="company-cell"
                      onClick={() => detail('company', c.id)}
                    >
                      <Avatar name={c.name} color={c.color} />
                      <span>
                        <strong>{c.name}</strong>
                        <small>{c.contact || 'Sem contato definido'}</small>
                      </span>
                    </button>
                  </TableCell>
                  <TableCell>
                    <strong>{c.niche}</strong>
                    <small>{c.source}</small>
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        c.optOut
                          ? 'red'
                          : everClient(c)
                            ? 'green'
                            : o
                              ? 'blue'
                              : 'gray'
                      }
                    >
                      {c.optOut
                        ? 'Não contatar'
                        : everClient(c)
                          ? hasProject(c)
                            ? 'Cliente ativo'
                            : 'Já foi cliente'
                          : o?.stage || 'Sem oportunidade'}
                    </Badge>
                    {everClient(c) && o && (
                      <small>Nova oportunidade: {o.stage}</small>
                    )}
                  </TableCell>
                  <TableCell>
                    {clients ? (
                      <>
                        <button className="text-link" aria-label={'Ver valor contratado de ' + c.name} onClick={() => open({ kind: 'metric', metricScope: { metric: 'contracted-net', companyId: c.id } })}>
                          {money(
                            s.sales
                              .filter((x) => x.companyId === c.id)
                              .reduce(
                                (n, x) =>
                                  n + x.value - (x.cancelAdjustment || 0),
                                0,
                              ),
                          )}
                        </button>
                        <small>
                          {s.sales.filter((x) => x.companyId === c.id).length}{' '}
                          negócios fechados
                        </small>
                      </>
                    ) : (
                      <>
                        <strong>
                          {o?.nextDate
                            ? fmtDate(o.nextDate)
                            : 'Sem ação agendada'}
                        </strong>
                        <small className="truncate-cell">
                          {o?.nextAction || '—'}
                        </small>
                      </>
                    )}
                  </TableCell>
                  <TableCell>
                    <ContactLinks company={c} />
                    {!c.phone && !c.email && !c.instagram && (
                      <small>Não informado</small>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="table-actions">
                      {c.deletedAt ? (
                        <Btn
                          small
                          disabled={busy}
                          onClick={() =>
                            void run(
                              'lead.restore',
                              { id: c.id },
                              'Cadastro restaurado.',
                            )
                          }
                        >
                          Restaurar
                        </Btn>
                      ) : (
                        <Btn
                          small
                          onClick={() =>
                            open({ kind: 'lead-delete', id: c.id })
                          }
                        >
                          Excluir
                        </Btn>
                      )}
                      <Btn
                        small
                        onClick={() => open({ kind: 'lead', id: c.id })}
                      >
                        Editar
                      </Btn>
                      <Btn small onClick={() => detail('company', c.id)}>
                        Ver histórico
                        <ArrowUpRight size={14} />
                      </Btn>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {!filtered.length && (
          <Nothing
            title={
              clients
                ? 'Nenhum cliente neste filtro.'
                : 'Nenhum lead encontrado.'
            }
            description={
              clients
                ? 'Um negócio fechado cria automaticamente o relacionamento de cliente.'
                : 'Cadastre seu primeiro lead para começar a prospecção.'
            }
            action={clients ? undefined : () => open({ kind: 'lead' })}
            label="Cadastrar lead"
          />
        )}
      </div>
      <p className="page-note">
        Um negócio mantém o mesmo cadastro ao se tornar cliente. Novas compras
        ficam vinculadas ao histórico existente.
      </p>
    </>
  );
}

export function Sales({ open, detail }: PageActions) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const [q, setQ] = useState(''),
    [productFilter,setProductFilter] = useState('all'),
    [period, setPeriod] = useState('Este mês'),
    [startDate, setStartDate] = useState(addDays(today(), -29)),
    [endDate, setEndDate] = useState(today()),
    [status, setStatus] = useState('Todas');
  const range = salesDateRange(period, startDate, endDate);
  const rows = s.sales
    .filter(
      (x) =>
        (productFilter === 'all' || (x.productId || 'none') === productFilter) &&
        (status === 'Excluídas' ? !!x.deletedAt : !x.deletedAt) &&
        (period === 'Todo o período' ||
          (range.from && range.to && range.from <= range.to && x.closedAt >= range.from && x.closedAt <= range.to)) &&
        (status === 'Todas' ||
          status === 'Excluídas' ||
          (status === 'Ativas'
            ? x.status === 'active'
            : x.status === 'cancelled')) &&
        `${s.companies.find((c) => c.id === x.companyId)?.name} ${x.title} ${x.productName || ''}`
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) => b.closedAt.localeCompare(a.closedAt));
  const sold = rows.reduce((n, x) => n + x.value, 0),
    adjusted = rows.reduce((n, x) => n + (x.cancelAdjustment || 0), 0),
    mrr = s.sales
      .filter((sale) => sale.status === 'active' && sale.recurring)
      .reduce((total, sale) => total + sale.recurringAmount, 0);
  const received = rows.reduce(
    (sum, sale) => sum + saleCollection(s, sale).received,
    0,
  );
  return (
    <>
      <div className="metric-grid sales-metrics">
        <Metric
          label="Valor contratado"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'contracted', saleIds: rows.map(x => x.id) } })}
          value={money(sold)}
          note={`${rows.length} negócios no filtro`}
          icon={BriefcaseBusiness}
        />
        <Metric
          label="Recebido dessas vendas"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'sale-received', saleIds: rows.map(x => x.id) } })}
          value={money(received)}
          note="Líquido de estornos e devoluções"
          icon={Check}
        />
        <Metric
          label="Contratado após cancelamentos"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'contracted-net', saleIds: rows.map(x => x.id) } })}
          value={money(sold - adjusted)}
          note={`${money(adjusted)} em ajustes`}
          icon={Target}
        />
        <Metric
          label="MRR atual"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'mrr' } })}
          value={money(mrr)}
          note={`${s.sales.filter((sale) => sale.status === 'active' && sale.recurring).length} contratos recorrentes`}
          icon={CalendarDays}
        />
      </div>
      <div className="filter-bar">
        <SearchField
          value={q}
          onChange={setQ}
          placeholder="Buscar cliente ou serviço..."
        />
        <Choice label="Produto" value={productFilter} onChange={setProductFilter}
          options={[{value:'all', label:'Todos os produtos'}, ...s.products.map(p=>({value:p.id,label:p.name})),
            {value:'none',label:'Sem produto'}]}/>
        <Choice
          label="Período do fechamento"
          value={period}
          onChange={setPeriod}
          options={[
            'Este mês',
            '15 dias',
            '30 dias',
            'Trimestre',
            'Todo o período',
            'Personalizado',
          ]}
        />
        {period === 'Personalizado' && (
          <>
            <Field
              label="De"
              type="date"
              value={startDate}
              onChange={setStartDate}
            />
            <Field
              label="Até"
              type="date"
              value={endDate}
              onChange={setEndDate}
            />
          </>
        )}
        <Choice
          label="Situação"
          value={status}
          onChange={setStatus}
          options={['Todas', 'Ativas', 'Canceladas', 'Excluídas']}
        />
        <Link className="text-link" href="/crm/produtos">Gerenciar produtos</Link>
        <Btn kind="primary" onClick={() => open({ kind: 'sale' })}>
          Registrar venda
        </Btn>
      </div>
      {period === 'Personalizado' &&
        (!startDate || !endDate || startDate > endDate) && (
          <p role="alert" className="red-text">
            Selecione um período válido: a data inicial deve ser anterior ou
            igual à final.
          </p>
        )}
      {range.from && range.to && <p className="page-note">Fechamentos de {range.from.split('-').reverse().join('/')} até {range.to.split('-').reverse().join('/')}. Recorrências de contratos anteriores aparecem por competência no Financeiro.</p>}
      {!!s.opportunities.filter((o) => !['Ganho', 'Perdido'].includes(o.stage))
        .length && (
        <details className="pending-sales panel">
          <summary>Cadastros ainda sem venda registrada</summary>
          <p>
            Se você já fechou um destes negócios, registre o pagamento e a
            recorrência para contabilizar a venda.
          </p>
          {s.opportunities
            .filter(
              (o) =>
                !['Ganho', 'Perdido'].includes(o.stage) &&
                !s.companies.find((c) => c.id === o.companyId)?.archived,
            )
            .map((o) => (
              <div className="pending-sale-row" key={o.id}>
                <div>
                  <strong>
                    {s.companies.find((c) => c.id === o.companyId)?.name}
                  </strong>
                  <p>
                    {o.title} · {money(o.value)}
                  </p>
                </div>
                <Btn small onClick={() => open({ kind: 'sale', id: o.id })}>
                  Registrar como venda
                </Btn>
              </div>
            ))}
        </details>
      )}
      <div className="sales-grid">
        {rows.map((sale) => {
          const c = s.companies.find((c) => c.id === sale.companyId)!;
          const project =
            s.projects.find((x) => x.saleId === sale.id) ||
            s.projects.find((x) => x.saleId === sale.parentSaleId);
          const saleInvoices = s.invoices.filter((i) => i.saleId === sale.id && i.kind !== 'recurrence');
          const { received, contracted, percent } = saleCollection(s, sale);
          const pct = project ? progress(s, project) : 0;
          return (
            <article className="sale-card" key={sale.id}>
              <div className="card-company">
                <Avatar name={c.name} color={c.color} />
                <button onClick={() => detail('company', c.id)}>
                  <h3>{c.name}</h3>
                  <p>{sale.title}</p>
                  {sale.productName && <small className="product-sale-label">Produto · {sale.productName}</small>}
                </button>
              </div>
              <div className="sale-value">
                <button className="metric-inline" aria-label={'Ver valor contratado de ' + c.name} onClick={() => open({ kind: 'metric', metricScope: { metric: 'contracted', saleIds: [sale.id] } })}>{money(sale.value)}</button>
                <Badge
                  tone={
                    sale.status === 'cancelled'
                      ? 'red'
                      : stageTone(sale.contract)
                  }
                >
                  {sale.status === 'cancelled'
                    ? 'Cancelada'
                    : `Contrato: ${sale.contract}`}
                </Badge>
              </div>
              <p className="muted text-xs">
                Fechado em {fmtDate(sale.closedAt)}
              </p>
              {sale.parentSaleId && (
                <Badge tone="blue">Upsell / venda adicional</Badge>
              )}
              <div className="sale-payment-summary">
                <strong>
                  {saleInvoices.length === 1
                    ? 'À vista'
                    : `${saleInvoices.length} parcelas`}{' '}
                  · {sale.paymentMethod || 'Forma não informada'}
                </strong>
                <span>Serviço: {money(sale.baseValue ?? sale.value)}</span>
                {(sale.additionalItems || []).map((item, i) => (
                  <span key={i}>
                    {item.description}: {money(item.amount)}
                  </span>
                ))}
                <details>
                  <summary>Ver valores e vencimentos</summary>
                  {saleInvoices.map((invoice, i) => (
                    <p key={invoice.id}>
                      {i + 1}/{saleInvoices.length} · {money(invoice.amount)} ·{' '}
                      {fmtDate(invoice.dueDate)}
                      {' · '}
                      {invoice.cancelled
                        ? 'Cancelada'
                        : netPayments(s, invoice.id) >= invoice.amount
                          ? 'Recebida'
                          : netPayments(s, invoice.id) > 0
                            ? 'Parcialmente recebida'
                            : 'A receber'}
                      {balance(s, invoice) > 0 && sale.status === 'active' && (
                        <Btn
                          small
                          onClick={() =>
                            open({ kind: 'income', id: invoice.id })
                          }
                        >
                          Registrar recebimento
                        </Btn>
                      )}
                    </p>
                  ))}
                </details>
              </div>
              {sale.recurring && (
                <div className="recurring-summary">
                  <Badge tone="green">Recorrente</Badge>
                  <button className="metric-inline" aria-label={'Ver recorrência de ' + c.name} onClick={() => open({ kind: 'metric', metricScope: { metric: 'mrr', saleIds: [sale.id] } })}>{money(sale.recurringAmount)}/mês</button>
                  <span>desde {fmtDate(sale.recurringStart)}</span>
                  <span>{(() => {
                    const invoice = s.invoices.find(i => i.saleId === sale.id && i.recurringMonth === today().slice(0, 7) && !i.deletedAt && !i.cancelled);
                    return invoice ? 'Este mês: ' + (balance(s, invoice) === 0 ? 'mensalidade recebida' : money(balance(s, invoice)) + ' a receber') : 'Este mês: sem cobrança ativa';
                  })()}</span>
                </div>
              )}
              <ol className="sale-milestones" aria-label="Andamento da venda">
                {[
                  {
                    label: 'Contrato',
                    done: ['Assinado', 'Dispensado'].includes(sale.contract),
                  },
                  {
                    label: 'Pagamento',
                    done: contracted > 0 && received >= contracted,
                  },
                  {
                    label: 'Produção',
                    done: project?.stage === 'Entregue',
                    active:
                      !!project &&
                      project.stage !== 'Entregue' &&
                      !['Onboarding', 'Briefing e materiais'].includes(
                        project.stage,
                      ),
                  },
                  { label: 'Entrega', done: project?.stage === 'Entregue' },
                ].map((step, index) => (
                  <li
                    key={step.label}
                    className={
                      sale.status === 'active'
                        ? step.done
                          ? 'complete'
                          : step.active
                            ? 'in-progress'
                            : ''
                        : ''
                    }
                  >
                    <span>
                      {step.done && sale.status === 'active' ? (
                        <Check size={12} />
                      ) : (
                        index + 1
                      )}
                    </span>
                    {step.label}
                    <span className="sr-only">
                      {sale.status !== 'active'
                        ? ' cancelado'
                        : step.done
                          ? ' concluído'
                          : step.active
                            ? ' em andamento'
                            : ' pendente'}
                    </span>
                  </li>
                ))}
              </ol>
              <div className="sale-progress">
                <div>
                  <span>Recebido líquido · de {money(contracted)}</span>
                  <button className="metric-inline" aria-label={'Ver recebimentos de ' + c.name} onClick={() => open({ kind: 'metric', metricScope: { metric: 'sale-received', saleIds: [sale.id] } })}>
                    {money(received)} · {Math.round(percent)}%
                  </button>
                </div>
                <Progress value={percent} />
                {project && (
                  <>
                    <div>
                      <span>{workflowOf(project)} · {stageLabel(project)}</span>
                      <strong>{pct}%</strong>
                    </div>
                    <Progress value={pct} />
                  </>
                )}
              </div>
              <div className="card-action-row">
                <Btn small onClick={() => detail('company', c.id)}>
                  Ver cliente
                </Btn>
                {project && (
                  <Btn small onClick={() => detail('project', project.id)}>
                    Ver projeto
                    <ArrowUpRight size={14} />
                  </Btn>
                )}
              </div>
              <div className="sale-manage-actions">
                {sale.deletedAt ? (
                  <Btn
                    small
                    disabled={busy}
                    onClick={() =>
                      void run(
                        'sale.restore',
                        { id: sale.id },
                        'Venda restaurada como cancelada.',
                      )
                    }
                  >
                    Restaurar venda
                  </Btn>
                ) : (
                  <>
                    {sale.status === 'active' && (
                      <>
                        <Btn
                          small
                          onClick={() =>
                            open({ kind: 'sale-edit', id: sale.id })
                          }
                        >
                          Editar venda
                        </Btn>
                        <Btn
                          small
                          onClick={() =>
                            open({ kind: 'cancel-sale', id: sale.id })
                          }
                        >
                          Cancelar venda
                        </Btn>
                      </>
                    )}
                    <Btn
                      small
                      onClick={() => open({ kind: 'delete-sale', id: sale.id })}
                    >
                      Excluir venda
                    </Btn>
                  </>
                )}
              </div>
              {sale.status === 'active' ? (
                <details className="sale-options">
                  <summary>Gerenciar venda</summary>
                  <div className="card-bottom-links">
                    <button
                      className="text-link"
                      onClick={() =>
                        open({
                          kind: 'sale',
                          companyId: sale.companyId,
                          parentSaleId: sale.id,
                        })
                      }
                    >
                      Registrar upsell
                    </button>
                    <button
                      className="text-link"
                      onClick={() => open({ kind: 'contract', id: sale.id })}
                    >
                      Atualizar contrato
                    </button>
                    <button
                      className="text-link"
                      onClick={() => open({ kind: 'recurrence', id: sale.id })}
                    >
                      {sale.recurring
                        ? 'Editar recorrência'
                        : 'Adicionar recorrência'}
                    </button>
                  </div>
                </details>
              ) : (
                <p className="page-note">{sale.cancelReason}</p>
              )}
            </article>
          );
        })}
      </div>
      {!rows.length && (
        <Nothing
          title="Nenhuma venda neste filtro."
          description="Registre uma venda para um cliente novo ou existente, com valores e condições de pagamento."
          action={() => open({ kind: 'sale' })}
          label="Registrar primeira venda"
        />
      )}
    </>
  );
}
