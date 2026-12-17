import assert from 'node:assert/strict';
import { test } from 'node:test';
import { balance, cash, netPayments, today } from '../lib/helpers.ts';
import {
  applyFixedExpenseCommand,
  FIXED_EXPENSE_MONTH_LIMIT,
  FixedExpenseCommandError,
  fixedExpenseDueDate,
  fixedExpenseEnabledForMonth,
  materializeFixedExpenses,
} from '../lib/recurring-expenses.ts';
import type { FixedExpense } from '../lib/recurring-expenses.ts';
import { emptyState, normalizeState } from '../lib/seed.ts';
import type { AppState, Expense, Payment } from '../lib/types.ts';

function fixture(overrides: Partial<FixedExpense> = {}) {
  const state = emptyState();
  state.fixedExpenses = [
    {
      id: 'tools',
      title: 'Ferramentas',
      category: 'Assinaturas',
      amountCentavos: 10000,
      dueDay: 31,
      startMonth: '2032-01',
      active: true,
      notes: '',
      createdAt: '2032-01-01T12:00:00Z',
      ...overrides,
    },
  ];
  return state;
}

function expenseAt(state: AppState, month: string) {
  const expense = state.expenses.find(
    (e) => e.id === 'fixed-expense:tools:' + month,
  );
  assert.ok(expense, 'Competência esperada: ' + month);
  return expense;
}

function payment(
  state: AppState,
  expense: Expense,
  overrides: Partial<Payment> = {},
) {
  const result: Payment = {
    id: 'payment:' + expense.id,
    targetId: expense.id,
    kind: 'expense',
    amount: expense.amount,
    date: expense.dueDate,
    method: 'Pix',
    account: 'Principal',
    note: '',
    reversalOf: '',
    createdAt: expense.dueDate + 'T12:00:00Z',
    ...overrides,
  };
  state.payments.push(result);
  return result;
}

function edit(state: AppState, overrides: Record<string, unknown> = {}) {
  const model = state.fixedExpenses[0];
  return applyFixedExpenseCommand(state, 'fixedExpense.save', {
    id: model.id,
    title: model.title,
    category: model.category,
    amountCentavos: model.amountCentavos,
    dueDay: model.dueDay,
    startMonth: model.startMonth,
    endMonth: model.endMonth || '',
    notes: model.notes,
    applyFromMonth: '2032-01',
    ...overrides,
  });
}

void test('dia 31 cai no último dia de fevereiro, inclusive em ano bissexto, sem deriva no mês seguinte', () => {
  assert.equal(fixedExpenseDueDate('2027-02', 31), '2027-02-28');
  assert.equal(fixedExpenseDueDate('2028-02', 31), '2028-02-29');
  assert.equal(fixedExpenseDueDate('2028-03', 31), '2028-03-31');
  assert.equal(fixedExpenseDueDate('2028-04', 31), '2028-04-30');
  assert.equal(fixedExpenseDueDate('2028-02', 10), '2028-02-10');
  const state = fixture({ startMonth: '2028-01' });
  materializeFixedExpenses(state, '2028-03');
  assert.deepEqual(
    state.expenses.map((e) => e.dueDate),
    ['2028-01-31', '2028-02-29', '2028-03-31'],
  );
});

void test('materialização é idempotente, usa IDs determinísticos e não registra pagamentos ou caixa', () => {
  const state = fixture();
  const same = materializeFixedExpenses(state, '2032-03');
  assert.equal(same, state);
  assert.deepEqual(
    state.expenses.map((e) => e.id),
    [
      'fixed-expense:tools:2032-01',
      'fixed-expense:tools:2032-02',
      'fixed-expense:tools:2032-03',
    ],
  );
  assert.deepEqual(
    state.expenses.map((e) => e.fixedExpenseId),
    ['tools', 'tools', 'tools'],
  );
  assert.deepEqual(
    state.expenses.map((e) => e.competence),
    ['2032-01', '2032-02', '2032-03'],
  );
  assert.equal(balance(state, state.expenses[0]), 10000);
  assert.equal(cash(state), 0);
  assert.deepEqual(state.payments, []);
  const before = structuredClone(state);
  materializeFixedExpenses(state, '2032-03');
  assert.deepEqual(state, before);
});

