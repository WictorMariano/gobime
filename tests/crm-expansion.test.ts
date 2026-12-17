import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCommand, assertIntegrity } from '../lib/domain.ts';
import { emptyState, normalizeState } from '../lib/seed.ts';
import { cash, monthDate, today } from '../lib/helpers.ts';
import { materializeRecurringInvoices } from '../lib/finance-ledger.ts';
import { calendarFile, googleAgendaEmbed } from '../lib/calendar-export.ts';

void test('conciliação separa ferramentas de retirada pessoal, zera caixa e impede reenvio de valor obsoleto', () => {
  const current = applyCommand(emptyState(), { type: 'cash.add', payload: { kind: 'opening', amount: 4_393_300, date: today(), account: 'Principal', note: 'Saldo sintético' } });
  const before = structuredClone(current);
  const payload = { toolsAmount: 100_000, expectedCash: cash(current), date: today(), account: 'Principal', confirmation: 'REGISTRAR RETIRADAS' };
  assert.throws(() => applyCommand(current, { type: 'cash.reconcile-withdrawals', payload: { ...payload, expectedCash: 10 } }), /saldo mudou/);
  assert.deepEqual(current, before);
  const reconciled = applyCommand(current, { type: 'cash.reconcile-withdrawals', payload });
  assert.equal(cash(reconciled), 0);
  assert.equal(reconciled.expenses.length, 1);
  assert.equal(reconciled.expenses[0].amount, 100_000);
  assert.equal(reconciled.payments.find(item => item.kind === 'withdrawal')?.amount, 4_293_300);
  assert.equal(reconciled.payments.filter(item => item.kind === 'expense').length, 1);
  assert.equal(reconciled.sales.length, 0);
  assert.throws(() => applyCommand(reconciled, { type: 'cash.reconcile-withdrawals', payload }), /zerado/);
  assertIntegrity(reconciled);
});

void test('conciliação rejeita ferramentas acima do saldo e valores não inteiros sem efeitos parciais', () => {
  const state = applyCommand(emptyState(), { type: 'cash.add', payload: { kind: 'opening', amount: 50_000, date: today(), account: 'Principal', note: 'Teste' } });
  const before = structuredClone(state);
  for (const toolsAmount of [100_000, 5.5, -1]) assert.throws(() => applyCommand(state, { type: 'cash.reconcile-withdrawals', payload: { toolsAmount, expectedCash: cash(state), date: today(), account: 'Principal', confirmation: 'REGISTRAR RETIRADAS' } }));
  assert.deepEqual(state, before);
});

void test('encerrar recorrência preserva contrato e dinheiro e cancela somente mensalidades futuras não pagas', () => {
  const first = monthDate(today().slice(0, 7) + '-01', -2);
  let state = applyCommand(emptyState(), { type: 'sale.create', payload: { customer: { name: 'Contrato sintético' }, title: 'Mensalidade', value: 20_000, closedAt: first, scope: 'Manutenção', contract: 'Assinado', installments: [{ amount: 20_000, dueDate: first }], recurring: true, recurringAmount: 20_000, recurringStart: first, initialCoversRecurring: true } });
  const sale = state.sales[0];
  materializeRecurringInvoices(state, today().slice(0, 7));
  const old = state.invoices.find(invoice => invoice.kind === 'recurrence' && invoice.recurringMonth === monthDate(first, 1).slice(0, 7))!;
  state.invoices.push({ id: 'future-invoice', kind: 'recurrence', recurringMonth: monthDate(today().slice(0, 7) + '-01', 1).slice(0, 7), saleId: sale.id, companyId: sale.companyId, title: 'Futura', amount: 20_000, dueDate: monthDate(today(), 1), cancelled: false });
  const stopped = applyCommand(state, { type: 'sale.recurrence.stop', payload: { id: sale.id, date: today(), reason: 'Cliente interrompeu o serviço mensal' } });
  assert.equal(stopped.sales[0].recurring, false);
  assert.equal(stopped.sales[0].status, 'active');
  assert.equal(stopped.invoices.find(invoice => invoice.id === 'future-invoice')?.cancelled, true);
  assert.equal(stopped.invoices.find(invoice => invoice.id === old.id)?.cancelled, false);
  assert.deepEqual(stopped.payments, state.payments);
  assert.equal(stopped.projects[0].condition, 'Ativo');
  assert.equal(stopped.sales[0].recurringEndedAt, today());
  assert.throws(() => applyCommand(stopped, { type: 'sale.recurrence.stop', payload: { id: sale.id, date: today(), reason: 'Repetição' } }), /encerrada/);
  assertIntegrity(stopped);
});

void test('cliente antigo mantém campos de perfil e agenda ao salvar preferências anteriores', () => {
  const state = emptyState();
  state.settings.profileEmail = 'owner@example.test';
  state.settings.calendarId = 'owner@example.test';
  state.settings.profilePhotoKey = 'owned-photo';
  const { profileEmail: _a, calendarId: _b, profilePhotoKey: _c, ...old } = state.settings;
  const saved = applyCommand(state, { type: 'settings.save', payload: old });
  assert.equal(saved.settings.profileEmail, 'owner@example.test');
  assert.equal(saved.settings.profilePhotoKey, 'owned-photo');
  assert.equal(saved.settings.calendarId, 'owner@example.test');
  assert.deepEqual(normalizeState(saved).fixedExpenses, []);
});

void test('export Agenda escapa conteúdo, preserva fuso e não exporta compromissos cancelados', () => {
  const value = { id: 'meeting-1', companyId: '', title: 'Reunião; teste, exemplo', notes: 'Linha1\nLinha2', location: 'Online', date: '2026-12-10', startTime: '10:00', endTime: '10:30', status: 'Agendada' as const, createdAt: '2026-12-09T12:00:00Z' };
  const exported = calendarFile([value, { ...value, id: 'cancelled', status: 'Cancelada' }]);
  assert.match(exported, /DTSTART;TZID=America\/Sao_Paulo:20261210T100000/);
  assert.match(exported, /SUMMARY:Reunião\\; teste\\, exemplo/);
  assert.match(exported, /DESCRIPTION:Linha1\\nLinha2/);
  assert.equal((exported.match(/BEGIN:VEVENT/g) || []).length, 1);
  const embed = new URL(googleAgendaEmbed('owner@example.test'));
  assert.equal(embed.origin, 'https://calendar.google.com');
  assert.equal(embed.searchParams.get('src'), 'owner@example.test');
});
