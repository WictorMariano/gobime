import { z } from 'zod';
import { today } from './helpers.ts';
import type { AppState, Expense } from './types.ts';

export interface FixedExpenseTerms {
  title: string;
  category: string;
  amountCentavos: number;
  dueDay: number;
  startMonth: string;
  endMonth?: string;
  notes: string;
}

export interface FixedExpenseRevision extends FixedExpenseTerms {
  fromMonth: string;
}

export interface FixedExpense extends FixedExpenseTerms {
  id: string;
  active: boolean;
  createdAt: string;
  /** Previous terms remain available when an unissued past month is loaded. */
  revisions?: FixedExpenseRevision[];
  /** toMonth is exclusive; a missing end marks the current pause. */
  pauses?: { fromMonth: string; toMonth?: string }[];
  /** Tombstones also prevent reissuing an expense removed from an import. */
  issuedMonths?: string[];
  deletedAt?: string;
}

export const FIXED_EXPENSE_MONTH_LIMIT = 120;
const monthSchema = z
  .string()
  .regex(
    /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/,
    'Selecione uma competência válida.',
  );
const short = z
  .string()
  .trim()
  .min(1, 'Preencha os campos obrigatórios.')
  .max(200);
const termsSchema = z
  .object({
    title: short,
    category: short,
    amountCentavos: z.number().int().min(1).max(1_000_000_000),
    dueDay: z.number().int().min(1).max(31),
    startMonth: monthSchema,
    endMonth: z.union([monthSchema, z.literal('')]).optional(),
    notes: z.string().trim().max(4000).default(''),
  })
  .refine((p) => !p.endMonth || p.endMonth >= p.startMonth, {
    message: 'O mês final deve ser igual ou posterior ao mês inicial.',
    path: ['endMonth'],
  });

/** Errors are intentionally independent of domain.ts to avoid a runtime cycle. */
export class FixedExpenseCommandError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'FixedExpenseCommandError';
    this.status = status;
  }
}

function monthNumber(month: string) {
  return Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1;
}

function addMonths(month: string, offset: number) {
  const n = monthNumber(month) + offset;
  return (
    String(Math.floor(n / 12)).padStart(4, '0') +
    '-' +
    String((n % 12) + 1).padStart(2, '0')
  );
}

export function fixedExpenseDueDate(month: string, dueDay: number) {
  monthSchema.parse(month);
  z.number().int().min(1).max(31).parse(dueDay);
  // setUTCFullYear also handles years 0001–0099 without Date.UTC's 1900 offset.
  const last = new Date(0);
  last.setUTCFullYear(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0);
  return (
    month + '-' + String(Math.min(dueDay, last.getUTCDate())).padStart(2, '0')
  );
}

function revisionOf(
  model: FixedExpense,
  fromMonth: string,
): FixedExpenseRevision {
  return {
    fromMonth,
    title: model.title,
    category: model.category,
    amountCentavos: model.amountCentavos,
    dueDay: model.dueDay,
    startMonth: model.startMonth,
    endMonth: model.endMonth || undefined,
    notes: model.notes,
  };
}

export function fixedExpenseTermsForMonth(
  model: FixedExpense,
  month: string,
): FixedExpenseTerms | undefined {
  if (!model.revisions?.length) return model;
  return model.revisions
    .filter((r) => r.fromMonth <= month)
    .reduce<FixedExpenseRevision | undefined>(
      (last, r) => (!last || r.fromMonth >= last.fromMonth ? r : last),
      undefined,
    );
}

export function fixedExpenseEnabledForMonth(
  model: FixedExpense,
  month: string,
) {
  if (model.deletedAt || !monthSchema.safeParse(month).success) return false;
  const terms = fixedExpenseTermsForMonth(model, month);
  if (
    !terms ||
    month < terms.startMonth ||
    (terms.endMonth && month > terms.endMonth)
  )
    return false;
  if (!model.active && !model.pauses?.some((p) => !p.toMonth)) return false;
  return !model.pauses?.some(
    (p) => month >= p.fromMonth && (!p.toMonth || month < p.toMonth),
  );
}

