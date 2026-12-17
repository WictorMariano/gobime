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
  cents,
  fullDate,
  money,
  netPayments,
  today,
} from '@/lib/helpers';
import {
  fixedExpenseDueDate,
  fixedExpenseEnabledForMonth,
  fixedExpenseTermsForMonth,
  type FixedExpense,
} from '@/lib/recurring-expenses';
import type { AppState, Expense } from '@/lib/types';
import { Pause, Play, Plus } from 'lucide-react';
import { useId, useState, type SyntheticEvent } from 'react';
import type { PageActions } from './actions';
import { Badge, Btn, CheckField, Field, Nothing } from './ui';
import { useWorkspace } from './workspace';
import styles from './fixed-expenses.module.css';

type Draft = {
  id?: string;
  title: string;
  category: string;
  amount: string;
  dueDay: string;
  startMonth: string;
  endMonth: string;
  notes: string;
  applyFromMonth: string;
  cancelFutureOpen: boolean;
};
type Change = {
  model: FixedExpense;
  kind: 'pause' | 'resume';
  fromMonth: string;
  cancelFutureOpen: boolean;
};
type Row = { id: string; model?: FixedExpense; expense?: Expense };

function blank(month: string): Draft {
  return {
    title: '',
    category: 'Ferramentas e assinaturas',
    amount: '',
    dueDay: '10',
    startMonth: month,
    endMonth: '',
    notes: '',
    applyFromMonth: month,
    cancelFutureOpen: false,
  };
}

function belongs(expense: Expense, modelId: string, month: string) {
  return (
    expense.id === `fixed-expense:${modelId}:${month}` ||
    (expense.fixedExpenseId === modelId && expense.competence === month)
  );
}

