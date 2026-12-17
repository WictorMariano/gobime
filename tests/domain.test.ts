import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyCommand,
  assertIntegrity,
  equalInstallments,
} from '../lib/domain.ts';
import {
  balance,
  businessDays,
  cash,
  csvEncode,
  missionCount,
  parseCsv,
  stats,
  today,
} from '../lib/helpers.ts';
import { emptyState, seedState } from '../lib/seed.ts';
import type { AppState } from '../lib/types.ts';
const act = (s: AppState, type: string, payload: Record<string, unknown>) =>
  applyCommand(s, { type, payload });
const lead = () =>
  act(emptyState(), 'lead.save', {
    name: 'Cliente teste',
    contact: 'Ana',
    email: 'ana@example.test',
  });
const close = (s: AppState, extra: Record<string, unknown> = {}) =>
  act(s, 'sale.close', {
    opportunityId: s.opportunities[0].id,
    title: 'Site',
    value: 100001,
    closedAt: today(),
    contract: 'Assinado',
    scope: 'Site com 5 páginas',
    dueDate: '2026-12-31',
    installments: equalInstallments(100001, 3, '2026-09-30'),
    ...extra,
  });
const directSale = (s: AppState, extra: Record<string, unknown> = {}) =>
  act(s, 'sale.create', {
    customer: { name: 'Cliente venda direta', email: 'direta@example.test' },
    title: 'Site vendido',
    value: 150001,
    baseValue: 120000,
    additionalItems: [{ description: 'Página extra', amount: 30001 }],
    paymentMethod: 'Pix',
    closedAt: today(),
    contract: 'Pendente',
    scope: 'Site e página extra',
    installments: equalInstallments(150001, 5, today()),
    recurring: true,
    recurringAmount: 19900,
    recurringStart: today(),
    ...extra,
  });
void test('venda direta salva cliente, adicionais, parcelas e MRR sem oportunidade aberta', () => {
  const original = emptyState();
  const result = directSale(original);
  assert.equal(result.companies.length, 1);
  assert.equal(result.sales.length, 1);
  assert.equal(result.projects.length, 1);
  assert.equal(result.invoices.filter(i => i.kind !== 'recurrence').length, 5);
  assert.equal(result.invoices.filter(i => i.kind === 'recurrence').length, 1);
  assert.equal(result.sales[0].additionalItems?.[0].amount, 30001);
  assert.equal(result.sales[0].recurringAmount, 19900);
  assert.equal(result.sales[0].paymentMethod, 'Pix');
  assert.equal(stats(result).sold, 150001);
  assert.equal(stats(result).receivable, 150001 + 19900);
  assert.equal(stats(result).opportunities, 0);
  assert.equal(result.opportunities[0].origin, 'direct');
  assert.equal(original.companies.length, 0);
});
void test('à vista recebido contabiliza dinheiro uma vez e mantém só a mensalidade separada em aberto', () => {
  const result = directSale(emptyState(), {
    installments: equalInstallments(150001, 1, today()),
    firstReceived: true,
    receivedAt: today(),
    paymentMethod: 'Transferência',
  });
  assert.equal(result.payments.length, 1);
  assert.equal(result.payments[0].method, 'Transferência');
  assert.equal(stats(result).received, 150001);
  assert.equal(stats(result).receivable, 19900);
});
void test('finalizar cadastro em prospecção reaproveita cliente e oportunidade', () => {
  const original = lead();
  const result = directSale(original, {
    customer: undefined,
    companyId: original.companies[0].id,
    opportunityId: original.opportunities[0].id,
  });
  assert.equal(result.companies.length, 1);
  assert.equal(result.opportunities.length, 1);
  assert.equal(result.opportunities[0].stage, 'Ganho');
  assert.equal(result.opportunities[0].nextDate, '');
  assert.equal(stats(result).opportunities, 0);
  assert.equal(result.sales[0].opportunityId, original.opportunities[0].id);
});
void test('upsell salva apenas valor incremental, com recebíveis próprios e sem duplicar projeto', () => {
  const original = directSale(emptyState());
  const originalInvoices = structuredClone(original.invoices);
  const result = directSale(original, {
    customer: undefined,
    companyId: original.companies[0].id,
    parentSaleId: original.sales[0].id,
    createProject: false,
    value: 45000,
    baseValue: 45000,
    additionalItems: [],
    installments: equalInstallments(45000, 2, today()),
    recurring: false,
    recurringAmount: 0,
    recurringStart: '',
  });
  assert.equal(result.sales.length, 2);
  assert.equal(result.companies.length, 1);
  assert.equal(result.projects.length, 1);
  assert.equal(result.sales[1].parentSaleId, original.sales[0].id);
  assert.equal(stats(result).sold, 195001);
  assert.equal(stats(result).opportunities, 0);
  assert.deepEqual(result.invoices.filter(i => i.saleId === original.sales[0].id), originalInvoices);
});
void test('venda inválida não deixa cliente, oportunidade, projeto ou parcelas parciais', () => {
  const original = emptyState();
  assert.throws(
    () =>
      directSale(original, { installments: equalInstallments(10, 1, today()) }),
    /soma das parcelas/,
  );
  assert.equal(original.companies.length, 0);
  assert.equal(original.opportunities.length, 0);
  assert.equal(original.sales.length, 0);
  assert.equal(original.projects.length, 0);
  assert.throws(
    () => directSale(original, { baseValue: 100 }),
    /total precisa/,
  );
});
void test('seed mantém vínculos e saldos consistentes', () =>
  assert.doesNotThrow(() => assertIntegrity(seedState())));