void test('início e fim são inclusivos e períodos fora do intervalo não geram contas', () => {
  const state = fixture({ startMonth: '2032-03', endMonth: '2032-05' });
  materializeFixedExpenses(state, '2032-02');
  assert.equal(state.expenses.length, 0);
  materializeFixedExpenses(state, '2032-08');
  assert.deepEqual(
    state.expenses.map((e) => e.competence),
    ['2032-03', '2032-04', '2032-05'],
  );
  assert.equal(
    fixedExpenseEnabledForMonth(state.fixedExpenses[0], '2032-02'),
    false,
  );
  assert.equal(
    fixedExpenseEnabledForMonth(state.fixedExpenses[0], '2032-03'),
    true,
  );
  assert.equal(
    fixedExpenseEnabledForMonth(state.fixedExpenses[0], '2032-05'),
    true,
  );
  assert.equal(
    fixedExpenseEnabledForMonth(state.fixedExpenses[0], '2032-06'),
    false,
  );
});

void test('janela de 120 meses alcança through depois de dez anos e preserva contas antigas emitidas', () => {
  const state = fixture({ startMonth: '2000-01' });
  materializeFixedExpenses(state, '2000-01');
  const original = structuredClone(expenseAt(state, '2000-01'));
  materializeFixedExpenses(state, '2010-01');
  assert.equal(state.expenses.length, FIXED_EXPENSE_MONTH_LIMIT + 1);
  assert.equal(expenseAt(state, '2010-01').dueDate, '2010-01-31');
  assert.deepEqual(expenseAt(state, '2000-01'), original);
  assert.equal(state.expenses[1].competence, '2000-02');
  const fresh = fixture({ startMonth: '2000-01' });
  materializeFixedExpenses(fresh, '2050-12');
  assert.equal(fresh.expenses.length, 120);
  assert.equal(fresh.expenses[0].competence, '2041-01');
  assert.equal(fresh.expenses.at(-1)!.competence, '2050-12');
  const copy = structuredClone(fresh);
  materializeFixedExpenses(fresh, '2050-12');
  assert.deepEqual(fresh, copy);
});

void test('mês padrão é o mês atual e cadastrar uma previsão não gera baixa automática', () => {
  const state = emptyState();
  const month = today().slice(0, 7);
  const result = applyFixedExpenseCommand(state, 'fixedExpense.save', {
    title: 'Hospedagem',
    category: 'Infraestrutura',
    amountCentavos: 9900,
    dueDay: 31,
    startMonth: month,
    notes: 'Mensal',
  });
  assert.ok(result.entityId);
  assert.match(result.detail, /Hospedagem/);
  assert.equal(state.fixedExpenses[0].active, true);
  assert.equal(state.expenses.length, 1);
  assert.equal(state.expenses[0].competence, month);
  assert.equal(state.payments.length, 0);
  assert.equal(cash(state), 0);
});

void test('edição preserva contas pagas, parcialmente pagas, estornadas e pagamentos excluídos', () => {
  const state = fixture();
  materializeFixedExpenses(state, '2032-06');
  payment(state, expenseAt(state, '2032-01'));
  payment(state, expenseAt(state, '2032-02'), { amount: 1000 });
  const reversed = payment(state, expenseAt(state, '2032-03'));
  payment(state, expenseAt(state, '2032-03'), {
    id: 'reversal',
    reversalOf: reversed.id,
  });
  payment(state, expenseAt(state, '2032-04'), {
    deletedAt: '2032-04-30T12:00:00Z',
  });
  const frozen = structuredClone(state.expenses.slice(0, 4));
  const history = structuredClone(state.payments);
  const oldCash = cash(state);
  edit(state, {
    title: 'Novo plano',
    category: 'Operação',
    amountCentavos: 20000,
    dueDay: 15,
  });
  assert.deepEqual(state.expenses.slice(0, 4), frozen);
  assert.deepEqual(state.payments, history);
  assert.equal(cash(state), oldCash);
  assert.equal(netPayments(state, expenseAt(state, '2032-03').id), 0);
  for (const month of ['2032-05', '2032-06']) {
    const expense = expenseAt(state, month);
    assert.equal(expense.amount, 20000);
    assert.equal(expense.title, 'Novo plano');
    assert.equal(expense.category, 'Operação');
    assert.equal(expense.dueDate, month + '-15');
  }
});

void test('edição só altera a competência escolhida em diante e mantém condições antigas para meses ainda não emitidos', () => {
  const state = fixture();
  materializeFixedExpenses(state, '2032-01');
  edit(state, { amountCentavos: 23000, dueDay: 10, applyFromMonth: '2032-04' });
  materializeFixedExpenses(state, '2032-06');
  assert.deepEqual(
    state.expenses.map((e) => e.amount),
    [10000, 10000, 10000, 23000, 23000, 23000],
  );
  assert.equal(expenseAt(state, '2032-03').dueDate, '2032-03-31');
  assert.equal(expenseAt(state, '2032-04').dueDate, '2032-04-10');
});

