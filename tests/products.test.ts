import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCommand } from '../lib/domain.ts';
import { today, projectMoveBlockers } from '../lib/helpers.ts';
import { emptyState, normalizeState } from '../lib/seed.ts';
import { pipelines, stageLabel } from '../lib/products.ts';
import type { AppState } from '../lib/types.ts';

const run = (s: AppState, type: string, payload: Record<string, unknown>) =>
  applyCommand(s, { type, payload });
const sale = (s: AppState, productId: string) =>
  run(s, 'sale.create', {
    customer: { name: 'Cliente de teste' },
    productId,
    title: 'Entrega especial',
    value: 10000,
    contract: 'Assinado',
    closedAt: today(),
    scope: 'Escopo',
    installments: [{ amount: 10000, dueDate: today() }],
  });

test('catálogo antigo, preço, alteração e arquivo preservam o que já foi vendido', () => {
  const legacy = emptyState();
  Reflect.deleteProperty(legacy, 'products');
  const initial = normalizeState(legacy);
  assert.equal(initial.products.length, 6);
  let s = run(initial, 'product.save', {
    name: 'Sessão avulsa',
    workflow: 'Consultoria',
    price: 10000,
  });
  const id = s.products.at(-1)!.id;
  assert.throws(() =>
    run(s, 'product.save', { name: 'sessão  AVULSA', workflow: 'Serviços' }),
  );
  s = sale(s, id);
  s = run(s, 'product.save', { id, name: 'Nova sessão', workflow: 'Serviços' });
  s = run(s, 'product.archive', { id, archived: true });
  assert.equal(s.sales[0].productName, 'Sessão avulsa');
  assert.equal(s.projects[0].workflow, 'Consultoria');
  assert.throws(() => sale(s, id), /produto ativo/);
  assert.equal(normalizeState(s).products.at(-1)?.archived, true);
  assert.throws(
    () => run(s, 'project.move', { id: s.projects[0].id, stage: 'Design' }),
    /esteira/,
  );
});
for (const product of emptyState().products.filter(
  (p) => p.workflow !== 'Desenvolvimento',
)) {
  test(
    product.name + ' tem sua própria entrega sem URL e sem aprovação de site',
    () => {
      const s = sale(emptyState(), product.id);
      const p = s.projects[0];
      const flow = pipelines[product.workflow];
      assert.equal(p.stage, flow.stages[0]);
      assert.deepEqual(
        s.tasks.map((t) => t.title),
        flow.tasks,
      );
      assert.equal(projectMoveBlockers(s, p, 'Entregue').length, 1);
      assert.throws(
        () => run(s, 'project.move', { id: p.id, stage: 'Entregue' }),
        /tarefas/,
      );
      const finished = run(s, 'project.resolve-move', {
        id: p.id,
        stage: 'Entregue',
        approvals: [],
        tasks: s.tasks.map((t) => t.id),
      });
      assert.equal(finished.projects[0].deliveredAt, today());
      assert.equal(stageLabel(finished.projects[0]), flow.finalLabel);
      assert.throws(
        () => run(finished, 'project.move', { id: p.id, stage: p.stage }),
        /reabertura/,
      );
      assert.deepEqual(finished.invoices, s.invoices);
    },
  );
}

test('trocar pelo projeto preserva tarefas manuais, histórico, lançamentos e retorno ao fluxo original', () => {
  let s = sale(emptyState(), 'product-dev');
  const project = s.projects[0];
  project.stage = 'Publicação';
  project.approvals = ['briefing', 'design', 'review'];
  const original = structuredClone(s.tasks);
  s = run(s, 'task.save', {
    projectId: project.id,
    title: 'Aprovar a ata',
    required: true,
  });
  const manual = s.tasks.at(-1)!;
  const payload = {
    id: project.id,
    productId: 'product-consulting',
    stage: 'Entregue',
    approvals: [],
  };
  assert.throws(() => run(s, 'project.resolve-move', payload), /tarefas/);
  assert.equal(s.sales[0].productName, 'Desenvolvimento');
  const result = run(s, 'project.resolve-move', {
    ...payload,
    tasks: [manual.id],
  });
  assert.equal(result.sales[0].productName, 'Consultoria');
  assert.equal(result.projects[0].stage, 'Entregue');
  assert.ok(result.tasks.find((t) => t.id === manual.id)?.done);
  assert.deepEqual(
    result.projects[0].previousChecklists?.Desenvolvimento,
    original,
  );
  assert.deepEqual(result.invoices, s.invoices);
  assert.deepEqual(result.payments, s.payments);
  const migrated = run(s, 'project.save', {
    ...project,
    productId: 'product-consulting',
  });
  const back = run(migrated, 'project.save', {
    ...migrated.projects[0],
    productId: 'product-dev',
  });
  assert.equal(back.projects[0].stage, 'Onboarding');
  assert.deepEqual(
    back.tasks.filter((t) => t.source === 'template'),
    original,
  );
  assert.equal(back.tasks.length, s.tasks.length);
  assert.throws(
    () =>
      run(back, 'project.resolve-move', {
        id: project.id,
        stage: 'Entregue',
        approvals: ['briefing', 'design', 'review', 'publish'],
      }),
    /URL/,
  );
});

test('reclassificar na venda move o projeto, mantém o valor e não burla contrato ou entrada', () => {
  const s = sale(emptyState(), 'product-dev');
  const current = s.sales[0];
  current.contract = 'Pendente';
  const update = {
    ...current,
    productId: 'product-consulting',
    invoices: s.invoices,
  };
  const changed = run(s, 'sale.update', update);
  assert.equal(changed.projects[0].stage, 'Agendamento');
  assert.equal(changed.sales[0].value, current.value);
  // The ledger normalizes an absent recurringMonth to undefined. Compare the stored fields.
  assert.deepEqual(JSON.parse(JSON.stringify(changed.invoices)), s.invoices);
  const move = {
    id: s.projects[0].id,
    productId: 'product-consulting',
    stage: 'Entregue',
    approvals: [],
  };
  assert.throws(() => run(s, 'project.resolve-move', move), /contrato/);
  s.settings.requireDeposit = true;
  assert.throws(
    () => run(s, 'project.resolve-move', { ...move, contractSigned: true }),
    /entrada/,
  );
});

test('alterar o produto de projeto entregue não reabre nem apaga a data da entrega', () => {
  const s = sale(emptyState(), 'product-dev');
  const p = s.projects[0];
  p.stage = 'Entregue';
  p.deliveredAt = '2025-04-15';
  p.url = 'https://exemplo.test/';
  const changed = run(s, 'project.save', {
    ...p,
    productId: 'product-consulting',
  });
  assert.equal(changed.projects[0].stage, 'Entregue');
  assert.equal(changed.projects[0].deliveredAt, p.deliveredAt);
  assert.equal(changed.projects[0].url, p.url);
  assert.equal(changed.sales[0].productName, 'Consultoria');
});