void test('lead vira cliente sem duplicar cadastro e gera projeto e parcelas juntos', () => {
  const s = lead(),
    result = close(s);
  assert.equal(result.companies.length, 1);
  assert.equal(result.sales[0].companyId, s.companies[0].id);
  assert.equal(result.opportunities[0].stage, 'Ganho');
  assert.equal(result.projects.length, 1);
  assert.equal(result.projects[0].stage, 'Onboarding');
  assert.equal(result.invoices.length, 3);
  assert.equal(
    result.invoices.reduce((n, x) => n + x.amount, 0),
    100001,
  );
  assert.equal(s.sales.length, 0);
  assert.throws(() => close(result), /já possui/);
});
void test('parcelamento preserva centavos e dia âncora em fim de mês', () => {
  const p = equalInstallments(10000, 3, '2026-01-31');
  assert.deepEqual(
    p.map((x) => x.dueDate),
    ['2026-01-31', '2026-02-28', '2026-03-31'],
  );
  assert.deepEqual(
    p.map((x) => x.amount),
    [3333, 3333, 3334],
  );
  assert.throws(() => equalInstallments(1, 2, '2026-01-31'));
});
void test('falha no fechamento não gera venda ou projeto parcial', () => {
  const s = lead();
  assert.throws(
    () => close(s, { installments: [{ amount: 10, dueDate: today() }] }),
    /soma/,
  );
  assert.equal(s.sales.length, 0);
  assert.equal(s.projects.length, 0);
  assert.equal(s.opportunities[0].stage, 'Novo');
});
void test('pagamento parcial, saldo aberto e estorno preservam caixa', () => {
  let s = close(lead());
  const invoice = s.invoices[0];
  s = act(s, 'payment.add', {
    targetId: invoice.id,
    kind: 'income',
    amount: 10000,
    date: today(),
    method: 'Pix',
    account: 'Principal',
  });
  assert.equal(balance(s, invoice), invoice.amount - 10000);
  assert.equal(cash(s), 10000);
  const payment = s.payments[0];
  assert.throws(
    () =>
      act(s, 'payment.add', {
        targetId: invoice.id,
        kind: 'income',
        amount: invoice.amount,
        date: today(),
        method: 'Pix',
        account: 'Principal',
      }),
    /maior/,
  );
  s = act(s, 'payment.reverse', {
    id: payment.id,
    reason: 'Valor lançado incorretamente',
    date: today(),
  });
  assert.equal(balance(s, invoice), invoice.amount);
  assert.equal(cash(s), 0);
  assert.equal(s.payments.length, 2);
  assert.throws(
    () =>
      act(s, 'payment.reverse', {
        id: payment.id,
        reason: 'De novo',
        date: today(),
      }),
    /estornado/,
  );
});
void test('taxa é despesa efetiva separada da receita', () => {
  let s = close(lead());
  s = act(s, 'payment.add', {
    targetId: s.invoices[0].id,
    kind: 'income',
    amount: 10000,
    date: today(),
    method: 'Cartão',
    account: 'Principal',
    fee: 300,
  });
  assert.equal(cash(s), 9700);
  assert.equal(stats(s).received, 10000);
  assert.equal(stats(s).spent, 300);
});
void test('cancelamento fecha títulos e projeto e registra devolução', () => {
  let s = close(lead());
  s = act(s, 'payment.add', {
    targetId: s.invoices[0].id,
    kind: 'income',
    amount: 20000,
    date: today(),
    method: 'Pix',
    account: 'Principal',
  });
  s = act(s, 'sale.cancel', {
    id: s.sales[0].id,
    reason: 'Cancelado com cliente',
    date: today(),
    decision: 'devolver',
    refund: 5000,
  });
  assert.equal(s.projects[0].condition, 'Cancelado');
  assert.equal(
    s.invoices.reduce((n, i) => n + balance(s, i), 0),
    0,
  );
  assert.equal(cash(s), 15000);
  assert.equal(s.sales[0].cancelAdjustment, 85001);
  assert.throws(
    () =>
      act(s, 'payment.reverse', {
        id: s.payments[0].id,
        reason: 'Estorno',
        date: today(),
      }),
    /cancelada/,
  );
});
void test('projeto depende de venda e da aprovação do contrato', () => {
  const s = lead();
  assert.equal(s.projects.length, 0);
  const closed = close(s, { contract: 'Pendente' });
  assert.throws(
    () =>
      act(closed, 'project.save', {
        ...closed.projects[0],
        stage: 'Briefing e materiais',
      }),
    /contrato/,
  );
});
void test('entrega exige aprovações, URL final e tarefas obrigatórias', () => {
  let s = close(lead());
  const p = s.projects[0];
  const changes = {
    ...p,
    stage: 'Entregue',
    approvals: ['briefing', 'design', 'review', 'publish'],
    url: 'https://example.com',
  };
  assert.throws(() => act(s, 'project.save', changes), /tarefas obrigatórias/);
  for (const t of s.tasks) s = act(s, 'task.toggle', { id: t.id, done: true });
  s = act(s, 'project.save', changes);
  assert.equal(s.projects[0].stage, 'Entregue');
  assert.equal(s.projects[0].deliveredAt, today());
  assert.throws(
    () => act(s, 'task.toggle', { id: s.tasks[0].id, done: false }),
    /Reabra/,
  );
  assert.throws(
    () => act(s, 'project.save', { ...s.projects[0], stage: 'Design' }),
    /reabertura/,
  );
});
void test('nova venda de cliente preserva o cadastro e cria outro projeto', () => {
  let s = close(lead());
  s = act(s, 'opportunity.save', {
    companyId: s.companies[0].id,
    title: 'Landing page',
    value: 10000,
    stage: 'Novo',
  });
  s = close(s, { opportunityId: s.opportunities[1].id });
  assert.equal(s.companies.length, 1);
  assert.equal(s.sales.length, 2);
  assert.equal(s.projects.length, 2);
});
void test('missão conta cada decisor uma vez por dia e desconsidera interação desfeita', () => {
  let s = lead();
  const p = {
    opportunityId: s.opportunities[0].id,
    kind: 'contact',
    channel: 'WhatsApp',
    date: today(),
    note: 'Conversa registrada',
  };
  s = act(s, 'interaction.add', p);
  s = act(s, 'interaction.add', p);
  assert.equal(missionCount(s), 1);
  for (const i of s.interactions)
    s = act(s, 'interaction.void', { id: i.id, reason: 'Correção' });
  assert.equal(missionCount(s), 0);
});
void test('cadência usa dias úteis e não avança sozinha', () => {
  assert.equal(businessDays('2026-09-04', 1), '2026-09-07');
  let s = lead();
  const id = s.opportunities[0].id;
  s = act(s, 'cadence.set', { id, operation: 'start', date: '2026-09-04' });
  s = act(s, 'interaction.add', {
    opportunityId: id,
    kind: 'warmup',
    channel: 'Instagram',
    date: '2026-09-04',
    note: 'Pesquisa do negócio',
    completeCadence: true,
  });
  assert.equal(s.opportunities[0].nextDate, '2026-09-07');
  assert.equal(s.opportunities[0].cadenceStep, 1);
  assert.equal(missionCount(s), 0);
});
void test('resposta interrompe cadência e exige próxima ação', () => {
  let s = lead();
  const id = s.opportunities[0].id;
  s = act(s, 'cadence.set', { id, operation: 'start', date: today() });
  const p = {
    opportunityId: id,
    kind: 'response',
    channel: 'WhatsApp',
    date: today(),
    note: 'Interessado',
  };
  assert.throws(() => act(s, 'interaction.add', p), /próximo passo/);
  s = act(s, 'interaction.add', {
    ...p,
    nextDate: today(),
    nextAction: 'Preparar proposta',
  });
  assert.equal(s.opportunities[0].cadenceStatus, 'paused');
});
void test('não contatar bloqueia novas abordagens', () => {
  let s = lead();
  const c = s.companies[0];
  s = act(s, 'lead.save', { ...c, optOut: true });
  assert.throws(
    () =>
      act(s, 'interaction.add', {
        opportunityId: s.opportunities[0].id,
        kind: 'contact',
        channel: 'WhatsApp',
        date: today(),
        note: 'Teste',
      }),
    /Não contatar/,
  );
});
void test('importação é atômica em duplicidade', () => {
  const s = emptyState();
  assert.throws(
    () =>
      act(s, 'leads.import', {
        rows: [
          { name: 'A', email: 'a@example.test' },
          { name: 'B', email: 'a@example.test' },
        ],
      }),
    /Já existe/,
  );
  assert.equal(s.companies.length, 0);
});
void test('CSV suporta aspas, quebra de linha e neutraliza fórmulas', () => {
  const csv = csvEncode([
    ['name', 'notes'],
    ['Negócio "Ana"', 'Linha 1\nLinha 2'],
    ['=SUM(A1)', 'teste'],
  ]);
  const data = parseCsv(csv);
  assert.equal(data[1][0], 'Negócio "Ana"');
  assert.equal(data[1][1], 'Linha 1\nLinha 2');
  assert.equal(data[2][0], "'=SUM(A1)");
});