void test('encurtar período preserva emitidas por padrão; cancelamento opcional afeta somente abertas sem histórico', () => {
  const state = fixture();
  materializeFixedExpenses(state, '2032-06');
  const keep = structuredClone(state);
  edit(keep, { endMonth: '2032-04', applyFromMonth: '2032-03' });
  assert.equal(expenseAt(keep, '2032-05').cancelled, false);
  payment(state, expenseAt(state, '2032-06'), { amount: 1000 });
  const paid = structuredClone(expenseAt(state, '2032-06'));
  edit(state, {
    endMonth: '2032-04',
    applyFromMonth: '2032-03',
    cancelFutureOpen: true,
  });
  assert.equal(expenseAt(state, '2032-05').cancelled, true);
  assert.deepEqual(expenseAt(state, '2032-06'), paid);
  const cancelled = structuredClone(expenseAt(state, '2032-05'));
  edit(state, {
    endMonth: '',
    applyFromMonth: '2032-03',
    amountCentavos: 50000,
  });
  materializeFixedExpenses(state, '2032-07');
  assert.deepEqual(expenseAt(state, '2032-05'), cancelled);
  assert.equal(expenseAt(state, '2032-07').amount, 50000);
});

void test('pausar preservando emitidas mantém contas abertas e retomada não recria os meses da pausa', () => {
  const state = fixture();
  materializeFixedExpenses(state, '2032-06');
  const issued = structuredClone(state.expenses);
  applyFixedExpenseCommand(state, 'fixedExpense.pause', {
    id: 'tools',
    fromMonth: '2032-03',
    cancelFutureOpen: false,
  });
  materializeFixedExpenses(state, '2032-08');
  assert.deepEqual(state.expenses, issued);
  assert.equal(state.fixedExpenses[0].active, false);
  assert.equal(
    fixedExpenseEnabledForMonth(state.fixedExpenses[0], '2032-03'),
    false,
  );
  applyFixedExpenseCommand(state, 'fixedExpense.resume', {
    id: 'tools',
    fromMonth: '2032-09',
  });
  materializeFixedExpenses(state, '2032-10');
  assert.equal(state.fixedExpenses[0].active, true);
  assert.ok(
    !state.expenses.some((e) => ['2032-07', '2032-08'].includes(e.competence!)),
  );
  assert.equal(expenseAt(state, '2032-09').cancelled, false);
  assert.equal(expenseAt(state, '2032-10').cancelled, false);
});

void test('pausa com cancelamento preserva pagamentos e retomada nunca reativa contas canceladas', () => {
  const state = fixture();
  materializeFixedExpenses(state, '2032-06');
  payment(state, expenseAt(state, '2032-04'), { amount: 2000 });
  const paid = structuredClone(expenseAt(state, '2032-04'));
  const history = structuredClone(state.payments);
  applyFixedExpenseCommand(state, 'fixedExpense.pause', {
    id: 'tools',
    fromMonth: '2032-03',
    cancelFutureOpen: true,
  });
  assert.equal(expenseAt(state, '2032-02').cancelled, false);
  assert.equal(expenseAt(state, '2032-03').cancelled, true);
  assert.deepEqual(expenseAt(state, '2032-04'), paid);
  assert.equal(expenseAt(state, '2032-06').cancelled, true);
  applyFixedExpenseCommand(state, 'fixedExpense.resume', {
    id: 'tools',
    fromMonth: '2032-06',
  });
  materializeFixedExpenses(state, '2032-07');
  assert.equal(expenseAt(state, '2032-06').cancelled, true);
  assert.equal(expenseAt(state, '2032-07').cancelled, false);
  assert.deepEqual(state.payments, history);
});

void test('vários ciclos de pausa e retomada mantêm intervalos fechados e pausa futura respeita meses anteriores', () => {
  const state = fixture();
  applyFixedExpenseCommand(state, 'fixedExpense.pause', {
    id: 'tools',
    fromMonth: '2032-03',
  });
  materializeFixedExpenses(state, '2032-04');
  assert.deepEqual(
    state.expenses.map((e) => e.competence),
    ['2032-01', '2032-02'],
  );
  applyFixedExpenseCommand(state, 'fixedExpense.resume', {
    id: 'tools',
    fromMonth: '2032-05',
  });
  applyFixedExpenseCommand(state, 'fixedExpense.pause', {
    id: 'tools',
    fromMonth: '2032-07',
  });
  applyFixedExpenseCommand(state, 'fixedExpense.resume', {
    id: 'tools',
    fromMonth: '2032-09',
  });
  materializeFixedExpenses(state, '2032-10');
  assert.deepEqual(
    state.expenses.map((e) => e.competence),
    ['2032-01', '2032-02', '2032-05', '2032-06', '2032-09', '2032-10'],
  );
  assert.equal(state.payments.length, 0);
});

