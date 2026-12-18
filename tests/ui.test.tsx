import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime.js';
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime.js';
import assert from 'node:assert/strict';
import { after, afterEach, test } from 'node:test';
import { WorkspaceProvider } from '../components/crm/workspace.tsx';
import Gobime from '../components/gobime.tsx';
import { applyCommand } from '../lib/domain.ts';
import { emptyState, seedState } from '../lib/seed.ts';
import { moneyShort, monthDate, stats, today, balance } from '../lib/helpers.ts';
import type { Command } from '../lib/types.ts';
import './dom-setup.ts';
import { closeDom } from './dom-setup.ts';
let state = seedState(),
  revision = 0;
const router = {
  bfcacheId: 'test',
  back() {},
  forward() {},
  refresh() {},
  push() {},
  replace() {},
  prefetch: async () => {},
  hmrRefresh() {},
} as AppRouterInstance;
const originalFetch = globalThis.fetch;
const RouterContext = AppRouterContext!;
globalThis.fetch = async (_url, options) => {
  if (options?.method === 'POST') {
    try {
      const cmd = JSON.parse(
        typeof options.body === 'string' ? options.body : '{}',
      ) as Command;
      state = applyCommand(state, cmd);
      revision++;
    } catch (error) {
      return Response.json(
        { error: error instanceof Error ? error.message : 'Erro' },
        { status: 400 },
      );
    }
  }
  return Response.json({ state, revision, mode: 'local', protected: false });
};
afterEach(() => {
  cleanup();
  state = seedState();
  revision = 0;
  localStorage.clear();
  document.documentElement.classList.remove('dark');
});
after(() => {
  globalThis.fetch = originalFetch;
  closeDom();
});
const start = (section: string) =>
  render(
    <RouterContext.Provider value={router}>
      <WorkspaceProvider>
        <Gobime section={section} />
      </WorkspaceProvider>
    </RouterContext.Provider>,
  );
const financialFixture = () => applyCommand(emptyState(), { type: 'sale.create', payload: {
  customer: { name: 'Cliente mensal teste' }, title: 'Atendimento mensal',
  value: 50000, closedAt: today(), scope: 'Mensalidade', contract: 'Assinado',
  installments: [{ amount: 50000, dueDate: today() }],
  recurring: true, recurringAmount: 50000, recurringStart: today(), initialCoversRecurring: true,
} });

void test('MRR abre composição e permite navegar aos recebimentos do contrato', async () => {
  state = financialFixture();
  const user = userEvent.setup();
  start('financeiro');
  await user.click(await screen.findByRole('button', { name: /^MRR atual/ }));
  let dialog = await screen.findByRole('dialog', { name: 'Composição do indicador' });
  assert.ok(within(dialog).getByRole('heading', { name: 'Composição do MRR' }));
  assert.ok(within(dialog).getByText(/não representa dinheiro recebido/));
  assert.ok(within(dialog).getByText('Cliente mensal teste · Atendimento mensal'));
  await user.click(within(dialog).getByRole('button', { name: 'Ver recebimentos' }));
  await waitFor(() => assert.ok(screen.getByRole('heading', { name: 'Recebimentos das vendas selecionadas' })));
  dialog = screen.getByRole('dialog', { name: 'Composição do indicador' });
  assert.ok(within(dialog).getByText(/Nenhum registro compõe/));
});