export function FixedExpenses({
  state,
  month,
  query = '',
  open,
}: {
  state: AppState;
  month: string;
  query?: string;
  open: PageActions['open'];
}) {
  const { run, busy, mutationError, clearMutationError } = useWorkspace();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  const [error, setError] = useState('');
  const editorId = useId();
  const changeId = useId();
  const models = state.fixedExpenses || [];
  const rows: Row[] = models
    .filter((model) => !model.deletedAt)
    .map((model) => ({
      id: model.id,
      model,
      expense: state.expenses.find((expense) =>
        belongs(expense, model.id, month),
      ),
    }));
  // Accounts remain visible even when their recurring model has been removed.
  for (const expense of state.expenses) {
    const idMonth = expense.id.startsWith('fixed-expense:')
      ? expense.id.slice(-7)
      : '';
    if (
      (expense.competence === month || idMonth === month) &&
      (expense.fixedExpenseId || expense.id.startsWith('fixed-expense:')) &&
      !rows.some((row) => row.expense?.id === expense.id)
    )
      rows.push({ id: expense.id, expense });
  }
  const filtered = rows.filter(({ model, expense }) =>
    [
      expense?.title,
      expense?.category,
      model?.title,
      model?.category,
      model?.notes,
    ]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const expected = rows.reduce(
    (sum, { model, expense }) =>
      sum +
      (expense
        ? expense.deletedAt || expense.cancelled
          ? 0
          : expense.amount
        : model && fixedExpenseEnabledForMonth(model, month)
          ? fixedExpenseTermsForMonth(model, month)!.amountCentavos
          : 0),
    0,
  );
  const paid = rows.reduce(
    (sum, row) => sum + (row.expense ? netPayments(state, row.expense.id) : 0),
    0,
  );
  const outstanding = rows.reduce(
    (sum, row) => sum + (row.expense ? balance(state, row.expense) : 0),
    0,
  );
  const monthLabel = month.slice(5) + '/' + month.slice(0, 4);

  function begin(model?: FixedExpense) {
    clearMutationError();
    setError('');
    setChange(null);
    const terms = model && (fixedExpenseTermsForMonth(model, month) || model);
    setDraft(
      model
        ? {
            id: model.id,
            title: terms!.title,
            category: terms!.category,
            amount: (terms!.amountCentavos / 100).toFixed(2),
            dueDay: String(terms!.dueDay),
            startMonth: terms!.startMonth,
            endMonth: terms!.endMonth || '',
            notes: terms!.notes,
            applyFromMonth: month,
            cancelFutureOpen: false,
          }
        : blank(month),
    );
  }

  function beginChange(model: FixedExpense) {
    clearMutationError();
    setError('');
    setDraft(null);
    setChange({
      model,
      kind: model.active ? 'pause' : 'resume',
      fromMonth: month,
      cancelFutureOpen: false,
    });
  }

  function update(key: keyof Draft, value: string | boolean) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  async function save(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || busy) return;
    if (draft.endMonth && draft.endMonth < draft.startMonth) {
      setError('O mês final deve ser igual ou posterior ao mês inicial.');
      return;
    }
    const amountCentavos = cents(draft.amount);
    if (!Number.isSafeInteger(amountCentavos) || amountCentavos <= 0) {
      setError('Informe um valor mensal maior que zero.');
      return;
    }
    setError('');
    const ok = await run(
      'fixedExpense.save',
      {
        ...(draft.id
          ? { id: draft.id, applyFromMonth: draft.applyFromMonth }
          : {}),
        title: draft.title,
        category: draft.category,
        amountCentavos,
        dueDay: Number(draft.dueDay),
        startMonth: draft.startMonth,
        endMonth: draft.endMonth,
        notes: draft.notes,
        cancelFutureOpen: draft.cancelFutureOpen,
      },
      draft.id
        ? 'Despesa fixa atualizada. Pagamentos preservados.'
        : 'Despesa fixa cadastrada. Nenhum pagamento foi registrado.',
    );
    if (ok) setDraft(null);
  }

  async function confirmChange(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!change || busy) return;
    const ok = await run(
      'fixedExpense.' + change.kind,
      {
        id: change.model.id,
        fromMonth: change.fromMonth,
        ...(change.kind === 'pause'
          ? { cancelFutureOpen: change.cancelFutureOpen }
          : {}),
      },
      change.kind === 'pause'
        ? 'Geração de despesas fixas pausada.'
        : 'Despesa fixa retomada. Histórico preservado.',
    );
    if (ok) setChange(null);
  }

  return (
    <section className={styles.section} aria-label="Despesas fixas">
      <div className={styles.heading}>
        <div>
          <h2>Despesas fixas</h2>
          <p>
            Organize assinaturas, ferramentas e outros compromissos mensais.
          </p>
        </div>
        <Btn
          kind="primary"
          disabled={busy}
          aria-expanded={!!draft && !draft.id}
          aria-controls={editorId}
          onClick={() => begin()}
        >
          <Plus size={16} aria-hidden="true" />
          Nova despesa fixa
        </Btn>
      </div>
      <p className={styles.notice}>
        A previsão gera contas a pagar. O caixa só muda ao registrar um
        pagamento. Competência selecionada: <strong>{monthLabel}</strong>.
      </p>
      <dl className={styles.totals}>
        <div>
          <dt>Total mensal previsto</dt>
          <dd>{money(expected)}</dd>
          <small>Contas da competência + previsões ainda não emitidas</small>
        </div>
        <div>
          <dt>Pago destas contas</dt>
          <dd className="green">{money(paid)}</dd>
          <small>
            Valor líquido de pagamentos e estornos, pela competência
          </small>
        </div>
        <div>
          <dt>Saldo das contas emitidas</dt>
          <dd>{money(outstanding)}</dd>
          <small>Valores já lançados em contas a pagar</small>
        </div>
      </dl>

      {draft && (
        <form
          id={editorId}
          className={'panel ' + styles.editor}
          onSubmit={(event) => void save(event)}
          aria-labelledby={editorId + '-title'}
        >
          <div className={styles.editorHeading}>
            <h3 id={editorId + '-title'}>
              {draft.id ? 'Editar despesa fixa' : 'Nova despesa fixa'}
            </h3>
            <Btn type="button" disabled={busy} onClick={() => setDraft(null)}>
              Fechar
            </Btn>
          </div>
          <div className={styles.fields}>
            <Field
              label="Descrição"
              value={draft.title}
              onChange={(value) => update('title', value)}
              required
              maxLength={200}
            />
            <Field
              label="Categoria"
              value={draft.category}
              onChange={(value) => update('category', value)}
              required
              maxLength={200}
            />
            <Field
              label="Valor mensal (R$)"
              type="number"
              min="0.01"
              max="10000000"
              step="0.01"
              value={draft.amount}
              onChange={(value) => update('amount', value)}
              required
            />
            <Field
              label="Dia do vencimento"
              type="number"
              min="1"
              max="31"
              step="1"
              value={draft.dueDay}
              onChange={(value) => update('dueDay', value)}
              required
            />
            <Field
              label="Mês inicial"
              type="month"
              value={draft.startMonth}
              onChange={(value) => update('startMonth', value)}
              required
            />
            <Field
              label="Último mês (opcional)"
              type="month"
              min={draft.startMonth}
              value={draft.endMonth}
              onChange={(value) => update('endMonth', value)}
            />
            {draft.id && (
              <Field
                label="Aplicar alterações desde"
                type="month"
                value={draft.applyFromMonth}
                onChange={(value) => update('applyFromMonth', value)}
                required
              />
            )}
            <Field
              label="Observações"
              multiline
              wide
              value={draft.notes}
              onChange={(value) => update('notes', value)}
            />
          </div>
          <p className={styles.help}>
            Nos meses curtos, o vencimento será no último dia do mês. O mês
            final é incluído na previsão. Cadastros retroativos geram até 120
            competências, incluindo o mês atual; contas anteriores já emitidas
            são preservadas.
          </p>
          {draft.id && (
            <div className={styles.effect}>
              <p>
                As alterações ajustam contas abertas a partir da competência
                escolhida. Contas com qualquer histórico de pagamento, inclusive
                estorno, permanecem como foram registradas.
              </p>
              <CheckField
                label="Cancelar também contas abertas fora do novo período, desde a competência escolhida"
                checked={draft.cancelFutureOpen}
                onChange={(value) => update('cancelFutureOpen', value)}
                disabled={busy}
              />
              <small>
                Desmarcado: contas já emitidas fora do novo período continuam a
                pagar. Contas canceladas ou excluídas não são reativadas.
              </small>
            </div>
          )}
          {(error || mutationError) && (
            <p className="red-text" role="alert">
              {error || mutationError}
            </p>
          )}
          <div className={styles.formActions}>
            <Btn type="button" disabled={busy} onClick={() => setDraft(null)}>
              Cancelar
            </Btn>
            <Btn type="submit" kind="primary" disabled={busy}>
              {busy ? 'Salvando…' : 'Salvar despesa fixa'}
            </Btn>
          </div>
        </form>
      )}

      {change && (
        <form
          id={changeId}
          className={'panel ' + styles.editor}
          onSubmit={(event) => void confirmChange(event)}
          aria-labelledby={changeId + '-title'}
        >
          <h3 id={changeId + '-title'}>
            {change.kind === 'pause' ? 'Pausar' : 'Retomar'}{' '}
            {change.model.title}
          </h3>
          <p className={styles.help}>
            {change.kind === 'pause'
              ? 'Interrompa a geração mensal a partir do mês escolhido e defina o destino das contas já emitidas.'
              : 'Novas contas voltam a ser geradas desde o mês escolhido. Meses da pausa e contas canceladas ou excluídas não serão recriados.'}
          </p>
          <div className={styles.changeMonth}>
            <Field
              label={
                change.kind === 'pause'
                  ? 'Pausar desde a competência'
                  : 'Retomar desde a competência'
              }
              type="month"
              value={change.fromMonth}
              onChange={(value) => setChange({ ...change, fromMonth: value })}
              required
            />
          </div>
          {change.kind === 'pause' && (
            <div className={styles.effect}>
              <CheckField
                label="Cancelar contas abertas sem histórico de pagamento desde este mês"
                checked={change.cancelFutureOpen}
                onChange={(value) =>
                  setChange({ ...change, cancelFutureOpen: value })
                }
                disabled={busy}
              />
              <small>
                Desmarcado: preserve todas as contas já emitidas. Pagamentos,
                estornos e contas com histórico são sempre preservados.
              </small>
            </div>
          )}
          {mutationError && (
            <p className="red-text" role="alert">
              {mutationError}
            </p>
          )}
          <div className={styles.formActions}>
            <Btn type="button" disabled={busy} onClick={() => setChange(null)}>
              Voltar
            </Btn>
            <Btn type="submit" kind="primary" disabled={busy}>
              {busy
                ? 'Salvando…'
                : change.kind === 'pause'
                  ? 'Confirmar pausa'
                  : 'Confirmar retomada'}
            </Btn>
          </div>
        </form>
      )}

      <div className={'panel table-panel ' + styles.tablePanel}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Despesa / categoria</TableHead>
              <TableHead>Competência / vencimento</TableHead>
              <TableHead>Previsto</TableHead>
              <TableHead>Pago / em aberto</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(({ id, model, expense }) => {
              const terms = model
                ? fixedExpenseTermsForMonth(model, month)
                : undefined;
              const enabled =
                !!model && fixedExpenseEnabledForMonth(model, month);
              const termsForDisplay = terms || model;
              const amount =
                expense?.amount ??
                (enabled ? termsForDisplay?.amountCentavos || 0 : 0);
              const dueDate =
                expense?.dueDate ||
                (enabled && termsForDisplay
                  ? fixedExpenseDueDate(month, termsForDisplay.dueDay)
                  : '');
              const paidAmount = expense ? netPayments(state, expense.id) : 0;
              const remaining = expense ? balance(state, expense) : 0;
              const status = expense
                ? expense.deletedAt
                  ? 'Excluída'
                  : expense.cancelled
                    ? 'Cancelada'
                    : remaining === 0
                      ? 'Paga'
                      : paidAmount > 0
                        ? 'Parcial'
                        : expense.dueDate < today()
                          ? 'Atrasada'
                          : 'A pagar'
                : enabled
                  ? 'Prevista'
                  : model &&
                      month < (termsForDisplay?.startMonth || model.startMonth)
                    ? 'Ainda não iniciou'
                    : termsForDisplay?.endMonth &&
                        month > termsForDisplay.endMonth
                      ? 'Encerrada'
                      : 'Em pausa';
              const payments = expense
                ? state.payments.filter(
                    (p) =>
                      p.targetId === expense.id &&
                      p.kind === 'expense' &&
                      !p.deletedAt &&
                      !p.reversalOf,
                  )
                : [];
              return (
                <TableRow key={id}>
                  <TableCell>
                    <strong>
                      {expense?.title ||
                        termsForDisplay?.title ||
                        'Despesa fixa removida'}
                    </strong>
                    <small>
                      {expense?.category || termsForDisplay?.category}
                    </small>
                    {model && !model.active && <small>Modelo pausado</small>}
                    {!model && (
                      <small>Modelo removido · histórico preservado</small>
                    )}
                  </TableCell>
                  <TableCell>
                    {monthLabel}
                    <small>
                      {dueDate ? fullDate(dueDate) : 'Sem vencimento neste mês'}
                    </small>
                  </TableCell>
                  <TableCell>
                    <strong>{money(amount)}</strong>
                    {!expense && enabled && (
                      <small>Conta ainda não emitida</small>
                    )}
                  </TableCell>
                  <TableCell>
                    <strong>{money(paidAmount)} pagos</strong>
                    <small>
                      {money(remaining)} em aberto
                      {!expense && enabled ? ' · previsão sem baixa' : ''}
                    </small>
                    {payments.map((payment) => (
                      <small key={payment.id}>
                        {fullDate(payment.date)} · {money(payment.amount)}
                        {state.payments.some(
                          (p) => !p.deletedAt && p.reversalOf === payment.id,
                        )
                          ? ' · Estornado'
                          : ''}
                      </small>
                    ))}
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        status === 'Paga'
                          ? 'green'
                          : status === 'Atrasada'
                            ? 'red'
                            : [
                                  'Cancelada',
                                  'Excluída',
                                  'Em pausa',
                                  'Encerrada',
                                  'Ainda não iniciou',
                                ].includes(status)
                              ? 'gray'
                              : 'amber'
                      }
                    >
                      {status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className={styles.rowActions}>
                      {expense && remaining > 0 && (
                        <Btn
                          small
                          kind="primary"
                          disabled={busy}
                          onClick={() =>
                            open({ kind: 'expense-payment', id: expense.id })
                          }
                        >
                          Registrar pagamento
                        </Btn>
                      )}
                      {model && (
                        <>
                          <Btn
                            small
                            disabled={busy}
                            aria-controls={editorId}
                            onClick={() => begin(model)}
                          >
                            Editar modelo
                          </Btn>
                          <Btn
                            small
                            disabled={busy}
                            aria-controls={changeId}
                            onClick={() => beginChange(model)}
                          >
                            {model.active ? (
                              <Pause size={14} aria-hidden="true" />
                            ) : (
                              <Play size={14} aria-hidden="true" />
                            )}
                            {model.active ? 'Pausar' : 'Retomar'}
                          </Btn>
                        </>
                      )}
                      {payments.map((payment) => (
                        <div className={styles.paymentActions} key={payment.id}>
                          {!state.payments.some(
                            (p) => !p.deletedAt && p.reversalOf === payment.id,
                          ) && (
                            <Btn
                              small
                              onClick={() =>
                                open({ kind: 'payment-edit', id: payment.id })
                              }
                            >
                              Editar pagamento de {fullDate(payment.date)}
                            </Btn>
                          )}
                          <Btn
                            small
                            onClick={() =>
                              open({
                                kind: 'financial-delete',
                                id: payment.id,
                                entity: 'payment',
                              })
                            }
                          >
                            Excluir pagamento de {fullDate(payment.date)}
                          </Btn>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {!filtered.length && (
          <Nothing
            title="Nenhuma despesa fixa neste filtro."
            description="Cadastre seus compromissos mensais para acompanhar previsão, contas a pagar e pagamentos."
            action={() => begin()}
            label="Nova despesa fixa"
          />
        )}
      </div>
    </section>
  );
}
