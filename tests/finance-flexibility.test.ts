import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCommand, assertIntegrity } from '../lib/domain.ts';
import { balance, cash, monthDate, netPayments, stats, today } from '../lib/helpers.ts';
import { materializeRecurringInvoices, salesDateRange } from '../lib/finance-ledger.ts';
import { emptyState, normalizeState, seedState } from '../lib/seed.ts';
import type { AppState } from '../lib/types.ts';
const act = (s: AppState, type: string, payload: Record<string, unknown>) => applyCommand(s, { type, payload });
const base = today().slice(0, 7) + '-01';
const sale = (overrides: Record<string, unknown> = {}) => act(emptyState(), 'sale.create', {
  customer: { name: 'Caminho Soberano' }, title: 'Atendimento mensal',
  value: 50000, closedAt: base, scope: 'Contrato mensal', contract: 'Assinado',
  installments: [{ amount: 50000, dueDate: base }],
  recurring: true, recurringAmount: 50000, recurringStart: base, initialCoversRecurring: true,
  ...overrides,
});

test('Este mês usa o dia 1 até hoje, incluindo outubro e a virada do ano', () => {
  assert.deepEqual(salesDateRange('Este mês', '', '', '2026-10-07'), { from: '2026-10-01', to: '2026-10-07' });
  assert.deepEqual(salesDateRange('Este mês', '', '', '2027-01-02'), { from: '2027-01-01', to: '2027-01-02' });
  assert.deepEqual(salesDateRange('Personalizado', '2026-07-01', '2026-07-31'), { from: '2026-07-01', to: '2026-07-31' });
});

test('primeiro pagamento é a mensalidade: competência única, recebimento explícito e mês seguinte aberto', () => {
  let s = sale({ firstReceived: true, receivedAt: base });
  assert.equal(s.invoices.length, 1);
  assert.equal(s.invoices[0].recurringMonth, base.slice(0, 7));
  assert.equal(stats(s).received, 50000);
  assert.equal(stats(s).receivable, 0);
  materializeRecurringInvoices(s, monthDate(base, 1).slice(0, 7));
  assert.equal(s.invoices.length, 2);
  const next = s.invoices.find(i => i.kind === 'recurrence')!;
  assert.equal(balance(s, next), 50000);
  assert.equal(cash(s), 50000);
  const before = structuredClone(s.invoices);
  materializeRecurringInvoices(s, monthDate(base, 1).slice(0, 7));
  assert.deepEqual(s.invoices, before);
  assertIntegrity(s);
});

test('dados antigos reaproveitam a primeira mensalidade sem duplicar e normalização não altera a origem', () => {
  const original = sale();
  original.sales[0].initialCoversRecurring = undefined;
  original.invoices[0].recurringMonth = undefined;
  const clone = structuredClone(original);
  const loaded = normalizeState(original);
  assert.equal(loaded.invoices.length, 1);
  assert.equal(loaded.sales[0].initialCoversRecurring, true);
  assert.deepEqual(original, clone);
});

test('recorrência com serviço inicial separado gera mensalidades sem mexer no total contratado ou no caixa', () => {
  const s = sale({ value: 100000, installments: [{ amount: 100000, dueDate: base }], initialCoversRecurring: false });
  assert.equal(s.invoices.length, 2);
  assert.equal(s.sales[0].value, 100000);
  assert.equal(stats(s).receivable, 150000);
  assert.equal(cash(s), 0);
  assertIntegrity(s);
});

test('editar recebimento troca data e valor, recalcula saldo e excluir reabre cobrança preservando auditoria', () => {
  let s = sale({ firstReceived: true, receivedAt: base });
  const p = s.payments[0], invoiceId = s.invoices[0].id;
  s = act(s, 'payment.update', { id: p.id, amount: 30000, date: today(), method: 'Transferência', account: 'Principal', note: 'Correção' });
  assert.equal(stats(s).received, 30000);
  assert.equal(balance(s, s.invoices[0]), 20000);
  assert.equal(s.payments[0].date, today());
  assert.throws(() => act(s, 'payment.update', { id: p.id, amount: 50001, date: today(), method: 'Pix', account: 'Principal' }), /saldo/);
  s = act(s, 'financial.delete', { id: p.id, entity: 'payment', reason: 'Lançamento duplicado' });
  assert.equal(cash(s), 0);
  assert.equal(netPayments(s, invoiceId), 0);
  assert.equal(balance(s, s.invoices[0]), 50000);
  assert.ok(s.payments[0].deletedAt);
  assert.match(s.audit[0].detail, /duplicado/);
  assertIntegrity(s);
});

