'use client';
import { DEFAULT_WORKFLOW, workflowOf, stageLabel } from '@/lib/products';
import { Progress } from '@/components/ui/progress';
import {
  balance,
  fmtDate,
  fullDate,
  money,
  progress,
  safeUrl,
  today,
} from '@/lib/helpers';
import {
  Archive,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Paperclip,
  Plus,
} from 'lucide-react';
import { useState } from 'react';
import type { PageActions } from './actions';
import { ContactLinks } from './commercial';
import {
  Avatar,
  Badge,
  Btn,
  CheckField,
  Nothing,
  ViewTabs,
  stageTone,
} from './ui';
import { useWorkspace } from './workspace';
import { SaleFinancialHistory } from './financial-forms';
export function Attachments({ id }: { id: string }) {
  const { snapshot, upload, busy } = useWorkspace();
  return (
    <section className="detail-section">
      <h3>
        <Paperclip size={17} />
        Arquivos
      </h3>
      <div className="attachments">
        {snapshot!.state.attachments
          .filter((a) => a.entityId === id)
          .map((a) => (
            <a
              key={a.id}
              href={'/api/files?id=' + encodeURIComponent(a.id)}
              className="attachment-link"
            >
              <FileText size={16} />
              {a.name}
              <small>{Math.ceil(a.size / 1024)} KB</small>
            </a>
          ))}
      </div>
      <label className={'btn upload-button ' + (busy ? 'is-disabled' : '')}>
        <Plus size={15} />
        Anexar PDF ou imagem
        <input
          aria-label="Anexar arquivo"
          type="file"
          accept="application/pdf,image/png,image/jpeg"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) await upload(id, file);
            e.target.value = '';
          }}
        />
      </label>
      <p className="page-note">Até 10 MB por arquivo. PDF, PNG ou JPEG.</p>
    </section>
  );
}
export function CompanyDetail({
  id,
  open,
  detail,
}: PageActions & { id: string }) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state,
    c = s.companies.find((c) => c.id === id)!;
  const [tab, setTab] = useState('resumo');
  const sales = s.sales.filter((x) => x.companyId === id),
    opportunities = s.opportunities.filter((o) => o.companyId === id),
    projects = s.projects.filter((p) => p.companyId === id),
    invoices = s.invoices.filter((i) => i.companyId === id && !i.deletedAt);
  const events = s.interactions.filter((i) => i.companyId === id);
  const entityIds = new Set([
    id,
    ...opportunities.map((o) => o.id),
    ...projects.map((p) => p.id),
    ...sales.map((x) => x.id),
    ...invoices.map((i) => i.id),
  ]);
  return (
    <>
      <div className="detail-identity">
        <Avatar name={c.name} color={c.color} />
        <div>
          <h2>{c.name}</h2>
          <p>
            {c.contact || 'Pessoa de contato a definir'} · {c.niche}
          </p>
        </div>
        <Badge tone={sales.length ? 'green' : 'blue'}>
          {sales.length ? 'Cliente' : 'Lead'}
        </Badge>
      </div>
      <div className="detail-actions">
        <Btn onClick={() => open({ kind: 'lead', id: c.id })}>
          Editar cadastro
        </Btn>
        <Btn
          kind="primary"
          disabled={c.archived}
          onClick={() => open({ kind: 'sale', companyId: id })}
        >
          <Plus size={15} />
          Registrar venda
        </Btn>
        <ContactLinks company={c} />
      </div>
      {c.optOut && (
        <div className="notice warning">
          Não contatar · As cadências deste negócio estão encerradas.
        </div>
      )}
      <ViewTabs
        value={tab}
        onChange={setTab}
        items={[
          { id: 'resumo', label: 'Resumo' },
          {
            id: 'negocios',
            label: 'Negócios',
            count:
              sales.length +
              opportunities.filter((o) => o.stage !== 'Ganho').length,
          },
          { id: 'financeiro', label: 'Recebimentos' },
          { id: 'historico', label: 'Histórico' },
        ]}
      />
      {tab === 'resumo' && (
        <>
          <div className="detail-facts">
            <div>
              <span>Pessoa / papel</span>
              <strong>{c.contact || 'Não informado'}</strong>
              <small>{c.role}</small>
            </div>
            <div>
              <span>Cidade / origem</span>
              <strong>{c.city || 'Não informada'}</strong>
              <small>{c.source}</small>
            </div>
            <div>
              <span>Telefone</span>
              <strong>{c.phone || 'Não informado'}</strong>
            </div>
            <div>
              <span>E-mail</span>
              <strong>{c.email || 'Não informado'}</strong>
            </div>
            <div>
              <span>Cliente desde</span>
              <strong>
                {sales.length
                  ? fullDate(
                      [...sales].sort((a, b) =>
                        a.closedAt.localeCompare(b.closedAt),
                      )[0].closedAt,
                    )
                  : 'Ainda não fechou negócio'}
              </strong>
            </div>
            <div>
              <span>Saldo a receber</span>
              <button className="metric-inline" onClick={() => open({ kind: 'metric', metricScope: { metric: 'receivable', companyId: c.id } })}>
                {money(invoices.reduce((n, i) => n + balance(s, i), 0))}
              </button>
            </div>
          </div>
          {safeUrl(c.website) && (
            <a
              className="text-link"
              href={safeUrl(c.website)}
              target="_blank"
              rel="noreferrer"
            >
              Visitar site
              <ExternalLink size={14} />
            </a>
          )}
          <section className="detail-section">
            <h3>Observações</h3>
            <p className="preserve-text">
              {c.notes || 'Nenhuma observação registrada.'}
            </p>
          </section>
          <Attachments id={id} />
          <Btn
            small
            disabled={busy}
            onClick={() =>
              void run(
                'company.archive',
                { id },
                c.archived ? 'Cadastro reativado.' : 'Cadastro arquivado.',
              )
            }
          >
            <Archive size={14} />
            {c.archived ? 'Reativar cadastro' : 'Arquivar cadastro'}
          </Btn>
          <p className="page-note">
            Arquivar preserva o histórico. Oportunidades abertas precisam ser
            encerradas primeiro.
          </p>
        </>
      )}
      {tab === 'negocios' && (
        <>
          <section className="detail-section">
            <h3>Oportunidades</h3>
            {opportunities
              .filter((o) => o.stage !== 'Ganho')
              .map((o) => (
                <article className="detail-item" key={o.id}>
                  <div className="detail-item-top">
                    <strong>{o.title}</strong>
                    <Badge tone={stageTone(o.stage)}>{o.stage}</Badge>
                  </div>
                  <p>
                    {money(o.value)} · {o.nextAction || 'Sem próximo passo'}{' '}
                    {o.nextDate && '· ' + fmtDate(o.nextDate)}
                  </p>
                  <div className="inline-actions">
                    <Btn
                      small
                      onClick={() => open({ kind: 'opportunity', id: o.id })}
                    >
                      Editar
                    </Btn>
                    {o.stage !== 'Perdido' && (
                      <>
                        <Btn
                          small
                          onClick={() => open({ kind: 'contact', id: o.id })}
                          disabled={c.optOut}
                        >
                          Registrar contato
                        </Btn>
                        <Btn
                          small
                          kind="primary"
                          onClick={() => open({ kind: 'sale', id: o.id })}
                        >
                          Fechar negócio
                        </Btn>
                      </>
                    )}
                  </div>
                </article>
              ))}
          </section>
          <section className="detail-section">
            <h3>Compras e projetos</h3>
            {sales.map((x) => {
              const p = projects.find((p) => p.saleId === x.id);
              return (
                <article key={x.id} className="detail-item">
                  <div className="detail-item-top">
                    <strong>{x.title}</strong>
                    <Badge tone={x.status === 'cancelled' ? 'red' : 'green'}>
                      {x.status === 'cancelled' ? 'Cancelado' : money(x.value)}
                    </Badge>
                  </div>
                  <p>
                    Fechado em {fullDate(x.closedAt)} · Contrato{' '}
                    {x.contract.toLowerCase()}
                  </p>
                  <p className="preserve-text">{x.scope}</p>
                  {p && (
                    <Btn small onClick={() => detail('project', p.id)}>
                      {stageLabel(p)} · Abrir projeto
                      <ArrowUpRight size={14} />
                    </Btn>
                  )}
                </article>
              );
            })}
            {!sales.length && (
              <p className="muted">Nenhuma compra realizada ainda.</p>
            )}
          </section>
        </>
      )}
      {tab === 'financeiro' && (
        <>
          <div className="detail-total">
            <span>Saldo total a receber</span>
            <strong>
              {money(invoices.reduce((n, i) => n + balance(s, i), 0))}
            </strong>
          </div>
          {invoices.map((i) => (
            <article className="detail-item" key={i.id}>
              <div className="detail-item-top">
                <strong>
                  {i.title} · {money(i.amount)}
                </strong>
                <Badge
                  tone={
                    i.cancelled
                      ? 'gray'
                      : balance(s, i) === 0
                        ? 'green'
                        : i.dueDate < today()
                          ? 'red'
                          : 'amber'
                  }
                >
                  {i.cancelled
                    ? 'Cancelada'
                    : balance(s, i) === 0
                      ? 'Paga'
                      : 'Saldo ' + money(balance(s, i))}
                </Badge>
              </div>
              <p>
                {sales.find((x) => x.id === i.saleId)?.title} · Vence{' '}
                {fullDate(i.dueDate)}
              </p>
              {balance(s, i) > 0 && (
                <Btn
                  small
                  kind="primary"
                  onClick={() => open({ kind: 'income', id: i.id })}
                >
                  Registrar recebimento
                </Btn>
              )}
            </article>
          ))}
          {!invoices.length && (
            <Nothing
              title="Nenhuma parcela registrada."
              description="O fechamento de uma venda gera o plano de recebimento."
            />
          )}
        </>
      )}
      {tab === 'historico' && (
        <>
          <section className="detail-section">
            <h3>Conversas registradas</h3>
            {events.map((i) => (
              <div
                className={'timeline-item ' + (i.voided ? 'voided' : '')}
                key={i.id}
              >
                <span className="timeline-dot" />
                <strong>
                  {i.channel} · {fullDate(i.date)}
                  {i.voided ? ' · Desfeita' : ''}
                </strong>
                <p className="preserve-text">{i.note}</p>
                {!i.voided && (
                  <button
                    className="text-link"
                    onClick={() => open({ kind: 'void', id: i.id })}
                  >
                    Corrigir registro
                  </button>
                )}
              </div>
            ))}
            {!events.length && (
              <p className="muted">Nenhuma conversa registrada.</p>
            )}
          </section>
          <section className="detail-section">
            <h3>Alterações no cadastro e negócios</h3>
            {s.audit
              .filter((a) => entityIds.has(a.entityId))
              .slice(0, 100)
              .map((a) => (
                <div className="timeline-item" key={a.id}>
                  <span className="timeline-dot" />
                  <strong>{a.action}</strong>
                  <p>{a.detail}</p>
                  <small>
                    {fullDate(a.date)} · {a.actor}
                  </small>
                </div>
              ))}
          </section>
        </>
      )}
    </>
  );
}
export function ProjectDetail({
  id,
  open,
  detail,
}: PageActions & { id: string }) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state,
    p = s.projects.find((p) => p.id === id)!;
  const c = s.companies.find((c) => c.id === p.companyId)!,
    sale = s.sales.find((x) => x.id === p.saleId)!;
  const tasks = s.tasks.filter((t) => t.projectId === id);
  return (
    <>
      <div className="detail-identity">
        <Avatar name={c.name} color={c.color} />
        <div>
          <h2>{p.title}</h2>
          <p>{p.service}</p>
          <small>Produto · {sale.productName || workflowOf(p)}</small>
        </div>
      </div>
      <div className="detail-actions">
        <Badge tone={stageTone(p.stage)}>{stageLabel(p)}</Badge>
        <Badge tone={p.condition === 'Ativo' ? 'green' : 'amber'}>
          {p.condition}
        </Badge>
        <Btn
          small
          disabled={p.condition === 'Cancelado'}
          onClick={() => open({ kind: 'project', id })}
        >
          Editar / mover
        </Btn>
        <Btn small onClick={() => detail('company', c.id)}>
          Ver cliente
        </Btn>
      </div>
      <div className="detail-facts">
        <div>
          <span>Responsável</span>
          <strong>{p.owner}</strong>
        </div>
        <div>
          <span>Prazo atual</span>
          <strong>{fullDate(p.dueDate)}</strong>
          <small>Original: {fullDate(p.originalDueDate)}</small>
        </div>
        <div>
          <span>Contrato</span>
          <strong>{sale.contract}</strong>
        </div>
        <div>
          <span>Valor contratado</span>
          <button className="metric-inline" onClick={() => open({ kind: 'metric', metricScope: { metric: 'contracted', saleIds: [sale.id] } })}>{money(sale.value)}</button>
        </div>
      </div>
      {p.conditionReason && (
        <div className="notice warning">{p.conditionReason}</div>
      )}
      <section className="detail-section">
        <div className="detail-item-top">
          <h3>Tarefas da entrega</h3>
          <Btn
            small
            disabled={p.stage === 'Entregue' || p.condition === 'Cancelado'}
            onClick={() => open({ kind: 'task', id })}
          >
            <Plus size={14} />
            Tarefa
          </Btn>
        </div>
        <div className="detail-progress">
          <Progress value={progress(s, p)} />
          <span>{progress(s, p)}%</span>
        </div>
        <div className="project-checklist">
          {tasks.map((t) => (
            <div className="project-check" key={t.id}>
              <CheckField
                label={t.title}
                checked={t.done}
                disabled={
                  busy || p.stage === 'Entregue' || p.condition === 'Cancelado'
                }
                onChange={(done) =>
                  void run(
                    'task.toggle',
                    { id: t.id, done },
                    'Tarefa atualizada.',
                  )
                }
              />
              <small>
                {t.required ? 'Obrigatória' : 'Opcional'} · {fmtDate(t.dueDate)}
              </small>
            </div>
          ))}
        </div>
      </section>
      {Object.entries(p.previousChecklists || {}).map(([name, items])=>items.length ? (
        <details className="detail-section past-checklist" key={name}>
          <summary>Histórico de tarefas · {name} ({items.length})</summary>
          {items.map(task=><p key={task.id}>{task.title} · {task.done ? 'Concluída' : 'Pendente na troca'}</p>)}
        </details>
      ):null)}
      <section className="detail-section">
        <h3>Briefing e observações</h3>
        {sale.status === 'active' && <div className="inline-actions"><Btn small onClick={() => open({ kind: 'sale-edit', id: sale.id })}>Editar venda</Btn><Btn small onClick={() => open({ kind: 'recurrence', id: sale.id })}>Editar recorrência</Btn></div>}
        {sale.recurring && <p className="form-note">Recorrência: {money(sale.recurringAmount)}/mês desde {fullDate(sale.recurringStart)}.</p>}
        <SaleFinancialHistory saleId={sale.id} open={open} />
        <p className="preserve-text">{p.briefing || 'Briefing a preencher.'}</p>
        <p className="preserve-text">{p.notes}</p>
        <div className="inline-actions">
          {safeUrl(p.previewUrl) && (
            <a
              className="btn small"
              href={safeUrl(p.previewUrl)}
              target="_blank"
              rel="noreferrer"
            >
              Abrir prévia
              <ExternalLink size={14} />
            </a>
          )}
          {safeUrl(p.url) && (
            <a
              className="btn small"
              href={safeUrl(p.url)}
              target="_blank"
              rel="noreferrer"
            >
              {workflowOf(p)===DEFAULT_WORKFLOW ? 'Visitar site' : 'Abrir entrega'}
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </section>
      {workflowOf(p)===DEFAULT_WORKFLOW && <section className="detail-section">
        <h3>Critérios de entrega</h3>
        {[
          ['briefing', 'Briefing e materiais'],
          ['design', 'Design aprovado'],
          ['review', 'Revisão aprovada'],
          ['publish', 'Publicação autorizada'],
        ].map(([key, label]) => (
          <div className="approval-row" key={key}>
            <span>{label}</span>
            <Badge tone={p.approvals.includes(key) ? 'green' : 'gray'}>
              {p.approvals.includes(key) ? 'Confirmado' : 'Pendente'}
            </Badge>
          </div>
        ))}
      </section>}
      <Attachments id={id} />
      <section className="detail-section">
        <h3>Histórico do projeto</h3>
        {s.audit
          .filter((a) => a.entityId === id)
          .slice(0, 30)
          .map((a) => (
            <div className="timeline-item" key={a.id}>
              <span className="timeline-dot" />
              <strong>{a.action}</strong>
              <p>{a.detail}</p>
              <small>
                {fullDate(a.date)} · {a.actor}
              </small>
            </div>
          ))}
      </section>
    </>
  );
}
