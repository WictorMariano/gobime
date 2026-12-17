'use client';
import { prospectingQueues, financialMonths } from '@/lib/operations';
import { Progress } from '@/components/ui/progress';
import {
  balance,
  fmtDate,
  missionCount,
  money,
  moneyShort,
  monthDate,
  progress,
  stats,
  today,
} from '@/lib/helpers';
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronRight,
  CircleDollarSign,
  Columns3,
  Flame,
  Target,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PageActions } from './actions';
import { Avatar, Badge, CheckField, Metric, Nothing, Choice } from './ui';
import { useWorkspace } from './workspace';
export function Dashboard({ open, detail }: PageActions) {
  const { snapshot, run, busy } = useWorkspace();
  const [month, setMonth] = useState(today().slice(0, 7));
  const [months, setMonths] = useState('6');
  const s = snapshot!.state,
    k = stats(s, month),
    count = missionCount(s),
    goal = s.settings.dailyGoal;
  const [mounted, setMounted] = useState(false);
  const monthOptions = financialMonths(s);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const projects = s.projects
    .filter((p) => p.stage !== 'Entregue' && p.condition !== 'Cancelado')
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  const tasks = s.tasks
    .filter((t) => !t.done && projects.some((p) => p.id === t.projectId))
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  const prospectingEnabled = s.settings.prospectingEnabled !== false;
  const due = prospectingEnabled ? prospectingQueues(s).due : [];
  const invoices = s.invoices.filter(
    (i) => i.dueDate <= today() && balance(s, i) > 0,
  );
  const graph = Array.from({ length: Number(months) }, (_, i) => {
    const date = monthDate(month + '-01', i - Number(months) + 1),
      st = stats(s, date.slice(0, 7));
    return {
      name: new Intl.DateTimeFormat('pt-BR', { month: 'short' })
        .format(new Date(date + 'T12:00:00Z'))
        .replace('.', ''),
      vendas: st.sold - st.adjustments,
      recebido: st.received,
    };
  });
  return (
    <>
      <div className="overview-period">
        <span>
          Resumo financeiro mensal{' '}
          <small>Projetos e oportunidades mostram a situação atual.</small>
        </span>
        <Choice
          label="Mês de referência"
          value={month}
          onChange={setMonth}
          options={monthOptions}
        />
      </div>
      <div className="metric-grid">
        <Metric
          label="Vendido no mês"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'sold', month } })}
          value={moneyShort(k.sold - k.adjustments)}
          note={`${s.sales.filter((x) => x.closedAt.startsWith(month)).length} negócios fechados · após ajustes`}
          icon={BriefcaseBusiness}
        />
        <Metric
          label="Recebido no mês"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'received', month } })}
          value={moneyShort(k.received)}
          note="Entradas após estornos e devoluções"
          icon={CircleDollarSign}
        />
        <Metric
          label="Projetos em andamento"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'projects' } })}
          value={String(k.projects)}
          note={`${projects.filter((p) => p.dueDate && p.dueDate < today()).length} projetos após o prazo`}
          icon={Columns3}
        />
        <Metric
          label="Oportunidades abertas"
          onClick={() => open({ kind: 'metric', metricScope: { metric: 'opportunities' } })}
          value={String(k.opportunities)}
          note={`${moneyShort(k.pipeline)} em oportunidades`}
          icon={Target}
        />
      </div>
      <div className="metric-grid">
        <Metric label="Saldo de caixa" value={money(k.cash)} note="Após despesas e retiradas" icon={CircleDollarSign} onClick={() => open({ kind: 'metric', metricScope: { metric: 'cash' } })} />
        <Metric label="A receber" value={money(k.receivable)} note={money(k.overdue) + ' em atraso'} icon={CircleDollarSign} onClick={() => open({ kind: 'metric', metricScope: { metric: 'receivable' } })} />
        <Metric label="A pagar" value={money(k.payable)} note="Compromissos em aberto" icon={CircleDollarSign} onClick={() => open({ kind: 'metric', metricScope: { metric: 'payable' } })} />
        <Metric label="Ticket médio do mês" value={money(Math.round(s.sales.filter(x => x.status === 'active' && !x.deletedAt && x.closedAt.startsWith(month)).reduce((n, x) => n + x.value, 0) / (s.sales.filter(x => x.status === 'active' && !x.deletedAt && x.closedAt.startsWith(month)).length || 1)))} note="Vendas ativas no período" icon={TrendingUp} />
      </div>
      <div className="dashboard-middle" style={!prospectingEnabled ? { gridTemplateColumns: '1fr' } : undefined}>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Seu crescimento, em perspectiva</h2>
              <p className="panel-sub">
                Vendas e recebimentos · {months} meses até o período selecionado
              </p>
            </div>
            <div className="chart-controls">
              <Choice
                label="Histórico em meses"
                value={months}
                onChange={setMonths}
                options={['3', '6', '12']}
              />
              <div className="chart-legend">
                <span>
                  <i className="legend-dot" />
                  Vendido
                </span>
                <span>
                  <i className="legend-dot second" />
                  Recebido
                </span>
              </div>
            </div>
          </div>
          <div className="chart-area">
            {mounted && (
              <ResponsiveContainer
                width="100%"
                height="100%"
                minWidth={1}
                initialDimension={{ width: 600, height: 260 }}
              >
                <AreaChart
                  data={graph}
                  margin={{ left: 0, right: 16, top: 15, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="var(--primary)"
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--primary)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    stroke="var(--border)"
                    strokeDasharray="3 6"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                    tickFormatter={(v) =>
                      new Intl.NumberFormat('pt-BR', {
                        notation: 'compact',
                        maximumFractionDigits: 1,
                      }).format(Number(v) / 100)
                    }
                    width={60}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--popover)',
                      border: '1px solid var(--border)',
                      borderRadius: 9,
                    }}
                    formatter={(v) => money(Number(v))}
                  />
                  <Area
                    type="monotone"
                    dataKey="recebido"
                    name="Recebido"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fill="none"

                  />
                  <Area
                    type="monotone"
                    dataKey="vendas"
                    name="Vendido"
                    stroke="var(--primary)"
                    strokeWidth={2.5}
                    fill="url(#chartFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="chart-footer">
            <TrendingUp size={14} />
            <span>
              Meta do mês: {moneyShort(s.settings.monthlyGoal)} ·{' '}
              {s.settings.monthlyGoal
                ? Math.round(
                    ((k.sold - k.adjustments) / s.settings.monthlyGoal) * 100,
                  )
                : 0}
              % alcançados
            </span>
          </div>
        </section>
        {prospectingEnabled && <section className="panel mission-panel">
          <div className="mission-top">
            <h2>Uma conversa de cada vez</h2>
            <span className="mini-tag">MISSÃO DO DIA</span>
          </div>
          <div className="mission-body">
            <div
              className="mission-ring"
              style={{
                background: `conic-gradient(var(--primary) ${Math.min(100, goal > 0 ? (count / goal) * 100 : 0)}%, var(--muted) 0)`,
              }}
            >
              <div className="mission-ring-inner">
                <strong>
                  {count}
                  <span style={{ fontSize: 19 }}> / {goal}</span>
                </strong>
                <span>abordagens</span>
              </div>
            </div>
            <div className="mission-copy">
              <strong>
                Seu próximo projeto
                <br />
                está a uma conversa.
              </strong>
              <p>
                {count >= goal
                  ? 'Você alcançou a meta de hoje.'
                  : `Faltam ${goal - count} negócios para bater a meta de hoje.`}
              </p>
            </div>
          </div>
          <Link className="btn" href="/crm/prospeccao">
            Continuar prospecção
            <ArrowRight size={16} />
          </Link>
          <div className="mission-streak">
            <Flame size={14} />
            Uma abordagem ao decisor por negócio / dia.
          </div>
        </section>}
      </div>
      <div className="dashboard-bottom">
        <section className="panel" id="prioridades">
          <div className="panel-head">
            <div>
              <h2>O que merece sua atenção</h2>
              <p className="panel-sub">
                Conversas, tarefas e recebimentos pendentes
              </p>
            </div>
            {prospectingEnabled && <Link className="text-link" href="/crm/prospeccao">
              Prospecção
              <ArrowUpRight size={14} />
            </Link>}
          </div>
          <div className="task-list">
            {due.slice(0, 2).map((o) => (
              <button
                className="daily-task task-button"
                key={o.id}
                onClick={() => open({ kind: 'contact', id: o.id })}
              >
                <span className="task-check">
                  <ArrowUpRight size={13} />
                </span>
                <div>
                  <strong className="task-title">{o.nextAction}</strong>
                  <div className="task-info">
                    {s.companies.find((c) => c.id === o.companyId)?.name} ·
                    Prospecção
                  </div>
                </div>
                <Badge tone={o.nextDate < today() ? 'red' : 'blue'}>
                  {o.nextDate < today() ? 'Atrasada' : 'Hoje'}
                </Badge>
              </button>
            ))}
            {tasks.slice(0, 2).map((t) => (
              <div className="daily-task" key={t.id}>
                <CheckField
                  label={t.title}
                  checked={t.done}
                  disabled={busy}
                  onChange={(done) =>
                    void run(
                      'task.toggle',
                      { id: t.id, done },
                      'Tarefa atualizada.',
                    )
                  }
                />
                <button
                  className="text-link ml-auto"
                  onClick={() => detail('project', t.projectId)}
                >
                  {fmtDate(t.dueDate)}
                  <ChevronRight size={14} />
                </button>
              </div>
            ))}
            {invoices.slice(0, 1).map((i) => (
              <button
                className="daily-task task-button"
                key={i.id}
                onClick={() => open({ kind: 'income', id: i.id })}
              >
                <span className="task-check">
                  <CircleDollarSign size={13} />
                </span>
                <div>
                  <strong className="task-title">
                    Conferir recebimento · {money(balance(s, i))}
                  </strong>
                  <div className="task-info">
                    {s.companies.find((c) => c.id === i.companyId)?.name} ·{' '}
                    {i.title}
                  </div>
                </div>
                <Badge tone="amber">Pendente</Badge>
              </button>
            ))}
            {!due.length && !tasks.length && !invoices.length && (
              <Nothing
                title="Tudo em dia por aqui."
                description="As próximas ações aparecerão conforme você organiza seus negócios."
              />
            )}
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Projetos em movimento</h2>
              <p className="panel-sub">Da ideia à próxima entrega</p>
            </div>
            <Link className="text-link" href="/crm/projetos">
              Abrir Kanban
              <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="pt-3">
            {projects.slice(0, 3).map((p) => {
              const c = s.companies.find((c) => c.id === p.companyId)!;
              const pct = progress(s, p);
              return (
                <button
                  className="mini-project w-full text-left"
                  key={p.id}
                  onClick={() => detail('project', p.id)}
                >
                  <Avatar name={c.name} color={c.color} />
                  <div className="mini-project-content">
                    <div className="mini-project-top">
                      <strong>{p.title}</strong>
                      <span className="muted text-xs">{pct}%</span>
                    </div>
                    <p>
                      {p.stage} · {fmtDate(p.dueDate)}
                    </p>
                    <Progress value={pct} />
                  </div>
                  <ChevronRight size={16} className="muted" />
                </button>
              );
            })}
            {!projects.length && (
              <Nothing
                title="Seu próximo projeto começa em uma venda."
                description="Feche uma oportunidade para começar a produção."
              />
            )}
          </div>
        </section>
      </div>
    </>
  );
}
