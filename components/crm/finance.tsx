'use client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  balance,
  csvEncode,
  fullDate,
  money,
  netPayments,
  paymentSign,
  stats,
  today,
} from '@/lib/helpers';
import { financeMovementLabel } from '@/lib/finance-ledger';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock3,
  Download,
  Plus,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import type { PageActions } from './actions';
import { FixedExpenses } from './fixed-expenses';
import {
  Badge,
  Btn,
  Choice,
  Field,
  Metric,
  Nothing,
  SearchField,
  ViewTabs,
  download,
} from './ui';
import { useWorkspace } from './workspace';

export function Finance({ open, detail }: PageActions) {
  const { snapshot, run, busy } = useWorkspace();
  const s = snapshot!.state;
  const [tab, setTab] = useState('receber');
  const [filter, setFilter] = useState('Abertas');
  const [recurrenceFilter, setRecurrenceFilter] = useState('Todas');
  const [q, setQ] = useState('');
  const [month, setMonth] = useState(today().slice(0, 7));
  const [period, setPeriod] = useState('Todos os meses');
  const [from, setFrom] = useState(today().slice(0, 7) + '-01');
  const [to, setTo] = useState(today());
  const [metric, setMetric] = useState('');
  const k = stats(s, month);
  const mrr = s.sales
    .filter((x) => x.status === 'active' && x.recurring && !x.recurringEndedAt)
    .reduce((n, x) => n + x.recurringAmount, 0);
  const expenses = tab === 'pagar';
  const inPeriod = (date: string) =>
    period === 'Todos os meses' ||
    (period === 'Mês selecionado'
      ? date.startsWith(month)
      : !!from && !!to && from <= to && date >= from && date <= to);
  const rows = (expenses ? s.expenses : s.invoices)
    .filter((t) => {
      const b = balance(s, t);
      const label =
        'companyId' in t
          ? s.companies.find((c) => c.id === t.companyId)?.name
          : t.category;
      return (
        !t.deletedAt &&
        (metric !== 'receivable' || b > 0) &&
        (metric === 'receivable' || inPeriod(t.dueDate)) &&
        (t.title + ' ' + label).toLowerCase().includes(q.toLowerCase()) &&
        (filter === 'Todas' ||
          (filter === 'Abertas' && b > 0) ||
          (filter === 'Pagas' && b === 0 && !t.cancelled) ||
          (filter === 'Atrasadas' && b > 0 && t.dueDate < today()) ||
          (filter === 'Canceladas' && t.cancelled))
      );
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const movements = s.payments
    .filter((p) => {
      if (
        p.deletedAt ||
        !financeMovementLabel(s, p.targetId, p.note)
          .toLowerCase()
          .includes(q.toLowerCase())
      )
        return false;
      if (metric === 'cash') return true;
      if (metric === 'received')
        return (
          p.date.startsWith(month) && ['income', 'refund'].includes(p.kind)
        );
      if (metric === 'spent')
        return p.date.startsWith(month) && p.kind === 'expense';
      return period === 'Personalizado'
        ? inPeriod(p.date)
        : p.date.startsWith(month);
    })
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    );
  const recurrences = s.sales.filter((sale) => {
    const hasHistory = s.invoices.some(
      (invoice) =>
        invoice.saleId === sale.id &&
        (invoice.kind === 'recurrence' || !!invoice.recurringMonth),
    );
    const isActive =
      sale.status === 'active' && sale.recurring && !sale.recurringEndedAt;
    return (
      (sale.recurring || !!sale.recurringEndedAt || hasHistory) &&
      (recurrenceFilter === 'Todas' ||
        (recurrenceFilter === 'Ativas' && isActive) ||
        (recurrenceFilter === 'Encerradas' &&
          sale.status === 'active' &&
          !isActive) ||
        (recurrenceFilter === 'Contratos cancelados' &&
          sale.status === 'cancelled')) &&
      (
        sale.title +
        ' ' +
        s.companies.find((c) => c.id === sale.companyId)?.name
      )
        .toLowerCase()
        .includes(q.toLowerCase())
    );
  });
  const titles: Record<string, string> = {
    received: 'Entradas do mês selecionado',
    spent: 'Despesas pagas no mês selecionado',
    receivable: 'Cobranças que compõem o total a receber',
    cash: 'Movimentos que compõem o saldo de caixa',
  };
  const totals: Record<string, number> = {
    received: k.received,
    spent: k.spent,
    receivable: k.receivable,
    cash: k.cash,
  };
  function inspect(kind: string) {
    setMetric(kind);
    setQ('');
    setPeriod('Todos os meses');
    setFilter('Abertas');
    setTab(kind === 'receivable' ? 'receber' : 'caixa');
  }
  function changeTab(value: string) {
    setMetric('');
    setQ('');
    setTab(value);
  }
  const exportData = () =>
    download(
      'gobime-financeiro-' + today() + '.csv',
      csvEncode(
        tab === 'caixa'
          ? [
              ['Data', 'Tipo', 'Descrição', 'Conta', 'Valor'],
              ...movements.map((p) => [
                p.date,
                p.kind,
                financeMovementLabel(s, p.targetId, p.note),
                p.account,
                (paymentSign(p) * p.amount) / 100,
              ]),
            ]
          : [
              ['Descrição', 'Vencimento', 'Valor', 'Baixado', 'Saldo'],
              ...rows.map((t) => [
                t.title,
                t.dueDate,
                t.amount / 100,
                netPayments(s, t.id) / 100,
                balance(s, t) / 100,
              ]),
            ],
      ),
    );
  return (
    <>
      <div className="financial-context">
        <div>
          <span className="eyebrow">CLAREZA PARA DECIDIR</span>
          <p>
            Abra um indicador para conferir e ajustar os lançamentos que formam
            seu valor.
          </p>
        </div>
        <Field
          label="Mês dos indicadores e recorrências"
          type="month"
          value={month}
          onChange={(value) => {
            if (value) setMonth(value);
          }}
          required
        />
      </div>
      <div className="metric-grid">
        <Metric
          label="Recebido no mês"
          value={money(k.received)}
          note="Ver entradas e devoluções do mês"
          icon={ArrowDownLeft}
          onClick={() => inspect('received')}
        />
        <Metric
          label="Despesas pagas no mês"
          value={money(k.spent)}
          note="Ver pagamentos e estornos do mês"
          icon={ArrowUpRight}
          onClick={() => inspect('spent')}
        />
        <Metric
          label="Total a receber"
          value={money(k.receivable)}
          note={money(k.overdue) + ' em atraso · Todos os meses'}
          icon={Clock3}
          onClick={() => inspect('receivable')}
        />
        <Metric
          label="Saldo de caixa"
          value={money(k.cash)}
          note="Ver todos os movimentos registrados"
          icon={Wallet}
          onClick={() => inspect('cash')}
        />
      </div>
      <div className="finance-summary">
        <button
          className="finance-summary-button"
          onClick={() =>
            open({ kind: 'metric', metricScope: { metric: 'payable' } })
          }
        >
          A pagar, todos os meses <strong>{money(k.payable)}</strong>
        </button>
        <button
          className="finance-summary-button"
          onClick={() =>
            open({ kind: 'metric', metricScope: { metric: 'result', month } })
          }
        >
          Resultado de caixa do mês{' '}
          <strong className={k.received - k.spent >= 0 ? 'green' : 'red-text'}>
            {money(k.received - k.spent)}
          </strong>
        </button>
        <button
          className="finance-summary-button"
          onClick={() =>
            open({ kind: 'metric', metricScope: { metric: 'sold', month } })
          }
        >
          Vendas do mês <strong>{money(k.sold - k.adjustments)}</strong>
        </button>
        <button
          className="finance-summary-button"
          onClick={() =>
            open({ kind: 'metric', metricScope: { metric: 'mrr', month } })
          }
        >
          MRR atual <strong>{money(mrr)}</strong>
        </button>
      </div>
      {metric && (
        <section
          className="finance-drilldown"
          aria-label="Detalhamento do indicador"
        >
          <div>
            <strong>{titles[metric]}</strong>
            <p>
              {metric === 'cash' || metric === 'receivable'
                ? 'Todos os meses'
                : 'Competência ' +
                  month.slice(5) +
                  '/' +
                  month.slice(0, 4)}{' '}
              · Total {money(totals[metric])}
            </p>
          </div>
          <Btn onClick={() => setMetric('')}>Voltar à visão geral</Btn>
        </section>
      )}
      <ViewTabs
        value={tab}
        onChange={changeTab}
        items={[
          {
            id: 'receber',
            label: 'Contas a receber',
            count: s.invoices.filter((x) => balance(s, x) > 0).length,
          },
          {
            id: 'pagar',
            label: 'Contas a pagar',
            count: s.expenses.filter((x) => balance(s, x) > 0).length,
          },
          {
            id: 'fixas',
            label: 'Despesas fixas',
            count: (s.fixedExpenses || []).filter((x) => !x.deletedAt).length,
          },
          {
            id: 'recorrencias',
            label: 'Recorrências mensais',
            count: recurrences.length,
          },
          { id: 'caixa', label: 'Extrato de caixa' },
        ]}
      />
      <div className="filter-bar">
        <SearchField
          value={q}
          onChange={setQ}
          placeholder="Buscar lançamento, cliente ou serviço..."
        />
        {tab !== 'caixa' && tab !== 'recorrencias' && tab !== 'fixas' && (
          <>
            <Choice
              label="Situação"
              value={filter}
              onChange={setFilter}
              options={['Abertas', 'Todas', 'Pagas', 'Atrasadas', 'Canceladas']}
            />
            {!metric && (
              <Choice
                label="Período de vencimento"
                value={period}
                onChange={setPeriod}
                options={['Todos os meses', 'Mês selecionado', 'Personalizado']}
              />
            )}
          </>
        )}
        {tab === 'recorrencias' && (
          <Choice
            label="Situação da recorrência"
            value={recurrenceFilter}
            onChange={setRecurrenceFilter}
            options={['Todas', 'Ativas', 'Encerradas', 'Contratos cancelados']}
          />
        )}
        {tab === 'caixa' && !metric && (
          <Choice
            label="Período das movimentações"
            value={
              period === 'Personalizado' ? 'Personalizado' : 'Mês selecionado'
            }
            onChange={setPeriod}
            options={['Mês selecionado', 'Personalizado']}
          />
        )}
        {period === 'Personalizado' &&
          !metric &&
          tab !== 'recorrencias' &&
          tab !== 'fixas' && (
            <>
              <Field label="De" type="date" value={from} onChange={setFrom} />
              <Field label="Até" type="date" value={to} onChange={setTo} />
            </>
          )}
        <div className="inline-actions ml-auto">
          {tab !== 'recorrencias' && tab !== 'fixas' && (
            <Btn onClick={exportData}>
              <Download size={16} />
              Exportar
            </Btn>
          )}
          {tab === 'pagar' && (
            <Btn kind="primary" onClick={() => open({ kind: 'expense' })}>
              <Plus size={16} />
              Nova despesa
            </Btn>
          )}
          {tab === 'caixa' && (
            <>
              <Btn onClick={() => open({ kind: 'cash-reconcile' })}>
                Conciliar caixa
              </Btn>
              <Btn kind="primary" onClick={() => open({ kind: 'cash' })}>
                <Plus size={16} />
                Movimento de caixa
              </Btn>
            </>
          )}
        </div>
      </div>
      {period === 'Personalizado' &&
        tab !== 'recorrencias' &&
        tab !== 'fixas' &&
        (!from || !to || from > to) && (
          <p role="alert" className="red-text">
            Selecione um intervalo de datas válido.
          </p>
        )}
      {tab === 'fixas' ? (
        <FixedExpenses state={s} month={month} query={q} open={open} />
      ) : (
        <div className="panel table-panel">
          {tab === 'recorrencias' ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente / contrato</TableHead>
                  <TableHead>Competência</TableHead>
                  <TableHead>Vencimento</TableHead>
                  <TableHead>Recebido / saldo</TableHead>
                  <TableHead>Situação</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {recurrences.map((sale) => {
                  const invoice =
                    s.invoices.find(
                      (i) =>
                        i.saleId === sale.id &&
                        i.recurringMonth === month &&
                        !i.deletedAt &&
                        !i.cancelled,
                    ) ||
                    s.invoices.find(
                      (i) => i.saleId === sale.id && i.recurringMonth === month,
                    );
                  const paid = invoice ? netPayments(s, invoice.id) : 0;
                  const remaining = invoice ? balance(s, invoice) : 0;
                  const status = !invoice
                    ? sale.status === 'cancelled'
                      ? 'Contrato cancelado'
                      : sale.recurringEndedAt || !sale.recurring
                        ? 'Recorrência encerrada'
                        : month < sale.recurringStart.slice(0, 7)
                          ? 'Ainda não iniciou'
                          : 'Sem cobrança ativa'
                    : invoice.deletedAt
                      ? 'Excluída'
                      : invoice.cancelled
                        ? 'Cancelada'
                        : remaining === 0
                          ? 'Recebida'
                          : paid > 0
                            ? 'Parcial'
                            : invoice.dueDate < today()
                              ? 'Atrasada'
                              : 'A receber';
                  const receipts = s.payments.filter(
                    (p) =>
                      !p.deletedAt &&
                      p.targetId === invoice?.id &&
                      !p.reversalOf,
                  );
                  return (
                    <TableRow key={sale.id}>
                      <TableCell>
                        <button
                          className="text-link"
                          onClick={() => detail('company', sale.companyId)}
                        >
                          {
                            s.companies.find((c) => c.id === sale.companyId)
                              ?.name
                          }
                        </button>
                        <small>
                          {sale.title} · {money(sale.recurringAmount)}/mês
                          {sale.deletedAt ? ' · Venda removida da lista' : ''}
                        </small>
                        {sale.recurringEndedAt && (
                          <small>
                            Recorrência encerrada em{' '}
                            {fullDate(sale.recurringEndedAt)}
                          </small>
                        )}
                        {sale.status === 'cancelled' && (
                          <small>
                            Contrato cancelado · histórico preservado
                          </small>
                        )}
                      </TableCell>
                      <TableCell>
                        {month.slice(5) + '/' + month.slice(0, 4)}
                        {invoice?.kind !== 'recurrence' && invoice && (
                          <small>Primeira mensalidade</small>
                        )}
                      </TableCell>
                      <TableCell>
                        {invoice ? fullDate(invoice.dueDate) : '—'}
                      </TableCell>
                      <TableCell>
                        <strong>{money(paid)} recebidos</strong>
                        <small>{money(remaining)} em aberto</small>
                        {receipts.map((p) => (
                          <small key={p.id}>
                            {fullDate(p.date)} · {money(p.amount)}
                            {s.payments.some(
                              (x) => !x.deletedAt && x.reversalOf === p.id,
                            )
                              ? ' · Estornado'
                              : ''}
                          </small>
                        ))}
                      </TableCell>
                      <TableCell>
                        <Badge
                          tone={
                            status === 'Recebida'
                              ? 'green'
                              : status === 'Atrasada'
                                ? 'red'
                                : 'amber'
                          }
                        >
                          {status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="inline-actions">
                          {invoice && remaining > 0 && (
                            <Btn
                              small
                              kind="primary"
                              onClick={() =>
                                open({ kind: 'income', id: invoice.id })
                              }
                            >
                              Receber mensalidade
                            </Btn>
                          )}
                          {invoice &&
                            !invoice.deletedAt &&
                            !invoice.cancelled && (
                              <Btn
                                small
                                onClick={() =>
                                  open({ kind: 'invoice-edit', id: invoice.id })
                                }
                              >
                                Editar cobrança
                              </Btn>
                            )}
                          {receipts
                            .filter(
                              (p) =>
                                !s.payments.some(
                                  (x) => !x.deletedAt && x.reversalOf === p.id,
                                ),
                            )
                            .map((p) => (
                              <Btn
                                key={p.id}
                                small
                                onClick={() =>
                                  open({ kind: 'payment-edit', id: p.id })
                                }
                              >
                                Editar recebimento de {fullDate(p.date)}
                              </Btn>
                            ))}
                          {receipts.map((p) => (
                            <Btn
                              key={'delete-' + p.id}
                              small
                              onClick={() =>
                                open({
                                  kind: 'financial-delete',
                                  id: p.id,
                                  entity: 'payment',
                                })
                              }
                            >
                              Excluir recebimento de {fullDate(p.date)}
                            </Btn>
                          ))}
                          {sale.status === 'active' && (
                            <Btn
                              small
                              onClick={() =>
                                open({ kind: 'recurrence', id: sale.id })
                              }
                            >
                              Editar recorrência
                            </Btn>
                          )}
                          {sale.status === 'active' &&
                            sale.recurring &&
                            !sale.recurringEndedAt && (
                              <Btn
                                small
                                onClick={() =>
                                  open({ kind: 'recurrence-stop', id: sale.id })
                                }
                              >
                                Encerrar recorrência
                              </Btn>
                            )}
                          {sale.status === 'active' && (
                            <Btn
                              small
                              onClick={() =>
                                open({ kind: 'cancel-sale', id: sale.id })
                              }
                            >
                              Cancelar contrato
                            </Btn>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : tab === 'caixa' ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data / descrição</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Conta / meio</TableHead>
                  <TableHead>Valor efetivo</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.map((p) => {
                  const reversed = s.payments.some(
                    (x) => !x.deletedAt && x.reversalOf === p.id,
                  );
                  const invoice = s.invoices.find((i) => i.id === p.targetId);
                  return (
                    <TableRow key={p.id}>
                      <TableCell>
                        <strong>
                          {financeMovementLabel(s, p.targetId, p.note)}
                        </strong>
                        <small>
                          {fullDate(p.date)}
                          {p.note ? ' · ' + p.note : ''}
                        </small>
                      </TableCell>
                      <TableCell>
                        <Badge
                          tone={
                            p.reversalOf
                              ? 'amber'
                              : paymentSign(p) > 0
                                ? 'green'
                                : 'gray'
                          }
                        >
                          {p.reversalOf
                            ? 'Estorno'
                            : {
                                income: 'Recebimento',
                                expense: 'Pagamento',
                                opening: 'Saldo inicial',
                                contribution: 'Aporte',
                                withdrawal: 'Retirada',
                                refund: 'Devolução',
                              }[p.kind]}
                        </Badge>
                        {reversed && <small>Estornado posteriormente</small>}
                      </TableCell>
                      <TableCell>
                        {p.account}
                        <small>{p.method}</small>
                      </TableCell>
                      <TableCell>
                        <strong
                          className={paymentSign(p) > 0 ? 'green' : 'red-text'}
                        >
                          {paymentSign(p) > 0 ? '+' : '−'} {money(p.amount)}
                        </strong>
                      </TableCell>
                      <TableCell>
                        <div className="inline-actions">
                          {!p.reversalOf && !reversed && (
                            <Btn
                              small
                              onClick={() =>
                                open({ kind: 'payment-edit', id: p.id })
                              }
                            >
                              Editar
                            </Btn>
                          )}
                          {!p.reversalOf && (
                            <Btn
                              small
                              onClick={() =>
                                open({
                                  kind: 'financial-delete',
                                  id: p.id,
                                  entity: 'payment',
                                })
                              }
                            >
                              Excluir
                            </Btn>
                          )}
                          {!p.reversalOf &&
                            !reversed &&
                            p.kind !== 'refund' &&
                            !invoice?.cancelled &&
                            !invoice?.deletedAt && (
                              <Btn
                                small
                                onClick={() =>
                                  open({ kind: 'reverse', id: p.id })
                                }
                              >
                                Estornar
                              </Btn>
                            )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    {expenses ? 'Despesa' : 'Cliente / cobrança'}
                  </TableHead>
                  <TableHead>Vencimento</TableHead>
                  <TableHead>Valor original</TableHead>
                  <TableHead>Saldo aberto</TableHead>
                  <TableHead>Situação</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((t) => {
                  const b = balance(s, t),
                    paid = netPayments(s, t.id);
                  const status = t.cancelled
                    ? 'Cancelada'
                    : b === 0
                      ? 'Paga'
                      : t.dueDate < today()
                        ? 'Atrasada'
                        : paid > 0
                          ? 'Parcial'
                          : expenses
                            ? 'A pagar'
                            : 'A receber';
                  return (
                    <TableRow key={t.id}>
                      <TableCell>
                        {'companyId' in t ? (
                          <>
                            <button
                              className="text-link"
                              onClick={() => detail('company', t.companyId)}
                            >
                              {
                                s.companies.find((c) => c.id === t.companyId)
                                  ?.name
                              }
                            </button>
                            <small>
                              {s.sales.find((x) => x.id === t.saleId)?.title} ·{' '}
                              {t.title}
                            </small>
                            {t.recurringMonth && (
                              <small>
                                Recorrência ·{' '}
                                {t.recurringMonth.slice(5) +
                                  '/' +
                                  t.recurringMonth.slice(0, 4)}
                              </small>
                            )}
                          </>
                        ) : (
                          <>
                            <strong>{t.title}</strong>
                            <small>{t.category}</small>
                            {t.competence && (
                              <small>
                                Despesa fixa ·{' '}
                                {t.competence.slice(5) +
                                  '/' +
                                  t.competence.slice(0, 4)}
                              </small>
                            )}
                          </>
                        )}
                      </TableCell>
                      <TableCell>{fullDate(t.dueDate)}</TableCell>
                      <TableCell>
                        {money(t.amount)}
                        {paid > 0 && <small>{money(paid)} baixados</small>}
                      </TableCell>
                      <TableCell>
                        <strong>{money(b)}</strong>
                      </TableCell>
                      <TableCell>
                        <Badge
                          tone={
                            status === 'Paga'
                              ? 'green'
                              : status === 'Atrasada'
                                ? 'red'
                                : status === 'Cancelada'
                                  ? 'gray'
                                  : 'amber'
                          }
                        >
                          {status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="inline-actions">
                          {b > 0 && (
                            <Btn
                              small
                              kind="primary"
                              onClick={() =>
                                open({
                                  kind: expenses ? 'expense-payment' : 'income',
                                  id: t.id,
                                })
                              }
                            >
                              {expenses ? 'Pagar' : 'Receber'}
                            </Btn>
                          )}
                          {b > 0 && !expenses && (
                            <Btn
                              small
                              disabled={busy}
                              onClick={() =>
                                void run(
                                  'payment.add',
                                  {
                                    targetId: t.id,
                                    kind: 'income',
                                    amount: b,
                                    date: today(),
                                    method: 'Pix',
                                    account: 'Principal',
                                    note: 'Baixa rápida pelo financeiro',
                                    fee: 0,
                                  },
                                  'Recebimento registrado.',
                                )
                              }
                              title="Registrar o saldo total como recebido hoje via Pix"
                            >
                              Recebido
                            </Btn>
                          )}
                          <Btn
                            small
                            onClick={() =>
                              open({
                                kind: expenses
                                  ? 'expense-edit'
                                  : 'invoice-edit',
                                id: t.id,
                              })
                            }
                          >
                            Editar
                          </Btn>
                          <Btn
                            small
                            onClick={() =>
                              open({
                                kind: 'financial-delete',
                                id: t.id,
                                entity: expenses ? 'expense' : 'invoice',
                              })
                            }
                          >
                            Excluir
                          </Btn>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
          {!(
            tab === 'caixa'
              ? movements
              : tab === 'recorrencias'
                ? recurrences
                : rows
          ).length && (
            <Nothing
              title="Nenhum lançamento neste filtro."
              description="Revise as datas, a situação e a busca. As recorrências aparecem por competência mensal."
            />
          )}
        </div>
      )}
      <p className="page-note">
        Recorrências geram contas a receber e despesas fixas geram contas a
        pagar. O caixa só muda quando um recebimento ou pagamento é registrado.
        Ao excluir um movimento, o saldo é recalculado e a alteração permanece
        no histórico.
      </p>
    </>
  );
}
