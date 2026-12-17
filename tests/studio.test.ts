import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyCommand,
  assertIntegrity,
  equalInstallments,
} from '../lib/domain.ts';
import { today } from '../lib/helpers.ts';
import { emptyState, normalizeState, seedState } from '../lib/seed.ts';
import { calculateEstimate, portfolioEntries } from '../lib/studio.ts';
import type { AppState, EstimateInput } from '../lib/types.ts';
const act = (s: AppState, type: string, payload: Record<string, unknown>) =>
  applyCommand(s, { type, payload });
const estimate: EstimateInput = {
  title: 'Site',
  hourlyRate: 10000,
  items: [{ label: 'Execução', hours: 10 }],
  expenses: 20000,
  contingencyPercent: 10,
  taxPercent: 10,
  marginPercent: 20,
  installments: 5,
  recurringAmount: 19900,
  notes: '',
};
void test('projetos pessoais concluem, reabrem e persistem sem criar vendas ou prospecção', () => {
  let s = act(emptyState(), 'personal.save', {
    title: 'Meu aplicativo',
    stage: 'Ideias',
    priority: 'Alta',
  });
  const key = s.personalProjects[0].id;
  assert.equal(s.personalProjects[0].completedAt, '');
  s = act(s, 'personal.move', { id: key, stage: 'Concluído' });
  assert.equal(s.personalProjects[0].completedAt, today());
  assert.equal(portfolioEntries(s).length, 1);
  assert.equal(
    normalizeState(JSON.parse(JSON.stringify(s))).personalProjects[0].stage,
    'Concluído',
  );
  s = act(s, 'personal.move', { id: key, stage: 'Em andamento' });
  assert.equal(s.personalProjects[0].completedAt, '');
  assert.equal(portfolioEntries(s).length, 0);
  assert.deepEqual(
    [
      s.sales.length,
      s.opportunities.length,
      s.projects.length,
      s.invoices.length,
    ],
    [0, 0, 0, 0],
  );
  assertIntegrity(s);
});
void test('calculadora cobre custos, reserva, taxas e margem e distribui centavos corretamente', () => {
  const calc = calculateEstimate(estimate);
  assert.equal(calc.hours, 10);
  assert.equal(calc.labor, 100000);
  assert.equal(calc.contingency, 12000);
  assert.equal(calc.price, 188572);
  assert.equal(
    calc.price,
    calc.costs + calc.contingency + calc.taxes + calc.margin,
  );
  assert.equal(
    equalInstallments(calc.price, 5, today()).reduce((n, p) => n + p.amount, 0),
    calc.price,
  );
  assert.equal(
    calculateEstimate({ ...estimate, recurringAmount: 0 }).price,
    calc.price,
  );
  assert.throws(() =>
    calculateEstimate({ ...estimate, taxPercent: 60, marginPercent: 40 }),
  );
  assert.throws(() =>
    calculateEstimate({
      ...estimate,
      items: [{ label: 'Sem horas', hours: 0 }],
    }),
  );
  assert.throws(() =>
    calculateEstimate({
      ...estimate,
      hourlyRate: 1,
      items: [{ label: 'Minúsculo', hours: 0.001 }],
      expenses: 0,
    }),
  );
});
void test('orçamento salvo é editável e não movimenta contas ou cria leads', () => {
  let s = act(emptyState(), 'estimate.save', { ...estimate });
  const key = s.estimates[0].id;
  s = act(s, 'estimate.save', {
    ...estimate,
    id: key,
    title: 'Site revisado',
    hourlyRate: 15000,
  });
  assert.equal(s.estimates.length, 1);
  assert.equal(s.estimates[0].title, 'Site revisado');
  assert.equal(s.estimates[0].hourlyRate, 15000);
  assert.deepEqual(
    [s.sales.length, s.invoices.length, s.opportunities.length],
    [0, 0, 0],
  );
});
void test('portfólio reúne entregas ativas e salva valor e horas sem alterar o financeiro', () => {
  let s = seedState();
  const delivered = s.projects.find((p) => p.stage === 'Entregue')!;
  assert.ok(delivered);
  const entry = portfolioEntries(s).find((p) => p.sourceId === delivered.id)!;
  assert.ok(entry);
  const finance = JSON.stringify([s.sales, s.invoices, s.payments]);
  s = act(s, 'portfolio.save', {
    ...entry,
    id: undefined,
    chargedAmount: 750000,
    hoursSpent: 32.5,
    url: 'https://example.com',
  });
  assert.equal(
    portfolioEntries(s).find((p) => p.sourceId === delivered.id)?.hoursSpent,
    32.5,
  );
  assert.equal(JSON.stringify([s.sales, s.invoices, s.payments]), finance);
  s = act(s, 'portfolio.save', {
    ...entry,
    id: undefined,
    chargedAmount: 800000,
    hoursSpent: 34,
  });
  assert.equal(s.portfolio.length, 1);
  assert.equal(s.portfolio[0].chargedAmount, 800000);
  const incomplete = s.projects.find((p) => p.stage !== 'Entregue')!;
  assert.throws(() =>
    act(s, 'portfolio.save', {
      ...entry,
      id: undefined,
      sourceId: incomplete.id,
      hoursSpent: 5,
    }),
  );
  s = act(s, 'portfolio.save', {
    source: 'manual',
    title: 'Trabalho antigo',
    url: 'https://example.org',
    chargedAmount: 100000,
    hoursSpent: 10,
    completedAt: today(),
  });
  assert.ok(portfolioEntries(s).some((p) => p.title === 'Trabalho antigo'));
  assertIntegrity(s);
});
void test('dados anteriores à nova versão recebem coleções vazias sem perda do histórico', () => {
  const old = seedState();
  const legacy = JSON.parse(JSON.stringify(old));
  delete legacy.personalProjects;
  delete legacy.estimates;
  delete legacy.portfolio;
  const s = normalizeState(legacy);
  assert.deepEqual(s.personalProjects, []);
  assert.deepEqual(s.estimates, []);
  assert.deepEqual(s.portfolio, []);
  assert.deepEqual(s.projects, old.projects);
  assertIntegrity(s);
});
