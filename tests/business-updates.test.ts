import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyCommand, assertIntegrity, equalInstallments } from '../lib/domain.ts';
import { emptyState } from '../lib/seed.ts';
import { balance, cash, stats, today } from '../lib/helpers.ts';
import type { AppState } from '../lib/types.ts';
const act = (s: AppState, type: string, payload: Record<string, unknown>) => applyCommand(s, {type, payload});
const sale = () => act(emptyState(), 'sale.create', {customer: {name: 'Cliente'}, title: 'Site', value: 100003, closedAt: today(), scope: 'Site', contract: 'Pendente', installments: equalInstallments(100003, 10, today())});

void test('dez e sessenta parcelas preservam centavos; edição muda quantidade e recorrência', () => {
  let s = sale();
  assert.equal(s.invoices.length, 10);
  assert.equal(s.invoices.reduce((n,i) => n+i.amount,0),100003);
  const data = {id: s.sales[0].id, title: 'Site', scope: '', value: 100003, closedAt: today(), paymentMethod: 'Pix'};
  s = act(s, 'sale.update', {...data, invoices: equalInstallments(100003,60,today()), recurring: true, recurringAmount: 1000, recurringStart: today(), initialCoversRecurring: false});
  assert.equal(s.invoices.filter(i => i.kind !== 'recurrence').length,60);
  assert.equal(s.sales[0].recurring, true);
  assert.equal(cash(s),0);
  assertIntegrity(s);
  s = act(s,'sale.update',{...data,invoices:[{amount:100003,dueDate:today()}],recurring:false});
  assert.equal(s.sales[0].recurring,false);
  assertIntegrity(s);
});

void test('reparcelamento preserva parcelas recebidas e rejeita remoção com histórico', () => {
  let s = sale();
  s = act(s,'payment.add',{targetId:s.invoices[0].id,kind:'income',amount:1000,date:today(),method:'Pix',account:'Principal',fee:0});
  const before = structuredClone(s);
  const data = {id:s.sales[0].id,title:'Site',scope:'',value:100003,closedAt:today(),paymentMethod:'Pix'};
  assert.throws(() => act(s,'sale.update',{...data,invoices:[{amount:100003,dueDate:today()}]}),/histórico/);
  assert.deepEqual(s,before);
  s = act(s,'sale.update',{...data,invoices:[{id:s.invoices[0].id,amount:1000,dueDate:today()},{amount:99003,dueDate:today()}]});
  assert.equal(s.invoices.length,2);
  assert.equal(cash(s),1000);
  assert.deepEqual(s.payments,before.payments);
  assertIntegrity(s);
});

void test('folha pendente só altera caixa ao pagar e suporta estorno', () => {
  let s = act(emptyState(),'payroll.save',{person:'Victor Mariano',category:'Pró-labore',amount:50000,dueDate:today(),paid:false});
  assert.equal(cash(s),0);
  assert.equal(stats(s).payable,50000);
  s=act(s,'payment.add',{targetId:s.expenses[0].id,kind:'expense',amount:50000,date:today(),method:'Transferência',account:'Principal',fee:0});
  assert.equal(balance(s,s.expenses[0]),0);
  assert.equal(cash(s),-50000);
  s=act(s,'payment.reverse',{id:s.payments[0].id,date:today(),reason:'Correção'});
  assert.equal(cash(s),0);
  assert.equal(balance(s,s.expenses[0]),50000);
  assertIntegrity(s);
});

void test('folha já paga é atômica e conciliação histórica não duplica pró-labore', () => {
  let s = sale();
  s=act(s,'payment.add',{targetId:s.invoices[0].id,kind:'income',amount:10000,date:today(),method:'Pix',account:'Principal',fee:0});
  const received=stats(s).received;
  s=act(s,'payroll.reconcile',{date:today()});
  assert.equal(cash(s),0);
  assert.equal(stats(s).received,received);
  assert.equal(stats(s).spent,10000);
  assert.match(s.expenses[0].title,/Victor Mariano/);
  assertIntegrity(s);
  assert.throws(()=>act(s,'payroll.reconcile',{date:today()}));
  s=act(s,'payroll.save',{person:'Pessoa da equipe',category:'Folha de pagamento',amount:500,dueDate:today(),paid:true,paidAt:today()});
  assert.equal(cash(s),-500);
  assert.equal(balance(s,s.expenses[1]),0);
  assertIntegrity(s);
});

void test('configuração de prospecção persiste sem excluir registros', () => {
  let s=sale();
  const original=structuredClone(s.opportunities);
  s=act(s,'settings.save',{...s.settings,prospectingEnabled:false});
  assert.equal(s.settings.prospectingEnabled,false);
  assert.deepEqual(s.opportunities,original);
  s=act(s,'settings.save',{...s.settings,prospectingEnabled:true});
  assert.equal(s.settings.prospectingEnabled,true);
});
