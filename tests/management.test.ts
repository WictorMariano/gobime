import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyCommand,
  assertIntegrity,
  equalInstallments,
} from '../lib/domain.ts';
import { emptyState, normalizeState } from '../lib/seed.ts';
import { cash, stats, today } from '../lib/helpers.ts';
import { internalColumn } from '../lib/internal.ts';
import { prospectingQueues } from '../lib/operations.ts';
import type { AppState } from '../lib/types.ts';
const act = (s: AppState, type: string, payload: Record<string, unknown>) =>
  applyCommand(s, { type, payload });
const sale = () =>
  act(emptyState(), 'sale.create', {
    customer: { name: 'Cliente' },
    title: 'Site',
    value: 100000,
    closedAt: today(),
    contract: 'Pendente',
    scope: 'Site institucional',
    paymentMethod: 'Pix',
    installments: equalInstallments(100000, 2, today()),
  });
void test('excluir lead remove fila e indicadores, restauração preserva a oportunidade', () => {
  let s = act(emptyState(), 'lead.save', { name: 'Lead', niche: 'Finanças' });
  const before = structuredClone(s.opportunities);
  s = act(s, 'lead.delete', { id: s.companies[0].id });
  assert.equal(prospectingQueues(s).open.length, 0);
  assert.equal(stats(s).opportunities, 0);
  assert.ok(s.companies[0].deletedAt);
  s = act(s, 'lead.restore', { id: s.companies[0].id });
  assert.deepEqual(s.opportunities, before);
  assert.equal(prospectingQueues(s).open.length, 1);
  const sold = sale();
  assert.throws(
    () => act(sold, 'lead.delete', { id: sold.companies[0].id }),
    /vendas ativas/,
  );
});
void test('editar venda atualiza parcelas e oportunidade, sem reduzir abaixo do recebido', () => {
  let s = sale();
  s = act(s, 'payment.add', {
    targetId: s.invoices[0].id,
    kind: 'income',
    amount: 40000,
    date: today(),
    method: 'Pix',
    account: 'Principal',
    note: '',
  });
  const originalPayments = structuredClone(s.payments);
  const payload = {
    id: s.sales[0].id,
    title: 'Site ampliado',
    scope: 'Novo escopo',
    value: 120000,
    closedAt: today(),
    paymentMethod: 'Boleto',
    invoices: s.invoices.map((i) => ({
      id: i.id,
      amount: 60000,
      dueDate: i.dueDate,
    })),
  };
  assert.throws(
    () =>
      act(s, 'sale.update', {
        ...payload,
        invoices: [
          { ...payload.invoices[0], amount: 30000 },
          { ...payload.invoices[1], amount: 90000 },
        ],
      }),
    /já recebido/,
  );
  assert.throws(
    () =>
      act(s, 'sale.update', {
        ...payload,
        invoices: [payload.invoices[0], payload.invoices[0]],
      }),
    /parcelas/,
  );
  s = act(s, 'sale.update', payload);
  assert.equal(s.sales[0].value, 120000);
  assert.equal(s.opportunities[0].title, 'Site ampliado');
  assert.deepEqual(s.payments, originalPayments);
  assertIntegrity(s);
});
void test('excluir venda registra devolução uma vez e restaura sem reativar recebíveis', () => {
  let s = sale();
  s = act(s, 'payment.add', {
    targetId: s.invoices[0].id,
    kind: 'income',
    amount: 40000,
    date: today(),
    method: 'Pix',
    account: 'Principal',
    note: '',
  });
  const payload = {
    id: s.sales[0].id,
    reason: 'Desistência',
    date: today(),
    refund: 10000,
    decision: 'devolver',
  };
  s = act(s, 'sale.delete', payload);
  assert.equal(cash(s), 30000);
  assert.ok(s.sales[0].deletedAt);
  assert.equal(s.projects[0].condition, 'Cancelado');
  assert.throws(() => act(s, 'sale.delete', payload), /lixeira/);
  s = act(s, 'sale.restore', { id: s.sales[0].id });
  assert.equal(s.sales[0].status, 'cancelled');
  assert.equal(stats(s).receivable, 0);
  assert.equal(cash(s), 30000);
});
void test('resolução de entrega exige todas as confirmações e é atômica', () => {
  const s = sale(),
    p = s.projects[0];
  const payload = {
    id: p.id,
    stage: 'Entregue',
    contractSigned: true,
    approvals: ['briefing', 'design', 'review', 'publish'],
    url: 'https://cliente.test',
    tasks: [],
  };
  assert.throws(
    () => act(s, 'project.resolve-move', payload),
    /tarefas obrigatórias/,
  );
  assert.equal(s.sales[0].contract, 'Pendente');
  assert.ok(s.tasks.every((t) => !t.done));
  const final = act(s, 'project.resolve-move', {
    ...payload,
    tasks: s.tasks.filter((t) => t.required).map((t) => t.id),
  });
  assert.equal(final.sales[0].contract, 'Assinado');
  assert.equal(final.projects[0].stage, 'Entregue');
  assert.equal(final.projects[0].deliveredAt, today());
  assert.equal(final.payments.length, 0);
  assertIntegrity(final);
});
void test('colunas internas preservam cards antigos ao renomear e transferir, com tags editáveis', () => {
  let s = act(emptyState(), 'personal.save', {
    title: 'Ideia antiga',
    description: 'Pesquisa',
    stage: 'Ideias',
    priority: 'Alta',
    dueDate: '',
    url: '',
  });
  const old = structuredClone(s) as Partial<AppState>;
  delete old.internalColumns;
  delete old.internalTags;
  s = normalizeState(old as AppState);
  const origin = internalColumn(s, s.personalProjects[0]).id;
  s = act(s, 'internal.column.save', {
    id: origin,
    name: 'Oportunidades internas',
    completed: false,
  });
  assert.equal(internalColumn(s, s.personalProjects[0]).id, origin);
  s = act(s, 'internal.tag.save', { name: 'Faturamento', color: 'green' });
  const tag = s.internalTags[0].id;
  s = act(s, 'internal.card.save', {
    ...s.personalProjects[0],
    columnId: origin,
    tags: [tag],
    color: 'blue',
  });
  s = act(s, 'internal.tag.save', {
    id: tag,
    name: 'Crescimento',
    color: 'purple',
  });
  assert.deepEqual(s.personalProjects[0].tags, [tag]);
  const done = s.internalColumns.find((c) => c.completed)!.id;
  s = act(s, 'internal.column.delete', { id: origin, destinationId: done });
  assert.equal(s.personalProjects[0].stage, 'Concluído');
  s = act(s, 'internal.card.delete', { id: s.personalProjects[0].id });
  s = act(s, 'internal.tag.delete', { id: tag });
  s = act(s, 'internal.card.restore', { id: s.personalProjects[0].id });
  assert.deepEqual(s.personalProjects[0].tags, []);
  assert.equal(internalColumn(s, s.personalProjects[0]).id, done);
  assert.equal(s.sales.length, 0);
  assertIntegrity(s);
});