test('excluir movimento estornado remove o par e impede alteração isolada do estorno', () => {
  let s = sale({ firstReceived: true, receivedAt: base });
  const id = s.payments[0].id;
  s = act(s, 'payment.reverse', { id, date: today(), reason: 'Erro' });
  assert.equal(cash(s), 0);
  assert.throws(() => act(s, 'financial.delete', { id: s.payments[1].id, entity: 'payment', reason: 'Erro' }), /original/);
  s = act(s, 'financial.delete', { id, entity: 'payment', reason: 'Limpeza' });
  assert.equal(s.payments.filter(p => !p.deletedAt).length, 0);
  assert.equal(cash(s), 0);
  assertIntegrity(s);
});

test('limpar venda preserva financeiro, recorrência e projeto; cancelar encerra títulos e pode devolver', () => {
  const original = sale({ firstReceived: true, receivedAt: base });
  let s = act(original, 'sale.delete', { id: original.sales[0].id, reason: 'Limpar lista', financialImpact: 'preserve' });
  assert.equal(s.sales[0].status, 'active');
  assert.equal(s.sales[0].recurring, true);
  assert.deepEqual(s.projects, original.projects);
  assert.deepEqual(s.payments, original.payments);
  assert.deepEqual(s.invoices, original.invoices);
  s = act(s, 'sale.restore', { id: s.sales[0].id });
  assert.equal(s.sales[0].deletedAt, undefined);
  assert.equal(s.sales[0].status, 'active');
  s = act(s, 'sale.delete', { id: s.sales[0].id, reason: 'Cancelar contrato', financialImpact: 'cancel', date: today(), decision: 'devolver', refund: 10000 });
  assert.equal(s.sales[0].status, 'cancelled');
  assert.equal(s.projects[0].condition, 'Cancelado');
  assert.equal(cash(s), 40000);
  assert.equal(stats(s).receivable, 0);
  assertIntegrity(s);
});

test('editar recorrência atualiza mensalidades não pagas e mantém valores e datas recebidos', () => {
  let s = sale({ recurringStart: monthDate(base, -1), closedAt: monthDate(base, -1), installments: [{ amount: 50000, dueDate: monthDate(base, -1) }], firstReceived: true, receivedAt: monthDate(base, -1) });
  const received = structuredClone(s.invoices[0]);
  const payments = structuredClone(s.payments);
  s = act(s, 'sale.recurrence', { id: s.sales[0].id, recurring: true, recurringAmount: 60000, recurringStart: monthDate(base, -1), initialCoversRecurring: true, recurringApplyFrom: base });
  assert.deepEqual(s.invoices[0], received);
  assert.deepEqual(s.payments, payments);
  assert.equal(s.invoices.find(i => i.kind === 'recurrence')?.amount, 60000);
  assert.equal(s.sales[0].value, 50000);
  assertIntegrity(s);
});

test('editar projeto permite nome e serviço, sem alterar dinheiro ou recorrência', () => {
  let s = sale();
  const payments = structuredClone(s.payments);
  s = act(s, 'project.save', { ...s.projects[0], title: 'Caminho — operação', service: 'CRM de atendimento', reason: '' });
  assert.equal(s.projects[0].title, 'Caminho — operação');
  assert.equal(s.projects[0].service, 'CRM de atendimento');
  assert.deepEqual(s.payments, payments);
  assertIntegrity(s);
});

test('desligar exemplos remove mensalidades antigas vinculadas, sem deixar títulos ou pagamentos órfãos', () => {
  let s = seedState();
  s.sales[0].recurringStart = monthDate(base, -2);
  materializeRecurringInvoices(s);
  const old = s.invoices.find(i => i.saleId === s.sales[0].id && i.recurringMonth === monthDate(base, -2).slice(0, 7))!;
  s = act(s, 'payment.add', { targetId: old.id, kind: 'income', amount: old.amount, date: base, method: 'Pix', account: 'Principal' });
  s = act(s, 'demo.toggle', { enabled: false });
  assert.equal(s.sales.length, 0);
  assert.equal(s.invoices.length, 0);
  assert.equal(s.payments.length, 0);
  assertIntegrity(s);
});