void test('recorrência compõe MRR e pode ser alterada sem mudar a venda', () => {
  let state = lead();
  state = close(state, {
    recurring: true,
    recurringAmount: 9900,
    recurringStart: today(),
  });
  const sale = state.sales[0];
  assert.equal(sale.recurring, true);
  assert.equal(sale.recurringAmount, 9900);
  state = act(state, 'sale.recurrence', {
    id: sale.id,
    recurring: true,
    recurringAmount: 14900,
    recurringStart: today(),
  });
  assert.equal(state.sales[0].recurringAmount, 14900);
});

void test('agenda valida horários e mantém vínculo com o negócio', () => {
  const state = lead();
  const scheduled = act(state, 'meeting.save', {
    companyId: state.companies[0].id,
    title: 'Reunião comercial',
    date: today(),
    startTime: '10:00',
    endTime: '10:45',
    location: 'Google Meet',
    notes: 'Apresentar proposta',
    status: 'Agendada',
  });
  assert.equal(scheduled.meetings[0].companyId, state.companies[0].id);
  assert.throws(
    () =>
      act(state, 'meeting.save', {
        companyId: state.companies[0].id,
        title: 'Horário inválido',
        date: today(),
        startTime: '11:00',
        endTime: '10:00',
        location: '',
        notes: '',
        status: 'Agendada',
      }),
    /término precisa ser posterior/i,
  );
});