void test('todos os indicadores de vendas abrem o detalhamento do seu filtro', async () => {
  state = financialFixture();
  const user = userEvent.setup();
  start('vendas');
  for (const label of ['Valor contratado', 'Recebido dessas vendas', 'Contratado após cancelamentos', 'MRR atual']) {
    await user.click(await screen.findByRole('button', { name: new RegExp('^' + label) }));
    const dialog = await screen.findByRole('dialog', { name: 'Composição do indicador' });
    assert.ok(within(dialog).getByText(/registros na composição/));
    await user.keyboard('{Escape}');
    await waitFor(() => assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')));
  }
});

void test('cliente sem oportunidade aberta aparece em Leads e contato sem venda fica fora de Clientes', async () => {
  state = financialFixture();
  state = applyCommand(state, { type: 'lead.save', payload: { name: 'Contato sem compra' } });
  start('leads');
  assert.ok(await screen.findByText('Cliente mensal teste', { selector: 'strong' }));
  assert.ok(screen.getByText('Contato sem compra', { selector: 'strong' }));
  cleanup();
  start('clientes');
  assert.ok(await screen.findByText('Cliente mensal teste', { selector: 'strong' }));
  assert.equal(screen.queryByText('Contato sem compra', { selector: 'strong' }), null);
});

void test('financeiro abre indicador, edita entrada, exclui e reabre saldo da mensalidade', async () => {
  state = financialFixture();
  state = applyCommand(state, { type: 'payment.add', payload: { targetId: state.invoices[0].id, kind: 'income', amount: 50000, date: today(), method: 'Pix', account: 'Principal' } });
  const user = userEvent.setup();
  start('financeiro');
  await user.click(await screen.findByRole('button', { name: /Recebido no mês/ }));
  assert.ok(screen.getByText('Entradas do mês selecionado'));
  await user.click(screen.getByRole('button', { name: 'Editar' }));
  let dialog = await screen.findByRole('dialog', { name: 'Editar movimentação' });
  await user.clear(within(dialog).getByLabelText('Valor (R$) *'));
  await user.type(within(dialog).getByLabelText('Valor (R$) *'), '300');
  await user.click(within(dialog).getByRole('button', { name: 'Salvar lançamento' }));
  await waitFor(() => assert.equal(stats(state).received, 30000));
  await waitFor(() => assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')));
  await user.click(screen.getByRole('button', { name: 'Excluir' }));
  dialog = await screen.findByRole('dialog', { name: 'Excluir lançamento' });
  await user.type(within(dialog).getByLabelText('Motivo da exclusão *'), 'Entrada duplicada');
  await user.click(within(dialog).getByRole('checkbox', { name: 'Confirmo a exclusão deste lançamento do financeiro' }));
  await user.click(within(dialog).getByRole('button', { name: 'Excluir lançamento' }));
  await waitFor(() => assert.equal(stats(state).received, 0));
  assert.equal(balance(state, state.invoices[0]), 50000);
});

void test('recorrências mostram competência, primeira mensalidade e saldo sem duplicação', async () => {
  state = financialFixture();
  const user = userEvent.setup();
  start('financeiro');
  await user.click(await screen.findByRole('tab', { name: /Recorrências mensais/ }));
  assert.ok(screen.getByText('Primeira mensalidade'));
  assert.equal(screen.getAllByRole('button', { name: 'Receber mensalidade' }).length, 1);
  await user.click(screen.getByRole('button', { name: 'Editar recorrência' }));
  const dialog = await screen.findByRole('dialog', { name: 'Receita recorrente' });
  assert.equal(within(dialog).getByRole('checkbox', { name: 'O pagamento inicial é a primeira mensalidade' }).getAttribute('aria-checked'), 'true');
});

void test('exclusão padrão de venda limpa o card mantendo financeiro e projeto', async () => {
  state = financialFixture();
  const before = structuredClone({ invoices: state.invoices, payments: state.payments, projects: state.projects });
  const user = userEvent.setup();
  start('vendas');
  await user.click(await screen.findByRole('button', { name: 'Excluir venda' }));
  const dialog = await screen.findByRole('dialog', { name: 'Excluir venda' });
  assert.ok(within(dialog).getByText('Só limpar a lista e manter financeiro e projeto'));
  await user.type(within(dialog).getByLabelText('Motivo / observação *'), 'Limpar lista');
  await user.click(within(dialog).getByRole('button', { name: 'Confirmar operação' }));
  await waitFor(() => assert.ok(state.sales[0].deletedAt));
  assert.equal(state.sales[0].status, 'active');
  assert.deepEqual(state.invoices, before.invoices);
  assert.deepEqual(state.payments, before.payments);
  assert.deepEqual(state.projects, before.projects);
});
void test('editar venda está no card e persiste o título sem alterar recebimentos', async () => {
  const user = userEvent.setup();
  start('vendas');
  const edits = await screen.findAllByRole('button', { name: 'Editar venda' });
  const priorPayments = structuredClone(state.payments);
  await user.click(edits[0]);
  const dialog = await screen.findByRole('dialog', { name: 'Editar venda' });
  const title = within(dialog).getByLabelText('Serviço / título da venda');
  await user.clear(title);
  await user.type(title, 'Venda revisada');
  await user.click(
    within(dialog).getByRole('button', { name: 'Salvar venda' }),
  );
  await waitFor(() =>
    assert.ok(state.sales.some((s) => s.title === 'Venda revisada')),
  );
  assert.deepEqual(state.payments, priorPayments);
});
void test('Projetos alterna para quadro interno e permite personalizar colunas e tags', async () => {
  state = emptyState();
  const user = userEvent.setup();
  start('projetos');
  await user.click(
    await screen.findByRole('tab', { name: 'Projetos internos' }),
  );
  await user.click(screen.getByRole('button', { name: 'Nova coluna' }));
  let dialog = await screen.findByRole('dialog', {
    name: 'Personalizar coluna',
  });
  await user.type(
    within(dialog).getByLabelText('Nome da coluna'),
    'Validar receita',
  );
  await user.click(
    within(dialog).getByRole('button', { name: 'Salvar coluna' }),
  );
  await waitFor(() =>
    assert.ok(state.internalColumns.some((c) => c.name === 'Validar receita')),
  );
  await waitFor(() =>
    assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
  );
  await user.click(screen.getByRole('button', { name: 'Personalizar tags' }));
  dialog = await screen.findByRole('dialog', { name: 'Personalizar tags' });
  await user.type(within(dialog).getByLabelText('Nome da tag'), 'Aquisição');
  await user.click(within(dialog).getByRole('button', { name: 'Salvar tag' }));
  await waitFor(() => assert.equal(state.internalTags[0].name, 'Aquisição'));
  assert.equal(state.sales.length, 0);
});
void test('lead pode ser excluído e recuperado pela lixeira', async () => {
  state = applyCommand(emptyState(), {
    type: 'lead.save',
    payload: { name: 'Lead recuperável', niche: 'Construção Civil' },
  });
  const user = userEvent.setup();
  start('leads');
  await user.click(await screen.findByRole('button', { name: 'Excluir' }));
  const dialog = await screen.findByRole('dialog', {
    name: 'Excluir cadastro',
  });
  await user.click(
    within(dialog).getByRole('checkbox', {
      name: 'Mover este cadastro para a lixeira',
    }),
  );
  await user.click(
    within(dialog).getByRole('button', { name: 'Excluir cadastro' }),
  );
  await waitFor(() => assert.ok(state.companies[0].deletedAt));
  await waitFor(() =>
    assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
  );
  await user.click(screen.getByRole('tab', { name: 'Lixeira' }));
  await user.click(await screen.findByRole('button', { name: 'Restaurar' }));
  await waitFor(() => assert.equal(state.companies[0].deletedAt, undefined));
});
void test('contrato e critérios de entrega são resolvidos na própria janela', async () => {
  state = seedState();
  const project = state.projects[0];
  project.stage = 'Onboarding';
  project.approvals = [];
  project.url = '';
  state.sales.find((s) => s.id === project.saleId)!.contract = 'Pendente';
  const user = userEvent.setup();
  start('projetos');
  const title = await screen.findByRole('button', { name: 'Studio Horizonte' });
  await user.click(
    within(title.closest('article')!).getByRole('button', { name: 'Mover' }),
  );
  const dialog = await screen.findByRole('dialog', { name: 'Mover projeto' });
  await user.click(
    within(dialog).getByRole('combobox', { name: 'Mover para' }),
  );
  await user.click(await screen.findByRole('option', { name: 'Entregue' }));
  assert.equal(
    (
      within(dialog).getByRole('button', {
        name: 'Mover projeto',
      }) as HTMLButtonElement
    ).disabled,
    true,
  );
  for (const check of within(dialog).getAllByRole('checkbox')) {
    if (check.getAttribute('aria-checked') !== 'true') await user.click(check);
  }
  await user.type(
    within(dialog).getByLabelText('URL final do site entregue'),
    'https://cliente.test',
  );
  await user.click(
    within(dialog).getByRole('button', { name: 'Mover projeto' }),
  );
  await waitFor(() => assert.equal(state.projects[0].stage, 'Entregue'));
  assert.equal(
    state.sales.find((s) => s.id === project.saleId)!.contract,
    'Assinado',
  );
});
void test('visão geral recalcula os indicadores ao selecionar outro mês', async () => {
  const user = userEvent.setup();
  start('visao-geral');
  const month = monthDate(today().slice(0, 7) + '-01', -1);
  const label = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(month + 'T12:00:00Z'));
  await user.click(
    await screen.findByRole('combobox', { name: 'Mês de referência' }),
  );
  await user.click(await screen.findByRole('option', { name: label }));
  const metric = screen.getByRole('button', { name: /Vendido no mês/ });
  const values = stats(state, month.slice(0, 7));
  assert.ok(
    metric.textContent?.includes(moneyShort(values.sold - values.adjustments)),
  );
});

void test('parcela da venda abre o formulário do recebimento correspondente', async () => {
  const user = userEvent.setup();
  start('vendas');
  const card = (
    await screen.findByRole('heading', { name: 'Flor de Sal' })
  ).closest('article')!;
  await user.click(within(card).getByText('Ver valores e vencimentos'));
  await user.click(
    within(card).getByRole('button', { name: 'Registrar recebimento' }),
  );
  const dialog = await screen.findByRole('dialog', {
    name: 'Registrar recebimento',
  });
  assert.ok(dialog.textContent?.includes('2.500,00'));
  await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
});
void test('projeto pessoal pode ser cadastrado e finalizado pelo Kanban', async () => {
  state = emptyState();
  const user = userEvent.setup();
  start('projetos-pessoais');
  const add = await screen.findByRole('button', {
    name: 'Novo card',
  });
  await waitFor(() => assert.equal((add as HTMLButtonElement).disabled, false));
  await user.click(add);
  const dialog = await screen.findByRole('dialog', {
    name: 'Card do projeto interno',
  });
  await user.type(
    within(dialog).getByLabelText('Título do card'),
    'Aplicativo pessoal',
  );
  await user.click(within(dialog).getByRole('button', { name: 'Salvar card' }));
  await waitFor(() => assert.equal(state.personalProjects.length, 1));
  await waitFor(() =>
    assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
  );
  await user.click(screen.getByRole('combobox', { name: 'Mover card para' }));
  await user.click(await screen.findByRole('option', { name: 'Concluído' }));
  await waitFor(() =>
    assert.equal(state.personalProjects[0].stage, 'Concluído'),
  );
  assert.ok(
    within(screen.getByRole('region', { name: 'Concluído' })).getByRole(
      'button',
      { name: 'Aplicativo pessoal' },
    ),
  );
  assert.equal(state.sales.length, 0);
});
void test('calculadora salva e atualiza o mesmo orçamento', async () => {
  state = emptyState();
  const user = userEvent.setup();
  start('orcamentos');
  await user.click(
    await screen.findByRole('button', { name: 'Salvar orçamento' }),
  );
  await waitFor(() => assert.equal(state.estimates.length, 1));
  const name = screen.getByLabelText('Nome do orçamento *');
  await user.clear(name);
  await user.type(name, 'Landing page revisada');
  await user.click(screen.getByRole('button', { name: 'Atualizar orçamento' }));
  await waitFor(() =>
    assert.equal(state.estimates[0].title, 'Landing page revisada'),
  );
  assert.equal(state.estimates.length, 1);
  assert.equal(state.sales.length, 0);
});
void test('portfólio registra trabalhos anteriores com valor, link e horas editáveis', async () => {
  state = emptyState();
  const user = userEvent.setup();
  start('portfolio');
  const add = (
    await screen.findAllByRole('button', { name: 'Adicionar trabalho' })
  )[0];
  await waitFor(() => assert.equal((add as HTMLButtonElement).disabled, false));
  await user.click(add);
  const dialog = await screen.findByRole('dialog', {
    name: 'Trabalho no portfólio',
  });
  await user.type(
    within(dialog).getByLabelText('Nome do trabalho *'),
    'Site do estúdio',
  );
  await user.type(
    within(dialog).getByLabelText('Endereço do site'),
    'https://example.com',
  );
  const amount = within(dialog).getByLabelText('Valor cobrado (R$) *');
  await user.clear(amount);
  await user.type(amount, '4500');
  await user.type(
    within(dialog).getByLabelText('Tempo de execução (horas)'),
    '24.5',
  );
  await user.click(
    within(dialog).getByRole('button', { name: 'Salvar trabalho' }),
  );
  await waitFor(() => assert.equal(state.portfolio.length, 1));
  await waitFor(() =>
    assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
  );
  assert.equal(state.portfolio[0].chargedAmount, 450000);
  assert.equal(state.portfolio[0].hoursSpent, 24.5);
  assert.equal(
    screen.getByRole('link', { name: 'Visitar site' }).getAttribute('href'),
    'https://example.com/',
  );
  await user.click(screen.getByRole('button', { name: 'Editar trabalho' }));
  const edit = await screen.findByRole('dialog', {
    name: 'Trabalho no portfólio',
  });
  const hours = within(edit).getByLabelText('Tempo de execução (horas)');
  await user.clear(hours);
  await user.type(hours, '30');
  await user.click(
    within(edit).getByRole('button', { name: 'Salvar trabalho' }),
  );
  await waitFor(() => assert.equal(state.portfolio[0].hoursSpent, 30));
  assert.equal(state.portfolio.length, 1);
  assert.equal(state.sales.length, 0);
});
void test('Nova venda cadastra cliente, cinco parcelas, upsell e recorrência no mesmo fluxo', async () => {
  state = emptyState();
  const user = userEvent.setup();
  start('vendas');
  await user.click(await screen.findByRole('button', { name: 'Nova venda' }));
  const dialog = await screen.findByRole('dialog', { name: 'Registrar venda' });
  await user.type(
    within(dialog).getByLabelText('Nome do cliente / empresa *'),
    'Cliente venda UX',
  );
  await user.type(
    within(dialog).getByLabelText('Valor do serviço (R$) *'),
    '1000',
  );
  await user.click(
    within(dialog).getByRole('button', { name: 'Adicionar valor adicional' }),
  );
  await user.type(
    within(dialog).getByLabelText('Descrição do adicional 1 *'),
    'Página extra',
  );
  await user.type(
    within(dialog).getByLabelText('Valor do adicional 1 (R$) *'),
    '500',
  );
  await user.click(
    within(dialog).getByRole('combobox', { name: 'Condição de pagamento' }),
  );
  await user.click(
    await screen.findByRole('option', { name: 'Parcelado em 5 vezes' }),
  );
  assert.equal(within(dialog).getAllByLabelText(/Valor da parcela/).length, 5);
  assert.equal(
    (
      within(dialog).getByLabelText(
        'Valor da parcela 1 (R$)',
      ) as HTMLInputElement
    ).value,
    '300',
  );
  await user.click(
    within(dialog).getByRole('checkbox', {
      name: 'Esta venda tem recorrência mensal',
    }),
  );
  await user.type(
    within(dialog).getByLabelText('Valor mensal da recorrência (R$) *'),
    '150',
  );
  await user.click(
    within(dialog).getByRole('checkbox', {
      name: 'Já recebi a primeira parcela',
    }),
  );
  await user.click(
    within(dialog).getByRole('button', { name: 'Registrar venda' }),
  );
  await waitFor(() => assert.equal(state.sales.length, 1));
  assert.equal(state.sales[0].value, 150000);
  assert.equal(state.sales[0].recurringAmount, 15000);
  assert.equal(state.invoices.filter(i => i.kind !== 'recurrence').length, 5);
  assert.equal(state.invoices.filter(i => i.kind === 'recurrence').length, 1);
  assert.equal(state.payments[0].amount, 30000);
  assert.equal(state.projects.length, 1);
  assert.ok(state.opportunities.every((o) => o.stage === 'Ganho'));
  await waitFor(() =>
    assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
  );
  assert.ok(screen.getByRole('heading', { name: 'Cliente venda UX' }));
});
void test('pop-up abre, fecha por Escape e reabre sem bloquear a página', async () => {
  const user = userEvent.setup();
  start('leads');
  const add = await screen.findByRole('button', { name: 'Novo lead' });
  await waitFor(() => assert.equal((add as HTMLButtonElement).disabled, false));
  for (let i = 0; i < 3; i++) {
    await user.click(add);
    await screen.findByRole('dialog', { name: 'Cadastro de negócio' });
    await user.keyboard('{Escape}');
    await waitFor(() =>
      assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
    );
  }
  await user.click(add);
  await user.type(
    await screen.findByLabelText('Nome do negócio *'),
    'Lead de teste UX',
  );
  await user.click(screen.getByRole('button', { name: 'Cadastrar lead' }));
  await waitFor(() =>
    assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
  );
  assert.equal(
    state.companies.some((c) => c.name === 'Lead de teste UX'),
    true,
  );
});
void test('ficha troca para edição e permite cancelar e abrir outra ficha', async () => {
  const user = userEvent.setup();
  start('leads');
  const history = await screen.findAllByRole('button', {
    name: /Ver histórico/,
  });
  await user.click(history[0]);
  const sheet = await screen.findByRole('dialog', { name: 'Ficha do negócio' });
  await user.click(
    within(sheet).getByRole('button', { name: 'Editar cadastro' }),
  );
  await screen.findByRole('dialog', { name: 'Cadastro de negócio' });
  assert.equal(screen.getAllByRole('dialog').length, 1);
  await user.click(screen.getByRole('button', { name: 'Cancelar' }));
  await waitFor(() =>
    assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
  );
  await user.click(history[1]);
  await screen.findByRole('dialog', { name: 'Ficha do negócio' });
  await user.keyboard('{Escape}');
  await waitFor(() =>
    assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
  );
});
void test('mover projeto salva a nova etapa e fecha a janela', async () => {
  const user = userEvent.setup();
  start('projetos');
  const move = await screen.findAllByRole('button', { name: 'Mover' });
  const onboarding = state.projects.find((p) => p.stage === 'Onboarding')!;
  onboarding.approvals = ['briefing', 'design'];
  state.sales.find((s) => s.id === onboarding.saleId)!.contract = 'Assinado'; // Choose an eligible project card by its heading.
  const title = screen.getByRole('button', { name: 'Studio Horizonte' });
  const card = title.closest('article')!;
  await user.click(within(card).getByRole('button', { name: 'Mover' }));
  const dialog = await screen.findByRole('dialog', { name: 'Mover projeto' });
  await user.click(
    within(dialog).getByRole('button', { name: 'Mover projeto' }),
  );
  await waitFor(() =>
    assert.equal(
      state.projects.find((p) => p.id === 'p0')?.stage,
      'Revisão do cliente',
    ),
  );
  await waitFor(() =>
    assert.ok(!document.querySelector('[role=dialog][aria-modal=true]')),
  );
  assert.ok(move.length > 0);
});
void test('modo claro e escuro alterna e persiste a preferência', async () => {
  const user = userEvent.setup();
  start('leads');
  await user.click(
    await screen.findByRole('button', { name: 'Ativar modo escuro' }),
  );
  assert.equal(document.documentElement.classList.contains('dark'), true);
  assert.equal(localStorage.getItem('gobime.theme'), 'dark');
  await user.click(screen.getByRole('button', { name: 'Ativar modo claro' }));
  assert.equal(document.documentElement.classList.contains('dark'), false);
  assert.equal(localStorage.getItem('gobime.theme'), 'light');
});

void test('Produtos cadastra e preenche a venda na esteira correta', async ()=>{
  state=emptyState();
  const user=userEvent.setup();
  start('produtos');
  await user.click(await screen.findByRole('button',{name:'Novo produto'}));
  await user.type(screen.getByLabelText('Nome do produto ou serviço'),'Pacote de revisão');
  await user.type(screen.getByLabelText('Preço sugerido (R$)'),'350');
  await user.click(screen.getByRole('button',{name:'Salvar produto'}));
  await screen.findByRole('heading',{name:'Pacote de revisão'});
  cleanup();
  start('vendas');
  await user.click(await screen.findByRole('button',{name:'Nova venda'}));
  const d=within(await screen.findByRole('dialog',{name:'Registrar venda'}));
  await user.type(d.getByLabelText('Nome do cliente / empresa *'),'Cliente exemplo');
  await user.click(d.getByRole('combobox',{name:'Produto ou tipo de venda'}));
  await user.click(await screen.findByRole('option',{name:'Pacote de revisão'}));
  assert.equal((d.getByLabelText('Valor do serviço (R$) *') as HTMLInputElement).value,'350');
  await user.click(d.getByRole('button',{name:'Registrar venda'}));
  await waitFor(()=>assert.equal(state.sales[0]?.productName,'Pacote de revisão'));
  cleanup();
  start('projetos');
  assert.ok(await screen.findByRole('heading',{name:'Serviço entregue'}));
  assert.ok(screen.getByRole('button',{name:'Cliente exemplo'}));
});
void test('retirar e restaurar um card de redes preserva o cadastro e dispensa digitação',async ()=>{
  state=applyCommand(emptyState(),{type:'lead.save',payload:{name:'Contato demonstração'}});
  const before=structuredClone(state.companies);
  const user=userEvent.setup();
  start('prospeccao');
  await user.click(await screen.findByRole('button',{name:'Retirar card de Contato demonstração'}));
  const d=within(await screen.findByRole('dialog'));
  assert.equal(d.queryByLabelText('Confirmação da operação'),null);
  await user.click(d.getByRole('button',{name:'Retirar card'}));
  await waitFor(()=>assert.ok(state.opportunities[0].prospectingArchivedAt));
  await user.click(await screen.findByText(/Removidos da prospecção \(1\)/));
  await user.click(await screen.findByRole('button',{name:'Restaurar'}));
  await user.click(await screen.findByRole('button',{name:'Restaurar card'}));
  await screen.findByRole('button',{name:'Retirar card de Contato demonstração'});
  assert.deepEqual(state.companies,before);
});
void test('setas do quadro interno rolam o quadro sem mover os cards',async ()=>{
  state=emptyState();
  const user=userEvent.setup();
  start('projetos-pessoais');
  const next=await screen.findByRole('button',{name:'Ver colunas à direita'});
  const board=document.getElementById('internal-kanban')!;
  Object.defineProperty(board,'scrollWidth',{value:1200});
  Object.defineProperty(board,'clientWidth',{value:600});
  let delta=0;
  board.scrollBy=((p:ScrollToOptions)=>{delta=p.left!}) as typeof board.scrollBy;
  act(()=>{window.dispatchEvent(new window.Event('resize'))});
  await waitFor(()=>assert.equal(next.hasAttribute('disabled'),false));
  await user.click(next);
  assert.ok(delta>0);
  board.scrollLeft=350;
  act(()=>{board.dispatchEvent(new window.Event('scroll'))});
  const prev=screen.getByRole('button',{name:'Ver colunas à esquerda'});
  await waitFor(()=>assert.equal(prev.hasAttribute('disabled'),false));
  await user.click(prev);
  assert.ok(delta<0);
});

void test('Projeto antigo em Publicação permite entregar consultoria sem URL nem tarefa de site', async()=>{
  state=financialFixture();
  const project=state.projects[0];
  delete project.workflow;
  project.stage='Publicação';
  project.approvals=['briefing','design','review'];
  for(const t of state.tasks){
    delete t.source;
    t.done=t.title!=='Testar e publicar';
  }
  const before=structuredClone(state.invoices);
  const user=userEvent.setup();
  start('projetos');
  const catalog = await screen.findByRole('link',{name:'Produtos'});
  assert.equal(catalog.getAttribute('href'),'/crm/produtos');
  await user.click(await screen.findByRole('button',{name:'Mover'}));
  const dialog=within(await screen.findByRole('dialog',{name:'Mover projeto'}));
  assert.ok(dialog.getByLabelText('URL final do site entregue'));
  assert.ok(dialog.getByText('Testar e publicar'));
  await user.click(dialog.getByRole('combobox',{name:'Produto do projeto'}));
  await user.click(await screen.findByRole('option',{name:'Consultoria'}));
  assert.equal(dialog.queryByLabelText('URL final do site entregue'),null);
  assert.equal(dialog.queryByText('Testar e publicar'),null);
  assert.equal(dialog.queryByText(/Publicação autorizada/),null);
  assert.match(dialog.getByRole('combobox',{name:'Mover para'}).textContent || '', /Entrega realizada/);
  await user.click(dialog.getByRole('button',{name:'Mover projeto'}));
  await waitFor(()=>assert.equal(state.projects[0].stage,'Entregue'));
  assert.equal(state.sales[0].productName,'Consultoria');
  assert.equal(state.projects[0].url,'');
  assert.deepEqual(state.invoices,before);
  assert.ok(await screen.findByRole('heading',{name:'Entrega realizada'}));
  assert.ok(await screen.findByRole('button',{name:project.title}));
});

void test('Editar projeto troca tipo da venda e direciona para a nova esteira',async()=>{
  state=financialFixture();
  const user=userEvent.setup();
  start('projetos');
  await user.click(await screen.findByRole('button',{name:'Editar'}));
  const dialog=within(await screen.findByRole('dialog',{name:'Revisar projeto'}));
  await user.click(dialog.getByRole('combobox',{name:'Produto do projeto'}));
  await user.click(await screen.findByRole('option',{name:'Edição de vídeo'}));
  assert.equal(dialog.queryByText(/Design aprovado/),null);
  await user.click(dialog.getByRole('button',{name:'Salvar alterações'}));
  await waitFor(()=>assert.equal(state.sales[0].productName,'Edição de vídeo'));
  assert.equal(state.projects[0].stage,'Materiais');
  assert.ok(await screen.findByRole('heading',{name:'Vídeo entregue'}));
});
