import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stats, today } from '../lib/helpers.ts';
import { directoryCompanies, metricDetails } from '../lib/metric-details.ts';
import { saleCollection } from '../lib/operations.ts';
import { seedState } from '../lib/seed.ts';
const month = today().slice(0, 7);

test('todos os clientes continuam em leads, inclusive sem uma oportunidade aberta', () => {
  const s = seedState();
  const leads = directoryCompanies(s);
  const clients = directoryCompanies(s, true);
  assert.ok(clients.length > 0 && leads.length > clients.length);
  assert.ok(clients.every(c => leads.some(lead => lead.id === c.id)));
  const won = s.companies[0];
  assert.ok(!s.opportunities.some(o => o.companyId === won.id && !['Ganho', 'Perdido'].includes(o.stage)));
  assert.ok(leads.some(c => c.id === won.id));
});

test('composição do MRR corresponde aos contratos ativos, sem confundir receita mensal com recebido', () => {
  const s = seedState();
  const contracts = s.sales.filter(x => x.status === 'active' && x.recurring);
  s.sales[0].deletedAt = 'removido';
  const data = metricDetails(s, { metric: 'mrr' });
  assert.equal(data.total, contracts.reduce((n, x) => n + x.recurringAmount, 0));
  assert.equal(data.rows.length, contracts.length);
  assert.match(data.description, /não representa dinheiro recebido/);
  assert.ok(data.rows.some(r => r.saleId === s.sales[0].id));
  const scoped = metricDetails(s, { metric: 'mrr', saleIds: [s.sales[0].id] });
  assert.equal(scoped.rows.length, 1);
  assert.equal(scoped.total, s.sales[0].recurringAmount);
});

test('cada composição financeira soma exatamente o indicador, inclusive estornos, cancelamentos e exclusões', () => {
  const s = seedState();
  s.payments[0].deletedAt = 'excluído';
  s.sales[0].cancelDate = month + '-01';
  s.sales[0].cancelAdjustment = 10000;
  const k = stats(s, month);
  for (const [metric, total] of Object.entries({ received: k.received, spent: k.spent, cash: k.cash, receivable: k.receivable, payable: k.payable, result: k.received - k.spent, sold: k.sold - k.adjustments })) {
    const data = metricDetails(s, { metric: metric as Parameters<typeof metricDetails>[1]['metric'], month });
    assert.equal(data.total, total, metric);
    assert.equal(data.rows.reduce((n, r) => n + r.amount, 0), total);
  }
});

test('valor contratado e recebimentos mantêm o filtro de vendas, inclusive filtro vazio', () => {
  const s = seedState();
  const selected = s.sales.slice(0, 2);
  const saleIds = selected.map(x => x.id);
  assert.equal(metricDetails(s, { metric: 'contracted', saleIds }).total, selected.reduce((n, x) => n + x.value, 0));
  assert.equal(metricDetails(s, { metric: 'sale-received', saleIds }).total, selected.reduce((n, x) => n + saleCollection(s, x).received, 0));
  assert.equal(metricDetails(s, { metric: 'contracted', saleIds: [] }).total, 0);
  assert.equal(metricDetails(s, { metric: 'contracted-net', companyId: s.companies[0].id }).total, s.sales.filter(x => x.companyId === s.companies[0].id).reduce((n, x) => n + x.value - (x.cancelAdjustment || 0), 0));
});

test('dashboard abre exatamente o mês escolhido, sem incluir entradas de outro mês', () => {
  const s = seedState();
  const historical = s.sales.find(x => !x.closedAt.startsWith(month))!.closedAt.slice(0, 7);
  const data = metricDetails(s, { metric: 'received', month: historical });
  assert.equal(data.total, stats(s, historical).received);
  assert.ok(data.rows.every(row => row.date?.startsWith(historical)));
});