void test('fase da conversa é atribuível e atualiza o funil comercial', () => {
  let state = lead();
  const id = state.opportunities[0].id;
  state = act(state, 'opportunity.conversation.set', {
    id,
    status: 'Proposta enviada',
  });
  assert.equal(state.opportunities[0].conversationStatus, 'Proposta enviada');
  assert.equal(state.opportunities[0].stage, 'Proposta enviada');
  state = act(state, 'opportunity.conversation.set', {
    id,
    status: 'Não rolou',
  });
  assert.equal(state.opportunities[0].stage, 'Perdido');
  assert.equal(state.opportunities[0].nextDate, '');
});

void test('tentativa sem resposta agenda a próxima ação da sequência', () => {
  let state = lead();
  const opportunityId = state.opportunities[0].id;
  state = act(state, 'interaction.add', {
    opportunityId,
    kind: 'contact',
    channel: 'WhatsApp',
    date: today(),
    note: 'Primeira mensagem enviada',
    result: 'Sem resposta',
    completeCadence: false,
  });
  assert.equal(state.opportunities[0].attempts, 1);
  assert.equal(state.opportunities[0].conversationStatus, 'Sem resposta');
  assert.match(state.opportunities[0].nextAction, /retomada leve/i);
  assert.equal(state.opportunities[0].nextDate, businessDays(today(), 2));
});

void test('controle demonstrativo preserva cadastros reais ao desligar e religar', () => {
  let state = act(seedState(), 'lead.save', {
    name: 'Cliente real',
    contact: 'João',
    email: 'joao@cliente.test',
  });
  const realId = state.companies.find(
    (company) => company.name === 'Cliente real',
  )!.id;
  state = act(state, 'demo.toggle', { enabled: false });
  assert.equal(state.demo, false);
  assert.deepEqual(
    state.companies.map((company) => company.id),
    [realId],
  );
  assert.equal(state.sales.length, 0);
  state = act(state, 'demo.toggle', { enabled: true });
  assert.equal(state.demo, true);
  assert.ok(state.companies.some((company) => company.id === realId));
  assert.ok(state.companies.some((company) => company.id === 'c0'));
  state = act(state, 'demo.toggle', { enabled: false });
  assert.deepEqual(
    state.companies.map((company) => company.id),
    [realId],
  );
});