function expenseMonth(expense: Expense, modelId: string) {
  const prefix = 'fixed-expense:' + modelId + ':';
  if (expense.id.startsWith(prefix)) {
    const month = expense.id.slice(prefix.length);
    if (monthSchema.safeParse(month).success) return month;
  }
  return expense.fixedExpenseId === modelId &&
    monthSchema.safeParse(expense.competence).success
    ? expense.competence
    : undefined;
}

function firstMonth(model: FixedExpense) {
  return [model.startMonth, ...(model.revisions || []).map((r) => r.startMonth)]
    .filter((m) => monthSchema.safeParse(m).success)
    .sort()[0];
}

/** Only creates accounts payable. A payment always requires the existing explicit payment command. */
export function materializeFixedExpenses(
  state: AppState,
  through = today().slice(0, 7),
) {
  monthSchema.parse(through);
  for (const model of state.fixedExpenses || []) {
    if (model.deletedAt) continue;
    const first = firstMonth(model);
    if (!first || first > through) continue;
    const count = monthNumber(through) - monthNumber(first) + 1;
    const firstOffset = Math.max(0, count - FIXED_EXPENSE_MONTH_LIMIT);
    for (let offset = firstOffset; offset < count; offset++) {
      const month = addMonths(first, offset);
      if (!fixedExpenseEnabledForMonth(model, month)) continue;
      const terms = fixedExpenseTermsForMonth(model, month)!;
      if (!termsSchema.safeParse(terms).success) continue;
      const id = 'fixed-expense:' + model.id + ':' + month;
      const existing = state.expenses.some(
        (e) => e.id === id || expenseMonth(e, model.id) === month,
      );
      if (existing || model.issuedMonths?.includes(month)) continue;
      state.expenses.push({
        id,
        fixedExpenseId: model.id,
        competence: month,
        title: terms.title,
        category: terms.category,
        amount: terms.amountCentavos,
        dueDate: fixedExpenseDueDate(month, terms.dueDay),
        projectId: '',
        cancelled: false,
      });
      model.issuedMonths = [...(model.issuedMonths || []), month];
    }
  }
  return state;
}

function hasPaymentHistory(state: AppState, expense: Expense) {
  // Net zero after a reversal/deletion still represents immutable financial history.
  return state.payments.some((p) => p.targetId === expense.id);
}

function reviseOpenExpenses(
  state: AppState,
  model: FixedExpense,
  fromMonth: string,
  cancelFutureOpen: boolean,
) {
  for (const expense of state.expenses) {
    const month = expenseMonth(expense, model.id);
    if (
      !month ||
      month < fromMonth ||
      expense.cancelled ||
      expense.deletedAt ||
      hasPaymentHistory(state, expense)
    )
      continue;
    if (!fixedExpenseEnabledForMonth(model, month)) {
      if (cancelFutureOpen) expense.cancelled = true;
      continue;
    }
    const terms = fixedExpenseTermsForMonth(model, month)!;
    Object.assign(expense, {
      title: terms.title,
      category: terms.category,
      amount: terms.amountCentavos,
      dueDate: fixedExpenseDueDate(month, terms.dueDay),
    });
  }
}

function getModel(state: AppState, id: string) {
  const model = (state.fixedExpenses || []).find(
    (m) => m.id === id && !m.deletedAt,
  );
  if (!model)
    throw new FixedExpenseCommandError(
      'Esta despesa fixa não foi encontrada.',
      404,
    );
  return model;
}

