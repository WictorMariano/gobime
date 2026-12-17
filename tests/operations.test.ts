import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prospectingQueues, saleCollection } from '../lib/operations.ts';
import { seedState } from '../lib/seed.ts';
import { progress } from '../lib/helpers.ts';

void test('entregas sem checklist mostram conclusão e cancelamentos mostram zero', () => {
  const s = seedState();
  s.tasks = [];
  const project = { ...s.projects[0], stage: 'Entregue' as const };
  assert.equal(progress(s, project), 100);
  assert.equal(progress(s, { ...project, condition: 'Cancelado' }), 0);
});

void test('prospecção distribui contatos sem duplicar e recupera cadências antigas', () => {
  const s = seedState();
  const base = s.opportunities[0];
  s.companies.find((c) => c.id === base.companyId)!.archived = false;
  s.companies.find((c) => c.id === base.companyId)!.optOut = false;
  s.opportunities = [
    {
      ...base,
      id: 'novo',
      stage: 'Novo',
      origin: 'prospecting',
      attempts: 0,
      cadenceStep: 0,
      conversationStatus: '',
    },
    {
      ...base,
      id: 'abordado',
      stage: 'Em contato',
      origin: 'prospecting',
      attempts: 1,
      cadenceStep: 0,
      conversationStatus: '',
    },
    {
      ...base,
      id: 'legado',
      stage: 'Em contato',
      origin: 'prospecting',
      attempts: 0,
      cadenceStep: 4,
      conversationStatus: '',
    },
  ];
  const queues = prospectingQueues(s);
  assert.deepEqual(
    queues.initial.map((o) => o.id),
    ['novo'],
  );
  assert.deepEqual(
    queues.called.map((o) => o.id),
    ['abordado', 'legado'],
  );
});

void test('fila diária ignora venda direta, cadastro arquivado, opt-out e referência ausente', () => {
  const s = seedState();
  const base = {
    ...s.opportunities[0],
    stage: 'Novo' as const,
    nextDate: '2026-01-01',
    origin: 'prospecting' as const,
  };
  const company = s.companies.find((c) => c.id === base.companyId)!;
  s.companies = [
    { ...company, id: 'ok', archived: false, optOut: false },
    { ...company, id: 'arquivado', archived: true },
    { ...company, id: 'pausado', archived: false, optOut: true },
  ];
  s.opportunities = ['ok', 'arquivado', 'pausado', 'ausente'].map((id) => ({
    ...base,
    id,
    companyId: id,
  }));
  s.opportunities.push({
    ...base,
    id: 'direto',
    companyId: 'ok',
    origin: 'direct',
  });
  assert.deepEqual(
    prospectingQueues(s, '2026-09-14').due.map((o) => o.id),
    ['ok'],
  );
});

void test('recebido líquido considera devoluções e reversões, sem percentual infinito', () => {
  const s = seedState();
  const sale = { ...s.sales[0], value: 10000, cancelAdjustment: 4000 };
  const invoice = { ...s.invoices[0], id: 'parcela', saleId: sale.id };
  s.invoices = [invoice];
  const payment = s.payments[0];
  s.payments = [
    {
      ...payment,
      id: 'entrada',
      targetId: invoice.id,
      kind: 'income',
      amount: 10000,
      reversalOf: '',
    },
    {
      ...payment,
      id: 'devolucao',
      targetId: sale.id,
      kind: 'refund',
      amount: 5000,
      reversalOf: '',
    },
    {
      ...payment,
      id: 'correcao',
      targetId: sale.id,
      kind: 'refund',
      amount: 1000,
      reversalOf: 'devolucao',
    },
  ];
  assert.deepEqual(saleCollection(s, sale), {
    received: 6000,
    contracted: 6000,
    percent: 100,
  });
  assert.equal(
    saleCollection(s, { ...sale, cancelAdjustment: 10000 }).percent,
    0,
  );
});