void test('contas excluídas, canceladas ou sem metadados não são duplicadas e tombstones protegem remoção física', () => {
  const state = fixture();
  materializeFixedExpenses(state, '2032-03');
  expenseAt(state, '2032-01').deletedAt = '2032-04-01T12:00:00Z';
  expenseAt(state, '2032-02').cancelled = true;
  for (const expense of state.expenses) {
    delete expense.fixedExpenseId;
    delete expense.competence;
  }
  const removed = expenseAt(state, '2032-03').id;
  state.expenses = state.expenses.filter((e) => e.id !== removed);
  const before = structuredClone(state.expenses);
  materializeFixedExpenses(state, '2032-03');
  assert.deepEqual(state.expenses, before);
  assert.equal(state.expenses.length, 2);
});

void test('modelo removido ou excluído não renasce por materialização, edição ou normalização de backup antigo', () => {
  const state = fixture();
  materializeFixedExpenses(state, '2032-02');
  const model = state.fixedExpenses[0];
  const issued = structuredClone(state.expenses);
  state.fixedExpenses = [];
  materializeFixedExpenses(state, '2032-06');
  assert.deepEqual(state.expenses, issued);
  assert.throws(
    () =>
      applyFixedExpenseCommand(state, 'fixedExpense.save', {
        ...model,
        applyFromMonth: '2032-01',
      }),
    FixedExpenseCommandError,
  );
  const legacy = structuredClone(state) as Partial<AppState>;
  delete legacy.fixedExpenses;
  const normalized = normalizeState(legacy as AppState);
  assert.deepEqual(normalized.fixedExpenses, []);
  assert.deepEqual(normalized.expenses, issued);
  assert.equal('fixedExpenses' in legacy, false);
  state.fixedExpenses = [{ ...model, deletedAt: '2032-03-01T12:00:00Z' }];
  materializeFixedExpenses(state, '2032-06');
  assert.deepEqual(state.expenses, issued);
});

void test('modelos desativados sem histórico de pausa e dados inválidos não geram despesas', () => {
  const state = fixture({ active: false });
  materializeFixedExpenses(state, '2032-03');
  assert.equal(state.expenses.length, 0);
  const invalid = fixture({ dueDay: 32 });
  materializeFixedExpenses(invalid, '2032-03');
  assert.equal(invalid.expenses.length, 0);
  assert.throws(() => materializeFixedExpenses(fixture(), '2032-13'));
  assert.throws(() => fixedExpenseDueDate('2032-02', 0));
  assert.throws(() => edit(fixture(), { amountCentavos: 0 }));
  assert.throws(() =>
    edit(fixture(), { startMonth: '2032-03', endMonth: '2032-02' }),
  );
});

void test('comandos rejeitam referências inexistentes e retomada anterior à pausa sem modificar o estado', () => {
  const state = fixture();
  assert.throws(
    () =>
      applyFixedExpenseCommand(state, 'fixedExpense.pause', {
        id: 'missing',
        fromMonth: '2032-03',
      }),
    (error) =>
      error instanceof FixedExpenseCommandError && error.status === 404,
  );
  applyFixedExpenseCommand(state, 'fixedExpense.pause', {
    id: 'tools',
    fromMonth: '2032-03',
  });
  const before = structuredClone(state);
  assert.throws(
    () =>
      applyFixedExpenseCommand(state, 'fixedExpense.resume', {
        id: 'tools',
        fromMonth: '2032-02',
      }),
    /anterior/,
  );
  assert.deepEqual(state, before);
  assert.throws(
    () =>
      applyFixedExpenseCommand(state, 'fixedExpense.pause', { id: 'tools' }),
    /já está pausada/,
  );
  assert.throws(
    () => applyFixedExpenseCommand(state, 'fixedExpense.unknown', {}),
    /não reconhecido/,
  );
});

void test('normalização clona modelos, despesas e metadados antes de materializar contas', () => {
  const input = fixture({
    startMonth: today().slice(0, 7),
    issuedMonths: [],
    pauses: [],
  });
  const original = structuredClone(input);
  const normalized = normalizeState(input);
  assert.equal(normalized.expenses.length, 1);
  assert.deepEqual(input, original);
  normalized.fixedExpenses[0].issuedMonths!.push('2099-01');
  assert.deepEqual(input, original);
});