/** Mutates a cloned/normalized state; the domain dispatcher owns audit and integrity checks. */
export function applyFixedExpenseCommand(
  state: AppState,
  type: string,
  raw: unknown,
): { detail: string; entityId?: string } {
  if (type === 'fixedExpense.save') {
    const options = z
      .object({
        id: short.optional(),
        applyFromMonth: monthSchema.optional(),
        cancelFutureOpen: z.boolean().default(false),
      })
      .parse(raw);
    const input = termsSchema.parse(raw);
    const terms = { ...input, endMonth: input.endMonth || undefined };
    const fromMonth = options.applyFromMonth || today().slice(0, 7);
    let model: FixedExpense;
    if (options.id) {
      model = getModel(state, options.id);
      const revisions = model.revisions?.length
        ? model.revisions
        : [revisionOf(model, model.startMonth)];
      const next: FixedExpenseRevision = { ...terms, fromMonth };
      model.revisions = [
        ...revisions.filter((r) => r.fromMonth !== fromMonth),
        next,
      ].sort((a, b) => a.fromMonth.localeCompare(b.fromMonth));
      const { fromMonth: _latestMonth, ...latestTerms } = model.revisions[model.revisions.length - 1];
      Object.assign(model, latestTerms);
      reviseOpenExpenses(state, model, fromMonth, options.cancelFutureOpen);
    } else {
      model = {
        ...terms,
        id: crypto.randomUUID(),
        active: true,
        createdAt: new Date().toISOString(),
        revisions: [{ ...terms, fromMonth: terms.startMonth }],
        issuedMonths: [],
        pauses: [],
      };
      state.fixedExpenses ||= [];
      state.fixedExpenses.push(model);
    }
    materializeFixedExpenses(state);
    return {
      entityId: model.id,
      detail:
        `${model.title} · ${model.amountCentavos} centavos/mês · dia ${model.dueDay}` +
        (options.id
          ? ` · alterações desde ${fromMonth}; histórico de pagamentos preservado`
          : ` · início ${model.startMonth}`) +
        (options.cancelFutureOpen
          ? ' · contas abertas fora do período canceladas'
          : ' · contas já emitidas fora do período preservadas'),
    };
  }

  if (type === 'fixedExpense.pause') {
    const p = z
      .object({
        id: short,
        fromMonth: monthSchema.default(today().slice(0, 7)),
        cancelFutureOpen: z.boolean().default(false),
      })
      .parse(raw);
    const model = getModel(state, p.id);
    if (!model.active)
      throw new FixedExpenseCommandError('Esta despesa fixa já está pausada.');
    if (
      (model.pauses || []).some(
        (pause) => !pause.toMonth || pause.toMonth > p.fromMonth,
      )
    )
      throw new FixedExpenseCommandError(
        'A pausa deve começar após a última retomada.',
      );
    model.pauses = [...(model.pauses || []), { fromMonth: p.fromMonth }];
    model.active = false;
    if (p.cancelFutureOpen) {
      for (const expense of state.expenses) {
        const month = expenseMonth(expense, model.id);
        if (
          month &&
          month >= p.fromMonth &&
          !expense.cancelled &&
          !expense.deletedAt &&
          !hasPaymentHistory(state, expense)
        )
          expense.cancelled = true;
      }
    }
    return {
      entityId: model.id,
      detail:
        `${model.title} · pausada desde ${p.fromMonth} · ` +
        (p.cancelFutureOpen
          ? 'contas abertas sem pagamentos canceladas'
          : 'contas já emitidas preservadas') +
        '; histórico de pagamentos preservado',
    };
  }

  if (type === 'fixedExpense.resume') {
    const p = z
      .object({
        id: short,
        fromMonth: monthSchema.default(today().slice(0, 7)),
      })
      .parse(raw);
    const model = getModel(state, p.id);
    if (model.active)
      throw new FixedExpenseCommandError('Esta despesa fixa já está ativa.');
    const pause = model.pauses?.find((pause) => !pause.toMonth);
    if (pause && p.fromMonth < pause.fromMonth)
      throw new FixedExpenseCommandError(
        'A retomada não pode ser anterior à pausa.',
      );
    if (model.endMonth && p.fromMonth > model.endMonth)
      throw new FixedExpenseCommandError(
        'Edite o mês final antes de retomar após o encerramento.',
      );
    if (pause) pause.toMonth = p.fromMonth;
    else
      model.pauses = [
        ...(model.pauses || []),
        { fromMonth: model.startMonth, toMonth: p.fromMonth },
      ];
    model.active = true;
    materializeFixedExpenses(state);
    return {
      entityId: model.id,
      detail: `${model.title} · retomada desde ${p.fromMonth}; contas canceladas/excluídas e meses da pausa preservados`,
    };
  }

  throw new FixedExpenseCommandError(
    'Comando de despesa fixa não reconhecido.',
  );
}
